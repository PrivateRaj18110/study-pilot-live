import React, { useRef, useState, useEffect } from 'react';
import { Pen, Eraser, RotateCcw, X, Eye, EyeOff, Maximize2, Minimize2 } from 'lucide-react';
import { offlineSyncService } from '../services/offlineSyncService';

interface ScratchpadProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Scratchpad: React.FC<ScratchpadProps> = ({ isOpen, onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [color, setColor] = useState('#1865f2');
  const [lineWidth, setLineWidth] = useState(3);
  const [isTransparent, setIsTransparent] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    // Restore cached drawing from IndexedDB (StudyPilotDB)
    void offlineSyncService.getCache<string>('scratchpad:drawing').then((dataUrl) => {
      if (dataUrl && canvasRef.current) {
        const img = new Image();
        img.onload = () => {
          const ctx = canvasRef.current?.getContext('2d');
          if (ctx) ctx.drawImage(img, 0, 0);
        };
        img.src = dataUrl;
      }
    });

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Resize canvas to match display size
    const rect = canvas.getBoundingClientRect();
    if (canvas.width !== rect.width || canvas.height !== rect.height) {
      // Save current drawing if needed or initialize
      const tempImage = ctx.getImageData(0, 0, canvas.width, canvas.height);
      canvas.width = rect.width;
      canvas.height = rect.height;
      try {
        ctx.putImageData(tempImage, 0, 0);
      } catch (e) {
        // empty or new
      }
    }
  }, [isOpen, isExpanded]);

  if (!isOpen) return null;

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = tool === 'eraser' ? 'rgba(255,255,255,1)' : color;
    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
    } else {
      ctx.globalCompositeOperation = 'source-over';
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
      try {
        const dataUrl = canvas.toDataURL('image/png');
        void offlineSyncService.putCache('scratchpad:drawing', dataUrl);
      } catch {}
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    void offlineSyncService.putCache('scratchpad:drawing', null);
  };

  const colors = [
    { name: 'Royal Blue', hex: '#1865f2' },
    { name: 'Navy', hex: '#0b2149' },
    { name: 'Emerald', hex: '#00a60e' },
    { name: 'Amber', hex: '#e27a00' },
    { name: 'Red', hex: '#d92938' },
    { name: 'Charcoal', hex: '#1e293b' },
  ];

  return (
    <div
      className={`fixed z-50 transition-all duration-200 shadow-2xl rounded-2xl border border-slate-300 overflow-hidden flex flex-col ${
        isExpanded
          ? 'inset-4 bg-white/95 backdrop-blur-md'
          : 'bottom-6 right-6 w-[420px] h-[360px] max-w-[calc(100vw-2rem)]'
      } ${isTransparent && !isExpanded ? 'bg-white/80 backdrop-blur-sm' : 'bg-white'}`}
    >
      {/* Header bar */}
      <div className="bg-[#0b2149] text-white px-3 py-2 flex items-center justify-between select-none">
        <div className="flex items-center gap-2">
          <Pen className="w-4 h-4 text-blue-400" />
          <span className="text-xs font-bold uppercase tracking-wider">Khan Scratchpad</span>
          <span className="text-[10px] text-slate-300 hidden sm:inline">(Draw rough work & calculations)</span>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsTransparent(!isTransparent)}
            title={isTransparent ? 'Make solid background' : 'Make semi-transparent'}
            className="p-1 hover:bg-white/10 rounded text-slate-300 hover:text-white text-xs flex items-center gap-1 px-1.5"
          >
            {isTransparent ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            title={isExpanded ? 'Restore window size' : 'Expand full screen'}
            className="p-1 hover:bg-white/10 rounded text-slate-300 hover:text-white"
          >
            {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={onClose}
            className="p-1 hover:bg-red-600 rounded text-slate-300 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tool Palette */}
      <div className="bg-slate-100/90 border-b border-slate-200 px-3 py-1.5 flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setTool('pen')}
            className={`px-2 py-1 rounded flex items-center gap-1 font-medium transition-colors ${
              tool === 'pen'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-300'
            }`}
          >
            <Pen className="w-3 h-3" /> Pen
          </button>
          <button
            onClick={() => setTool('eraser')}
            className={`px-2 py-1 rounded flex items-center gap-1 font-medium transition-colors ${
              tool === 'eraser'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-300'
            }`}
          >
            <Eraser className="w-3 h-3" /> Eraser
          </button>

          {/* Color swatches */}
          {tool === 'pen' && (
            <div className="flex items-center gap-1 pl-2 border-l border-slate-300">
              {colors.map((c) => (
                <button
                  key={c.hex}
                  onClick={() => setColor(c.hex)}
                  title={c.name}
                  style={{ backgroundColor: c.hex }}
                  className={`w-4 h-4 rounded-full transition-transform ${
                    color === c.hex ? 'ring-2 ring-offset-1 ring-blue-500 scale-125' : 'hover:scale-110 opacity-80'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Stroke size */}
          <div className="flex items-center gap-1">
            <span className="text-[10px] text-slate-500">Size:</span>
            <button
              onClick={() => setLineWidth(2)}
              className={`w-5 h-5 rounded flex items-center justify-center font-bold text-[10px] ${
                lineWidth === 2 ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 border border-slate-300'
              }`}
            >
              S
            </button>
            <button
              onClick={() => setLineWidth(4)}
              className={`w-5 h-5 rounded flex items-center justify-center font-bold text-[10px] ${
                lineWidth === 4 ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 border border-slate-300'
              }`}
            >
              M
            </button>
            <button
              onClick={() => setLineWidth(8)}
              className={`w-5 h-5 rounded flex items-center justify-center font-bold text-[10px] ${
                lineWidth === 8 ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 border border-slate-300'
              }`}
            >
              L
            </button>
          </div>

          <button
            onClick={clearCanvas}
            title="Clear all drawings"
            className="p-1 hover:bg-slate-200 text-slate-600 hover:text-slate-900 rounded border border-slate-300 bg-white"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Canvas Drawing Surface */}
      <div className="flex-1 relative cursor-crosshair bg-transparent overflow-hidden">
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="absolute inset-0 w-full h-full touch-none"
        />
      </div>
    </div>
  );
};
