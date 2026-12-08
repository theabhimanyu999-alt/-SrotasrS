import dataService, { TestItem, PackageItem } from '../data/dataService';

export interface VisionExtractedLine {
  rawText: string;
  confidence: 'high' | 'medium' | 'low' | 'unreadable' | string;
  possibleShorthand?: string;
}

export interface VisionAnalysisResponse {
  isValidPrescription: boolean;
  documentKind: 'prescription' | 'lab_report' | 'selfie' | 'screenshot' | 'blank' | 'other' | string;
  rejectionReason: string;
  doctorName: string;
  clinicName: string;
  prescribedDateIso: string;
  patientName: string;
  overallClarity: 'good' | 'blurry' | 'glare' | 'dark' | 'unreadable' | string;
  lines: VisionExtractedLine[];
}

export type MatchedRowStatus = 'matched' | 'check_this';

export interface MatchedTestRow {
  rowId: string;
  writtenText: string;
  status: MatchedRowStatus;
  selectedTest: TestItem;
  alternatives?: [TestItem, TestItem];
  selectedAltIndex?: 0 | 1;
}

export interface UnavailableTestRow {
  rowId: string;
  writtenText: string;
  nearestTest: TestItem | null;
}

export interface PrescriptionMatchResult {
  rows: MatchedTestRow[];
  unavailable: UnavailableTestRow[];
  needsTeam: string[];
}

export interface SmartSavingMatch {
  pkg: PackageItem;
  separateSum: number;
  savingsAmount: number;
  coveredCount: number;
}

interface ShorthandEntry {
  patterns: RegExp[];
  testId: string;
  ambiguousWithId?: string;
}

/**
 * Exact Spec Section 5 shorthand mapping + Srotas v2.4 Allergy / Scan panels.
 */
const SHORTHAND_RULES: ShorthandEntry[] = [
  { patterns: [/\bcbc\b/i, /\bhemogram\b/i, /\bhaemogram\b/i, /complete\s+blood\s+count/i], testId: 'T001' },
  { patterns: [/\besr\b/i, /sedimentation/i], testId: 'T002' },
  { patterns: [/^\s*hb\s*$/i, /\bha?emoglobin\b/i], testId: 'T003' },
  { patterns: [/blood\s*group/i, /\babo\b/i, /\brh\b/i], testId: 'T004' },
  { patterns: [/\bpbs\b/i, /peripheral\s*(blood)?\s*smear/i], testId: 'T005' },
  { patterns: [/\bfbs\b/i, /fasting\s*(blood\s*)?(sugar|glucose)/i, /\bfbg\b/i], testId: 'T006' },
  { patterns: [/\bppbs\b/i, /\bpp\s*bs\b/i, /post\s*prandial/i, /\bpp2\b/i], testId: 'T007' },
  { patterns: [/\brbs\b/i, /random\s*(blood\s*)?(sugar|glucose)/i], testId: 'T008' },
  { patterns: [/\bhba1c\b/i, /\ba1c\b/i, /glycosylated/i], testId: 'T009' },
  { patterns: [/fasting\s*insulin/i, /\binsulin\s*f\b/i], testId: 'T010' },
  { patterns: [/^\s*tsh\s*$/i, /thyrotropin/i], testId: 'T011' },
  { patterns: [/\bft3\b/i, /free\s*t3/i], testId: 'T012' },
  { patterns: [/\bft4\b/i, /free\s*t4/i], testId: 'T013' },
  { patterns: [/\btft\b/i, /t3\s*[,/&+ ]*\s*t4\s*[,/&+ ]*\s*tsh/i, /thyroid\s*(profile|panel|function)/i], testId: 'T014' },
  { patterns: [/anti\s*-?\s*tpo/i], testId: 'T015' },
  { patterns: [/\blipid\b/i, /cholesterol\s*panel/i], testId: 'T016' },
  { patterns: [/hs\s*-?\s*crp/i, /cardiac\s*crp/i], testId: 'T021' },
  { patterns: [/\bhcy\b/i, /homocysteine/i], testId: 'T024' },
  { patterns: [/\blft\b/i, /liver\s*(profile|function|panel)/i], testId: 'T025' },
  { patterns: [/\bsgpt\b/i, /\balt\b/i], testId: 'T026' },
  { patterns: [/\bsgot\b/i, /\bast\b/i], testId: 'T027' },
  { patterns: [/\bbilirubin\b/i, /jaundice\s*test/i], testId: 'T028' },
  { patterns: [/\bggt\b/i], testId: 'T029' },
  { patterns: [/\balp\b/i, /alkaline\s*phosphatase/i], testId: 'T030' },
  { patterns: [/\balbumin\b/i], testId: 'T031' },
  { patterns: [/\bhbsag\b/i, /hep(atitis)?\s*b\s*s/i], testId: 'T032' },
  { patterns: [/anti\s*-?\s*hcv/i, /hep(atitis)?\s*c/i], testId: 'T033' },
  { patterns: [/\bkft\b/i, /\brft\b/i, /kidney\s*(function|panel|profile)/i, /renal\s*(function|panel)/i], testId: 'T034' },
  { patterns: [/\bcreatinine\b/i, /\bs\.?\s*creat\b/i], testId: 'T035' },
  { patterns: [/blood\s*urea/i, /\bbun\b/i, /^\s*urea\s*$/i], testId: 'T036' },
  { patterns: [/uric\s*acid/i], testId: 'T037' },
  { patterns: [/electrolyte/i, /na\s*\/?\s*k\b/i], testId: 'T038' },
  { patterns: [/urine\s*(r\/?m|routine|re|exam)/i, /urinalysis/i], testId: 'T039' },
  { patterns: [/microalbumin/i, /urine\s*acr/i], testId: 'T040' },
  { patterns: [/vit(amin)?\.?\s*d\b/i, /25\s*-?\s*oh/i, /cholecalciferol/i], testId: 'T041' },
  { patterns: [/vit(amin)?\.?\s*b\s*-?\s*12\b/i, /cobalamin/i], testId: 'T042' },
  { patterns: [/\bfolate\b/i, /folic\s*acid/i, /vit(amin)?\.?\s*b9\b/i], testId: 'T043' },
  { patterns: [/\bcalcium\b/i, /\bs\.?\s*ca\b/i], testId: 'T044' },
  { patterns: [/phosphorus/i], testId: 'T045' },
  { patterns: [/magnesium/i], testId: 'T046' },
  { patterns: [/iron\s*(studies|profile|panel)/i, /\btibc\b/i], testId: 'T047' },
  { patterns: [/\bferritin\b/i], testId: 'T048' },
  { patterns: [/\bwidal\b/i], testId: 'T049' },
  { patterns: [/\bmp\b/i, /malaria/i], testId: 'T050' },
  { patterns: [/dengue\s*ns1/i, /\bns1\b/i], testId: 'T051' },
  { patterns: [/dengue\s*(igg|igm|serology)/i], testId: 'T052' },
  { patterns: [/chikungunya/i], testId: 'T053' },
  { patterns: [/^\s*crp\b/i, /c\s*-?\s*reactive\s*protein/i], testId: 'T054' },
  { patterns: [/urine\s*c\/?s/i, /urine\s*culture/i], testId: 'T055' },
  { patterns: [/stool\s*(r\/?m|routine|exam)/i], testId: 'T056' },
  { patterns: [/occult\s*blood/i, /\bfobt\b/i], testId: 'T057' },
  { patterns: [/h\.?\s*pylori/i], testId: 'T058' },
  { patterns: [/\bamylase\b/i], testId: 'T059' },
  { patterns: [/\blipase\b/i], testId: 'T060' },
  { patterns: [/testosterone\s*(total)?/i], testId: 'T061' },
  { patterns: [/\bfsh\b/i], testId: 'T062' },
  { patterns: [/\blh\b/i], testId: 'T063' },
  { patterns: [/prolactin/i, /\bprl\b/i], testId: 'T064' },
  { patterns: [/estradiol/i, /\be2\b/i], testId: 'T065' },
  { patterns: [/progesterone/i], testId: 'T066' },
  { patterns: [/\bamh\b/i], testId: 'T067' },
  { patterns: [/cortisol/i], testId: 'T068' },
  { patterns: [/beta\s*-?\s*hcg/i, /\bhcg\b/i], testId: 'T069' },
  { patterns: [/total\s*ige/i, /\bige\b/i], testId: 'T070' },
  { patterns: [/veg\s*(food)?\s*allerg/i, /vegetarian\s*food\s*allerg/i], testId: 'T071' },
  { patterns: [/non\s*-?\s*veg\s*(food)?\s*allerg/i], testId: 'T072' },
  { patterns: [/dust\s*(&|and)?\s*mite/i, /inhalant\s*allerg/i, /house\s*dust/i], testId: 'T073' },
  { patterns: [/grass\s*(pollen)?\s*allerg/i], testId: 'T074' },
  { patterns: [/mould|mold|yeast\s*allerg/i], testId: 'T075' },
  { patterns: [/pet\s*(dander)?\s*allerg/i, /animal\s*allerg/i], testId: 'T076' },
  { patterns: [/insect\s*allerg/i], testId: 'T077' },
  { patterns: [/drug\s*allerg/i, /medicine\s*allerg/i], testId: 'T078' },
  { patterns: [/food\s*intolerance/i, /\bigg\b.*food/i], testId: 'T079' },
  { patterns: [/tree\s*(&|and)?\s*weed/i, /weed\s*pollen/i], testId: 'T171' },
  { patterns: [/\bpsa\b/i], testId: 'T080' },
  { patterns: [/ca\s*-?\s*125/i], testId: 'T081' },
  { patterns: [/\bcea\b/i], testId: 'T082' },
  { patterns: [/\bafp\b/i], testId: 'T083' },
  { patterns: [/ra\s*factor/i, /rheumatoid/i], testId: 'T086' },
  { patterns: [/anti\s*-?\s*ccp/i], testId: 'T087' },
  { patterns: [/\bana\b/i, /antinuclear/i], testId: 'T088' },
  { patterns: [/\bhiv\b/i], testId: 'T090' },
  { patterns: [/\bvdrl\b/i, /\brpr\b/i], testId: 'T091' },
  { patterns: [/\bpt\s*\/?\s*inr\b/i, /\binr\b/i], testId: 'T092' },
  { patterns: [/d\s*-?\s*dimer/i], testId: 'T094' },
  { patterns: [/typhidot/i], testId: 'T100' },
  { patterns: [/pap\s*smear/i], testId: 'T126' },
  { patterns: [/chest\s*x\s*-?\s*ray/i, /\bcxr\b/i], testId: 'T127' },
  { patterns: [/abdomen\s*x\s*-?\s*ray/i], testId: 'T128' },
  { patterns: [/cervical\s*spine\s*x\s*-?\s*ray/i], testId: 'T129' },
  { patterns: [/lumbar\s*spine\s*x\s*-?\s*ray/i], testId: 'T130' },
  { patterns: [/knee\s*x\s*-?\s*ray/i], testId: 'T131' },
  { patterns: [/whole\s*abdomen\s*(usg|ultrasound)/i, /usg\s*(w\/?a|abdomen)/i], testId: 'T133' },
  { patterns: [/pelvis\s*(usg|ultrasound)/i, /usg\s*pelvis/i], testId: 'T134' },
  { patterns: [/kub\s*(usg|ultrasound)/i, /usg\s*kub/i], testId: 'T135' },
  { patterns: [/thyroid\s*(usg|ultrasound)/i, /neck\s*(usg|ultrasound)/i], testId: 'T136' },
  { patterns: [/\becg\b/i, /\bekg\b/i], testId: 'T157' },
  { patterns: [/2\s*d\s*echo/i, /echocardiog/i], testId: 'T158' },
  { patterns: [/\btmt\b/i, /treadmill/i], testId: 'T159' },
  { patterns: [/\bpft\b/i, /spirometry/i], testId: 'T160' },
  { patterns: [/\bdexa\b/i], testId: 'T162' },
  { patterns: [/mammogra/i], testId: 'T163' },
  { patterns: [/pet\s*-?\s*ct/i], testId: 'T164' },

  // Multi-match / ambiguous shorthands (trigger "Check this" 2-choice rows)
  { patterns: [/\busg\b/i, /ultrasound/i], testId: 'T133', ambiguousWithId: 'T135' },
  { patterns: [/x\s*-?\s*ray/i], testId: 'T127', ambiguousWithId: 'T131' },
  { patterns: [/^\s*thyroid\s*$/i], testId: 'T011', ambiguousWithId: 'T014' },
  { patterns: [/^\s*sugar\s*$/i, /blood\s*sugar/i], testId: 'T006', ambiguousWithId: 'T009' },
  { patterns: [/^\s*dengue\s*$/i], testId: 'T051', ambiguousWithId: 'T052' },
  { patterns: [/^\s*allergy\s*(test|panel)?\s*$/i], testId: 'T070', ambiguousWithId: 'T073' },
  { patterns: [/\bfood\s*allerg/i], testId: 'T071', ambiguousWithId: 'T072' },
  { patterns: [/\bpollen\s*allerg/i], testId: 'T074', ambiguousWithId: 'T171' },
];

/**
 * Known real-world medical diagnostics we explicitly surface as "Not available"
 * paired with our nearest available live catalogue test ID.
 */
const UNAVAILABLE_KNOWN_TESTS: Array<{ pattern: RegExp; nearestTestId: string }> = [
  { pattern: /vit(amin)?\.?\s*[aeck]\b/i, nearestTestId: 'T041' },
  { pattern: /holter/i, nearestTestId: 'T157' },
  { pattern: /\bemg\b|electromyog/i, nearestTestId: 'T161' },
  { pattern: /colonoscopy|endoscopy/i, nearestTestId: 'T058' },
  { pattern: /bone\s*marrow/i, nearestTestId: 'T005' },
  { pattern: /sleep\s*study|polysomnog/i, nearestTestId: 'T160' },
  { pattern: /pet\s*-?\s*psma/i, nearestTestId: 'T164' },
  { pattern: /vit\s*b\s*complex/i, nearestTestId: 'T042' },
];

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[()[\]{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function findDirectOrFuzzyTest(
  rawInput: string,
  liveTests: TestItem[],
  byId: Map<string, TestItem>
): { primary: TestItem; secondary?: TestItem; isAmbiguous: boolean } | null {
  const candidates = [rawInput].map(normalizeText).filter(Boolean);
  if (candidates.length === 0) return null;

  for (const text of candidates) {
    // 1. Shorthand rule check
    for (const rule of SHORTHAND_RULES) {
      if (rule.patterns.some((rx) => rx.test(text))) {
        const primary = byId.get(rule.testId);
        if (primary) {
          const secondary = rule.ambiguousWithId ? byId.get(rule.ambiguousWithId) : undefined;
          return {
            primary,
            secondary,
            isAmbiguous: Boolean(secondary),
          };
        }
      }
    }

    // 2. Exact name or alsoKnownAs match
    for (const test of liveTests) {
      const nName = normalizeText(test.name);
      if (nName === text) {
        return { primary: test, isAmbiguous: false };
      }
      if ((test.alsoKnownAs || []).some((a) => normalizeText(a) === text)) {
        return { primary: test, isAmbiguous: false };
      }
    }

    // 3. Partial token containment match (avoid very short 1-2 char tokens)
    if (text.length >= 4) {
      const scored = liveTests
        .map((test) => {
          const nName = normalizeText(test.name);
          const akaNorms = (test.alsoKnownAs || []).map(normalizeText);
          let score = 0;
          if (nName.includes(text)) score += 3;
          if (akaNorms.some((a) => a.includes(text))) score += 2.5;
          const words = text.split(' ').filter((w) => w.length >= 3);
          const wordHits = words.filter(
            (w) => nName.includes(w) || akaNorms.some((a) => a.includes(w))
          ).length;
          if (words.length > 0) {
            score += (wordHits / words.length) * 2;
          }
          return { test, score };
        })
        .filter((s) => s.score >= 2.0)
        .sort((a, b) => b.score - a.score);

      if (scored.length >= 2 && scored[0].score - scored[1].score < 0.6) {
        return {
          primary: scored[0].test,
          secondary: scored[1].test,
          isAmbiguous: true,
        };
      }
      if (scored.length >= 1) {
        return {
          primary: scored[0].test,
          isAmbiguous: scored[0].score < 2.5,
          secondary: scored.length >= 2 ? scored[1].test : undefined,
        };
      }
    }
  }

  return null;
}

function findNearestBackupTest(rawText: string, liveTests: TestItem[], byId: Map<string, TestItem>): TestItem | null {
  const norm = normalizeText(rawText);
  const tokens = norm.split(' ').filter((t) => t.length >= 3);
  for (const t of liveTests) {
    const hay = normalizeText(`${t.name} ${(t.alsoKnownAs || []).join(' ')} ${t.category}`);
    if (tokens.some((tok) => hay.includes(tok))) {
      return t;
    }
  }
  return byId.get('T001') || liveTests[0] || null;
}

/**
 * Matches vision-extracted lines strictly against live srotas_catalogue.json v2.4 tests.
 * Never invents tests. Low confidence -> "Check this"; known unoffered -> "Not available";
 * unrecognized -> "Needs our team".
 */
export function matchExtractedLinesToCatalogue(
  lines: VisionExtractedLine[]
): PrescriptionMatchResult {
  const liveTests = dataService.getLiveTests();
  const byId = new Map<string, TestItem>(liveTests.map((t) => [t.id, t]));
  const rows: MatchedTestRow[] = [];
  const unavailable: UnavailableTestRow[] = [];
  const needsTeam: string[] = [];
  const seenTestIds = new Set<string>();

  lines.forEach((line, idx) => {
    const rawText = (line.rawText || '').trim();
    const shorthand = (line.possibleShorthand || '').trim();
    if (!rawText && !shorthand) return;

    if (line.confidence === 'unreadable') {
      needsTeam.push(rawText || shorthand);
      return;
    }

    // Check if it is a known medical test Srotas doesn't carry before fuzzy matching
    const knownUnavailable = UNAVAILABLE_KNOWN_TESTS.find(
      (u) => u.pattern.test(rawText) || (shorthand && u.pattern.test(shorthand))
    );
    if (knownUnavailable) {
      unavailable.push({
        rowId: `rx-unavail-${idx}`,
        writtenText: rawText || shorthand,
        nearestTest: byId.get(knownUnavailable.nearestTestId) || null,
      });
      return;
    }

    // Try shorthand first, then rawText
    const hit =
      (shorthand ? findDirectOrFuzzyTest(shorthand, liveTests, byId) : null) ||
      (rawText ? findDirectOrFuzzyTest(rawText, liveTests, byId) : null);

    if (hit) {
      const needsCheck =
        line.confidence === 'low' ||
        hit.isAmbiguous;

      if (!needsCheck && seenTestIds.has(hit.primary.id)) {
        return;
      }

      if (!needsCheck) {
        seenTestIds.add(hit.primary.id);
        rows.push({
          rowId: `rx-row-${idx}-${hit.primary.id}`,
          writtenText: rawText || shorthand,
          status: 'matched',
          selectedTest: hit.primary,
        });
      } else {
        const alt2 =
          hit.secondary && hit.secondary.id !== hit.primary.id
            ? hit.secondary
            : findNearestBackupTest(shorthand || rawText, liveTests.filter((t) => t.id !== hit.primary.id), byId) ||
              hit.primary;
        rows.push({
          rowId: `rx-row-${idx}-${hit.primary.id}`,
          writtenText: rawText || shorthand,
          status: 'check_this',
          selectedTest: hit.primary,
          alternatives: [hit.primary, alt2],
          selectedAltIndex: 0,
        });
      }
      return;
    }

    // Unmatched -> "Needs our team"
    needsTeam.push(rawText || shorthand);
  });

  return { rows, unavailable, needsTeam };
}

/**
 * Resolves preloaded clinic visit tests directly into S4 matched rows.
 */
export function buildMatchedRowsFromClinicVisit(
  tests: Array<{ id: string; name: string }>
): PrescriptionMatchResult {
  const liveTests = dataService.getLiveTests();
  const byId = new Map<string, TestItem>(liveTests.map((t) => [t.id, t]));
  const rows: MatchedTestRow[] = [];
  const needsTeam: string[] = [];

  tests.forEach((adv, idx) => {
    const slugMap: Record<string, string> = {
      hba1c: 'T009',
      'lipid-profile': 'T016',
      cbc: 'T001',
      thyroid: 'T014',
    };
    const directId = slugMap[adv.id.toLowerCase()] || adv.id;
    const directTest = byId.get(directId);
    if (directTest) {
      rows.push({
        rowId: `clinic-row-${idx}-${directTest.id}`,
        writtenText: adv.name,
        status: 'matched',
        selectedTest: directTest,
      });
      return;
    }
    const fuzzy = findDirectOrFuzzyTest(adv.name, liveTests, byId);
    if (fuzzy) {
      rows.push({
        rowId: `clinic-row-${idx}-${fuzzy.primary.id}`,
        writtenText: adv.name,
        status: 'matched',
        selectedTest: fuzzy.primary,
      });
    } else {
      needsTeam.push(adv.name);
    }
  });

  return { rows, unavailable: [], needsTeam };
}

/**
 * Smart Saving Rule (Spec S4 & Prompt #3):
 * Show ONLY when a live consumer package covers EVERY matched test ID
 * AND pkg.price < sum(matchedTests.price). Otherwise return null (hidden).
 */
export function findSmartSavingPackage(selectedTests: TestItem[]): SmartSavingMatch | null {
  if (selectedTests.length === 0) return null;
  const uniqueIds = Array.from(new Set(selectedTests.map((t) => t.id)));
  const separateSum = selectedTests.reduce((acc, t) => acc + t.price, 0);
  if (separateSum <= 0) return null;

  const livePackages = dataService.getLivePackages();
  let best: SmartSavingMatch | null = null;

  for (const pkg of livePackages) {
    if (!Array.isArray(pkg.testIds) || pkg.testIds.length === 0) continue;
    const coversAll = uniqueIds.every((id) => pkg.testIds.includes(id));
    if (!coversAll) continue;
    if (pkg.price >= separateSum) continue;

    const savingsAmount = separateSum - pkg.price;
    if (
      !best ||
      savingsAmount > best.savingsAmount ||
      (savingsAmount === best.savingsAmount && pkg.price < best.pkg.price)
    ) {
      best = {
        pkg,
        separateSum,
        savingsAmount,
        coveredCount: uniqueIds.length,
      };
    }
  }

  return best;
}

/**
 * Date helpers: check whether prescription date is older than maxMonths (default 6 months).
 */
export function isPrescriptionOlderThanMonths(
  dateStr: string | undefined,
  maxMonths: number
): { isOld: boolean; parsedDate: Date | null } {
  if (!dateStr || !dateStr.trim()) return { isOld: false, parsedDate: null };
  const cleaned = dateStr.trim();
  let parsed: Date | null = null;

  // Handle ISO YYYY-MM-DD
  if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(cleaned)) {
    const [y, m, d] = cleaned.split('-').map(Number);
    parsed = new Date(y, m - 1, d);
  } else if (/^\d{1,2}[/-]\d{1,2}[/-]\d{2,4}$/.test(cleaned)) {
    const parts = cleaned.split(/[/-]/).map(Number);
    const year = parts[2] < 100 ? 2000 + parts[2] : parts[2];
    parsed = new Date(year, parts[1] - 1, parts[0]);
  } else {
    const t = Date.parse(cleaned);
    if (!Number.isNaN(t)) parsed = new Date(t);
  }

  if (!parsed || Number.isNaN(parsed.getTime())) {
    return { isOld: false, parsedDate: null };
  }

  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - maxMonths);
  return {
    isOld: parsed.getTime() < cutoff.getTime(),
    parsedDate: parsed,
  };
}

export function doesPatientNameMismatch(
  detectedName: string | undefined,
  memberName: string | undefined
): boolean {
  if (!detectedName || !memberName) return false;
  const clean = (s: string) =>
    s
      .toLowerCase()
      .replace(/\b(mr|mrs|ms|miss|dr|master|baby|shri|smt|km)\.?\b/g, ' ')
      .replace(/[^a-z\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  const a = clean(detectedName);
  const b = clean(memberName);
  if (!a || !b) return false;
  if (a === b || a.includes(b) || b.includes(a)) return false;
  const aTokens = a.split(' ').filter((t) => t.length >= 2);
  const bTokens = b.split(' ').filter((t) => t.length >= 2);
  if (aTokens.length === 0 || bTokens.length === 0) return false;
  return !aTokens.some((tok) => bTokens.includes(tok));
}

export function computeAgeYears(dob: string | undefined): number | null {
  if (!dob) return null;
  const parsed = Date.parse(dob);
  if (Number.isNaN(parsed)) return null;
  const birth = new Date(parsed);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }
  return age;
}

export function isMemberMinor(dob: string | undefined, cutoffYears = 18): boolean {
  const age = computeAgeYears(dob);
  return age !== null && age >= 0 && age < cutoffYears;
}

export function findDuplicateBookedOrder(
  testNames: string[],
  orders: Array<{ id: string; date?: string; items: string[]; status?: string }>
): { orderId: string; date: string } | null {
  if (testNames.length === 0) return null;
  const targetNorms = new Set(testNames.map((n) => normalizeText(n)));
  for (const ord of orders) {
    if (ord.status === 'cancelled') continue;
    const ordNorms = (ord.items || []).map((n) => normalizeText(n));
    const hits = ordNorms.filter((n) => targetNorms.has(n)).length;
    if (hits > 0 && hits >= Math.min(targetNorms.size, 2)) {
      return {
        orderId: ord.id,
        date: ord.date || 'recently',
      };
    }
  }
  return null;
}

// =========================================================================
// BROWSER IMAGE QUALITY, CROP, ROTATE, DOCUMENT MODE & COMPRESSION HELPERS
// =========================================================================

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read file'));
      }
    };
    reader.onerror = () => reject(reader.error || new Error('File read failed'));
    reader.readAsDataURL(file);
  });
}

export function dataUrlByteLength(dataUrl: string): number {
  const base64 = dataUrl.split(',')[1] || '';
  return Math.floor((base64.length * 3) / 4);
}

export function formatBytesReadable(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function splitDataUrl(dataUrl: string): { mimeType: string; dataBase64: string } {
  const match = /^data:([^;]+);base64,(.+)$/.exec(dataUrl);
  if (!match) {
    return { mimeType: 'image/jpeg', dataBase64: '' };
  }
  return { mimeType: match[1].toLowerCase(), dataBase64: match[2] };
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image load failed'));
    img.src = src;
  });
}

/**
 * Evaluates frame brightness, glare highlights and edge sharpness on an image data URL.
 */
export async function analyzeImageQuality(dataUrl: string): Promise<{
  clarity: 'good' | 'blurry' | 'dark' | 'glare';
  brightness: number;
  sharpness: number;
}> {
  if (!dataUrl.startsWith('data:image/')) {
    return { clarity: 'good', brightness: 140, sharpness: 40 };
  }
  try {
    const img = await loadImageElement(dataUrl);
    const w = 160;
    const h = Math.max(80, Math.round((img.height / Math.max(1, img.width)) * w));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return { clarity: 'good', brightness: 140, sharpness: 40 };
    ctx.drawImage(img, 0, 0, w, h);
    const { data } = ctx.getImageData(0, 0, w, h);

    const gray = new Float32Array(w * h);
    let lumSum = 0;
    let brightPixels = 0;
    for (let i = 0; i < w * h; i += 1) {
      const idx = i * 4;
      const g = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
      gray[i] = g;
      lumSum += g;
      if (g > 246) brightPixels += 1;
    }

    const avgBrightness = lumSum / (w * h);
    const glareRatio = brightPixels / (w * h);

    // Simple gradient energy for sharpness
    let gradSum = 0;
    let gradCount = 0;
    for (let y = 1; y < h - 1; y += 2) {
      for (let x = 1; x < w - 1; x += 2) {
        const c = gray[y * w + x];
        const dx = Math.abs(c - gray[y * w + x + 1]);
        const dy = Math.abs(c - gray[(y + 1) * w + x]);
        gradSum += dx + dy;
        gradCount += 1;
      }
    }
    const sharpness = gradCount > 0 ? gradSum / gradCount : 25;

    if (avgBrightness < 46) return { clarity: 'dark', brightness: avgBrightness, sharpness };
    if (glareRatio > 0.36 && avgBrightness > 215) {
      return { clarity: 'glare', brightness: avgBrightness, sharpness };
    }
    if (sharpness < 7.5) return { clarity: 'blurry', brightness: avgBrightness, sharpness };
    return { clarity: 'good', brightness: avgBrightness, sharpness };
  } catch {
    return { clarity: 'good', brightness: 140, sharpness: 40 };
  }
}

export interface PageEditOptions {
  rotationDeg?: number;
  crop?: { top: number; right: number; bottom: number; left: number }; // inset % 0..0.35
  documentMode?: boolean;
  maxBytes?: number;
}

/**
 * Applies corner-inset crop, rotation, high-contrast document filter ("Make it clearer"),
 * and silent JPEG compression when file exceeds maxBytes (default 5 MB).
 */
export async function processPageImage(
  sourceDataUrl: string,
  options: PageEditOptions = {}
): Promise<string> {
  if (!sourceDataUrl.startsWith('data:image/')) {
    return sourceDataUrl;
  }

  const maxBytes = options.maxBytes ?? 5 * 1024 * 1024;
  const img = await loadImageElement(sourceDataUrl);

  const crop = options.crop ?? { top: 0, right: 0, bottom: 0, left: 0 };
  const sx = Math.round(img.width * Math.max(0, Math.min(0.4, crop.left)));
  const sy = Math.round(img.height * Math.max(0, Math.min(0.4, crop.top)));
  const sw = Math.max(40, Math.round(img.width * (1 - Math.max(0, Math.min(0.4, crop.left)) - Math.max(0, Math.min(0.4, crop.right)))));
  const sh = Math.max(40, Math.round(img.height * (1 - Math.max(0, Math.min(0.4, crop.top)) - Math.max(0, Math.min(0.4, crop.bottom)))));

  const rot = ((options.rotationDeg || 0) % 360 + 360) % 360;
  const swapDims = rot === 90 || rot === 270;

  // Limit max dimension cleanly so vision inference & memory stay crisp and fast
  const maxDim = 1800;
  const scale = Math.min(1, maxDim / Math.max(sw, sh));
  const dw = Math.round(sw * scale);
  const dh = Math.round(sh * scale);

  const canvas = document.createElement('canvas');
  canvas.width = swapDims ? dh : dw;
  canvas.height = swapDims ? dw : dh;

  const ctx = canvas.getContext('2d');
  if (!ctx) return sourceDataUrl;

  if (options.documentMode) {
    ctx.filter = 'grayscale(100%) contrast(155%) brightness(108%)';
  }

  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((rot * Math.PI) / 180);
  ctx.drawImage(img, sx, sy, sw, sh, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();

  let quality = 0.88;
  let output = canvas.toDataURL('image/jpeg', quality);
  while (dataUrlByteLength(output) > maxBytes && quality > 0.45) {
    quality -= 0.12;
    output = canvas.toDataURL('image/jpeg', quality);
  }
  return output;
}
