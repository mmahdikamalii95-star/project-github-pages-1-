import { useEffect, useRef, useState } from 'react';
import { Crown, Mic, MicOff, Radio, Send, Users, X } from 'lucide-react';
import { Language, Translations, formatNumber } from '../i18n/translations';
import { VoiceBroadcastMessage } from '../types/duplicator';

interface VoiceControlPanelProps {
  open: boolean;
  language: Language;
  t: Translations;
  messages: VoiceBroadcastMessage[];
  villagerCount: number;
  autoListen: boolean;
  onToggleAutoListen: () => void;
  onAutoOpen: () => void;
  onTranscriptUpdate: (text: string, isFinal: boolean) => void;
  onExecuteCommand: (raw: string) => void;
  onSwitchLanguage: (lang: Language) => void;
  onListeningChange: (listening: boolean) => void;
  onClose: () => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex?: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function VoiceControlPanel({
  open,
  language,
  t,
  messages,
  villagerCount,
  autoListen,
  onToggleAutoListen,
  onAutoOpen,
  onTranscriptUpdate,
  onExecuteCommand,
  onSwitchLanguage,
  onListeningChange,
  onClose,
}: VoiceControlPanelProps) {
  const [commandText, setCommandText] = useState('');
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const [errorMsg, setErrorMsg] = useState<'unsupported' | 'denied' | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const feedEndRef = useRef<HTMLDivElement | null>(null);
  const wantActiveRef = useRef(false);

  const stopMic = () => {
    wantActiveRef.current = false;
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore already stopped
    }
    recognitionRef.current = null;
    setListening(false);
    setInterim('');
    onListeningChange(false);
  };

  const startMic = (continuousMode = true) => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setErrorMsg('unsupported');
      return;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore
      }
      recognitionRef.current = null;
    }
    setErrorMsg(null);
    wantActiveRef.current = true;
    const rec = new Ctor();
    rec.lang = language === 'fa' ? 'fa-IR' : 'en-US';
    rec.continuous = continuousMode;
    rec.interimResults = true;

    rec.onresult = (event) => {
      const results = event.results;
      const idx = event.resultIndex ?? results.length - 1;
      const latest = results[idx] ?? results[results.length - 1];
      const text = latest?.[0]?.transcript?.trim() ?? '';
      if (!text) return;

      // The instant the user starts speaking, automatically open the special communication window!
      if (!open) onAutoOpen();

      if (latest.isFinal) {
        setInterim('');
        setCommandText('');
        onTranscriptUpdate(text, true);
        onExecuteCommand(text);
      } else {
        setInterim(text);
        onTranscriptUpdate(text, false);
      }
    };

    rec.onerror = (err) => {
      if (err.error === 'not-allowed' || err.error === 'service-not-allowed') {
        setErrorMsg('denied');
        stopMic();
      } else if (err.error === 'no-speech') {
        // Keep calm during silence
      } else {
        stopMic();
      }
    };

    rec.onend = () => {
      recognitionRef.current = null;
      if (wantActiveRef.current && autoListen) {
        // Seamless auto-restart for hands-free listening
        try {
          rec.start();
          recognitionRef.current = rec;
          return;
        } catch {
          // Fall through to stopped state
        }
      }
      setListening(false);
      setInterim('');
      onListeningChange(false);
    };

    try {
      recognitionRef.current = rec;
      rec.start();
      setListening(true);
      onListeningChange(true);
    } catch {
      stopMic();
      setErrorMsg('unsupported');
    }
  };

  useEffect(() => {
    if (autoListen && !listening) {
      startMic(true);
    } else if (!autoListen && !open && listening) {
      stopMic();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoListen]);

  useEffect(() => {
    if (open) {
      setErrorMsg(getSpeechRecognitionCtor() ? null : 'unsupported');
    } else if (!autoListen) {
      stopMic();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    // Restart recognition with the updated locale when player switches English <-> Persian
    if (listening) {
      stopMic();
      setTimeout(() => startMic(true), 120);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, open]);

  useEffect(() => {
    return () => {
      stopMic();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commandText.trim();
    if (!trimmed) return;
    onTranscriptUpdate(trimmed, true);
    onExecuteCommand(trimmed);
    setCommandText('');
  };

  return (
    <div
      className="fixed bottom-40 sm:bottom-36 left-1/2 -translate-x-1/2 z-30 w-[min(620px,95vw)] bg-[#141b15] border-2 border-emerald-500/70 rounded-lg shadow-[0_20px_54px_rgba(0,0,0,0.65)] p-4 flex flex-col gap-3"
      role="dialog"
      aria-label={t.voicePanelTitle}
    >
      {/* Header: Villager Voice Chat Broadcast + Hearing count + Language toggle */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded bg-emerald-900/80 border border-emerald-500/70 flex items-center justify-center shrink-0">
            <Radio className="w-4 h-4 text-emerald-300" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-white leading-tight truncate">{t.voicePanelTitle}</h3>
            <div className="flex items-center gap-2 text-[11px] text-emerald-300/90 mt-0.5">
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <Users className="w-3 h-3 shrink-0" />
                <span className="ltr-nums">{formatNumber(villagerCount, language)}</span> {t.voiceHeardVillagers}
              </span>
              <span className="text-stone-600" aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-amber-300 whitespace-nowrap">
                <Crown className="w-3 h-3 shrink-0" />
                {t.voiceHeardKing}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleAutoListen}
            className={`px-2 py-1 rounded text-[11px] font-medium border transition-colors whitespace-nowrap cursor-pointer ${
              autoListen
                ? 'bg-sky-700 border-sky-400 text-white'
                : 'bg-[#101511] border-stone-700 text-stone-300 hover:border-sky-400'
            }`}
            title={t.voiceAutoOpenTitle}
          >
            {autoListen ? t.voiceAutoOn : t.voiceAutoOff}
          </button>

          <div className="flex items-center bg-[#101511] p-0.5 rounded border border-stone-800 shrink-0">
            <button
              type="button"
              onClick={() => onSwitchLanguage('en')}
              className={`px-2 py-0.5 rounded-sm text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                language === 'en' ? 'bg-emerald-600 text-white' : 'text-stone-400 hover:text-white'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onSwitchLanguage('fa')}
              className={`px-2 py-0.5 rounded-sm text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                language === 'fa' ? 'bg-emerald-600 text-white' : 'text-stone-400 hover:text-white'
              }`}
            >
              فارسی
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-stone-400 hover:text-white hover:bg-stone-800 transition-colors cursor-pointer"
            aria-label={t.closeLabel}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Live Transcript / Broadcast Feed */}
      <div className="max-h-40 overflow-y-auto mc-scroll bg-[#0d120e] border border-stone-800 rounded p-2.5 space-y-2">
        {messages.length === 0 && !interim ? (
          <p className="text-xs text-stone-400 text-center py-3">{t.voiceBroadcastEmpty}</p>
        ) : (
          messages.map((msg) => {
            const isPlayer = msg.speaker === 'player';
            const isKing = msg.speaker === 'king';
            const isSystem = msg.speaker === 'system';
            return (
              <div
                key={msg.id}
                className={`flex flex-col text-xs ${isPlayer ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded px-2.5 py-1.5 leading-relaxed ${
                    isPlayer
                      ? 'bg-emerald-700 text-white'
                      : isKing
                        ? 'bg-[#2c220c] border border-amber-500/70 text-amber-100'
                        : isSystem
                          ? 'bg-stone-800/80 text-sky-200 border border-stone-700'
                          : 'bg-[#172119] border border-emerald-700/60 text-stone-100'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-[10px] opacity-80 mb-0.5 font-semibold">
                    {isKing && <Crown className="w-3 h-3 text-amber-300" />}
                    <span>{msg.speakerName}</span>
                  </div>
                  <span>{msg.text}</span>
                </div>
              </div>
            );
          })
        )}
        {interim && (
          <div className="flex justify-end">
            <div className="max-w-[88%] rounded px-2.5 py-1.5 text-xs bg-emerald-900/70 border border-emerald-500/60 text-emerald-100 italic">
              {interim}
            </div>
          </div>
        )}
        <div ref={feedEndRef} />
      </div>

      {/* Text + Mic command input */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <button
          type="button"
          onClick={listening ? stopMic : () => startMic(true)}
          className={`flex items-center gap-1.5 px-3 py-2 rounded text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
            listening
              ? 'bg-rose-600 border-rose-400 text-white'
              : 'bg-[#101511] border-stone-700 text-stone-200 hover:border-emerald-400 hover:text-white'
          }`}
        >
          {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
          <span>{listening ? t.voiceMicStop : t.voiceMicStart}</span>
        </button>

        <input
          type="text"
          value={interim || commandText}
          onChange={(e) => setCommandText(e.target.value)}
          placeholder={t.voicePlaceholder}
          className="flex-1 min-w-0 px-3 py-2 rounded bg-[#0f1410] border border-stone-700 text-xs text-white placeholder:text-stone-500 focus:outline-none focus:border-emerald-400"
        />

        <button
          type="submit"
          className="flex items-center gap-1 px-3 py-2 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{t.voiceRun}</span>
        </button>
      </form>

      {errorMsg && (
        <p className="text-[11px] text-amber-300 leading-relaxed">
          {errorMsg === 'unsupported' ? t.voiceUnsupported : t.voiceDenied}
        </p>
      )}

      {/* Quick clickable bilingual commands */}
      <div>
        <p className="text-[11px] text-stone-400 mb-1.5">{t.voiceExamplesTitle}</p>
        <div className="flex flex-wrap gap-1.5">
          {t.voiceExamples.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => onExecuteCommand(cmd)}
              className="px-2.5 py-1 rounded bg-[#101511] hover:bg-[#1f2c22] border border-stone-800 hover:border-emerald-500/70 text-[11px] text-stone-200 transition-colors cursor-pointer"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
