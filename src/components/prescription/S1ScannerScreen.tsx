import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  ArrowLeft,
  Camera,
  Image as ImageIcon,
  Zap,
  ZapOff,
  Check,
  Settings,
  RefreshCw,
  FileUp,
} from 'lucide-react';
import { useApp } from '../../state/AppContext';
import prescriptionConfig from '../../config/prescription';
import {
  analyzeImageQuality,
  processPageImage,
  dataUrlByteLength,
  readFileAsDataUrl,
} from '../../utils/prescriptionMatcher';
import type { RxPageDraft } from './types';

interface S1ScannerScreenProps {
  existingCount: number;
  onBack: () => void;
  onCapturedPages: (pages: RxPageDraft[]) => void;
}

type LiveHintKey = 'align' | 'closer' | 'dark' | 'glare' | 'steady' | 'captured';

export const S1ScannerScreen: React.FC<S1ScannerScreenProps> = ({
  existingCount,
  onBack,
  onCapturedPages,
}) => {
  const { strings } = useApp();
  const t = strings.rxFlow.s1;

  const videoRef = useRef<HTMLVideoElement>(null);
  const sampleCanvasRef = useRef<HTMLCanvasElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const prevLumaRef = useRef<Float32Array | null>(null);
  const steadyFramesRef = useRef<number>(0);

  const [captured, setCaptured] = useState<RxPageDraft[]>([]);
  const [cameraState, setCameraState] = useState<'starting' | 'active' | 'denied'>('starting');
  const [showSettingsHint, setShowSettingsHint] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);
  const [autoCapture, setAutoCapture] = useState(true);
  const [edgeDetected, setEdgeDetected] = useState(false);
  const [liveHint, setLiveHint] = useState<LiveHintKey>('align');

  const currentCount = existingCount + captured.length;
  const canAddMore = currentCount < prescriptionConfig.maxPages;

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const startCamera = useCallback(async () => {
    setCameraState('starting');
    setShowSettingsHint(false);
    stopStream();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraState('denied');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1600 },
          height: { ideal: 2100 },
        },
        audio: false,
      });
      streamRef.current = stream;
      const track = stream.getVideoTracks()[0];
      if (track && typeof track.getCapabilities === 'function') {
        const caps = track.getCapabilities() as { torch?: boolean };
        setTorchSupported(Boolean(caps?.torch));
      }
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }
      setCameraState('active');
    } catch {
      setCameraState('denied');
    }
  }, [stopStream]);

  useEffect(() => {
    startCamera();
    return () => {
      stopStream();
    };
  }, [startCamera, stopStream]);

  const toggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()?.[0];
    if (!track || !torchSupported) return;
    const next = !torchOn;
    try {
      await track.applyConstraints({
        advanced: [{ torch: next } as MediaTrackConstraintSet],
      });
      setTorchOn(next);
    } catch {
      setTorchSupported(false);
    }
  };

  const captureCurrentFrame = useCallback(
    async (triggerAutoDone = false) => {
      if (!canAddMore || !videoRef.current || cameraState !== 'active') return;
      const video = videoRef.current;
      const vw = video.videoWidth || 1080;
      const vh = video.videoHeight || 1440;

      const capCanvas = document.createElement('canvas');
      capCanvas.width = vw;
      capCanvas.height = vh;
      const ctx = capCanvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(video, 0, 0, vw, vh);

      const rawUrl = capCanvas.toDataURL('image/jpeg', 0.92);
      const processedUrl = await processPageImage(rawUrl, {
        crop: { top: 0.04, right: 0.04, bottom: 0.04, left: 0.04 },
        maxBytes: prescriptionConfig.compressThresholdBytes,
      });
      const quality = await analyzeImageQuality(processedUrl);

      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(25);
      }
      setLiveHint('captured');
      steadyFramesRef.current = 0;

      const newDraft: RxPageDraft = {
        id: `cam-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: `Scan_Page_${currentCount + 1}.jpg`,
        source: 'camera',
        originalDataUrl: rawUrl,
        processedDataUrl: processedUrl,
        mimeType: 'image/jpeg',
        sizeBytes: dataUrlByteLength(processedUrl),
        wasCompressed:
          dataUrlByteLength(rawUrl) > prescriptionConfig.compressThresholdBytes,
        clarity: quality.clarity,
        rotationDeg: 0,
        documentMode: false,
        crop: { top: 0.04, right: 0.04, bottom: 0.04, left: 0.04 },
      };

      setCaptured((prev) => {
        const nextList = [...prev, newDraft];
        if (
          triggerAutoDone &&
          existingCount + nextList.length >= prescriptionConfig.maxPages
        ) {
          setTimeout(() => {
            stopStream();
            onCapturedPages(nextList);
          }, 350);
        }
        return nextList;
      });
    },
    [canAddMore, cameraState, currentCount, existingCount, onCapturedPages, stopStream]
  );

  // Live brightness / glare / edge / motion sampling every 450ms
  useEffect(() => {
    if (cameraState !== 'active') return;
    const interval = setInterval(() => {
      const video = videoRef.current;
      const canvas = sampleCanvasRef.current;
      if (!video || !canvas || video.readyState < 2) return;

      const w = 80;
      const h = 100;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.drawImage(video, 0, 0, w, h);
      const imgData = ctx.getImageData(0, 0, w, h).data;
      const currLuma = new Float32Array(w * h);

      let sum = 0;
      let brightCount = 0;
      let edgeEnergy = 0;
      for (let i = 0; i < w * h; i += 1) {
        const idx = i * 4;
        const l = 0.299 * imgData[idx] + 0.587 * imgData[idx + 1] + 0.114 * imgData[idx + 2];
        currLuma[i] = l;
        sum += l;
        if (l > 245) brightCount += 1;
        if (i > 0 && Math.abs(l - currLuma[i - 1]) > 18) edgeEnergy += 1;
      }

      const avg = sum / (w * h);
      const glareRatio = brightCount / (w * h);
      const hasDocEdges = edgeEnergy > 140;
      setEdgeDetected(hasDocEdges);

      let motion = 999;
      if (prevLumaRef.current && prevLumaRef.current.length === currLuma.length) {
        let diffSum = 0;
        for (let i = 0; i < currLuma.length; i += 2) {
          diffSum += Math.abs(currLuma[i] - prevLumaRef.current[i]);
        }
        motion = diffSum / (currLuma.length / 2);
      }
      prevLumaRef.current = currLuma;

      if (avg < 48) {
        setLiveHint('dark');
        steadyFramesRef.current = 0;
      } else if (glareRatio > 0.35 && avg > 210) {
        setLiveHint('glare');
        steadyFramesRef.current = 0;
      } else if (!hasDocEdges) {
        setLiveHint('closer');
        steadyFramesRef.current = 0;
      } else if (motion > 7.5) {
        setLiveHint('steady');
        steadyFramesRef.current = 0;
      } else {
        steadyFramesRef.current += 1;
        if (autoCapture && canAddMore && steadyFramesRef.current >= 4 && captured.length === 0) {
          captureCurrentFrame(true);
        } else {
          setLiveHint('align');
        }
      }
    }, 450);

    return () => clearInterval(interval);
  }, [cameraState, autoCapture, canAddMore, captured.length, captureCurrentFrame]);

  const handleGallerySelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const remaining = Math.max(0, prescriptionConfig.maxPages - currentCount);
    const chosen = Array.from(fileList).slice(0, remaining);
    const created: RxPageDraft[] = [];

    for (let i = 0; i < chosen.length; i += 1) {
      const f = chosen[i];
      const mime = f.type || (f.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg');
      const isImg = mime.startsWith('image/');
      const rawUrl = await readFileAsDataUrl(f);
      const processedUrl = isImg
        ? await processPageImage(rawUrl, {
            crop: { top: 0.03, right: 0.03, bottom: 0.03, left: 0.03 },
            maxBytes: prescriptionConfig.compressThresholdBytes,
          })
        : rawUrl;
      const quality = isImg ? await analyzeImageQuality(processedUrl) : { clarity: 'good' as const };
      created.push({
        id: `gal-${Date.now()}-${i}`,
        name: f.name || `Page_${currentCount + i + 1}.jpg`,
        source: mime === 'application/pdf' ? 'pdf' : 'gallery',
        originalDataUrl: rawUrl,
        processedDataUrl: processedUrl,
        mimeType: isImg ? 'image/jpeg' : 'application/pdf',
        sizeBytes: dataUrlByteLength(processedUrl),
        wasCompressed: dataUrlByteLength(rawUrl) > prescriptionConfig.compressThresholdBytes,
        clarity: quality.clarity,
        rotationDeg: 0,
        documentMode: false,
        crop: { top: 0.03, right: 0.03, bottom: 0.03, left: 0.03 },
      });
    }

    if (created.length > 0) {
      stopStream();
      onCapturedPages([...captured, ...created]);
    }
    if (galleryInputRef.current) galleryInputRef.current.value = '';
  };

  const hintText =
    liveHint === 'dark'
      ? t.hintTooDark
      : liveHint === 'glare'
      ? t.hintGlare
      : liveHint === 'closer'
      ? t.hintMoveCloser
      : liveHint === 'steady'
      ? t.hintHoldSteady
      : liveHint === 'captured'
      ? t.hintCaptured
      : t.hintAlign;

  const displayPageNum = Math.min(
    prescriptionConfig.maxPages,
    currentCount + (captured.length === 0 ? 1 : 0)
  );

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center bg-[#09151C] text-white">
      <div className="w-full max-w-[430px] h-full flex flex-col relative overflow-hidden">
        {/* Top Overlay Header */}
        <div className="relative z-20 flex items-center justify-between px-4 pt-4 pb-3 bg-gradient-to-b from-black/75 to-transparent">
          <button
            type="button"
            onClick={() => {
              stopStream();
              onBack();
            }}
            aria-label={strings.rxFlow.back}
            className="w-11 h-11 rounded-full bg-white/15 backdrop-blur-xs flex items-center justify-center text-white cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="text-center">
            <div className="text-[13.5px] font-extrabold font-heading">{t.title}</div>
            <div className="text-[11px] font-bold text-[#80EE98]">
              {t.pageCounter
                .replace('{current}', String(displayPageNum))
                .replace('{max}', String(prescriptionConfig.maxPages))}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {cameraState === 'active' && (
              <button
                type="button"
                onClick={() => setAutoCapture((v) => !v)}
                className={`h-9 px-2.5 rounded-full text-[11px] font-extrabold border cursor-pointer ${
                  autoCapture
                    ? 'bg-[#1E9E6A]/90 border-[#80EE98] text-white'
                    : 'bg-white/15 border-white/25 text-white/80'
                }`}
              >
                {t.autoCaptureOn}
              </button>
            )}
            <button
              type="button"
              onClick={toggleTorch}
              disabled={!torchSupported}
              aria-label={torchOn ? t.torchOff : t.torchOn}
              className={`w-10 h-10 rounded-full flex items-center justify-center cursor-pointer ${
                torchSupported ? 'bg-white/15 text-white' : 'bg-white/8 text-white/35'
              }`}
            >
              {torchOn ? <Zap className="w-4 h-4 text-[#80EE98]" /> : <ZapOff className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Camera Viewfinder OR Permission Denied Screen */}
        <div className="flex-1 relative flex items-center justify-center overflow-hidden px-5">
          {cameraState === 'denied' ? (
            <div className="w-full bg-white text-[#213A58] rounded-[28px] p-6 shadow-2xl flex flex-col items-center text-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center">
                <Camera className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-[17px] font-extrabold font-heading">
                  {t.cameraUnavailableTitle}
                </h3>
                <p className="text-[13px] text-[#5B7186] mt-1.5 leading-relaxed">
                  {t.cameraUnavailableBody}
                </p>
              </div>

              {showSettingsHint && (
                <div className="w-full p-3 rounded-xl bg-[#EAF6F6] text-[#0C6478] text-[12px] font-semibold leading-snug text-left">
                  {t.settingsHint}
                </div>
              )}

              <div className="w-full flex flex-col gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  className="w-full min-h-[48px] rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white font-extrabold text-[13.5px] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <FileUp className="w-4 h-4" />
                  <span>{t.chooseFromGallery}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowSettingsHint((v) => !v)}
                  className="w-full min-h-[46px] rounded-full bg-[#F4FAFA] border border-[#0C6478]/20 text-[#0C6478] font-bold text-[13px] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Settings className="w-4 h-4" />
                  <span>{t.openSettings}</span>
                </button>

                <button
                  type="button"
                  onClick={startCamera}
                  className="w-full min-h-[44px] rounded-full text-[#5B7186] font-bold text-[12.5px] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{t.retryCamera}</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                playsInline
                muted
                className="absolute inset-0 w-full h-full object-cover"
              />
              <canvas ref={sampleCanvasRef} className="hidden" />

              {/* Document edge detection frame */}
              <div
                className={`relative z-10 w-full max-w-[320px] aspect-[3/4] rounded-2xl border-2 transition-colors pointer-events-none ${
                  liveHint === 'captured'
                    ? 'border-[#80EE98] bg-[#80EE98]/10'
                    : edgeDetected
                    ? 'border-[#80EE98]'
                    : 'border-white/75 border-dashed'
                }`}
              >
                {/* Crisp corner brackets */}
                <span className="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-[#80EE98] rounded-tl-xl" />
                <span className="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-[#80EE98] rounded-tr-xl" />
                <span className="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-[#80EE98] rounded-bl-xl" />
                <span className="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-[#80EE98] rounded-br-xl" />
              </div>

              {/* Live Hint Pill */}
              <div className="absolute bottom-4 inset-x-0 flex justify-center px-4 z-20">
                <div
                  className={`px-4 py-2 rounded-full text-[12.5px] font-extrabold shadow-lg backdrop-blur-md transition-colors ${
                    liveHint === 'dark' || liveHint === 'glare'
                      ? 'bg-amber-500 text-black'
                      : liveHint === 'captured'
                      ? 'bg-[#1E9E6A] text-white'
                      : 'bg-black/70 text-white'
                  }`}
                >
                  {hintText}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Bottom Capture Controls */}
        <div className="relative z-20 px-5 pt-4 pb-6 bg-black/80 flex items-center justify-between gap-3">
          {/* Gallery shortcut */}
          <button
            type="button"
            onClick={() => galleryInputRef.current?.click()}
            className="min-w-[68px] h-12 rounded-2xl bg-white/12 hover:bg-white/20 px-3 flex flex-col items-center justify-center gap-0.5 cursor-pointer"
          >
            <ImageIcon className="w-4 h-4 text-white" />
            <span className="text-[10.5px] font-bold">{t.galleryShortcut}</span>
          </button>

          <input
            ref={galleryInputRef}
            type="file"
            accept={
              prescriptionConfig.allowPdfAndWhatsAppUpload
                ? 'image/jpeg,image/png,image/webp,application/pdf'
                : 'image/jpeg,image/png,image/webp'
            }
            multiple
            onChange={handleGallerySelect}
            className="hidden"
          />

          {/* Shutter button */}
          <button
            type="button"
            onClick={() => captureCurrentFrame(false)}
            disabled={cameraState !== 'active' || !canAddMore}
            aria-label={t.captureBtn}
            className="w-16 h-16 rounded-full border-4 border-white flex items-center justify-center disabled:opacity-40 active:scale-95 transition-transform cursor-pointer"
          >
            <span className="w-12 h-12 rounded-full bg-white" />
          </button>

          {/* Proceed to Review chip */}
          <div className="min-w-[84px] flex justify-end">
            {captured.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  stopStream();
                  onCapturedPages(captured);
                }}
                className="h-12 px-4 rounded-2xl bg-[#1E9E6A] hover:bg-[#178358] text-white font-extrabold text-[12.5px] flex items-center gap-1.5 shadow-md cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{captured.length}</span>
              </button>
            ) : (
              <span className="text-[11px] text-white/55 font-semibold text-right">
                {currentCount}/{prescriptionConfig.maxPages}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default S1ScannerScreen;
