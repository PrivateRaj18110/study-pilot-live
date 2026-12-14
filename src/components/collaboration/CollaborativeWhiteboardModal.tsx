import React, { useState, useEffect } from 'react';
import {
  X,
  Users,
  Video,
  Mic,
  MicOff,
  PenTool,
  StickyNote,
  Trash2,
  Copy,
  Check,
  Sparkles,
  Share2,
  Plus,
  Send,
} from 'lucide-react';
import { collaborationService } from '../../services/collaborationService';
import { CollaborativeRoom, WhiteboardElement } from '../../types';
import { MathMarkdown } from '../MathMarkdown';

interface CollaborativeWhiteboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  roomCode?: string;
}

export const CollaborativeWhiteboardModal: React.FC<CollaborativeWhiteboardModalProps> = ({
  isOpen,
  onClose,
  roomCode = 'CAM-7A',
}) => {
  const [room, setRoom] = useState<CollaborativeRoom>(() => collaborationService.getRoom());
  const [isCopied, setIsCopied] = useState(false);
  const [isMicMuted, setIsMicMuted] = useState(false);

  // New element state
  const [newStickyText, setNewStickyText] = useState('');
  const [newFormulaText, setNewFormulaText] = useState('');

  // Live cursor simulation
  useEffect(() => {
    if (!isOpen) return;

    const interval = setInterval(() => {
      // Wiggle student cursors gently to simulate live peer collaboration
      collaborationService.updateCursor(
        'usr-student-aarav',
        220 + Math.sin(Date.now() / 800) * 40,
        310 + Math.cos(Date.now() / 800) * 20
      );
      collaborationService.updateCursor(
        'usr-student-ananya',
        510 + Math.cos(Date.now() / 900) * 35,
        280 + Math.sin(Date.now() / 900) * 25
      );
      setRoom({ ...collaborationService.getRoom() });
    }, 200);

    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(`https://cambridge7.edu/live/${room.code}`);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleAddSticky = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStickyText.trim()) return;

    const newEl: WhiteboardElement = {
      id: `sticky-${Date.now()}`,
      type: 'sticky',
      text: newStickyText.trim(),
      color: '#fef3c7',
      x: 60 + Math.floor(Math.random() * 200),
      y: 350 + Math.floor(Math.random() * 80),
    };

    collaborationService.addElement(newEl);
    setNewStickyText('');
    setRoom({ ...collaborationService.getRoom() });
  };

  const handleAddFormula = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFormulaText.trim()) return;

    const newEl: WhiteboardElement = {
      id: `formula-${Date.now()}`,
      type: 'formula',
      text: newFormulaText.trim(),
      color: '#0b2149',
      x: 60 + Math.floor(Math.random() * 150),
      y: 420 + Math.floor(Math.random() * 60),
    };

    collaborationService.addElement(newEl);
    setNewFormulaText('');
    setRoom({ ...collaborationService.getRoom() });
  };

  const handleClear = () => {
    collaborationService.clearElements();
    setRoom({ ...collaborationService.getRoom() });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/70 backdrop-blur-md animate-fade-in">
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl h-[92vh] flex flex-col overflow-hidden border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Whiteboard Top Toolbar */}
        <div className="bg-[#0b2149] text-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 shrink-0 shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center font-black">
              <Video className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-black truncate max-w-sm">
                  {room.name}
                </h2>
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-500 text-slate-950">
                  LIVE SESSION
                </span>
              </div>
              <p className="text-xs text-blue-200">
                Host: <strong>{room.hostTeacherName}</strong> • Topic: {room.activeTopicTitle}
              </p>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex items-center gap-2">
            {/* Copy Room Link */}
            <button
              onClick={handleCopyCode}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-1.5 text-blue-200 border border-white/10 transition"
              title="Copy Room Link"
            >
              {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{isCopied ? 'Copied!' : room.code}</span>
            </button>

            {/* Mic Toggle */}
            <button
              onClick={() => setIsMicMuted(!isMicMuted)}
              className={`p-2 rounded-xl text-xs font-bold transition ${
                isMicMuted
                  ? 'bg-rose-500 text-white'
                  : 'bg-emerald-500 text-slate-950 animate-pulse'
              }`}
              title={isMicMuted ? 'Unmute microphone' : 'Mute microphone'}
            >
              {isMicMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            {/* Clear Board */}
            <button
              onClick={handleClear}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition"
              title="Clear whiteboard"
            >
              <Trash2 className="w-4 h-4" />
            </button>

            {/* Close */}
            <button
              onClick={onClose}
              className="p-2 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Live Participants Pill Ribbon */}
        <div className="bg-slate-100 px-4 py-2 border-b border-slate-200 flex items-center justify-between text-xs overflow-x-auto shrink-0">
          <div className="flex items-center gap-2 shrink-0">
            <Users className="w-3.5 h-3.5 text-slate-500" />
            <span className="font-bold text-slate-700">In Room ({room.participants.length}):</span>
          </div>

          <div className="flex items-center gap-2">
            {room.participants.map((p) => (
              <div
                key={p.id}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-white border border-slate-200 shadow-2xs"
              >
                <div
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: p.color }}
                />
                <span className="text-slate-800">{p.name}</span>
                {p.isSpeaking && (
                  <span className="text-[10px] text-emerald-600 font-extrabold uppercase animate-pulse">
                    [Speaking]
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Collaborative Canvas Surface */}
        <div className="flex-1 bg-white relative overflow-hidden p-6 select-none bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:20px_20px]">
          {/* Render Elements on Board */}
          <div className="space-y-4">
            {room.elements.map((el) => {
              if (el.type === 'sticky') {
                return (
                  <div
                    key={el.id}
                    className="p-4 rounded-2xl shadow-md border border-amber-200 max-w-sm text-xs font-semibold text-slate-800 leading-relaxed animate-fade-in"
                    style={{ backgroundColor: el.color }}
                  >
                    <div className="flex items-center gap-1.5 text-amber-900 font-bold text-[10px] uppercase mb-1">
                      <StickyNote className="w-3.5 h-3.5" />
                      <span>Faculty Study Note</span>
                    </div>
                    {el.text}
                  </div>
                );
              }

              return (
                <div
                  key={el.id}
                  className="p-3 rounded-xl bg-slate-50/80 border border-slate-200 shadow-xs max-w-md text-xs animate-fade-in"
                >
                  <MathMarkdown content={el.text || ''} />
                </div>
              );
            })}
          </div>

          {/* Render Live Peer Cursors */}
          {room.participants.map((p) => {
            if (!p.cursor) return null;

            return (
              <div
                key={p.id}
                className="absolute pointer-events-none transition-all duration-200 ease-out z-20 flex items-center gap-1"
                style={{ left: `${p.cursor.x}px`, top: `${p.cursor.y}px` }}
              >
                <svg
                  className="w-4 h-4 drop-shadow-md"
                  viewBox="0 0 24 24"
                  fill={p.color}
                  stroke="white"
                  strokeWidth="1.5"
                >
                  <path d="M3 3l7 18 3-7 7-3L3 3z" />
                </svg>
                <span
                  className="px-2 py-0.5 rounded-md text-[10px] font-black text-white shadow-sm"
                  style={{ backgroundColor: p.color }}
                >
                  {p.name.split(' ')[0]}
                </span>
              </div>
            );
          })}
        </div>

        {/* Bottom Fast Insertion Bar */}
        <div className="p-3 sm:p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          {/* Quick Formula Input */}
          <form onSubmit={handleAddFormula} className="flex items-center gap-2 w-full sm:w-1/2">
            <input
              type="text"
              placeholder="Post step (e.g. '$8x - 12 = 52$')..."
              value={newFormulaText}
              onChange={(e) => setNewFormulaText(e.target.value)}
              className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            />
            <button
              type="submit"
              className="px-3 py-2 rounded-xl bg-[#0b2149] hover:bg-[#12336e] text-white font-bold text-xs shrink-0"
            >
              Post Formula
            </button>
          </form>

          {/* Quick Sticky Note Input */}
          <form onSubmit={handleAddSticky} className="flex items-center gap-2 w-full sm:w-1/2">
            <input
              type="text"
              placeholder="Add sticky note clue for the class..."
              value={newStickyText}
              onChange={(e) => setNewStickyText(e.target.value)}
              className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
            />
            <button
              type="submit"
              className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs shrink-0"
            >
              Post Note
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
