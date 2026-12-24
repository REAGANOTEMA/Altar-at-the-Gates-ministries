import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { Activity, Bot, BookOpen, Check, ChevronDown, ChevronRight, CircleAlert, Clock3, Eye, MessageSquareText, Pencil, Plus, RefreshCw, Save, Send, Settings2, ShieldCheck, Trash2, Users, X } from 'lucide-react';
import { api } from '@/services/api';

type Tab = 'settings' | 'knowledge' | 'conversations' | 'enquiries' | 'usage';
type Settings = Record<string, any>;
type Knowledge = { id: number; category: string; question: string; answer: string; keywords: string[] | string; is_active: boolean | number; sort_order: number };
type Conversation = { id: number; session_key: string; created_at: string; updated_at: string; last_message: string; message_count: number };
type ChatMessage = { role: string; message: string; created_at: string };
type Enquiry = { id: number; name: string; email: string; phone?: string | null; message: string; status: 'new' | 'contacted' | 'resolved'; consent_at?: string | null; created_at?: string };
type PeriodUsage = { requests?: number; input_tokens?: number; output_tokens?: number };
type Usage = { daily?: PeriodUsage; monthly?: PeriodUsage; [key: string]: any };
type InitialResponse = { settings?: Settings; knowledge?: Knowledge[]; stats?: Record<string, any> };
type KnowledgeForm = Omit<Knowledge, 'id' | 'keywords'> & { id?: number; keywords: string };

const initialSettings: Settings = {
  enabled: null,
  welcome_message: '',
  instructions: '',
  model: '',
  max_messages: '',
  max_response_tokens: '',
  allow_enquiries: null,
  visitor_daily_requests: '',
  visitor_monthly_requests: '',
  visitor_daily_tokens: '',
  visitor_monthly_tokens: '',
  global_daily_requests: '',
  global_monthly_requests: '',
  global_daily_tokens: '',
  global_monthly_tokens: '',
};

const tabs: { id: Tab; label: string; icon: typeof Settings2 }[] = [
  { id: 'settings', label: 'Settings', icon: Settings2 },
  { id: 'knowledge', label: 'Knowledge', icon: BookOpen },
  { id: 'conversations', label: 'Conversations', icon: MessageSquareText },
  { id: 'enquiries', label: 'Enquiries', icon: Users },
  { id: 'usage', label: 'Usage', icon: Activity },
];

const displayDate = (value?: string | null) => value ? new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '—';
const keywordText = (value: string[] | string | undefined) => Array.isArray(value) ? value.join(', ') : value || '';
const ensureWriteSucceeded = (result: { ok?: boolean; message?: string } | null, fallback: string) => {
  if (result?.ok === false) throw new Error(result.message || fallback);
};

function Notice({ tone = 'error', children }: { tone?: 'error' | 'success' | 'info'; children: React.ReactNode }) {
  const styles = {
    error: 'border-red-200 bg-red-50 text-red-900',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    info: 'border-gold/20 bg-gold/5 text-midnight/75',
  };
  return <div role={tone === 'error' ? 'alert' : 'status'} className={`flex items-start gap-2 border px-4 py-3 text-sm ${styles[tone]}`}>{tone === 'error' ? <CircleAlert size={17} className="mt-0.5 shrink-0" /> : <Check size={17} className="mt-0.5 shrink-0" />}{children}</div>;
}

function Panel({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <section className={`border border-gold/10 bg-white shadow-card ${className}`}>{children}</section>;
}

export default function AdminChatbotPage() {
  const [tab, setTab] = useState<Tab>('settings');
  const [settings, setSettings] = useState<Settings>(initialSettings);
  const [initialLoading, setInitialLoading] = useState(true);
  const [initialError, setInitialError] = useState('');
  const [knowledge, setKnowledge] = useState<Knowledge[]>([]);
  const [stats, setStats] = useState<Record<string, any>>({});
  const [settingsDirty, setSettingsDirty] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState('');
  const [testPrompt, setTestPrompt] = useState('');
  const [testResult, setTestResult] = useState<{ reply: string; mode: string } | null>(null);
  const [testError, setTestError] = useState('');
  const [testLoading, setTestLoading] = useState(false);
  const [knowledgeForm, setKnowledgeForm] = useState<KnowledgeForm | null>(null);
  const [knowledgeSaving, setKnowledgeSaving] = useState(false);
  const [knowledgeError, setKnowledgeError] = useState('');
  const [knowledgeMessage, setKnowledgeMessage] = useState('');
  const [knowledgeFilter, setKnowledgeFilter] = useState('');
  const [knowledgeBusyId, setKnowledgeBusyId] = useState<number | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [conversationsLoading, setConversationsLoading] = useState(false);
  const [conversationsError, setConversationsError] = useState('');
  const [selectedConversation, setSelectedConversation] = useState<number | null>(null);
  const [transcript, setTranscript] = useState<ChatMessage[]>([]);
  const [transcriptLoading, setTranscriptLoading] = useState(false);
  const [transcriptError, setTranscriptError] = useState('');
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [enquiriesLoading, setEnquiriesLoading] = useState(false);
  const [enquiriesError, setEnquiriesError] = useState('');
  const [enquiryBusyId, setEnquiryBusyId] = useState<number | null>(null);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [usageLoading, setUsageLoading] = useState(false);
  const [usageError, setUsageError] = useState('');

  const loadInitial = useCallback(async () => {
    setInitialLoading(true);
    setInitialError('');
    try {
      const result = await api.get<InitialResponse>('/admin/chatbot');
      setSettings({ ...initialSettings, ...(result.settings || {}) });
      setKnowledge(Array.isArray(result.knowledge) ? result.knowledge : []);
      setStats(result.stats || {});
      setSettingsDirty(false);
    } catch (error) {
      setInitialError(error instanceof Error ? error.message : 'Chatbot settings could not be loaded.');
    } finally { setInitialLoading(false); }
  }, []);

  const reloadKnowledge = async () => {
    try {
      const result = await api.get<InitialResponse>('/admin/chatbot');
      setKnowledge(Array.isArray(result.knowledge) ? result.knowledge : []);
    } catch (error) {
      setKnowledgeError(error instanceof Error ? `Saved, but the list could not be refreshed: ${error.message}` : 'Saved, but the list could not be refreshed.');
    }
  };

  const loadConversations = useCallback(async () => {
    setConversationsLoading(true);
    setConversationsError('');
    try {
      const result = await api.get<{ data: Conversation[] }>('/admin/chatbot/conversations');
      setConversations(Array.isArray(result.data) ? result.data : []);
    } catch (error) {
      setConversationsError(error instanceof Error ? error.message : 'Conversations could not be loaded.');
    } finally { setConversationsLoading(false); }
  }, []);

  const loadEnquiries = useCallback(async () => {
    setEnquiriesLoading(true);
    setEnquiriesError('');
    try {
      const result = await api.get<{ data: Enquiry[] }>('/admin/chatbot/enquiries');
      setEnquiries(Array.isArray(result.data) ? result.data : []);
    } catch (error) {
      setEnquiriesError(error instanceof Error ? error.message : 'Enquiries could not be loaded.');
    } finally { setEnquiriesLoading(false); }
  }, []);

  const loadUsage = useCallback(async () => {
    setUsageLoading(true);
    setUsageError('');
    try { setUsage(await api.get<Usage>('/admin/chatbot/usage')); }
    catch (error) { setUsageError(error instanceof Error ? error.message : 'Usage data could not be loaded.'); }
    finally { setUsageLoading(false); }
  }, []);

  useEffect(() => { void loadInitial(); void loadConversations(); void loadEnquiries(); void loadUsage(); }, [loadInitial, loadConversations, loadEnquiries, loadUsage]);

  const filteredKnowledge = useMemo(() => {
    const query = knowledgeFilter.trim().toLowerCase();
    return knowledge.filter(item => !query || [item.category, item.question, item.answer, keywordText(item.keywords)].join(' ').toLowerCase().includes(query));
  }, [knowledge, knowledgeFilter]);

  const setSetting = (key: string, value: any) => {
    setSettings(current => ({ ...current, [key]: value }));
    setSettingsDirty(true);
    setSettingsMessage('');
  };

  const saveSettings = async (event: FormEvent) => {
    event.preventDefault();
    setSettingsSaving(true);
    setSettingsMessage('');
    try {
      const result = await api.put<{ ok?: boolean; message?: string }>('/admin/chatbot/settings', { settings });
      ensureWriteSucceeded(result, 'Settings could not be saved.');
      setSettingsDirty(false);
      setSettingsMessage('Settings saved.');
    } catch (error) {
      setSettingsMessage(error instanceof Error ? error.message : 'Settings could not be saved.');
    } finally { setSettingsSaving(false); }
  };

  const runTest = async (event: FormEvent) => {
    event.preventDefault();
    if (!testPrompt.trim()) return;
    setTestLoading(true);
    setTestError('');
    setTestResult(null);
    try { setTestResult(await api.post<{ reply: string; mode: string }>('/admin/chatbot/test', { message: testPrompt.trim() })); }
    catch (error) { setTestError(error instanceof Error ? error.message : 'The test request failed.'); }
    finally { setTestLoading(false); }
  };

  const loadTranscript = async (id: number) => {
    setSelectedConversation(id);
    setTranscript([]);
    setTranscriptError('');
    setTranscriptLoading(true);
    try {
      const result = await api.get<{ conversation: Conversation; messages: ChatMessage[] }>(`/admin/chatbot/conversations/${id}`);
      setTranscript(Array.isArray(result.messages) ? result.messages : []);
    } catch (error) {
      setTranscriptError(error instanceof Error ? error.message : 'This conversation could not be opened.');
    } finally { setTranscriptLoading(false); }
  };

  const changeEnquiryStatus = async (row: Enquiry, status: Enquiry['status']) => {
    setEnquiryBusyId(row.id);
    setEnquiriesError('');
    try {
      const result = await api.patch<{ ok?: boolean; message?: string }>(`/admin/chatbot/enquiries/${row.id}`, { status });
      ensureWriteSucceeded(result, 'The enquiry status could not be updated.');
      setEnquiries(current => current.map(item => item.id === row.id ? { ...item, status } : item));
    } catch (error) {
      setEnquiriesError(error instanceof Error ? error.message : 'The enquiry status could not be updated.');
    } finally { setEnquiryBusyId(null); }
  };

  const saveKnowledge = async (event: FormEvent) => {
    event.preventDefault();
    if (!knowledgeForm) return;
    setKnowledgeSaving(true);
    setKnowledgeError('');
    setKnowledgeMessage('');
    const payload = {
      category: knowledgeForm.category.trim(),
      question: knowledgeForm.question.trim(),
      answer: knowledgeForm.answer.trim(),
      keywords: knowledgeForm.keywords.split(',').map(word => word.trim()).filter(Boolean),
      is_active: Boolean(knowledgeForm.is_active),
      sort_order: Number(knowledgeForm.sort_order) || 0,
    };
    try {
      const result = knowledgeForm.id
        ? await api.put<{ ok?: boolean; message?: string }>(`/admin/chatbot/knowledge/${knowledgeForm.id}`, payload)
        : await api.post<{ ok?: boolean; message?: string }>('/admin/chatbot/knowledge', payload);
      ensureWriteSucceeded(result, 'The knowledge entry could not be saved.');
      setKnowledgeForm(null);
      setKnowledgeMessage('Knowledge entry saved.');
      await reloadKnowledge();
    } catch (error) {
      setKnowledgeError(error instanceof Error ? error.message : 'The knowledge entry could not be saved.');
    } finally { setKnowledgeSaving(false); }
  };

  const toggleKnowledge = async (item: Knowledge) => {
    setKnowledgeBusyId(item.id);
    setKnowledgeError('');
    setKnowledgeMessage('');
    try {
      const result = await api.put<{ ok?: boolean; message?: string }>(`/admin/chatbot/knowledge/${item.id}`, {
        category: item.category,
        question: item.question,
        answer: item.answer,
        keywords: Array.isArray(item.keywords) ? item.keywords : keywordText(item.keywords).split(',').map(value => value.trim()).filter(Boolean),
        is_active: !Boolean(item.is_active),
        sort_order: item.sort_order,
      });
      ensureWriteSucceeded(result, 'The knowledge entry could not be updated.');
      setKnowledgeMessage(item.is_active ? 'Knowledge entry deactivated.' : 'Knowledge entry activated.');
      await reloadKnowledge();
    } catch (error) {
      setKnowledgeError(error instanceof Error ? error.message : 'The knowledge entry could not be updated.');
    } finally { setKnowledgeBusyId(null); }
  };

  const deleteKnowledge = async (item: Knowledge) => {
    if (!window.confirm(`Permanently delete “${item.question}”?`)) return;
    setKnowledgeBusyId(item.id);
    setKnowledgeError('');
    setKnowledgeMessage('');
    try {
      const result = await api.del<{ ok?: boolean; message?: string }>(`/admin/chatbot/knowledge/${item.id}`);
      ensureWriteSucceeded(result, 'The knowledge entry could not be deleted.');
      setKnowledge(prev => prev.filter(row => row.id !== item.id));
      setKnowledgeMessage('Knowledge entry deleted.');
    } catch (error) {
      setKnowledgeError(error instanceof Error ? error.message : 'The knowledge entry could not be deleted.');
    } finally { setKnowledgeBusyId(null); }
  };

  const pageTitle = tabs.find(item => item.id === tab)?.label || 'Settings';

  return (
    <div className="mx-auto max-w-7xl">
      <header className="mb-7 border-b border-midnight/10 pb-6">
        <p className="section-kicker mb-2">Assistant operations</p>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><h2 className="font-display text-3xl text-midnight sm:text-4xl">Chatbot workspace</h2><p className="mt-2 max-w-2xl text-sm leading-relaxed text-midnight/65">Manage trusted answers, review visitor conversations, and monitor assistant safeguards.</p></div>
          <div className="inline-flex items-center gap-2 border border-gold/20 bg-white px-3 py-2 text-xs text-midnight/70"><span className={`h-2 w-2 rounded-full ${settings.enabled === true ? 'bg-emerald-500' : settings.enabled === false ? 'bg-midnight/30' : 'bg-amber-400'}`} />Assistant {settings.enabled === true ? 'enabled' : settings.enabled === false ? 'disabled' : 'status not reported'}</div>
        </div>
      </header>

      <nav aria-label="Chatbot administration sections" className="mb-6 overflow-x-auto border-b border-midnight/10">
        <div className="flex min-w-max gap-1">
          {tabs.map(({ id, label, icon: Icon }) => <button key={id} type="button" onClick={() => setTab(id)} aria-current={tab === id ? 'page' : undefined} className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold ${tab === id ? 'border-gold text-midnight' : 'border-transparent text-midnight/55 hover:border-midnight/20 hover:text-midnight'}`}><Icon size={16} />{label}</button>)}
        </div>
      </nav>

      {initialError && <div className="mb-5"><Notice>{initialError} <button type="button" className="ml-1 font-semibold underline" onClick={() => void loadInitial()}>Retry</button></Notice></div>}
      {initialLoading && <div className="mb-5 flex items-center gap-2 text-sm text-midnight/60" role="status"><span className="h-2 w-2 animate-pulse rounded-full bg-gold" />Loading chatbot configuration…</div>}

      {tab === 'settings' && (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(19rem,0.65fr)]">
          <Panel className="p-5 sm:p-7">
            <div className="mb-6 flex items-start gap-3"><span className="flex h-10 w-10 items-center justify-center bg-midnight text-gold"><Settings2 size={18} /></span><div><h3 className="font-display text-2xl text-midnight">Assistant settings</h3><p className="mt-1 text-sm text-midnight/60">Controls are sent to the server only when saved.</p></div></div>
            <form onSubmit={saveSettings} className="space-y-6">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex items-center justify-between gap-3 border border-gold/15 bg-ivory/50 p-4"><span><strong className="block text-sm text-midnight">Enable assistant</strong><span className="mt-1 block text-xs text-midnight/55">{settings.enabled === null ? 'Current state not reported by the server.' : 'Show the visitor chat widget.'}</span></span><input type="checkbox" className="h-5 w-5 accent-[#B58A3A]" checked={settings.enabled === true} onChange={event => setSetting('enabled', event.target.checked)} /></label>
                <label className="flex items-center justify-between gap-3 border border-gold/15 bg-ivory/50 p-4"><span><strong className="block text-sm text-midnight">Allow enquiries</strong><span className="mt-1 block text-xs text-midnight/55">{settings.allow_enquiries === null ? 'Current state not reported by the server.' : 'Offer a human follow-up form.'}</span></span><input type="checkbox" className="h-5 w-5 accent-[#B58A3A]" checked={settings.allow_enquiries === true} onChange={event => setSetting('allow_enquiries', event.target.checked)} /></label>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block"><span className="label-premium">Welcome message</span><textarea className="input-premium min-h-24" value={settings.welcome_message ?? ''} onChange={event => setSetting('welcome_message', event.target.value)} maxLength={1000} /></label>
                <label className="block"><span className="label-premium">Assistant instructions</span><textarea className="input-premium min-h-24" value={settings.instructions ?? ''} onChange={event => setSetting('instructions', event.target.value)} maxLength={10000} /><span className="mt-1 block text-xs text-midnight/50">Keep instructions focused on verified ministry information.</span></label>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block"><span className="label-premium">Model</span><input className="input-premium" value={settings.model ?? ''} onChange={event => setSetting('model', event.target.value)} placeholder="Configured on the server" maxLength={120} /></label>
                <NumberField label="Maximum messages per conversation" value={settings.max_messages} onChange={value => setSetting('max_messages', value)} min={1} />
                <NumberField label="Maximum response tokens" value={settings.max_response_tokens} onChange={value => setSetting('max_response_tokens', value)} min={1} />
              </div>
              <div className="border-t border-midnight/10 pt-5">
                <h4 className="font-display text-xl text-midnight">Request and token safeguards</h4>
                <p className="mt-1 text-sm text-midnight/55">Limits are applied by the backend. Empty or zero values are sent as configured.</p>
                <div className="mt-4 grid gap-5 lg:grid-cols-2">
                  <LimitGroup title="Per visitor" settings={settings} setSetting={setSetting} prefix="visitor" />
                  <LimitGroup title="Across all visitors" settings={settings} setSetting={setSetting} prefix="global" />
                </div>
              </div>
              {settingsMessage && <Notice tone={settingsDirty || !settingsMessage.endsWith('saved.') ? 'error' : 'success'}>{settingsMessage}</Notice>}
              <div className="flex flex-wrap items-center gap-3"><button type="submit" className="btn-gold disabled:cursor-not-allowed disabled:opacity-60" disabled={settingsSaving || initialLoading || Boolean(initialError) || !settingsDirty}><Save size={16} />{settingsSaving ? 'Saving…' : 'Save settings'}</button>{settingsDirty && <span className="text-xs text-midnight/55">Unsaved changes</span>}</div>
            </form>
          </Panel>

          <Panel className="p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center bg-gold/10 text-gold-dark"><Bot size={18} /></span><div><h3 className="font-display text-xl text-midnight">Test the assistant</h3><p className="text-xs text-midnight/55">Runs a live test request; no conversation is stored here.</p></div></div>
            <form onSubmit={runTest} className="space-y-3">
              <label className="block"><span className="label-premium">Test question</span><textarea className="input-premium min-h-28" value={testPrompt} onChange={event => setTestPrompt(event.target.value)} placeholder="Ask a question to test the current configuration…" maxLength={2000} required /></label>
              <button type="submit" className="btn-gold w-full justify-center disabled:opacity-60" disabled={testLoading || !testPrompt.trim()}><Send size={15} />{testLoading ? 'Testing…' : 'Run test'}</button>
            </form>
            {testError && <div className="mt-4"><Notice>{testError}</Notice></div>}
            {testResult && <div className="mt-4 border border-gold/20 bg-ivory/60 p-4"><div className="mb-2 flex items-center justify-between gap-3"><strong className="text-xs uppercase tracking-wider text-gold-dark">Live response</strong><span className="border border-gold/20 bg-white px-2 py-1 text-[10px] uppercase tracking-wider text-midnight/65">{testResult.mode}</span></div><p className="whitespace-pre-wrap text-sm leading-relaxed text-midnight/80">{testResult.reply || 'The test returned no reply.'}</p></div>}
            <div className="mt-6 border-t border-midnight/10 pt-5">
              <h4 className="font-display text-lg text-midnight">Current safeguards</h4>
              {Object.keys(stats).length ? <dl className="mt-3 space-y-2">{Object.entries(stats).slice(0, 8).map(([key, value]) => <div key={key} className="flex items-start justify-between gap-3 border-b border-midnight/5 pb-2 text-xs"><dt className="capitalize text-midnight/55">{key.replace(/[_-]/g, ' ')}</dt><dd className="max-w-[60%] text-right font-medium text-midnight">{typeof value === 'object' && value !== null ? JSON.stringify(value) : String(value)}</dd></div>)}</dl> : <p className="mt-2 text-sm text-midnight/55">Safeguard status was not included in the server response.</p>}
              <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-midnight/55"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-gold-dark" />Secrets and model credentials remain server-side and are never displayed here.</p>
            </div>
          </Panel>
        </div>
      )}

      {tab === 'knowledge' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><h3 className="font-display text-2xl text-midnight">Verified knowledge</h3><p className="mt-1 text-sm text-midnight/60">Maintain the trusted answers available to the assistant.</p></div>
            <button type="button" className="btn-gold" onClick={() => { setKnowledgeError(''); setKnowledgeForm({ category: '', question: '', answer: '', keywords: '', is_active: true, sort_order: 0 }); }}><Plus size={16} />Add an answer</button>
          </div>
          {knowledgeError && <Notice>{knowledgeError}</Notice>}{knowledgeMessage && <Notice tone="success">{knowledgeMessage}</Notice>}
          {knowledgeForm && <Panel className="p-5 sm:p-6"><div className="mb-5 flex items-center justify-between gap-3"><h4 className="font-display text-xl text-midnight">{knowledgeForm.id ? 'Edit knowledge entry' : 'Add verified answer'}</h4><button type="button" onClick={() => setKnowledgeForm(null)} className="p-2 text-midnight/55 hover:text-midnight" aria-label="Close knowledge form"><X size={18} /></button></div><form onSubmit={saveKnowledge} className="grid gap-4 sm:grid-cols-2">
            <label className="block"><span className="label-premium">Category</span><input className="input-premium" value={knowledgeForm.category} onChange={event => setKnowledgeForm({ ...knowledgeForm, category: event.target.value })} required maxLength={120} /></label>
            <label className="block"><span className="label-premium">Keywords <span className="font-normal normal-case text-midnight/50">(comma separated)</span></span><input className="input-premium" value={knowledgeForm.keywords} onChange={event => setKnowledgeForm({ ...knowledgeForm, keywords: event.target.value })} /></label>
            <label className="block sm:col-span-2"><span className="label-premium">Question</span><input className="input-premium" value={knowledgeForm.question} onChange={event => setKnowledgeForm({ ...knowledgeForm, question: event.target.value })} required maxLength={500} /></label>
            <label className="block sm:col-span-2"><span className="label-premium">Answer</span><textarea className="input-premium min-h-32" value={knowledgeForm.answer} onChange={event => setKnowledgeForm({ ...knowledgeForm, answer: event.target.value })} required maxLength={10000} /></label>
            <label className="block"><span className="label-premium">Display order</span><input className="input-premium" type="number" value={knowledgeForm.sort_order} onChange={event => setKnowledgeForm({ ...knowledgeForm, sort_order: Number(event.target.value) })} /></label>
            <label className="flex items-center gap-2 self-end pb-3 text-sm text-midnight"><input type="checkbox" className="h-4 w-4 accent-[#B58A3A]" checked={Boolean(knowledgeForm.is_active)} onChange={event => setKnowledgeForm({ ...knowledgeForm, is_active: event.target.checked })} />Active in assistant answers</label>
            <div className="flex flex-wrap gap-3 sm:col-span-2"><button type="submit" className="btn-gold disabled:opacity-60" disabled={knowledgeSaving}><Save size={15} />{knowledgeSaving ? 'Saving…' : 'Save entry'}</button><button type="button" className="btn-outline-light" onClick={() => setKnowledgeForm(null)}>Cancel</button></div>
          </form></Panel>}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-midnight/10 pb-3"><p className="text-sm text-midnight/60">{initialLoading ? 'Loading entries…' : `${filteredKnowledge.length} ${filteredKnowledge.length === 1 ? 'entry' : 'entries'}`}</p><label className="w-full sm:max-w-xs"><span className="sr-only">Filter knowledge entries</span><input className="input-premium !py-2.5 text-sm" value={knowledgeFilter} onChange={event => setKnowledgeFilter(event.target.value)} placeholder="Search category, question, answer…" /></label></div>
          {initialLoading ? <LoadingLine label="Loading verified knowledge…" /> : filteredKnowledge.length ? <div className="space-y-3">{filteredKnowledge.map(item => <Panel key={item.id} className="p-4 sm:p-5"><div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div className="min-w-0"><div className="mb-2 flex flex-wrap items-center gap-2"><span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-dark">{item.category}</span><span className={`border px-2 py-0.5 text-[10px] uppercase tracking-wider ${item.is_active ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-midnight/10 bg-midnight/5 text-midnight/55'}`}>{item.is_active ? 'Active' : 'Inactive'}</span></div><h4 className="font-display text-lg text-midnight">{item.question}</h4><p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-midnight/70">{item.answer}</p>{keywordText(item.keywords) && <p className="mt-3 text-xs text-midnight/50">Keywords: {keywordText(item.keywords)}</p>}</div><div className="flex shrink-0 gap-1"><button type="button" onClick={() => { setKnowledgeError(''); setKnowledgeForm({ ...item, keywords: keywordText(item.keywords) }); }} className="p-2 text-midnight/60 hover:bg-ivory hover:text-midnight focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold" aria-label={`Edit ${item.question}`}><Pencil size={16} /></button><button type="button" onClick={() => void toggleKnowledge(item)} disabled={knowledgeBusyId === item.id} className="px-2 py-2 text-xs text-midnight/65 hover:bg-ivory disabled:opacity-50" aria-label={`${item.is_active ? 'Deactivate' : 'Activate'} ${item.question}`}>{knowledgeBusyId === item.id ? '…' : item.is_active ? 'Deactivate' : 'Activate'}</button><button type="button" onClick={() => void deleteKnowledge(item)} disabled={knowledgeBusyId === item.id} className="p-2 text-red-700/70 hover:bg-red-50 hover:text-red-800 disabled:opacity-50" aria-label={`Delete ${item.question}`}><Trash2 size={16} /></button></div></div></Panel>)}</div> : <EmptyState title="No verified answers found" detail={knowledgeFilter ? 'Try another search or clear the filter.' : 'Add a verified Q&A entry to give the assistant trusted ministry information.'} />}
        </div>
      )}

      {tab === 'conversations' && (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(18rem,0.75fr)_minmax(0,1.25fr)]">
          <Panel>
            <div className="flex items-center justify-between gap-3 border-b border-midnight/10 p-4"><div><h3 className="font-display text-xl text-midnight">Recent conversations</h3><p className="mt-1 text-xs text-midnight/55">Visitor chat history</p></div><button type="button" onClick={() => void loadConversations()} className="p-2 text-midnight/55 hover:bg-ivory hover:text-midnight" aria-label="Refresh conversations"><RefreshCw size={15} /></button></div>
            {conversationsError && <div className="p-4"><Notice>{conversationsError}</Notice></div>}
            {conversationsLoading ? <div className="p-4"><LoadingLine label="Loading conversations…" /></div> : conversations.length ? <ul className="max-h-[70vh] divide-y divide-midnight/5 overflow-y-auto">{conversations.map(row => <li key={row.id}><button type="button" onClick={() => void loadTranscript(row.id)} aria-current={selectedConversation === row.id ? 'true' : undefined} className={`w-full px-4 py-4 text-left transition hover:bg-ivory/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-gold ${selectedConversation === row.id ? 'bg-gold/10' : ''}`}><span className="flex items-start justify-between gap-3"><strong className="min-w-0 truncate text-sm text-midnight">{row.last_message || `Conversation ${row.id}`}</strong><ChevronRight size={16} className="shrink-0 text-midnight/35" /></span><span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-midnight/50"><span className="inline-flex items-center gap-1"><Clock3 size={12} />{displayDate(row.updated_at)}</span><span>{row.message_count} messages</span></span></button></li>)}</ul> : <EmptyState title="No conversations yet" detail="Recent visitor conversations will appear here." /> }
          </Panel>
          <Panel className="min-h-[28rem]">
            <div className="border-b border-midnight/10 p-4"><h3 className="font-display text-xl text-midnight">{selectedConversation ? `Conversation ${selectedConversation}` : 'Conversation transcript'}</h3><p className="mt-1 text-xs text-midnight/55">Transcript details are visible only to authorized administrators.</p></div>
            {!selectedConversation ? <div className="flex min-h-[22rem] flex-col items-center justify-center px-6 text-center"><Eye size={24} className="text-gold-dark/60" /><p className="mt-3 font-display text-lg text-midnight">Select a conversation</p><p className="mt-1 max-w-xs text-sm text-midnight/55">Choose a recent visitor conversation to read the transcript.</p></div> : transcriptLoading ? <div className="p-5"><LoadingLine label="Opening transcript…" /></div> : transcriptError ? <div className="p-5"><Notice>{transcriptError}</Notice></div> : transcript.length ? <ol className="max-h-[70vh] space-y-4 overflow-y-auto bg-[#F8F5EF] p-4 sm:p-6">{transcript.map((message, index) => <li key={`${message.created_at}-${index}`} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}><article className={`max-w-[90%] border px-4 py-3 ${message.role === 'user' ? 'border-midnight bg-midnight text-ivory' : 'border-gold/15 bg-white text-midnight/85'}`}><p className="mb-1 text-[10px] font-semibold uppercase tracking-wider opacity-60">{message.role === 'user' ? 'Visitor' : 'Assistant'}</p><p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{message.message}</p><time className="mt-2 block text-[10px] opacity-50" dateTime={message.created_at}>{displayDate(message.created_at)}</time></article></li>)}</ol> : <EmptyState title="No transcript messages" detail="This conversation has no messages to show." />}
          </Panel>
        </div>
      )}

      {tab === 'enquiries' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3"><div><h3 className="font-display text-2xl text-midnight">Visitor enquiries</h3><p className="mt-1 text-sm text-midnight/60">Follow up on messages visitors chose to send to the ministry.</p></div><button type="button" onClick={() => void loadEnquiries()} className="btn-outline-light !py-2.5 text-sm"><RefreshCw size={14} />Refresh</button></div>
          {enquiriesError && <Notice>{enquiriesError}</Notice>}
          {enquiriesLoading ? <LoadingLine label="Loading enquiries…" /> : enquiries.length ? <div className="space-y-3">{enquiries.map(row => <Panel key={row.id} className="p-4 sm:p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><h4 className="font-display text-xl text-midnight">{row.name || 'Visitor enquiry'}</h4><div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm text-midnight/60"><a className="underline decoration-gold/50 underline-offset-2 hover:text-midnight" href={`mailto:${row.email}`}>{row.email}</a>{row.phone && <a className="underline decoration-gold/50 underline-offset-2 hover:text-midnight" href={`tel:${row.phone}`}>{row.phone}</a>}</div></div><StatusBadge status={row.status} /></div><p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-midnight/75">{row.message}</p><div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-midnight/5 pt-3"><div className="text-xs text-midnight/50"><span>Received: {displayDate(row.created_at)}</span><span className="mx-2">·</span><span>Consent: {displayDate(row.consent_at)}</span></div><label className="flex items-center gap-2 text-xs font-medium text-midnight/70"><span>Update status</span><span className="relative"><select className="input-premium !w-auto !py-2 pr-8 text-xs" value={row.status} onChange={event => void changeEnquiryStatus(row, event.target.value as Enquiry['status'])} disabled={enquiryBusyId === row.id} aria-label={`Status for enquiry from ${row.name}`}><option value="new">New</option><option value="contacted">Contacted</option><option value="resolved">Resolved</option></select><ChevronDown size={13} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-midnight/45" /></span></label></div></Panel>)}</div> : <EmptyState title="No enquiries yet" detail="Visitor follow-up requests will appear here after they are submitted." />}
        </div>
      )}

      {tab === 'usage' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3"><div><h3 className="font-display text-2xl text-midnight">Assistant usage</h3><p className="mt-1 text-sm text-midnight/60">Usage totals reported by the chatbot service.</p></div><button type="button" onClick={() => void loadUsage()} className="btn-outline-light !py-2.5 text-sm"><RefreshCw size={14} />Refresh usage</button></div>
          {usageError && <Notice>{usageError}</Notice>}
          {usageLoading && <LoadingLine label="Loading usage…" />}
          {!usageLoading && usage && <div className="grid gap-5 lg:grid-cols-2">
            <UsagePanel title="Today" data={usage.daily} icon={<Activity size={17} />} />
            <UsagePanel title="This month" data={usage.monthly} icon={<Clock3 size={17} />} />
          </div>}
          {!usageLoading && usage && <Panel className="p-5 sm:p-6"><h4 className="font-display text-xl text-midnight">Safeguard configuration</h4><p className="mt-1 text-sm text-midnight/55">Current configured thresholds, as returned by the chatbot settings endpoint.</p><div className="mt-4 grid gap-3 sm:grid-cols-2">{[
            ['Visitor · requests/day', settings.visitor_daily_requests], ['Visitor · requests/month', settings.visitor_monthly_requests],
            ['Visitor · tokens/day', settings.visitor_daily_tokens], ['Visitor · tokens/month', settings.visitor_monthly_tokens],
            ['Global · requests/day', settings.global_daily_requests], ['Global · requests/month', settings.global_monthly_requests],
            ['Global · tokens/day', settings.global_daily_tokens], ['Global · tokens/month', settings.global_monthly_tokens],
          ].map(([label, value]) => <div key={String(label)} className="flex items-center justify-between gap-3 border border-midnight/5 bg-ivory/40 px-4 py-3"><span className="text-xs text-midnight/65">{label}</span><strong className="text-sm tabular-nums text-midnight">{initialLoading ? '…' : value ?? 'Not reported'}</strong></div>)}</div><p className="mt-4 flex items-start gap-2 text-xs text-midnight/55"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-gold-dark" />The server enforces request and token limits. No credentials are exposed in this workspace.</p></Panel>}
          {!usageLoading && !usageError && !usage && <EmptyState title="Usage is unavailable" detail="The service has not returned usage totals yet." />}
        </div>
      )}
    </div>
  );
}

function NumberField({ label, value, onChange, min = 0 }: { label: string; value: number | string | null | undefined; onChange: (value: number) => void; min?: number }) {
  return <label className="block"><span className="label-premium">{label}</span><input className="input-premium" type="number" min={min} value={value ?? ''} onChange={event => onChange(event.target.value === '' ? 0 : Number(event.target.value))} /></label>;
}

function LimitGroup({ title, settings, setSetting, prefix }: { title: string; settings: Settings; setSetting: (key: string, value: number) => void; prefix: 'visitor' | 'global' }) {
  return <fieldset className="border border-midnight/10 p-4"><legend className="px-2 font-accent text-[11px] uppercase tracking-[0.16em] text-gold-dark">{title}</legend><div className="grid gap-3 sm:grid-cols-2"><NumberField label="Requests / day" value={settings[`${prefix}_daily_requests`]} onChange={value => setSetting(`${prefix}_daily_requests`, value)} /><NumberField label="Requests / month" value={settings[`${prefix}_monthly_requests`]} onChange={value => setSetting(`${prefix}_monthly_requests`, value)} /><NumberField label="Tokens / day" value={settings[`${prefix}_daily_tokens`]} onChange={value => setSetting(`${prefix}_daily_tokens`, value)} /><NumberField label="Tokens / month" value={settings[`${prefix}_monthly_tokens`]} onChange={value => setSetting(`${prefix}_monthly_tokens`, value)} /></div></fieldset>;
}

function UsagePanel({ title, data, icon }: { title: string; data?: PeriodUsage; icon: React.ReactNode }) {
  return <Panel className="p-5 sm:p-6"><div className="mb-5 flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center bg-gold/10 text-gold-dark">{icon}</span><div><p className="font-accent text-[10px] uppercase tracking-[0.16em] text-gold-dark">Reported usage</p><h4 className="font-display text-xl text-midnight">{title}</h4></div></div>{data ? <dl className="grid grid-cols-3 divide-x divide-midnight/10"><UsageStat label="Requests" value={data.requests} /><UsageStat label="Input tokens" value={data.input_tokens} /><UsageStat label="Output tokens" value={data.output_tokens} /></dl> : <p className="border border-midnight/5 bg-ivory/50 p-4 text-sm text-midnight/55">No totals were returned for this period.</p>}</Panel>;
}

function UsageStat({ label, value }: { label: string; value?: number }) {
  return <div className="px-2 first:pl-0 last:pr-0"><dt className="text-[10px] leading-snug text-midnight/50 sm:text-xs">{label}</dt><dd className="mt-2 break-all font-display text-lg text-midnight sm:text-2xl">{typeof value === 'number' ? value.toLocaleString() : '—'}</dd></div>;
}

function StatusBadge({ status }: { status?: string }) {
  const className = status === 'resolved' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : status === 'contacted' ? 'border-blue-200 bg-blue-50 text-blue-800' : 'border-amber-200 bg-amber-50 text-amber-900';
  return <span className={`border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider ${className}`}>{status || 'unknown'}</span>;
}

function EmptyState({ title, detail }: { title: string; detail: string }) {
  return <div className="border border-dashed border-midnight/15 bg-white px-6 py-10 text-center"><p className="font-display text-xl text-midnight">{title}</p><p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-midnight/55">{detail}</p></div>;
}

function LoadingLine({ label }: { label: string }) {
  return <p className="flex items-center gap-2 py-5 text-sm text-midnight/55" role="status"><span className="h-2 w-2 animate-pulse rounded-full bg-gold" />{label}</p>;
}

