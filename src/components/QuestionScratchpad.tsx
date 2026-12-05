import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Eraser, PenTool, RotateCcw, StickyNote, Trash2 } from 'lucide-react';

interface QuestionScratchpadProps {
  questionId: string;
  questionLabel: string;
  savedOverlayData?: string;
  savedPadData?: string;
  onSaveOverlay: (questionId: string, dataUrl: string) => void;
  onSavePad: (questionId: string, dataUrl: string) => void;
  children: React.ReactNode;
}

const PEN_COLORS = [
  { id: 'dark', hex: '#1C1B1A', label: 'Siyah' },
  { id: 'blue', hex: '#1d4ed8', label: 'Mavi' },
  { id: 'red', hex: '#dc2626', label: 'Kırmızı' },
];

function useCanvasDrawer(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  savedData: string | undefined,
  questionId: string,
  penColor: string,
  isEraser: boolean,
  onSave: (questionId: string, dataUrl: string) => void
) {
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const historyRef = useRef<string[]>([]);

  const syncCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      const prevData = canvas.width > 0 && canvas.height > 0 ? canvas.toDataURL() : '';
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const src = savedData || prevData;
        if (src) {
          const img = new Image();
          img.onload = () => ctx.drawImage(img, 0, 0, rect.width, rect.height);
          img.src = src;
        }
      }
    }
  }, [canvasRef, savedData]);

  useEffect(() => {
    historyRef.current = savedData ? [savedData] : [];
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (rect.width > 0 && rect.height > 0) {
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);
      if (savedData) {
        const img = new Image();
        img.onload = () => ctx.drawImage(img, 0, 0, rect.width, rect.height);
        img.src = savedData;
      }
    }
  }, [questionId, canvasRef, savedData]);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    syncCanvasSize();
    const canvas = canvasRef.current;
    if (!canvas) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const pos = getPos(e);
    lastPointRef.current = pos;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.globalCompositeOperation = isEraser ? 'destination-out' : 'source-over';
    ctx.fillStyle = penColor;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, isEraser ? 9 : 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx || !lastPointRef.current) return;

    const pos = getPos(e);
    const pressure = e.pressure && e.pressure > 0 ? e.pressure : 0.5;
    ctx.save();
    ctx.globalCompositeOperation = isEraser ? 'destination-out' : 'source-over';
    ctx.strokeStyle = penColor;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = isEraser ? 18 : 1.8 + pressure * 1.4;
    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    ctx.restore();
    lastPointRef.current = pos;
  };

  const finishStroke = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL();
    historyRef.current = [...historyRef.current.slice(-14), dataUrl];
    onSave(questionId, dataUrl);
  };

  const undo = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    historyRef.current.pop();
    const prev = historyRef.current[historyRef.current.length - 1] || '';
    ctx.clearRect(0, 0, rect.width, rect.height);
    if (prev) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, rect.width, rect.height);
      img.src = prev;
    }
    onSave(questionId, prev);
  };

  const clear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);
    historyRef.current = [];
    onSave(questionId, '');
  };

  return { syncCanvasSize, onPointerDown, onPointerMove, finishStroke, undo, clear };
}

export const QuestionScratchpad: React.FC<QuestionScratchpadProps> = ({
  questionId,
  questionLabel,
  savedOverlayData,
  savedPadData,
  onSaveOverlay,
  onSavePad,
  children,
}) => {
  const [drawOnQuestion, setDrawOnQuestion] = useState(false);
  const [showPad, setShowPad] = useState(Boolean(savedPadData));
  const [penColor, setPenColor] = useState('#1d4ed8');
  const [isEraser, setIsEraser] = useState(false);

  const overlayRef = useRef<HTMLCanvasElement | null>(null);
  const padRef = useRef<HTMLCanvasElement | null>(null);

  const overlay = useCanvasDrawer(overlayRef, savedOverlayData, questionId, penColor, isEraser, onSaveOverlay);
  const pad = useCanvasDrawer(padRef, savedPadData, questionId, penColor, isEraser, onSavePad);

  useEffect(() => {
    if (drawOnQuestion) overlay.syncCanvasSize();
  }, [drawOnQuestion, overlay]);

  useEffect(() => {
    if (showPad) {
      const t = setTimeout(() => pad.syncCanvasSize(), 40);
      return () => clearTimeout(t);
    }
  }, [showPad, pad]);

  const anyDrawActive = drawOnQuestion || showPad;

  return (
    <div>
      {/* Question Header + Mobile/Tablet Drawing Toolbar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-display text-sm font-extrabold text-slate-900">
          {questionLabel}
        </span>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setDrawOnQuestion((v) => !v);
              setIsEraser(false);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
              drawOnQuestion
                ? 'border-blue-600 bg-blue-600 text-white shadow-xs'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
            title="Soru metni ve şekil üzerine parmakla veya kalemle çiz"
          >
            <PenTool className="h-3.5 w-3.5" />
            {drawOnQuestion ? 'Çizim Açık' : 'Üzerine Çiz'}
          </button>

          <button
            type="button"
            onClick={() => setShowPad((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
              showPad
                ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
            title="Alt kısımda boş işlem alanı aç"
          >
            <StickyNote className="h-3.5 w-3.5" />
            İşlem Alanı
          </button>
        </div>
      </div>

      {/* Pen Controls Bar (visible when drawing or scratchpad is open) */}
      {anyDrawActive && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5">
          <div className="flex items-center gap-1.5">
            {PEN_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-label={c.label}
                onClick={() => {
                  setPenColor(c.hex);
                  setIsEraser(false);
                }}
                className={`h-5 w-5 rounded-full border-2 transition ${
                  !isEraser && penColor === c.hex
                    ? 'scale-110 border-slate-900 ring-2 ring-blue-300'
                    : 'border-white'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
            <span className="mx-1 h-4 w-px bg-slate-300" />
            <button
              type="button"
              onClick={() => setIsEraser((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold transition ${
                isEraser
                  ? 'bg-amber-100 text-amber-900 ring-1 ring-amber-400'
                  : 'text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Eraser className="h-3 w-3" />
              Silgi
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (drawOnQuestion) overlay.undo();
                if (showPad) pad.undo();
              }}
              className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-200"
            >
              <RotateCcw className="h-3 w-3" />
              Geri Al
            </button>
            <button
              type="button"
              onClick={() => {
                if (drawOnQuestion || savedOverlayData) overlay.clear();
                if (showPad || savedPadData) pad.clear();
              }}
              className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="h-3 w-3" />
              Temizle
            </button>
          </div>
        </div>
      )}

      {/* Question Content + Transparent Overlay Canvas */}
      <div className="relative">
        {children}
        <canvas
          ref={overlayRef}
          onPointerDown={drawOnQuestion ? overlay.onPointerDown : undefined}
          onPointerMove={drawOnQuestion ? overlay.onPointerMove : undefined}
          onPointerUp={drawOnQuestion ? overlay.finishStroke : undefined}
          onPointerCancel={drawOnQuestion ? overlay.finishStroke : undefined}
          style={{ touchAction: drawOnQuestion ? 'none' : 'auto' }}
          className={`absolute inset-0 h-full w-full rounded-xl ${
            drawOnQuestion
              ? 'z-10 cursor-crosshair ring-2 ring-blue-400/60 bg-blue-50/5'
              : 'pointer-events-none z-10'
          }`}
        />
      </div>

      {/* Expandable Dotted Blank Math Scratchpad */}
      {showPad && (
        <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-[#FAF9F7]">
          <div className="flex items-center justify-between border-b border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-500">
            <span>Karalama &amp; İşlem Defteri (Parmak / Kalem)</span>
            <button
              type="button"
              onClick={pad.clear}
              className="text-rose-600 hover:underline"
            >
              Defteri Temizle
            </button>
          </div>
          <div
            className="relative h-52 w-full"
            style={{
              backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
              backgroundSize: '16px 16px',
            }}
          >
            <canvas
              ref={padRef}
              onPointerDown={pad.onPointerDown}
              onPointerMove={pad.onPointerMove}
              onPointerUp={pad.finishStroke}
              onPointerCancel={pad.finishStroke}
              style={{ touchAction: 'none' }}
              className="h-full w-full cursor-crosshair"
            />
          </div>
        </div>
      )}
    </div>
  );
};
