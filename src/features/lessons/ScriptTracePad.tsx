import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Volume2 } from 'lucide-react';
import { speakText } from '../../audio/soundEngine';

interface ScriptTracePadProps {
  character: string;
  romanization: string;
  speechLang: string;
  onDrawnChange: (hasInk: boolean) => void;
}

export const ScriptTracePad: React.FC<ScriptTracePadProps> = ({
  character,
  romanization,
  speechLang,
  onDrawnChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [inkCount, setInkCount] = useState(0);

  const resetCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setInkCount(0);
    onDrawnChange(false);
  };

  useEffect(() => {
    resetCanvas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [character]);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPos(e);
    drawingRef.current = true;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#22C55E';
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    setInkCount((prev) => {
      const next = prev + 1;
      if (next >= 6) onDrawnChange(true);
      return next;
    });
  };

  const handleUp = () => {
    drawingRef.current = false;
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => speakText(character, speechLang, 1)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#1CB0F6] text-white font-extrabold border-2 border-[#1899D6] border-b-4 active:translate-y-[2px] active:border-b-2 cursor-pointer"
        >
          <Volume2 className="w-5 h-5" />
          <span>[{romanization}]</span>
        </button>
        <button
          type="button"
          onClick={resetCanvas}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white dark:bg-[#1A2C32] border-2 border-slate-200 dark:border-[#37464F] border-b-4 text-sm font-bold cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Tozalash</span>
        </button>
      </div>

      <div className="relative w-64 h-64 rounded-3xl bg-white dark:bg-[#1A2C32] border-2 border-slate-200 dark:border-[#37464F] shadow-inner overflow-hidden select-none touch-none">
        {/* Dotted grid guide */}
        <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full pointer-events-none opacity-30">
          <line x1="50" y1="0" x2="50" y2="100" stroke="#64748B" strokeDasharray="3 3" strokeWidth="1" />
          <line x1="0" y1="50" x2="100" y2="50" stroke="#64748B" strokeDasharray="3 3" strokeWidth="1" />
        </svg>
        {/* Ghost glyph */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="text-[148px] font-black text-slate-200 dark:text-[#2D424B] leading-none">
            {character}
          </span>
        </div>
        <canvas
          ref={canvasRef}
          width={320}
          height={320}
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={handleUp}
          onPointerCancel={handleUp}
          className="relative z-10 w-full h-full cursor-crosshair"
        />
      </div>
      <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
        {inkCount >= 6 ? 'Ajoyib! Endi TEKSHIRISH tugmasini bosing.' : 'Barmoq yoki sichqoncha bilan kontur ustidan chizing'}
      </p>
    </div>
  );
};
