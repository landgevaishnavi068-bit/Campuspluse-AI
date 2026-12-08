import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  Database,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PageHeader } from '../components/ui/PageHeader';
import type { PulseChatMessage } from '../types/campus';

const SUGGESTED_QUESTIONS = [
  'What is my attendance percentage?',
  'Which students have attendance below 75%?',
  "Summarize today's announcements.",
  'What assignments are due this week?',
  'Show upcoming campus events.',
  'Give me a summary of class performance.',
];

const CHAT_STORAGE_PREFIX = 'campuspulse_ai_history_v1_';

export function PulseIntelligencePage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [healthStatus, setHealthStatus] = useState<{ checked: boolean; geminiConfigured: boolean }>({
    checked: false,
    geminiConfigured: false,
  });
  const [messages, setMessages] = useState<PulseChatMessage[]>([]);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => {
        setHealthStatus({ checked: true, geminiConfigured: Boolean(data?.geminiConfigured) });
      })
      .catch(() => {
        setHealthStatus({ checked: true, geminiConfigured: false });
      });
  }, []);

  useEffect(() => {
    if (!user) return;
    try {
      const saved = localStorage.getItem(`${CHAT_STORAGE_PREFIX}${user.role}`);
      if (saved) {
        setMessages(JSON.parse(saved) as PulseChatMessage[]);
      } else {
        setMessages([]);
      }
    } catch {
      setMessages([]);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    try {
      localStorage.setItem(`${CHAT_STORAGE_PREFIX}${user.role}`, JSON.stringify(messages));
    } catch {
      // ignore
    }
  }, [messages, user]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  if (!user) return null;

  const sendPrompt = async (promptText: string, mode: 'ai' | 'deterministic' = 'ai') => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    const userMsg: PulseChatMessage = {
      id: `msg-${Date.now()}-u`,
      sender: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    const endpoint = mode === 'deterministic' ? '/api/pulse-ai/deterministic' : '/api/pulse-ai';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: messages.slice(-6).map((m) => ({ sender: m.sender, content: m.content })),
          role: user.role,
          userId: user.uid,
          collegeId: user.collegeId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const errorMsg: PulseChatMessage = {
          id: `msg-${Date.now()}-err`,
          sender: 'assistant',
          content: data?.error || 'Unable to process request right now.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          mode: 'error',
          verifiedFacts: Array.isArray(data?.verifiedFacts) ? data.verifiedFacts : undefined,
          authorizedScope: data?.authorizedScope,
        };
        setMessages((prev) => [...prev, errorMsg]);
        return;
      }

      const aiMsg: PulseChatMessage = {
        id: `msg-${Date.now()}-a`,
        sender: 'assistant',
        content: data.answer,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        mode: data.mode === 'deterministic' ? 'deterministic' : 'live-ai',
        model: data.model,
        verifiedFacts: data.verifiedFacts,
        authorizedScope: data.authorizedScope,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      const errorMsg: PulseChatMessage = {
        id: `msg-${Date.now()}-net`,
        sender: 'assistant',
        content:
          err instanceof Error
            ? `Network error reaching Pulse Intelligence backend: ${err.message}`
            : 'Network error reaching Pulse Intelligence backend.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        mode: 'error',
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setMessages([]);
    showToast('Conversation Cleared', 'Pulse Intelligence chat history has been reset.');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Pulse Intelligence"
        description="Role-aware campus AI assistant grounded strictly in verified institutional records and deterministic attendance calculations."
        actions={
          <button
            type="button"
            onClick={handleClear}
            disabled={messages.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-[#475569] dark:text-slate-200 hover:bg-[#EEF2F8] dark:hover:bg-slate-800 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Clear Conversation</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Main Conversation Panel */}
        <div className="xl:col-span-8 bg-white dark:bg-slate-900 border border-[#E8ECF2] dark:border-slate-800 rounded-xl shadow-[0_1px_2px_rgba(16,24,40,0.03)] flex flex-col h-[calc(100vh-13.5rem)] min-h-[540px] overflow-hidden">
          {/* Distinctive Purple/Blue AI Header */}
          <div className="px-5 py-4 bg-gradient-to-r from-[#8054D9] to-[#4779E8] text-white flex items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-xs flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-white" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-bold tracking-tight truncate">
                  Pulse Intelligence Assistant
                </h2>
                <p className="text-xs text-white/85 truncate">
                  Authorized as {user.name} · {user.role.toUpperCase()} Scope
                </p>
              </div>
            </div>
            <div className="text-right shrink-0 hidden sm:block">
              <span className="text-[11px] font-medium text-white/90">
                {healthStatus.checked
                  ? healthStatus.geminiConfigured
                    ? 'Backend AI Connected'
                    : 'AI Key Not Configured (Deterministic Lookup Available)'
                  : 'Checking Backend...'}
              </span>
            </div>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto py-8">
                <div className="w-14 h-14 rounded-2xl bg-[#F0E5FA] dark:bg-purple-950/60 text-[#8054D9] dark:text-purple-300 flex items-center justify-center mb-4">
                  <Bot className="w-7 h-7" aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold text-[#202936] dark:text-white">
                  Ask Pulse Intelligence About Your Campus
                </h3>
                <p className="text-xs text-[#788392] dark:text-slate-400 mt-1.5 leading-relaxed">
                  Every calculation runs deterministically on the backend within your{' '}
                  <strong className="text-[#202936] dark:text-slate-200">{user.role}</strong>{' '}
                  authorization boundary. Select a suggested question below or type your own.
                </p>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2 w-full">
                  {SUGGESTED_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendPrompt(q, healthStatus.geminiConfigured ? 'ai' : 'deterministic')}
                      className="text-left px-3.5 py-2.5 rounded-xl border border-[#E8ECF2] dark:border-slate-800 bg-[#EEF2F8]/50 dark:bg-slate-800/50 hover:border-[#8054D9]/50 hover:bg-[#F0E5FA]/40 dark:hover:bg-purple-950/30 text-xs font-medium text-[#202936] dark:text-slate-200 transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => {
                const isUser = msg.sender === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                        isUser
                          ? 'bg-[#239F91] text-white'
                          : msg.mode === 'error'
                            ? 'bg-[#FCE4E6] text-[#D93848] dark:bg-rose-950/60 dark:text-rose-300'
                            : 'bg-[#F0E5FA] text-[#8054D9] dark:bg-purple-950/60 dark:text-purple-300'
                      }`}
                    >
                      {isUser ? (
                        <UserIcon className="w-4 h-4" />
                      ) : msg.mode === 'error' ? (
                        <AlertCircle className="w-4 h-4" />
                      ) : (
                        <Sparkles className="w-4 h-4" />
                      )}
                    </div>

                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                        isUser
                          ? 'bg-[#4779E8] text-white rounded-tr-xs'
                          : msg.mode === 'error'
                            ? 'bg-[#FCE4E6]/60 dark:bg-rose-950/30 border border-[#F5CED2] dark:border-rose-900 text-[#9F2432] dark:text-rose-200 rounded-tl-xs'
                            : 'bg-[#EEF2F8]/80 dark:bg-slate-800/80 border border-[#E8ECF2] dark:border-slate-700 text-[#202936] dark:text-slate-100 rounded-tl-xs'
                      }`}
                    >
                      {!isUser && (
                        <div className="flex items-center justify-between gap-3 mb-1.5 text-[11px] font-semibold">
                          <span className="inline-flex items-center gap-1">
                            {msg.mode === 'live-ai' ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#8054D9]" />
                                <span className="text-[#8054D9] dark:text-purple-300">
                                  Live Gemini AI ({msg.model || 'gemini-4-hydrogen'})
                                </span>
                              </>
                            ) : msg.mode === 'deterministic' ? (
                              <>
                                <Database className="w-3.5 h-3.5 text-[#239F91]" />
                                <span className="text-[#239F91]">
                                  Deterministic Backend Calculation (No LLM)
                                </span>
                              </>
                            ) : (
                              <span>Pulse Intelligence Notice</span>
                            )}
                          </span>
                          <span className="text-[#788392] dark:text-slate-400 font-normal">
                            {msg.timestamp}
                          </span>
                        </div>
                      )}

                      <div className="whitespace-pre-wrap">{msg.content}</div>

                      {msg.verifiedFacts && msg.verifiedFacts.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-black/10 dark:border-white/10">
                          <p className="text-[11px] font-semibold text-[#475569] dark:text-slate-300 mb-1">
                            Verified Backend Facts ({msg.authorizedScope})
                          </p>
                          <ul className="space-y-0.5 text-[11px] text-[#475569] dark:text-slate-400">
                            {msg.verifiedFacts.map((fact, idx) => (
                              <li key={idx}>· {fact}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {msg.mode === 'error' && (
                        <div className="mt-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              const lastUser = [...messages].reverse().find((m) => m.sender === 'user');
                              if (lastUser) sendPrompt(lastUser.content, 'deterministic');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-[#E8ECF2] dark:border-slate-700 text-[11px] font-semibold text-[#202936] dark:text-slate-100 hover:bg-[#EEF2F8] dark:hover:bg-slate-800 transition-colors"
                          >
                            Run Deterministic Data Lookup Instead
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {loading && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#F0E5FA] dark:bg-purple-950/60 text-[#8054D9] flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4 animate-spin" />
                </div>
                <div className="px-4 py-3 rounded-2xl rounded-tl-xs bg-[#EEF2F8] dark:bg-slate-800 text-xs text-[#788392] dark:text-slate-300">
                  Computing verified campus metrics and generating response...
                </div>
              </div>
            )}
            <div ref={scrollEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendPrompt(input, 'ai');
            }}
            className="p-3.5 border-t border-[#E8ECF2] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-900/80 flex items-center gap-2.5 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask Pulse AI as ${user.role}...`}
              className="flex-1 px-3.5 py-2.5 text-xs bg-white dark:bg-slate-800 border border-[#E8ECF2] dark:border-slate-700 rounded-xl text-[#202936] dark:text-slate-100 placeholder:text-[#788392] focus:outline-none focus:ring-2 focus:ring-[#8054D9]/30 focus:border-[#8054D9]"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#8054D9] hover:bg-[#6E42C7] disabled:opacity-45 text-white text-xs font-semibold transition-colors shrink-0"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Send</span>
            </button>
          </form>
        </div>

        {/* Right Guardrails & Quick Prompts Sidebar */}
        <div className="xl:col-span-4 space-y-5">
          <div className="bg-white dark:bg-slate-900 border border-[#E8ECF2] dark:border-slate-800 rounded-xl p-5">
            <div className="flex items-center gap-2.5 mb-3">
              <ShieldCheck className="w-4 h-4 text-[#239F91]" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-[#202936] dark:text-white">
                Data & Privacy Boundaries
              </h3>
            </div>
            <ul className="space-y-2.5 text-xs text-[#475569] dark:text-slate-300 leading-relaxed">
              <li>
                · <strong className="text-[#202936] dark:text-white">Deterministic Metrics:</strong>{' '}
                Attendance percentages, CGPA averages, and threshold alerts are computed on the server before AI synthesis.
              </li>
              <li>
                · <strong className="text-[#202936] dark:text-white">Role Isolation:</strong>{' '}
                {user.role === 'student'
                  ? 'Student accounts can only query their own academic profile, class timetable, and public notices.'
                  : user.role === 'faculty'
                    ? 'Faculty accounts are scoped strictly to their assigned classes and supervised students.'
                    : 'Administrator accounts can query college-wide metrics within CampusPulse Demo University.'}
              </li>
              <li>
                · <strong className="text-[#202936] dark:text-white">Verified Grounding:</strong>{' '}
                Responses distinguish verified campus records from AI explanations.
              </li>
            </ul>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-[#E8ECF2] dark:border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-[#202936] dark:text-white mb-3">
              Suggested Prompts
            </h3>
            <div className="space-y-2">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendPrompt(q, healthStatus.geminiConfigured ? 'ai' : 'deterministic')}
                  className="w-full text-left px-3 py-2 rounded-lg bg-[#EEF2F8]/70 dark:bg-slate-800/70 hover:bg-[#F0E5FA] dark:hover:bg-purple-950/40 text-xs font-medium text-[#202936] dark:text-slate-200 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
