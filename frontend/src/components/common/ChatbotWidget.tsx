import { FormEvent, useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, CircleHelp, MessageCircle, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import { api } from '@/services/api';

type ChatMode = 'ai' | 'fallback' | 'verified' | 'offline' | 'ready';
type Message = { role: 'user' | 'assistant'; text: string; createdAt: string };
type ChatConfig = { enabled: boolean; welcome_message: string; allow_enquiries: boolean; suggested_questions: string[] };
type Enquiry = { name: string; email: string; phone: string; message: string; consent: boolean };

const SESSION_STORAGE_KEY = 'altar_chatbot_session';
const FALLBACK_WELCOME = 'Peace and welcome. I can help with ministry information, events, Daily Word, gates, missions, prayer, partnership, and contact details.';
const DEFAULT_QUESTIONS = ['How can I contact the ministry?', 'What are the national gates?', 'How do I partner or give?', 'Who is the founder?'];
const timestamp = () => new Date().toISOString();
const newSessionKey = () => {
  try { return window.crypto.randomUUID(); } catch { return `${Date.now()}-${Math.random().toString(36).slice(2)}`; }
};
const getSessionKey = () => {
  let key = '';
  try { key = sessionStorage.getItem(SESSION_STORAGE_KEY) || ''; } catch { /* use a short-lived session when storage is unavailable */ }
  if (!key) {
    key = newSessionKey();
    try { sessionStorage.setItem(SESSION_STORAGE_KEY, key); } catch { /* the conversation can still proceed without persistence */ }
  }
  return key;
};

export default function ChatbotWidget() {
  const [config, setConfig] = useState<ChatConfig>({ enabled: true, welcome_message: FALLBACK_WELCOME, allow_enquiries: false, suggested_questions: DEFAULT_QUESTIONS });
  const [configLoading, setConfigLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [session, setSession] = useState('');
  const [mode, setMode] = useState<ChatMode>('ready');
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatError, setChatError] = useState('');
  const [showEnquiry, setShowEnquiry] = useState(false);
  const [enquiry, setEnquiry] = useState<Enquiry>({ name: '', email: '', phone: '', message: '', consent: true });
  const [enquiryStatus, setEnquiryStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [enquiryMessage, setEnquiryMessage] = useState('');
  const [enquiryError, setEnquiryError] = useState('');
  const threadRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSession(getSessionKey());
    api.get<Partial<ChatConfig>>('/chatbot/config').then(result => {
      setConfig({
        enabled: result.enabled !== false,
        welcome_message: typeof result.welcome_message === 'string' && result.welcome_message.trim() ? result.welcome_message : FALLBACK_WELCOME,
        allow_enquiries: result.allow_enquiries === true,
        suggested_questions: Array.isArray(result.suggested_questions) && result.suggested_questions.length
          ? result.suggested_questions.filter(q => typeof q === 'string' && q.trim()).slice(0, 6)
          : DEFAULT_QUESTIONS,
      });
    }).catch(() => {
      setConfig(current => ({ ...current, welcome_message: FALLBACK_WELCOME }));
      setMode('offline');
    }).finally(() => setConfigLoading(false));
  }, []);

  useEffect(() => {
    if (open && messages.length === 0) setMessages([{ role: 'assistant', text: config.welcome_message, createdAt: timestamp() }]);
  }, [open, config.welcome_message, messages.length]);

  useEffect(() => {
    if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight;
  }, [messages, loading]);

  useEffect(() => {
    if (open) window.setTimeout(() => inputRef.current?.focus(), 100);
  }, [open]);

  const appendAssistant = (text: string) => setMessages(items => [...items, { role: 'assistant', text, createdAt: timestamp() }]);

  const send = async (value: string) => {
    const text = value.trim();
    if (!text || loading || text.length > 2000) return;
    setChatError('');
    setMessages(items => [...items, { role: 'user', text, createdAt: timestamp() }]);
    setInput('');
    setLoading(true);
    try {
      const result = await api.post<{ ok: boolean; reply: string; session_key: string; mode: 'ai' | 'fallback' | 'verified'; timestamp: string }>('/chatbot/message', { message: text, session_key: session || getSessionKey() });
      if (!result?.ok || !result.reply) throw new Error('The assistant did not return a response. Please try again.');
      setSession(result.session_key || session);
      setMode(result.mode);
      setMessages(items => [...items, { role: 'assistant', text: result.reply, createdAt: result.timestamp || timestamp() }]);
    } catch (error) {
      setMode('offline');
      setChatError(error instanceof Error ? error.message : 'The assistant could not be reached. Please try again.');
      appendAssistant('I could not retrieve an answer just now. Please try again or send a message to the ministry team.');
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const clearConversation = () => {
    const nextSession = newSessionKey();
    try { sessionStorage.setItem(SESSION_STORAGE_KEY, nextSession); } catch { /* the conversation can still proceed without persistence */ }
    setSession(nextSession);
    setMessages([{ role: 'assistant', text: config.welcome_message, createdAt: timestamp() }]);
    setMode('ready');
    setChatError('');
    setShowEnquiry(false);
  };

  const submitEnquiry = async (event: FormEvent) => {
    event.preventDefault();
    if (!enquiry.consent) {
      setEnquiryError('Please give consent before sending your enquiry.');
      return;
    }
    setEnquiryError('');
    setEnquiryMessage('');
    setEnquiryStatus('sending');
    try {
      const result = await api.post<{ ok: boolean; id: number | string; message: string }>('/chatbot/enquiries', { ...enquiry, consent: true, session_key: session || getSessionKey() });
      if (!result?.ok) throw new Error(result?.message || 'Your request could not be submitted. Please try again.');
      setEnquiryStatus('sent');
      setEnquiryMessage(result.message || 'Your message has been received.');
      setEnquiry({ name: '', email: '', phone: '', message: '', consent: true });
    } catch (error) {
      setEnquiryStatus('idle');
      setEnquiryError(error instanceof Error ? error.message : 'Your request could not be submitted. Please try again.');
    }
  };

  if (configLoading || !config.enabled) return null;

  const modeText: Record<ChatMode, string> = {
    ready: 'Here to help with ministry questions',
    ai: 'AI-assisted · Please verify important details',
    fallback: 'Verified ministry information',
    verified: 'Verified ministry information',
    offline: 'Connection interrupted',
  };

  return (
    <div className="fixed right-4 bottom-20 lg:bottom-6 z-[70]">
      {open && (
        <section aria-label="Ministry Assistant chat" className="mb-3 flex max-h-[min(42rem,calc(100dvh-8rem))] w-[min(94vw,400px)] flex-col overflow-hidden border border-gold/20 bg-ivory shadow-premium sm:rounded-sm">
          <header className="flex items-start justify-between gap-3 bg-midnight px-4 py-4 text-ivory">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-gold/30 bg-gold/10 text-gold"><Sparkles size={18} aria-hidden="true" /></span>
              <div className="min-w-0">
                <h2 className="font-display text-lg leading-tight">Ministry Assistant</h2>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-ivory/70"><span className={`h-1.5 w-1.5 rounded-full ${mode === 'offline' ? 'bg-amber-400' : 'bg-emerald-400'}`} aria-hidden="true" />{modeText[mode]}</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button type="button" onClick={clearConversation} className="rounded-sm p-2 text-ivory/70 hover:bg-white/10 hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold" aria-label="Start a new conversation" title="Start a new conversation"><RotateCcw size={16} /></button>
              <button type="button" onClick={() => setOpen(false)} className="rounded-sm p-2 text-ivory/70 hover:bg-white/10 hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold" aria-label="Close chat"><X size={18} /></button>
            </div>
          </header>

          <div ref={threadRef} className="min-h-40 flex-1 space-y-3 overflow-y-auto bg-[#F8F5EF] p-4" aria-label="Conversation" aria-live="polite" aria-relevant="additions text">
            {messages.map((message, index) => (
              <div key={`${message.createdAt}-${index}`} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <article className={`max-w-[88%] border px-3 py-2.5 ${message.role === 'user' ? 'border-midnight bg-midnight text-ivory' : 'border-gold/15 bg-white text-midnight/85'}`}>
                  <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{message.text}</p>
                  <time className={`mt-1.5 block text-[10px] ${message.role === 'user' ? 'text-ivory/55' : 'text-midnight/45'}`} dateTime={message.createdAt}>{new Date(message.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</time>
                </article>
              </div>
            ))}
            {loading && <div className="flex items-center gap-2 text-xs text-midnight/60" role="status"><span className="h-2 w-2 animate-pulse motion-reduce:animate-none rounded-full bg-gold" /> Ministry Assistant is preparing a response…</div>}
            {!messages.length && !loading && <p className="text-sm text-midnight/55">Your conversation will appear here.</p>}
          </div>

          {chatError && <p role="alert" className="border-t border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">{chatError}</p>}

          {messages.length <= 1 && (
            <div className="border-t border-gold/10 bg-white px-3 py-3">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-dark">A few things you can ask</p>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {config.suggested_questions.map(question => <button key={question} type="button" onClick={() => send(question)} disabled={loading} className="shrink-0 border border-gold/20 bg-ivory px-3 py-2 text-left text-xs text-midnight/80 transition hover:border-gold/50 hover:bg-gold/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold disabled:opacity-50">{question}</button>)}
              </div>
            </div>
          )}

          {config.allow_enquiries && (
            <div className="border-t border-gold/10 bg-white">
              <button type="button" onClick={() => setShowEnquiry(value => !value)} className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium text-midnight hover:bg-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold" aria-expanded={showEnquiry}>
                <span className="flex items-center gap-2"><CircleHelp size={16} className="text-gold-dark" /> Would you like a person to follow up?</span><ChevronDown size={16} className={`transition-transform ${showEnquiry ? 'rotate-180' : ''}`} />
              </button>
              {showEnquiry && (
                <form onSubmit={submitEnquiry} className="space-y-3 border-t border-gold/10 p-4">
                  {enquiryStatus === 'sent' ? <p role="status" className="border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900"><Check size={16} className="mr-2 inline" />{enquiryMessage}</p> : <>
                    <p className="text-xs leading-relaxed text-midnight/60">Share your details and the ministry team can get back to you. Your consent is required to send this request.</p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block"><span className="label-premium">Name</span><input className="input-premium !py-2.5 text-sm" autoComplete="name" value={enquiry.name} onChange={event => setEnquiry({ ...enquiry, name: event.target.value })} required maxLength={120} /></label>
                      <label className="block"><span className="label-premium">Email</span><input className="input-premium !py-2.5 text-sm" type="email" autoComplete="email" value={enquiry.email} onChange={event => setEnquiry({ ...enquiry, email: event.target.value })} required maxLength={190} /></label>
                    </div>
                    <label className="block"><span className="label-premium">Phone <span className="font-normal normal-case text-midnight/50">(optional)</span></span><input className="input-premium !py-2.5 text-sm" type="tel" autoComplete="tel" value={enquiry.phone} onChange={event => setEnquiry({ ...enquiry, phone: event.target.value })} maxLength={40} /></label>
                    <label className="block"><span className="label-premium">How can we help?</span><textarea className="input-premium min-h-20 !py-2.5 text-sm" value={enquiry.message} onChange={event => setEnquiry({ ...enquiry, message: event.target.value })} required maxLength={2000} /></label>
                    <label className="flex items-start gap-2 text-xs leading-relaxed text-midnight/70"><input type="checkbox" className="mt-0.5 accent-[#B58A3A]" checked={enquiry.consent} onChange={event => setEnquiry({ ...enquiry, consent: event.target.checked })} required /><span>I agree that the ministry may use these details to respond to my enquiry.</span></label>
                    {enquiryError && <p role="alert" className="text-xs text-red-700">{enquiryError}</p>}
                    <button type="submit" className="btn-gold w-full justify-center !py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-60" disabled={enquiryStatus === 'sending' || !enquiry.consent}>{enquiryStatus === 'sending' ? 'Sending request…' : 'Request a follow-up'}</button>
                  </>}
                </form>
              )}
            </div>
          )}

          <form className="flex items-end gap-2 border-t border-gold/15 bg-white p-3" onSubmit={event => { event.preventDefault(); void send(input); }}>
            <label className="min-w-0 flex-1">
              <span className="sr-only">Your message</span>
              <input ref={inputRef} value={input} onChange={event => setInput(event.target.value)} className="input-premium !py-2.5 !text-sm" placeholder="Ask a question…" aria-label="Message the ministry assistant" maxLength={2000} disabled={loading} />
              <span className="mt-1 block text-right text-[10px] text-midnight/45">{input.length}/2000</span>
            </label>
            <button type="submit" disabled={loading || !input.trim()} className="btn-gold !px-3 !py-2.5 disabled:cursor-not-allowed disabled:opacity-50" aria-label={loading ? 'Sending message' : 'Send message'}><Send size={16} /></button>
          </form>
          <p className="border-t border-gold/10 bg-white px-4 pb-3 text-[10px] leading-relaxed text-midnight/55">Please verify important details with the ministry. Do not share passwords or other sensitive information.</p>
        </section>
      )}
      <button type="button" onClick={() => setOpen(value => !value)} className="ml-auto flex items-center gap-2 border border-gold/40 bg-midnight px-4 py-3 text-gold shadow-premium transition hover:bg-midnight/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold" aria-label={open ? 'Close ministry assistant' : 'Open ministry assistant'} aria-expanded={open}>
        {open ? <ChevronDown size={18} /> : <MessageCircle size={18} />}<span className="hidden text-sm font-medium sm:inline">Ministry Assistant</span>
      </button>
    </div>
  );
}
