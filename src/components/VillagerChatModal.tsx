import { useEffect, useRef, useState } from 'react';
import { Briefcase, Crown, Fish, Hammer, HardHat, Heart, Mic, MicOff, Send, Skull, Sprout, Utensils, X } from 'lucide-react';
import { Language, Translations, formatNumber } from '../i18n/translations';
import { VILLAGER_JOBS, VillagerJobId, VillagerSnapshot } from '../types/duplicator';

interface ChatMessage {
  id: string;
  role: 'user' | 'villager';
  text: string;
}

interface VillagerChatModalProps {
  villager: VillagerSnapshot | null;
  defeated: boolean;
  language: Language;
  t: Translations;
  worldContext: string;
  externalTranscript?: string;
  onChangeJob: (id: number, job: VillagerJobId) => void;
  onClose: () => void;
}

const JOB_ICONS: Record<VillagerJobId, typeof Sprout> = {
  farmer: Sprout,
  blacksmith: Hammer,
  butcher: Utensils,
  fisherman: Fish,
  builder: HardHat,
};

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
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

export function VillagerChatModal({
  villager,
  defeated,
  language,
  t,
  worldContext,
  externalTranscript,
  onChangeJob,
  onClose,
}: VillagerChatModalProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const lastVillagerIdRef = useRef<number | null>(null);

  const stopMic = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore already stopped
    }
    recognitionRef.current = null;
    setListening(false);
    setInterim('');
  };

  useEffect(() => {
    if (!villager) {
      stopMic();
      lastVillagerIdRef.current = null;
      return;
    }

    if (lastVillagerIdRef.current !== villager.id) {
      lastVillagerIdRef.current = villager.id;
      const name = language === 'fa' ? villager.nameFa : villager.nameEn;
      const prof = language === 'fa' ? villager.professionFa : villager.professionEn;
      setMessages([
        {
          id: `greet-${villager.id}`,
          role: 'villager',
          text: t.villagerGreeting(name, prof),
        },
      ]);
      setInput('');
      setErrorText(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [villager?.id, language]);

  useEffect(() => {
    if (externalTranscript && villager && !defeated) {
      setInput(externalTranscript);
    }
  }, [externalTranscript, villager, defeated]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, sending]);

  useEffect(() => {
    return () => {
      stopMic();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!villager) return null;

  const villagerName = language === 'fa' ? villager.nameFa : villager.nameEn;
  const villagerProf = language === 'fa' ? villager.professionFa : villager.professionEn;
  const currentHp = defeated ? 0 : Math.max(0, Math.min(villager.maxHealth, villager.health));
  const isLowHp = !defeated && currentHp < 5;

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || sending || defeated) return;

    setErrorText(null);
    setInput('');
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setSending(true);

    const liveActivity = t.villagerActivities[villager.activity];
    const liveOutput = language === 'fa' ? villager.inventoryLabelFa : villager.inventoryLabelEn;
    const enrichedContext = `${worldContext} Current villager job: ${villagerProf}. Current activity: ${liveActivity} (${villager.taskProgress}% progress). Work completed: ${liveOutput}.`;

    try {
      const resp = await fetch('/api/villager-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          language,
          villagerName,
          profession: villagerProf,
          health: currentHp,
          maxHealth: villager.maxHealth,
          worldContext: enrichedContext,
          history: messages.slice(-8).map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = (await resp.json().catch(() => ({}))) as { reply?: string; error?: string; message?: string };

      if (!resp.ok || !data.reply) {
        if (data.error === 'MISSING_API_KEY' || resp.status === 503) {
          setErrorText(t.villagerErrorMissingKey);
        } else {
          setErrorText(data.message ? `${t.villagerErrorGeneric} (${data.message})` : t.villagerErrorGeneric);
        }
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `v-${Date.now()}`,
          role: 'villager',
          text: data.reply as string,
        },
      ]);
    } catch {
      setErrorText(t.villagerErrorGeneric);
    } finally {
      setSending(false);
    }
  };

  const startMic = () => {
    if (defeated) return;
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setErrorText(t.villagerMicUnsupported);
      return;
    }
    setErrorText(null);
    const rec = new Ctor();
    rec.lang = language === 'fa' ? 'fa-IR' : 'en-US';
    rec.continuous = false;
    rec.interimResults = true;

    rec.onresult = (event) => {
      const latest = event.results[event.results.length - 1];
      const text = latest?.[0]?.transcript?.trim() ?? '';
      if (!text) return;
      if (latest.isFinal) {
        setInterim('');
        void sendMessage(text);
      } else {
        setInterim(text);
      }
    };

    rec.onerror = (err) => {
      if (err.error === 'not-allowed' || err.error === 'service-not-allowed') {
        setErrorText(t.villagerMicDenied);
      }
      stopMic();
    };

    rec.onend = () => {
      setListening(false);
      setInterim('');
    };

    try {
      recognitionRef.current = rec;
      rec.start();
      setListening(true);
    } catch {
      stopMic();
      setErrorText(t.villagerMicUnsupported);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div
      className="fixed bottom-40 sm:bottom-36 end-4 z-35 w-[min(410px,92vw)] bg-[#161d17] border border-stone-600/90 rounded-lg shadow-[0_20px_50px_rgba(0,0,0,0.6)] flex flex-col max-h-[65vh] overflow-hidden"
      role="dialog"
      aria-label={t.villagerChatTitle}
    >
      {/* Header: Name, profession, 8-heart health bar */}
      <div className="px-4 py-3 border-b border-stone-800 bg-[#121713] flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {villager.isKing && <Crown className="w-4 h-4 text-amber-300 shrink-0" />}
            <h3 className={`text-sm font-bold truncate ${villager.isKing ? 'text-amber-200' : 'text-white'}`}>
              {villagerName}
            </h3>
            <span className="text-xs text-stone-400 truncate">· {villagerProf}</span>
          </div>
          {villager.isKing ? (
            <div className="flex items-center gap-2 mt-1.5">
              <div className="w-36 h-2.5 rounded-sm bg-stone-800 border border-amber-500/60 overflow-hidden">
                <div
                  className="h-full bg-amber-400 transition-all duration-300"
                  style={{ width: `${Math.max(0, Math.min(100, (currentHp / Math.max(1, villager.maxHealth)) * 100))}%` }}
                />
              </div>
              <span className="text-[11px] font-mono tabular-nums text-amber-300 ltr-nums">
                {t.villagerHpLabel(currentHp, villager.maxHealth)}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1 mt-1.5 flex-wrap">
              {Array.from({ length: Math.min(12, villager.maxHealth) }).map((_, idx) => {
                const filled = idx < currentHp;
                return (
                  <Heart
                    key={idx}
                    className={`w-3.5 h-3.5 transition-colors ${
                      filled ? 'fill-rose-500 text-rose-500' : 'fill-transparent text-stone-600'
                    }`}
                    aria-hidden="true"
                  />
                );
              })}
              <span
                className={`text-[11px] font-mono tabular-nums ms-1.5 ${
                  defeated ? 'text-rose-400' : isLowHp ? 'text-amber-400' : 'text-stone-300'
                }`}
              >
                {t.villagerHpLabel(currentHp, villager.maxHealth)}
              </span>
            </div>
          )}
          {isLowHp && !villager.isKing && <p className="text-[11px] text-amber-300 mt-1">{t.villagerLowHp}</p>}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded text-stone-400 hover:text-white hover:bg-stone-800 transition-colors cursor-pointer shrink-0"
          aria-label={t.closeLabel}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Live profession activity, progress bar, work output & instant job reassignment */}
      {!defeated && !villager.isKing && (
        <div className="px-4 py-2.5 border-b border-stone-800 bg-[#141a15] space-y-2">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-1.5 text-emerald-300 font-medium truncate">
              <Briefcase className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{t.villagerActivities[villager.activity]}</span>
            </div>
            <span className="font-mono tabular-nums text-stone-300 shrink-0">
              {t.villagerWorkOutput}:{' '}
              <strong className="text-white">
                {language === 'fa' ? villager.inventoryLabelFa : villager.inventoryLabelEn}
              </strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1.5 rounded-full bg-stone-800 overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${Math.max(0, Math.min(100, Math.round(villager.taskProgress)))}%` }}
              />
            </div>
            <span className="text-[10px] font-mono tabular-nums text-stone-400 ltr-nums w-8 text-end">
              {formatNumber(Math.round(villager.taskProgress), language)}%
            </span>
          </div>
          <div className="flex items-center gap-1 flex-wrap pt-0.5">
            <span className="text-[10px] text-stone-400 me-1">{t.villagerJobSection}:</span>
            {VILLAGER_JOBS.map((jobId) => {
              const Icon = JOB_ICONS[jobId];
              const active = villager.job === jobId;
              return (
                <button
                  key={jobId}
                  type="button"
                  onClick={() => onChangeJob(villager.id, jobId)}
                  className={`flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-emerald-600 border-emerald-400 text-white'
                      : 'bg-[#0f1410] border-stone-700 text-stone-300 hover:border-emerald-400/70 hover:text-white'
                  }`}
                >
                  <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>{t.villagerJobs[jobId]}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Defeated banner */}
      {defeated && (
        <div className="px-4 py-2.5 bg-[#311618] border-b border-rose-500/50 text-xs text-rose-100 flex items-center gap-2">
          <Skull className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{t.villagerDefeated}</span>
        </div>
      )}

      {/* Conversation history */}
      <div ref={listRef} className="flex-1 overflow-y-auto mc-scroll p-3 space-y-2.5 min-h-[160px] max-h-[280px]">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] px-3 py-2 rounded text-xs leading-relaxed whitespace-pre-wrap break-words ${
                m.role === 'user'
                  ? 'bg-emerald-700 text-white'
                  : 'bg-[#101511] border border-stone-700/80 text-stone-100'
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}
        {sending && (
          <div className="flex justify-start">
            <div className="px-3 py-2 rounded text-xs bg-[#101511] border border-stone-700/80 text-stone-400">
              {t.villagerThinking}
            </div>
          </div>
        )}
      </div>

      {/* Error banner */}
      {errorText && (
        <div className="px-3 py-2 bg-[#2c210e] border-t border-amber-500/40 text-[11px] text-amber-200 leading-relaxed">
          {errorText}
        </div>
      )}

      {/* Quick prompts */}
      {!defeated && messages.length <= 1 && (
        <div className="px-3 py-2 border-t border-stone-800/80 bg-[#131914] flex flex-wrap gap-1.5">
          {t.villagerQuickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={sending}
              onClick={() => void sendMessage(prompt)}
              className="px-2 py-1 rounded bg-[#1b241d] hover:bg-[#263329] border border-stone-700 text-[11px] text-stone-200 transition-colors cursor-pointer disabled:opacity-40"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Input bar with voice mic + text send */}
      <form onSubmit={handleSubmit} className="p-2.5 border-t border-stone-800 bg-[#121713] flex items-center gap-2">
        <button
          type="button"
          disabled={defeated || sending}
          onClick={listening ? stopMic : startMic}
          className={`flex items-center gap-1 px-2.5 py-2 rounded text-xs font-semibold border transition-colors shrink-0 cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
            listening
              ? 'bg-rose-600 border-rose-500 text-white'
              : 'bg-[#101511] border-stone-700 text-stone-200 hover:border-emerald-400'
          }`}
          title={listening ? t.villagerMicStop : t.villagerMicStart}
        >
          {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{listening ? t.villagerMicStop : t.villagerMicStart}</span>
        </button>

        <input
          type="text"
          disabled={defeated || sending}
          value={interim || input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t.villagerInputPlaceholder}
          className="flex-1 min-w-0 px-3 py-2 rounded bg-[#0f1410] border border-stone-700 text-xs text-white placeholder:text-stone-500 focus:outline-none focus:border-emerald-400 disabled:opacity-40"
        />

        <button
          type="submit"
          disabled={defeated || sending || !(interim || input).trim()}
          className="flex items-center gap-1 px-3 py-2 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-35 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors shrink-0 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{t.villagerSend}</span>
        </button>
      </form>
    </div>
  );
}
