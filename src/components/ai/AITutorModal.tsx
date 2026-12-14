import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Sparkles,
  Send,
  Volume2,
  VolumeX,
  Bot,
  User,
  Lightbulb,
  BookOpen,
  ArrowRight,
  RotateCcw,
  Headphones,
  Sliders,
  CheckCircle2,
  Play,
} from 'lucide-react';
import { ChatMessage, SubjectType } from '../../types';
import { aiTutorService } from '../../services/aiTutorService';
import { MathMarkdown } from '../MathMarkdown';

interface AITutorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTopicTitle?: string;
  currentSubject?: SubjectType;
}

export const AITutorModal: React.FC<AITutorModalProps> = ({
  isOpen,
  onClose,
  currentTopicTitle,
  currentSubject = 'MATH',
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'msg-welcome',
      role: 'assistant',
      content: `👋 Hello! I'm **Archie**, your Study Pilot Socratic Study Buddy.

I'm here to help you work through concepts in **Mathematics, Science, and English** step-by-step. I won't just give you the final answer—instead, I'll ask guiding questions and share mathematical clues so you can master each step yourself!

${
  currentTopicTitle
    ? `You're currently exploring **${currentTopicTitle}**. What part would you like to unpack?`
    : `What topic or problem are we tackling today?`
}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggestedReplies: [
        'How do I expand brackets with negative signs?',
        'What are the differences between plant and animal cells?',
        'How do I punctuate complex clauses with commas?',
      ],
    },
  ]);

  const [inputValue, setInputValue] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // AI Voice Studio Controls (Phase 5)
  const [isVoiceStudioOpen, setIsVoiceStudioOpen] = useState(false);
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [speechPitch, setSpeechPitch] = useState<number>(1.0);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>('');

  // Visual Karaoke Highlighting State
  const [karaokeText, setKaraokeText] = useState<string>('');
  const [activeCharIndex, setActiveCharIndex] = useState<number>(-1);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      // Load installed voices
      const voices = aiTutorService.getEnglishVoices();
      setAvailableVoices(voices);
      if (voices.length > 0 && !selectedVoiceURI) {
        setSelectedVoiceURI(voices[0].voiceURI);
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = () => {
          const v = aiTutorService.getEnglishVoices();
          setAvailableVoices(v);
          if (v.length > 0 && !selectedVoiceURI) {
            setSelectedVoiceURI(v[0].voiceURI);
          }
        };
      }
    }
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const playSpeechWithKaraoke = (text: string) => {
    if (!audioEnabled) return;
    setIsSpeaking(true);
    setActiveCharIndex(0);

    const spoken = aiTutorService.speakText(
      text,
      () => {
        setIsSpeaking(false);
        setActiveCharIndex(-1);
        setKaraokeText('');
      },
      {
        rate: speechRate,
        pitch: speechPitch,
        voiceURI: selectedVoiceURI,
        onBoundary: (charIdx) => {
          setActiveCharIndex(charIdx);
        },
      }
    );

    if (spoken) {
      setKaraokeText(spoken);
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputValue).trim();
    if (!text || isThinking) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsThinking(true);

    try {
      const response = await aiTutorService.generateSocraticResponse(
        text,
        currentTopicTitle ? { title: currentTopicTitle, subject: currentSubject } : undefined,
        messages
      );

      const assistantMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content: response.responseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedReplies: response.suggestedReplies,
      };

      setMessages((prev) => [...prev, assistantMsg]);

      if (audioEnabled) {
        playSpeechWithKaraoke(response.responseText);
      }
    } catch (e) {
      console.error('Error generating AI response:', e);
    } finally {
      setIsThinking(false);
    }
  };

  const handleToggleAudio = () => {
    if (audioEnabled) {
      aiTutorService.stopSpeaking();
      setIsSpeaking(false);
      setAudioEnabled(false);
      setKaraokeText('');
    } else {
      setAudioEnabled(true);
    }
  };

  const handleClearChat = () => {
    aiTutorService.stopSpeaking();
    setIsSpeaking(false);
    setKaraokeText('');
    setMessages([
      {
        id: `msg-reset-${Date.now()}`,
        role: 'assistant',
        content: `Chat reset! What Study Pilot topic or equation should we tackle next?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedReplies: [
          'Help me solve 4(2x - 3) = 52',
          'Explain osmosis vs diffusion',
          'Give me a simile and metaphor exercise',
        ],
      },
    ]);
  };

  const handleTestVoiceSample = () => {
    playSpeechWithKaraoke('Solving five x minus eight equals twenty-seven. What is our first step?');
  };

  // Render visual karaoke word highlights
  const renderKaraokeWords = () => {
    if (!karaokeText) return null;
    const words = karaokeText.split(' ');
    let charAcc = 0;

    return (
      <div className="flex flex-wrap gap-1 text-xs sm:text-sm font-medium leading-relaxed">
        {words.map((w, idx) => {
          const wordStart = charAcc;
          const wordEnd = charAcc + w.length;
          charAcc += w.length + 1; // account for space

          const isActive = activeCharIndex >= wordStart && activeCharIndex <= wordEnd;
          const isPast = activeCharIndex > wordEnd;

          return (
            <span
              key={idx}
              className={`transition-all duration-150 rounded px-1 ${
                isActive
                  ? 'bg-amber-300 text-slate-950 font-black scale-105 shadow-sm ring-2 ring-amber-400'
                  : isPast
                  ? 'text-slate-900 font-semibold'
                  : 'text-slate-400'
              }`}
            >
              {w}
            </span>
          );
        })}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl flex flex-col h-[90vh] max-h-[780px] overflow-hidden border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Tutor Header */}
        <div className="bg-gradient-to-r from-[#0b2149] via-[#12336e] to-[#1865f2] text-white p-4 sm:p-5 flex items-center justify-between shrink-0 shadow-md">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-400 to-amber-200 text-slate-950 flex items-center justify-center shadow-lg font-black text-lg">
                <Bot className="w-6 h-6 text-[#0b2149]" />
              </div>
              {isSpeaking && (
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-400 border-2 border-[#0b2149] rounded-full animate-ping" />
              )}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black flex items-center gap-1.5">
                  <span>Study Pilot</span>
                  <span className="text-amber-300 font-extrabold">AI Socratic Tutor</span>
                </h2>
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 border border-emerald-400/30">
                  Phonetic Voice Studio
                </span>
              </div>
              <p className="text-xs text-blue-200 flex items-center gap-1.5 mt-0.5">
                <Lightbulb className="w-3 h-3 text-amber-300" />
                <span>Socratic Dialogue • Phonetic KaTeX Math • Offline Cached</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Voice Studio Settings Drawer Toggle */}
            <button
              onClick={() => setIsVoiceStudioOpen(!isVoiceStudioOpen)}
              className={`p-2 rounded-xl text-xs font-bold transition-all border flex items-center gap-1.5 ${
                isVoiceStudioOpen
                  ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-md'
                  : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
              }`}
              title="Voice Studio Controls: Speed, Pitch & Voices"
            >
              <Sliders className="w-4 h-4 text-amber-300" />
              <span className="hidden sm:inline text-[11px] font-bold">Voice Studio</span>
            </button>

            {/* Audio Toggle */}
            <button
              onClick={handleToggleAudio}
              className={`p-2 rounded-xl text-xs font-bold transition-all border flex items-center gap-1.5 ${
                audioEnabled
                  ? isSpeaking
                    ? 'bg-emerald-500 text-slate-950 border-emerald-300 shadow-md animate-pulse'
                    : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
                  : 'bg-white/5 text-slate-400 border-white/10'
              }`}
              title={audioEnabled ? 'Mute Speech TTS' : 'Enable Speech TTS Voice'}
            >
              {audioEnabled ? (
                <>
                  <Volume2 className="w-4 h-4 text-emerald-300" />
                  <span className="hidden sm:inline text-[11px]">Voice On</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4" />
                  <span className="hidden sm:inline text-[11px]">Muted</span>
                </>
              )}
            </button>

            {/* Clear Chat */}
            <button
              onClick={handleClearChat}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white transition-colors"
              title="Clear conversation"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* Close */}
            <button
              onClick={() => {
                aiTutorService.stopSpeaking();
                onClose();
              }}
              className="p-2 rounded-xl hover:bg-white/20 text-slate-300 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* AI Voice Studio Expanded Control Panel */}
        {isVoiceStudioOpen && (
          <div className="bg-gradient-to-r from-slate-900 to-[#0b2149] text-white p-4 border-b border-white/10 animate-fade-in shrink-0 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="flex items-center gap-1.5 text-amber-300">
                <Headphones className="w-4 h-4" />
                <span>Speech Synthesis & Phonetic KaTeX Normalizer</span>
              </span>
              <button
                onClick={handleTestVoiceSample}
                className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-black flex items-center gap-1 shadow-sm transition"
              >
                <Play className="w-3 h-3 fill-slate-950" />
                <span>Test Voice Sample</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              {/* Speech Rate */}
              <div className="bg-white/5 p-2.5 rounded-xl border border-white/10">
                <label className="text-[10px] font-bold text-slate-300 uppercase block mb-1">
                  Speed Rate: {speechRate}x
                </label>
                <div className="flex gap-1.5">
                  {[0.75, 1.0, 1.25].map((r) => (
                    <button
                      key={r}
                      onClick={() => setSpeechRate(r)}
                      className={`flex-1 py-1 rounded-lg text-xs font-bold transition ${
                        speechRate === r
                          ? 'bg-blue-600 text-white shadow'
                          : 'bg-white/10 text-slate-300 hover:bg-white/20'
                      }`}
                    >
                      {r}x
                    </button>
                  ))}
                </div>
              </div>

              {/* Pitch */}
              <div className="bg-white/5 p-2.5 rounded-xl border border-white/10">
                <label className="text-[10px] font-bold text-slate-300 uppercase block mb-1">
                  Voice Pitch: {speechPitch === 0.8 ? 'Deep' : speechPitch === 1.2 ? 'Bright' : 'Natural'}
                </label>
                <div className="flex gap-1.5">
                  {[
                    { label: 'Deep', val: 0.8 },
                    { label: 'Natural', val: 1.0 },
                    { label: 'Bright', val: 1.2 },
                  ].map((p) => (
                    <button
                      key={p.val}
                      onClick={() => setSpeechPitch(p.val)}
                      className={`flex-1 py-1 rounded-lg text-xs font-bold transition ${
                        speechPitch === p.val
                          ? 'bg-blue-600 text-white shadow'
                          : 'bg-white/10 text-slate-300 hover:bg-white/20'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Voice Selection */}
              <div className="bg-white/5 p-2.5 rounded-xl border border-white/10">
                <label className="text-[10px] font-bold text-slate-300 uppercase block mb-1">
                  Voice Persona:
                </label>
                <select
                  value={selectedVoiceURI}
                  onChange={(e) => setSelectedVoiceURI(e.target.value)}
                  className="w-full text-xs font-semibold px-2 py-1 rounded-lg bg-slate-800 text-white border border-white/20"
                >
                  {availableVoices.length > 0 ? (
                    availableVoices.map((v) => (
                      <option key={v.voiceURI} value={v.voiceURI}>
                        {v.name} ({v.lang})
                      </option>
                    ))
                  ) : (
                    <option value="">Browser Default English</option>
                  )}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Visual Karaoke Highlighting Ticker (Phase 5) */}
        {isSpeaking && karaokeText && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 flex items-start gap-2.5 shrink-0 shadow-xs animate-fade-in">
            <div className="w-6 h-6 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 mt-0.5">
              <Headphones className="w-3.5 h-3.5" />
            </div>
            <div className="flex-1">
              <div className="text-[10px] font-black uppercase tracking-wider text-amber-800 mb-0.5">
                Live Speech Karaoke Highlighting:
              </div>
              {renderKaraokeWords()}
            </div>
          </div>
        )}

        {/* Current Topic Context Badge (if active) */}
        {currentTopicTitle && (
          <div className="bg-blue-50/80 px-4 py-2 border-b border-blue-100 flex items-center justify-between text-xs text-blue-900 shrink-0">
            <div className="flex items-center gap-2">
              <BookOpen className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span className="font-semibold">Context:</span>
              <span className="font-bold truncate max-w-md">{currentTopicTitle}</span>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-200 text-blue-800 uppercase">
              {currentSubject}
            </span>
          </div>
        )}

        {/* Chat Messages Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-slate-50/50">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-xl bg-[#0b2149] text-white flex items-center justify-center shrink-0 mt-1 shadow-sm">
                  <Bot className="w-4 h-4 text-amber-300" />
                </div>
              )}

              <div
                className={`max-w-[85%] sm:max-w-[78%] rounded-2xl p-4 shadow-xs text-xs sm:text-sm ${
                  msg.role === 'user'
                    ? 'bg-[#1865f2] text-white rounded-br-none'
                    : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                }`}
              >
                <div className="leading-relaxed">
                  <MathMarkdown
                    content={msg.content}
                    className={msg.role === 'user' ? 'text-white' : 'text-slate-800'}
                  />
                </div>

                <div
                  className={`text-[10px] mt-2 flex items-center justify-between gap-3 ${
                    msg.role === 'user' ? 'text-blue-100' : 'text-slate-400'
                  }`}
                >
                  <span>{msg.role === 'user' ? 'You' : 'Archie (AI Tutor)'}</span>
                  <div className="flex items-center gap-2">
                    {msg.role === 'assistant' && (
                      <button
                        onClick={() => playSpeechWithKaraoke(msg.content)}
                        className="hover:text-blue-600 transition flex items-center gap-1 font-semibold text-slate-500"
                        title="Listen to this explanation with Voice Karaoke"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Listen</span>
                      </button>
                    )}
                    <span>{msg.timestamp}</span>
                  </div>
                </div>

                {/* Socratic Suggested Replies */}
                {msg.role === 'assistant' && msg.suggestedReplies && msg.suggestedReplies.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Suggested Steps:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {msg.suggestedReplies.map((reply, i) => (
                        <button
                          key={i}
                          onClick={() => handleSendMessage(reply)}
                          className="text-[11px] font-semibold px-2.5 py-1 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 transition-colors text-left"
                        >
                          {reply} &rarr;
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 mt-1 shadow-sm">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isThinking && (
            <div className="flex gap-3 justify-start items-center">
              <div className="w-8 h-8 rounded-xl bg-[#0b2149] text-white flex items-center justify-center shrink-0 shadow-sm">
                <Bot className="w-4 h-4 text-amber-300 animate-spin" />
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-3 shadow-xs text-xs text-slate-500 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" />
                <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:0.2s]" />
                <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:0.4s]" />
                <span className="text-[11px] font-medium text-slate-400 ml-1">
                  Archie is formulating a Socratic hint...
                </span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-3 sm:p-4 bg-white border-t border-slate-200 shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask a question or share your working (e.g. 'Solve 3(x - 4) = 15')..."
              className="flex-1 px-4 py-2.5 rounded-2xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs sm:text-sm bg-slate-50 focus:bg-white transition"
            />

            <button
              type="submit"
              disabled={!inputValue.trim() || isThinking}
              className="px-4 py-2.5 rounded-2xl bg-[#0b2149] hover:bg-[#12336e] disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition active:scale-95 shrink-0"
            >
              <span>Ask</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
          <div className="text-[10px] text-slate-400 mt-1.5 text-center flex items-center justify-center gap-2">
            <span>Study Pilot Pedagogical Engine</span>
            <span>•</span>
            <span className="text-emerald-600 font-semibold">Phonetic Voice Studio & Karaoke Active</span>
          </div>
        </div>
      </div>
    </div>
  );
};
