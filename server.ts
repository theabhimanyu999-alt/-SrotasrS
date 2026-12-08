import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);
const MAX_PAGES = 5;
const MAX_BASE64_CHARS_PER_PAGE = 16 * 1024 * 1024; // ~12MB binary limit per page

interface AnalyzePageInput {
  mimeType: string;
  dataBase64: string;
}

const PRESCRIPTION_ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    isValidPrescription: {
      type: Type.BOOLEAN,
      description:
        'True if at least one uploaded page is a genuine medical prescription, outpatient consultation slip, or doctor-advised lab test note. False for selfies, blank walls, screenshots of apps/chats without a medical slip, memes, food photos, or unrelated documents.',
    },
    documentKind: {
      type: Type.STRING,
      description:
        'One of: prescription, lab_report, selfie, screenshot, blank, other.',
    },
    rejectionReason: {
      type: Type.STRING,
      description:
        'Short plain-English reason if isValidPrescription is false, otherwise empty string.',
    },
    doctorName: {
      type: Type.STRING,
      description: 'Doctor full name if visible on the prescription (e.g. Dr. R. Sharma), else empty string.',
    },
    clinicName: {
      type: Type.STRING,
      description: 'Clinic or hospital name if visible, else empty string.',
    },
    prescribedDateIso: {
      type: Type.STRING,
      description:
        'Date written on the prescription formatted as YYYY-MM-DD if clearly legible, otherwise empty string.',
    },
    patientName: {
      type: Type.STRING,
      description: 'Patient full name printed or written on the prescription if visible, else empty string.',
    },
    overallClarity: {
      type: Type.STRING,
      description: 'One of: good, blurry, glare, dark, unreadable.',
    },
    lines: {
      type: Type.ARRAY,
      description: 'Individual diagnostic test / scan lines advised on the prescription. Do NOT include medicines/tablets/syrups unless clearly a diagnostic test. Never invent tests not written on the image.',
      items: {
        type: Type.OBJECT,
        properties: {
          rawText: {
            type: Type.STRING,
            description: 'Exact transcribed handwritten or printed test phrase as seen on the slip.',
          },
          confidence: {
            type: Type.STRING,
            description: 'One of: high, medium, low, unreadable.',
          },
          possibleShorthand: {
            type: Type.STRING,
            description:
              'Normalized common lab shorthand or full test name (e.g. CBC, LFT, KFT, Lipid Profile, TSH, Thyroid Profile, HbA1c, FBS, PPBS, RBS, Vitamin D, Vitamin B12, Ferritin, ESR, CRP, Urine R/M, Stool R/M, HIV, HBsAg, Widal, Dengue NS1, Malaria Antigen, Uric Acid, Calcium, Creatinine, SGPT, SGOT, PSA, Beta-hCG, Whole Abdomen Ultrasound, Chest X-Ray, ECG, 2D Echo, TMT, Total IgE), or empty string if unreadable.',
          },
        },
        required: ['rawText', 'confidence', 'possibleShorthand'],
      },
    },
  },
  required: [
    'isValidPrescription',
    'documentKind',
    'rejectionReason',
    'doctorName',
    'clinicName',
    'prescribedDateIso',
    'patientName',
    'overallClarity',
    'lines',
  ],
};

async function createServer() {
  const app = express();

  app.use(express.json({ limit: '25mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/prescription/analyze', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY?.trim();
      if (!apiKey) {
        return res.status(503).json({
          error: 'VISION_NOT_CONFIGURED',
          message: 'Prescription vision service is not configured.',
        });
      }

      const rawPages = req.body?.pages;
      if (!Array.isArray(rawPages) || rawPages.length === 0 || rawPages.length > MAX_PAGES) {
        return res.status(400).json({
          error: 'INVALID_PAGES',
          message: `Please provide between 1 and ${MAX_PAGES} prescription pages.`,
        });
      }

      const validatedPages: AnalyzePageInput[] = [];
      for (const page of rawPages) {
        if (!page || typeof page !== 'object') {
          return res.status(400).json({
            error: 'INVALID_PAGE_OBJECT',
            message: 'Invalid prescription page payload.',
          });
        }
        const mimeType = typeof page.mimeType === 'string' ? page.mimeType.trim().toLowerCase() : '';
        const dataBase64 = typeof page.dataBase64 === 'string' ? page.dataBase64.trim() : '';

        if (!ALLOWED_MIME_TYPES.has(mimeType)) {
          return res.status(400).json({
            error: 'UNSUPPORTED_MIME_TYPE',
            message: 'Only JPG, PNG, WebP, or PDF pages are supported.',
          });
        }

        if (
          dataBase64.length < 16 ||
          dataBase64.length > MAX_BASE64_CHARS_PER_PAGE ||
          !/^[A-Za-z0-9+/=]+$/.test(dataBase64)
        ) {
          return res.status(400).json({
            error: 'INVALID_BASE64_DATA',
            message: 'Uploaded page data is invalid or exceeds size limit.',
          });
        }

        validatedPages.push({ mimeType, dataBase64 });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const contentsParts: Array<
        { text: string } | { inlineData: { mimeType: string; data: string } }
      > = [
        {
          text: [
            'You are reading an Indian outpatient doctor prescription or lab test advice slip.',
            'Carefully inspect every uploaded page and return structured JSON matching the schema.',
            'Strict rules:',
            '1. First check whether the document is a genuine medical prescription or lab advice slip. If it is a selfie, blank wall, scenery, food photo, random screenshot, or clearly unrelated image, set isValidPrescription=false and documentKind accordingly.',
            '2. Extract doctorName, clinicName, patientName, and prescribedDateIso (YYYY-MM-DD) ONLY if visible on the page. Leave empty string if absent.',
            '3. Extract ONLY advised diagnostic tests, blood panels, urine/stool tests, allergy panels, or radiology/cardiac scans/genetics tests.',
            '4. Ignore prescribed medicines (tablets, capsules, syrups, ointments, dosages like OD/BD/TDS).',
            '5. NEVER invent tests that are not written on the image.',
            '6. If handwriting for a test line is hard to read, keep rawText faithful, set confidence to "low" or "unreadable", and provide best possibleShorthand if recognizable.',
          ].join('\n'),
        },
        ...validatedPages.map((p) => ({
          inlineData: {
            mimeType: p.mimeType,
            data: p.dataBase64,
          },
        })),
      ];

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: contentsParts,
        config: {
          responseMimeType: 'application/json',
          responseSchema: PRESCRIPTION_ANALYSIS_SCHEMA,
        },
      });

      const rawText = response.text;
      if (!rawText) {
        return res.status(502).json({
          error: 'EMPTY_VISION_RESPONSE',
          message: 'Vision model returned an empty response.',
        });
      }

      const parsed = JSON.parse(rawText);
      return res.json(parsed);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Vision analysis failed';
      console.error('[api/prescription/analyze] error:', message);
      return res.status(502).json({
        error: 'VISION_ANALYSIS_FAILED',
        message: 'Could not read prescription image right now.',
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Srotas server listening on port ${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
