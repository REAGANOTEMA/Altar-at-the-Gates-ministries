import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { formatDate } from '@/utilities/format';
import {
  AlertCircle, CheckCircle2, ChevronLeft, Flag, HeartHandshake, Lock, Mail, MessageSquare, Plus, RefreshCw, Send, Users, X,
} from 'lucide-react';

const MESSAGE_ROLES = ['super_admin', 'founder', 'executive_director', 'ministry_admin', 'board_chair', 'committee_chair', 'assistant_chair', 'communications_officer', 'prayer_coordinator'];
const TEAM_ROLES = [
  'super_admin', 'founder', 'executive_director', 'ministry_admin',
  'board_member', 'board_chair', 'committee_chair', 'assistant_chair',
  'national_gate_coordinator', 'international_gate_coordinator', 'events_manager', 'missions_manager',
  'daily_word_editor', 'communications_officer', 'prayer_coordinator',
  'finance_officer', 'accountant', 'media_manager', 'content_editor',
];
type Tab = 'contact' | 'prayer' | 'team' | 'members' | 'community-reports';

type Inquiry = {
  id: number; name?: string | null; email?: string | null; phone?: string | null; subject?: string | null;
  category?: string | null; message?: string | null; request_text?: string | null; status?: string | null;
  response_note?: string | null; created_at?: string | null;
};

type ContactRow = { id: number; name: string; email: string; status?: string; role_label?: string | null };
type Participant = { user_id: number; name: string; email?: string | null; last_read_at?: string | null; role_label?: string | null };
type Conversation = {
  id: number; subject: string; type: string; status: string; created_by: number; created_at?: string;
  updated_at?: string; last_message?: string | null; last_message_at?: string | null; unread_count: number; participants: Participant[];
};
type MemberConversation = Conversation & { created_by_name?: string | null; created_by_email?: string | null };
type TeamMessage = { id: number; sender_user_id: number; body: string; is_system?: number | boolean; created_at?: string; sender_name?: string | null };
type ConversationDetail = {
  conversation: { id: number; subject: string; type: string; status: string; created_by: number; created_at?: string; created_by_name?: string | null; created_by_email?: string | null };
  participants: Participant[]; messages: TeamMessage[]; me: { id: number }; can_oversee?: boolean;
};

const STATUS_LABELS: Record<string, string> = {
  new: 'New', in_progress: 'In progress', praying: 'Praying', responded: 'Responded', closed: 'Closed',
};

function formatTimestamp(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-UG', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function InquiryCard({ kind, item, statuses, onUpdate }: {
  kind: 'messages' | 'prayer-requests'; item: Inquiry; statuses: [string, string][];
  onUpdate: (kind: 'messages' | 'prayer-requests', id: number, status: string, note: string) => Promise<string>;
}) {
  const [note, setNote] = useState(item.response_note || '');
  const [saving, setSaving] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');

  useEffect(() => { setNote(item.response_note || ''); }, [item.id, item.response_note]);

  const update = async (status: string, key: string) => {
    setError(''); setSaved('');
    if (note.length > 5000) { setError('Response note is too long (maximum 5000 characters).'); return; }
    setSaving(key);
    try {
      const msg = await onUpdate(kind, item.id, status, note.trim());
      setSaved(msg || 'Saved.');
    } catch (caught: any) {
      setError(caught.message || 'Unable to update this record.');
    } finally { setSaving(null); }
  };

  const mailto = item.email
    ? `mailto:${encodeURIComponent(item.email)}?subject=${encodeURIComponent(kind === 'messages' ? `Re: ${item.subject || 'Your message'}` : 'Regarding your prayer request')}`
    : '';

  return (
    <div className="bg-white border border-gold/10 shadow-card rounded-sm p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
        <div>
          <h4 className="font-display text-xl text-midnight">{kind === 'messages' ? (item.subject || 'Message') : (item.name || 'Prayer Request')}</h4>
          <p className="text-sm text-midnight/60">{item.name} • {item.email || 'No email'}{item.phone ? ` • ${item.phone}` : ''}</p>
        </div>
        <div className="text-right text-xs text-midnight/50">
          <div className="capitalize px-2 py-1 bg-gold/10 text-gold-dark rounded-sm inline-block mb-1">{STATUS_LABELS[item.status || ''] || item.status || 'New'}</div>
          <div>{item.created_at ? formatDate(item.created_at) : ''}</div>
        </div>
      </div>
      <p className="text-xs text-gold-dark font-semibold uppercase tracking-wider mb-2">{item.category || (kind === 'messages' ? 'General' : 'Prayer')}</p>
      <p className="text-midnight/75 text-sm leading-relaxed whitespace-pre-line">{kind === 'messages' ? item.message : item.request_text}</p>

      <div className="mt-4 border-t border-midnight/10 pt-4">
        <label className="label-premium" htmlFor={`note-${kind}-${item.id}`}>Reply / response note (internal record)</label>
        <textarea
          id={`note-${kind}-${item.id}`}
          className="input-premium min-h-[80px]"
          value={note}
          maxLength={5000}
          placeholder="Record the reply you sent or plan to send. This does not send email automatically."
          onChange={event => setNote(event.target.value)}
        />
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button type="button" disabled={saving !== null} onClick={() => update(item.status || 'new', 'save-note')} className="btn-gold !py-2 !px-4 text-xs disabled:opacity-60">
            {saving === 'save-note' ? 'Saving…' : 'Save Reply Note'}
          </button>
          {mailto && <a href={mailto} className="inline-flex items-center gap-1.5 px-3 py-2 border border-midnight/15 text-xs font-semibold text-midnight hover:border-gold"><Mail size={13} />Open email draft</a>}
          <span className="text-[11px] text-midnight/45">Opens your mail app; nothing is sent from here.</span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {statuses.map(([status, label]) => (
          <button key={status} type="button" disabled={saving !== null} onClick={() => update(status, status)} className="px-3 py-2 border border-midnight/10 text-xs font-semibold text-midnight hover:bg-midnight/5 disabled:opacity-50">
            {saving === status ? 'Updating…' : label}
          </button>
        ))}
      </div>
      {error && <div role="alert" className="mt-3 p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-sm flex items-center gap-2"><AlertCircle size={14} />{error}</div>}
      {saved && <div role="status" className="mt-3 p-2.5 bg-green-50 border border-green-200 text-green-800 text-xs rounded-sm flex items-center gap-2"><CheckCircle2 size={14} />{saved}</div>}
    </div>
  );
}

function TeamMessagesPanel({ conversationId, onSelectConversation }: { conversationId: number | null; onSelectConversation: (id: number | null) => void }) {
  const [contacts, setContacts] = useState<ContactRow[]>([]);
  const [contactsLoading, setContactsLoading] = useState(true);
  const [contactsError, setContactsError] = useState('');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [unreadTotal, setUnreadTotal] = useState(0);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState('');
  const [listNotice, setListNotice] = useState('');
  const [query, setQuery] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [createSubject, setCreateSubject] = useState('');
  const [createType, setCreateType] = useState('direct');
  const [createBody, setCreateBody] = useState('');
  const [createParticipants, setCreateParticipants] = useState<number[]>([]);
  const [createError, setCreateError] = useState('');
  const [creating, setCreating] = useState(false);

  const [detail, setDetail] = useState<ConversationDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const [detailNotice, setDetailNotice] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [statusBusy, setStatusBusy] = useState(false);

  const loadContacts = async () => {
    setContactsLoading(true); setContactsError('');
    try {
      const result = await api.get<{ data: ContactRow[] }>('/admin/team-contacts');
      setContacts(result.data || []);
    } catch (caught: any) { setContactsError(caught.message || 'Unable to load team contacts.'); }
    finally { setContactsLoading(false); }
  };
  const loadConversations = async (showSpinner = true) => {
    if (showSpinner) setListLoading(true);
    setListError('');
    try {
      const result = await api.get<{ data: Conversation[]; unread_total?: number }>('/admin/team-conversations');
      setConversations(result.data || []);
      setUnreadTotal(Number(result.unread_total || 0));
    } catch (caught: any) { setListError(caught.message || 'Unable to load team conversations.'); }
    finally { if (showSpinner) setListLoading(false); }
  };
  const loadDetail = async (id: number, showSpinner = true) => {
    if (showSpinner) setDetailLoading(true);
    setDetailError('');
    try {
      const result = await api.get<ConversationDetail>(`/admin/team-conversations/${id}`);
      setDetail(result);
      setSendError('');
      await loadConversations(false);
    } catch (caught: any) {
      setDetail(null);
      setDetailError(caught.message || 'Unable to load this conversation.');
    } finally { if (showSpinner) setDetailLoading(false); }
  };

  useEffect(() => { loadContacts(); loadConversations(); }, []);
  useEffect(() => {
    setReplyBody('');
    setSendError('');
    setDetailNotice('');
    if (conversationId) loadDetail(conversationId);
    else { setDetail(null); setDetailError(''); setDetailLoading(false); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);
  useEffect(() => {
    const timer = window.setInterval(() => {
      loadConversations(false);
      if (conversationId) loadDetail(conversationId, false);
    }, 15000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  const filteredContacts = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return needle ? contacts.filter(c => [c.name, c.email, c.role_label || ''].some(v => (v || '').toLowerCase().includes(needle))) : contacts;
  }, [contacts, query]);

  const openCreate = () => {
    setCreateSubject(''); setCreateType('direct'); setCreateBody(''); setCreateParticipants([]); setCreateError(''); setCreateOpen(true); setListNotice('');
  };
  const toggleParticipant = (id: number) => setCreateParticipants(current => current.includes(id) ? current.filter(x => x !== id) : [...current, id]);
  const submitCreate = async (event: React.FormEvent) => {
    event.preventDefault(); setCreateError('');
    if (createSubject.trim().length < 2) { setCreateError('Enter a subject between 2 and 255 characters.'); return; }
    if (!createParticipants.length) { setCreateError('Select at least one team member.'); return; }
    if (!createBody.trim()) { setCreateError('Enter the first message.'); return; }
    setCreating(true);
    try {
      const result = await api.post<{ ok: boolean; id: number; message?: string }>('/admin/team-conversations', {
        subject: createSubject.trim(), type: createType, body: createBody.trim(), participant_ids: createParticipants,
      });
      setCreateOpen(false);
      setListNotice(result.message || 'Conversation started.');
      await loadConversations();
      onSelectConversation(result.id);
    } catch (caught: any) { setCreateError(caught.message || 'Unable to start the conversation.'); }
    finally { setCreating(false); }
  };

  const sendReply = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!conversationId) return;
    setSendError(''); setDetailNotice('');
    if (!replyBody.trim()) { setSendError('Enter a message before sending.'); return; }
    if (replyBody.length > 5000) { setSendError('Message is too long (maximum 5000 characters).'); return; }
    setSending(true);
    try {
      const result = await api.post<{ ok: boolean; message?: string }>(`/admin/team-conversations/${conversationId}/messages`, { body: replyBody.trim() });
      setReplyBody('');
      setDetailNotice(result.message || 'Message sent.');
      await loadDetail(conversationId, false);
    } catch (caught: any) { setSendError(caught.message || 'Unable to send your message.'); }
    finally { setSending(false); }
  };

  const changeStatus = async (status: 'open' | 'closed') => {
    if (!conversationId) return;
    setStatusBusy(true); setDetailError(''); setDetailNotice('');
    try {
      const result = await api.patch<{ ok: boolean; message?: string }>(`/admin/team-conversations/${conversationId}`, { status });
      setDetailNotice(result.message || 'Conversation updated.');
      await loadDetail(conversationId, false);
    } catch (caught: any) { setDetailError(caught.message || 'Unable to update this conversation.'); }
    finally { setStatusBusy(false); }
  };

  const activeConversation = detail?.conversation;
  const isClosed = activeConversation?.status === 'closed';
  const myId = detail?.me?.id;

  return (
    <div className="space-y-4">
      {listNotice && <div role="status" className="p-3 bg-green-50 border border-green-200 text-green-800 text-sm rounded-sm">{listNotice}</div>}
      <div className="grid xl:grid-cols-[340px_1fr] gap-6 items-start">
        <div className="bg-white border border-gold/10 shadow-card rounded-sm">
          <div className="p-4 border-b border-midnight/10 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-xl text-midnight">Team Conversations</h3>
              <p className="text-xs text-midnight/50">{conversations.length} conversation{conversations.length === 1 ? '' : 's'}{unreadTotal > 0 ? ` · ${unreadTotal} unread` : ''}</p>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => loadConversations()} disabled={listLoading} className="p-2 border border-midnight/15 text-midnight hover:border-gold disabled:opacity-50" aria-label="Refresh conversations"><RefreshCw size={15} className={listLoading ? 'animate-spin' : ''} /></button>
              <button type="button" onClick={openCreate} className="btn-gold !py-2 !px-3 text-xs"><Plus size={14} />New</button>
            </div>
          </div>
          <div className="p-3 border-b border-midnight/5">
            <input value={query} onChange={event => setQuery(event.target.value)} className="input-premium" placeholder="Search by name, email, or role…" />
          </div>
          {listError && <div role="alert" className="m-3 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-sm flex items-center justify-between gap-2"><span>{listError}</span><button type="button" onClick={() => loadConversations()} className="px-2 py-1 border border-red-300 font-semibold">Retry</button></div>}
          {listLoading && !conversations.length ? <div role="status" className="p-4 space-y-2">{[0,1,2].map(i => <div key={i} className="h-16 bg-midnight/5 animate-pulse rounded-sm" />)}</div>
            : conversations.length ? <ul className="divide-y divide-midnight/5 max-h-[600px] overflow-y-auto">
              {conversations.map(c => (
                <li key={c.id}>
                  <button type="button" onClick={() => onSelectConversation(c.id)} className={`w-full text-left p-3.5 hover:bg-ivory transition-colors ${conversationId === c.id ? 'bg-ivory border-l-2 border-gold' : ''}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-midnight truncate">{c.subject}</p>
                        <p className="text-[11px] text-midnight/50 truncate mt-0.5">{(c.participants || []).map(p => p.name).join(', ') || 'No participants'}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        {c.unread_count > 0 && <span className="px-1.5 py-0.5 bg-burgundy text-white text-[10px] font-bold rounded-full">{c.unread_count}</span>}
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-sm ${c.status === 'closed' ? 'bg-midnight/10 text-midnight/55' : 'bg-green-50 text-green-700'}`}>{c.status}</span>
                      </div>
                    </div>
                    {c.last_message && <p className="text-xs text-midnight/55 truncate mt-1.5">{c.last_message}</p>}
                    <p className="text-[10px] text-midnight/40 mt-1">{c.last_message_at || c.updated_at || c.created_at ? formatDate(c.last_message_at || c.updated_at || c.created_at || '') : ''} · {c.type}</p>
                  </button>
                </li>
              ))}
            </ul> : <div className="p-8 text-center text-sm text-midnight/55">No conversations yet. Start one with the New button.</div>}
        </div>

        <div className="bg-white border border-gold/10 shadow-card rounded-sm min-h-[420px] flex flex-col">
          {!conversationId ? (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
              <div className="w-14 h-14 bg-midnight text-gold rounded-sm flex items-center justify-center mb-4"><MessageSquare size={26} /></div>
              <h3 className="font-display text-xl text-midnight">Select a conversation</h3>
              <p className="text-sm text-midnight/55 mt-1 max-w-sm">Choose a conversation from the list or start a new one with other ministry team members.</p>
            </div>
          ) : detailLoading && !detail ? (
            <div role="status" className="p-6 space-y-3">{[0,1,2,3].map(i => <div key={i} className="h-12 bg-midnight/5 animate-pulse rounded-sm" />)}</div>
          ) : detailError && !detail ? (
            <div role="alert" className="m-6 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm flex items-center justify-between gap-3"><span>{detailError}</span><button type="button" onClick={() => conversationId && loadDetail(conversationId)} className="px-3 py-1.5 border border-red-300 text-xs font-semibold">Retry</button></div>
          ) : detail && activeConversation ? (
            <>
              <div className="p-4 sm:p-5 border-b border-midnight/10 flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <button type="button" onClick={() => onSelectConversation(null)} className="p-2 border border-midnight/15 text-midnight hover:border-gold xl:hidden" aria-label="Back to conversations"><ChevronLeft size={16} /></button>
                  <div className="min-w-0">
                    <h3 className="font-display text-xl text-midnight truncate">{activeConversation.subject}</h3>
                    <p className="text-xs text-midnight/55 mt-1">{(detail.participants || []).map(p => p.name).join(', ')} · <span className="capitalize">{activeConversation.type}</span></p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[11px] px-2 py-1 rounded-sm capitalize ${isClosed ? 'bg-midnight/10 text-midnight/60' : 'bg-green-50 text-green-700'}`}>{activeConversation.status}</span>
                  <button type="button" disabled={statusBusy} onClick={() => changeStatus(isClosed ? 'open' : 'closed')} className="px-3 py-2 border border-midnight/15 text-xs font-semibold text-midnight hover:border-gold disabled:opacity-50">{statusBusy ? 'Updating…' : isClosed ? 'Reopen Conversation' : 'Close Conversation'}</button>
                </div>
              </div>
              {detailError && <div role="alert" className="m-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-sm">{detailError}</div>}
              {detailNotice && <div role="status" className="mx-4 mt-4 p-3 bg-green-50 border border-green-200 text-green-800 text-xs rounded-sm">{detailNotice}</div>}
              <div className="flex-1 p-4 sm:p-5 space-y-3 overflow-y-auto max-h-[460px] bg-ivory/40">
                {(detail.messages || []).length ? detail.messages.map(m => {
                  const mine = myId !== undefined && m.sender_user_id === myId;
                  return (
                    <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] rounded-sm px-3.5 py-2.5 text-sm ${mine ? 'bg-midnight text-ivory' : 'bg-white border border-midnight/10 text-midnight'}`}>
                        <p className={`text-[11px] mb-1 ${mine ? 'text-gold' : 'text-gold-dark'} font-semibold`}>{mine ? 'You' : (m.sender_name || 'Team member')}</p>
                        <p className="whitespace-pre-line leading-relaxed break-words">{m.body}</p>
                        <p className={`text-[10px] mt-1.5 ${mine ? 'text-ivory/55' : 'text-midnight/40'}`}>{m.created_at ? formatDate(m.created_at) : ''}</p>
                      </div>
                    </div>
                  );
                }) : <p className="text-center text-sm text-midnight/50 py-8">No messages in this conversation yet.</p>}
              </div>
              <form onSubmit={sendReply} className="p-4 border-t border-midnight/10 space-y-2">
                {isClosed && <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 p-2.5 rounded-sm flex items-center gap-2"><Lock size={13} />This conversation is closed. Reopen it to send another message.</p>}
                {sendError && <div role="alert" className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-sm flex items-center gap-2"><AlertCircle size={14} />{sendError}</div>}
                <div className="flex items-end gap-2">
                  <textarea value={replyBody} onChange={event => setReplyBody(event.target.value)} disabled={isClosed || sending} maxLength={5000} placeholder={isClosed ? 'Conversation closed' : 'Write a message…'} className="input-premium min-h-[70px] flex-1 disabled:bg-midnight/5" aria-label="Message" />
                  <button type="submit" disabled={isClosed || sending || !replyBody.trim()} className="btn-gold !py-3 !px-4 disabled:opacity-50" aria-label="Send message">{sending ? 'Sending…' : <Send size={16} />}</button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center p-8 text-sm text-midnight/55">Choose a conversation.</div>
          )}
        </div>
      </div>

      {createOpen && <div className="fixed inset-0 z-50 bg-midnight/45 p-3 sm:p-6 overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="new-conversation-title">
        <div className="max-w-2xl mx-auto my-3 sm:my-8 bg-white rounded-sm shadow-2xl border border-gold/20">
          <div className="flex items-center justify-between px-5 sm:px-8 py-5 border-b border-midnight/10">
            <div><p className="section-kicker mb-1">Team Messaging</p><h3 id="new-conversation-title" className="font-display text-2xl text-midnight">New Conversation</h3></div>
            <button type="button" onClick={() => setCreateOpen(false)} className="p-2 text-midnight/60 hover:text-midnight" aria-label="Close new conversation"><X size={20} /></button>
          </div>
          <form onSubmit={submitCreate} noValidate className="p-5 sm:p-8 space-y-4">
            <div className="grid sm:grid-cols-[1fr_180px] gap-4">
              <label><span className="label-premium">Subject</span><input className="input-premium" value={createSubject} onChange={event => setCreateSubject(event.target.value)} maxLength={255} placeholder="e.g. Sunday service coordination" /></label>
              <label><span className="label-premium">Type</span><select className="input-premium" value={createType} onChange={event => setCreateType(event.target.value)}><option value="direct">Direct</option><option value="support">Support</option><option value="prayer">Prayer</option><option value="admin">Admin</option></select></label>
            </div>
            <fieldset className="border border-midnight/10 p-4 rounded-sm">
              <legend className="px-1 text-sm font-semibold text-midnight">Recipients ({createParticipants.length} selected)</legend>
              {contactsLoading ? <p role="status" className="text-sm text-midnight/55">Loading team members…</p>
                : contactsError ? <div role="alert" className="text-sm text-red-700 flex items-center justify-between gap-2">{contactsError}<button type="button" onClick={loadContacts} className="px-2 py-1 border border-red-300 text-xs font-semibold">Retry</button></div>
                : filteredContacts.length ? <div className="grid sm:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto">{filteredContacts.map(c => <label key={c.id} className="flex items-center gap-2 p-2 text-sm text-midnight/80 hover:bg-ivory rounded-sm"><input type="checkbox" className="accent-[#C9A34E] w-4 h-4" checked={createParticipants.includes(c.id)} onChange={() => toggleParticipant(c.id)} /><span className="min-w-0"><span className="block truncate">{c.name}</span><span className="block text-[11px] text-midnight/50 truncate">{c.role_label || c.email}</span></span></label>)}</div>
                : <p className="text-sm text-midnight/55">No active team members match your search.</p>}
            </fieldset>
            <label className="block"><span className="label-premium">Message</span><textarea className="input-premium min-h-[110px]" value={createBody} onChange={event => setCreateBody(event.target.value)} maxLength={5000} placeholder="Write your message…" /></label>
            {createError && <div role="alert" className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm flex items-center gap-2"><AlertCircle size={15} />{createError}</div>}
            <div className="flex gap-3 pt-1"><button type="submit" disabled={creating} className="btn-gold disabled:opacity-60">{creating ? 'Starting…' : 'Start Conversation'}</button><button type="button" onClick={() => setCreateOpen(false)} className="px-5 py-3 border border-midnight/15 text-sm font-semibold rounded-sm">Cancel</button></div>
          </form>
        </div>
      </div>}
    </div>
  );
}

function MemberMessagesPanel({ conversationId, onSelectConversation }: { conversationId: number | null; onSelectConversation: (id: number | null) => void }) {
  const [conversations, setConversations] = useState<MemberConversation[]>([]);
  const [unreadTotal, setUnreadTotal] = useState(0);
  const [canOversee, setCanOversee] = useState(false);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState('');
  const [listNotice, setListNotice] = useState('');
  const [query, setQuery] = useState('');

  const [detail, setDetail] = useState<ConversationDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const [detailNotice, setDetailNotice] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [statusBusy, setStatusBusy] = useState(false);

  const loadConversations = async (showSpinner = true) => {
    if (showSpinner) setListLoading(true);
    setListError('');
    try {
      const result = await api.get<{ data: MemberConversation[]; unread_total?: number; can_oversee?: boolean }>('/admin/member-conversations');
      setConversations(result.data || []);
      setUnreadTotal(Number(result.unread_total || 0));
      setCanOversee(!!result.can_oversee);
    } catch (caught: any) { setListError(caught.message || 'Unable to load member messages.'); }
    finally { if (showSpinner) setListLoading(false); }
  };
  const loadDetail = async (id: number, showSpinner = true) => {
    if (showSpinner) setDetailLoading(true);
    setDetailError('');
    try {
      const result = await api.get<ConversationDetail>(`/admin/member-conversations/${id}`);
      setDetail(result);
      setSendError('');
      await loadConversations(false);
    } catch (caught: any) {
      if (showSpinner) setDetail(null);
      setDetailError(caught.message || 'Unable to load this member conversation.');
    } finally { if (showSpinner) setDetailLoading(false); }
  };

  useEffect(() => { loadConversations(); }, []);
  useEffect(() => {
    setReplyBody('');
    setSendError('');
    setDetailNotice('');
    if (conversationId) loadDetail(conversationId);
    else { setDetail(null); setDetailError(''); setDetailLoading(false); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);
  useEffect(() => {
    const timer = window.setInterval(() => {
      loadConversations(false);
      if (conversationId) loadDetail(conversationId, false);
    }, 15000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  const filteredConversations = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return conversations;
    return conversations.filter(c => [
      c.subject, c.created_by_name || '', c.created_by_email || '', c.last_message || '',
      ...(c.participants || []).map(p => `${p.name} ${p.role_label || ''}`),
    ].join(' ').toLowerCase().includes(needle));
  }, [conversations, query]);

  const sendReply = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!conversationId) return;
    setSendError(''); setDetailNotice('');
    if (!replyBody.trim()) { setSendError('Enter a message before sending.'); return; }
    if (replyBody.length > 5000) { setSendError('Message is too long (maximum 5000 characters).'); return; }
    setSending(true);
    try {
      const result = await api.post<{ ok: boolean; message?: string }>(`/admin/member-conversations/${conversationId}/messages`, { body: replyBody.trim() });
      setReplyBody('');
      setDetailNotice(result.message || 'Reply sent.');
      await loadDetail(conversationId, false);
    } catch (caught: any) { setSendError(caught.message || 'Unable to send your reply.'); }
    finally { setSending(false); }
  };

  const changeStatus = async (status: 'open' | 'closed') => {
    if (!conversationId) return;
    setStatusBusy(true); setDetailError(''); setDetailNotice('');
    try {
      const result = await api.patch<{ ok: boolean; message?: string }>(`/admin/member-conversations/${conversationId}`, { status });
      setDetailNotice(result.message || 'Conversation updated.');
      await loadDetail(conversationId, false);
    } catch (caught: any) { setDetailError(caught.message || 'Unable to update this conversation.'); }
    finally { setStatusBusy(false); }
  };

  const activeConversation = detail?.conversation;
  const isClosed = activeConversation?.status === 'closed';
  const myId = detail?.me?.id;
  const creator = (detail?.participants || []).find(p => p.user_id === activeConversation?.created_by);
  const fromName = activeConversation?.created_by_name || creator?.name || 'Member';
  const fromEmail = activeConversation?.created_by_email || creator?.email || '';
  const participantLabel = (p: Participant) => `${p.name}${p.role_label ? ` (${p.role_label})` : ''}`;

  return (
    <div className="space-y-4">
      {listNotice && <div role="status" className="p-3 bg-green-50 border border-green-200 text-green-800 text-sm rounded-sm">{listNotice}</div>}
      <div className="grid xl:grid-cols-[340px_1fr] gap-6 items-start">
        <div className="bg-white border border-gold/10 shadow-card rounded-sm">
          <div className="p-4 border-b border-midnight/10 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-xl text-midnight">Member Conversations</h3>
              <p className="text-xs text-midnight/50">{conversations.length} conversation{conversations.length === 1 ? '' : 's'}{unreadTotal > 0 ? ` · ${unreadTotal} unread` : ''}</p>
            </div>
            <button type="button" onClick={() => loadConversations()} disabled={listLoading} className="p-2 border border-midnight/15 text-midnight hover:border-gold disabled:opacity-50" aria-label="Refresh member conversations"><RefreshCw size={15} className={listLoading ? 'animate-spin' : ''} /></button>
          </div>
          <p className="px-4 py-2 text-[11px] text-midnight/50 border-b border-midnight/5 bg-ivory/50">
            {canOversee ? 'Oversight view: all member conversations are visible. Reply to join a conversation.' : 'Conversations you were selected for appear here.'}
          </p>
          <div className="p-3 border-b border-midnight/5">
            <input value={query} onChange={event => setQuery(event.target.value)} className="input-premium" placeholder="Search member, subject, or leader…" aria-label="Search member conversations" />
          </div>
          {listError && <div role="alert" className="m-3 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-sm flex items-center justify-between gap-2"><span>{listError}</span><button type="button" onClick={() => loadConversations()} className="px-2 py-1 border border-red-300 font-semibold">Retry</button></div>}
          {listLoading && !conversations.length ? <div role="status" className="p-4 space-y-2">{[0, 1, 2].map(i => <div key={i} className="h-16 bg-midnight/5 animate-pulse rounded-sm" />)}</div>
            : conversations.length ? (filteredConversations.length ? (
              <ul className="divide-y divide-midnight/5 max-h-[600px] overflow-y-auto">
                {filteredConversations.map(c => (
                  <li key={c.id}>
                    <button type="button" onClick={() => onSelectConversation(c.id)} className={`w-full text-left p-3.5 hover:bg-ivory transition-colors ${conversationId === c.id ? 'bg-ivory border-l-2 border-gold' : ''}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-midnight truncate">{c.subject}</p>
                          <p className="text-[11px] text-midnight/55 truncate mt-0.5">From: {c.created_by_name || c.created_by_email || 'Member'}</p>
                          <p className="text-[11px] text-midnight/45 truncate mt-0.5">To: {(c.participants || []).filter(p => p.user_id !== c.created_by).map(p => p.name).join(', ') || 'Ministry leaders'}</p>
                        </div>
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          {c.unread_count > 0 && <span className="px-1.5 py-0.5 bg-burgundy text-white text-[10px] font-bold rounded-full">{c.unread_count}</span>}
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-sm capitalize ${c.status === 'closed' ? 'bg-midnight/10 text-midnight/55' : 'bg-green-50 text-green-700'}`}>{c.status}</span>
                        </div>
                      </div>
                      {c.last_message && <p className="text-xs text-midnight/55 truncate mt-1.5">{c.last_message}</p>}
                      <p className="text-[10px] text-midnight/40 mt-1">{formatDate(c.last_message_at || c.updated_at || c.created_at || '')} · <span className="capitalize">{c.type}</span></p>
                    </button>
                  </li>
                ))}
              </ul>
            ) : <div className="p-8 text-center text-sm text-midnight/55">No member conversations match your search.</div>)
            : <div className="p-8 text-center text-sm text-midnight/55">{canOversee ? 'No member conversations yet. Messages members send from the Member Portal appear here.' : 'No member conversations are assigned to you yet. Members select leaders from their Messages page.'}</div>}
        </div>

        <div className="bg-white border border-gold/10 shadow-card rounded-sm min-h-[420px] flex flex-col">
          {!conversationId ? (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
              <div className="w-14 h-14 bg-midnight text-gold rounded-sm flex items-center justify-center mb-4"><Users size={26} /></div>
              <h3 className="font-display text-xl text-midnight">Select a member conversation</h3>
              <p className="text-sm text-midnight/55 mt-1 max-w-sm">Choose a conversation from the list to read the member&apos;s message and reply directly. Members are notified when you reply.</p>
            </div>
          ) : detailLoading && !detail ? (
            <div role="status" className="p-6 space-y-3">{[0, 1, 2, 3].map(i => <div key={i} className="h-12 bg-midnight/5 animate-pulse rounded-sm" />)}</div>
          ) : detailError && !detail ? (
            <div role="alert" className="m-6 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm flex items-center justify-between gap-3"><span>{detailError}</span><button type="button" onClick={() => conversationId && loadDetail(conversationId)} className="px-3 py-1.5 border border-red-300 text-xs font-semibold">Retry</button></div>
          ) : detail && activeConversation ? (
            <>
              <div className="p-4 sm:p-5 border-b border-midnight/10 flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <button type="button" onClick={() => onSelectConversation(null)} className="p-2 border border-midnight/15 text-midnight hover:border-gold xl:hidden" aria-label="Back to conversations"><ChevronLeft size={16} /></button>
                  <div className="min-w-0">
                    <h3 className="font-display text-xl text-midnight break-words">{activeConversation.subject}</h3>
                    <p className="text-xs text-midnight/55 mt-1">From: {fromName}{fromEmail ? ` (${fromEmail})` : ''}</p>
                    <p className="text-xs text-midnight/50 mt-0.5 break-words">Participants: {(detail.participants || []).map(participantLabel).join(', ')}</p>
                    <p className="text-[11px] text-midnight/45 mt-0.5 capitalize">{activeConversation.type} · started {activeConversation.created_at ? formatDate(activeConversation.created_at) : 'recently'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[11px] px-2 py-1 rounded-sm capitalize ${isClosed ? 'bg-midnight/10 text-midnight/60' : 'bg-green-50 text-green-700'}`}>{activeConversation.status}</span>
                  <button type="button" disabled={statusBusy} onClick={() => changeStatus(isClosed ? 'open' : 'closed')} className="px-3 py-2 border border-midnight/15 text-xs font-semibold text-midnight hover:border-gold disabled:opacity-50">{statusBusy ? 'Updating…' : isClosed ? 'Reopen Conversation' : 'Close Conversation'}</button>
                </div>
              </div>
              {detailError && <div role="alert" className="m-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-sm">{detailError}</div>}
              {detailNotice && <div role="status" className="mx-4 mt-4 p-3 bg-green-50 border border-green-200 text-green-800 text-xs rounded-sm flex items-center gap-2"><CheckCircle2 size={14} />{detailNotice}</div>}
              <div className="flex-1 p-4 sm:p-5 space-y-3 overflow-y-auto max-h-[460px] bg-ivory/40">
                {(detail.messages || []).length ? detail.messages.map(m => {
                  const mine = myId !== undefined && m.sender_user_id === myId;
                  const sender = (detail.participants || []).find(p => p.user_id === m.sender_user_id);
                  return (
                    <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] rounded-sm px-3.5 py-2.5 text-sm ${mine ? 'bg-midnight text-ivory' : 'bg-white border border-midnight/10 text-midnight'}`}>
                        <p className={`text-[11px] mb-1 font-semibold ${mine ? 'text-gold' : 'text-gold-dark'}`}>{mine ? 'You' : `${m.sender_name || 'Member'}${sender?.role_label ? ` · ${sender.role_label}` : ''}`}</p>
                        <p className="whitespace-pre-line leading-relaxed break-words">{m.body}</p>
                        <p className={`text-[10px] mt-1.5 ${mine ? 'text-ivory/55' : 'text-midnight/40'}`}>{formatTimestamp(m.created_at)}</p>
                      </div>
                    </div>
                  );
                }) : <p className="text-center text-sm text-midnight/50 py-8">No messages in this conversation yet.</p>}
              </div>
              <form onSubmit={sendReply} className="p-4 border-t border-midnight/10 space-y-2">
                {isClosed && <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 p-2.5 rounded-sm flex items-center gap-2"><Lock size={13} />This conversation is closed. Reopen it to reply.</p>}
                {sendError && <div role="alert" className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-sm flex items-center gap-2"><AlertCircle size={14} />{sendError}</div>}
                <div className="flex items-end gap-2">
                  <textarea value={replyBody} onChange={event => setReplyBody(event.target.value)} disabled={isClosed || sending} maxLength={5000} placeholder={isClosed ? 'Conversation closed' : `Reply to ${fromName}…`} className="input-premium min-h-[70px] flex-1 disabled:bg-midnight/5" aria-label="Reply to member" />
                  <button type="submit" disabled={isClosed || sending || !replyBody.trim()} className="btn-gold !py-3 !px-4 disabled:opacity-50" aria-label="Send reply">{sending ? 'Sending…' : <Send size={16} />}</button>
                </div>
                <p className="text-[11px] text-midnight/40 text-right">{replyBody.trim().length}/5000</p>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center p-8 text-sm text-midnight/55">Choose a member conversation.</div>
          )}
        </div>
      </div>
    </div>
  );
}

type CommunityReport = {
  id: number; message_id: number; conversation_id: number; reporter_name?: string | null;
  reason: string; details?: string | null; status: string; created_at?: string | null; reviewed_at?: string | null;
  message_body?: string | null; message_sender_name?: string | null; conversation_subject?: string | null;
};

function CommunityReportsPanel() {
  const [reports, setReports] = useState<CommunityReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState(0);

  const load = async () => {
    setLoading(true); setError('');
    try {
      const result = await api.get<{ data: CommunityReport[] }>('/admin/community/reports');
      setReports(result.data || []);
    } catch (caught: any) { setError(caught.message || 'Unable to load community reports.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const updateStatus = async (report: CommunityReport, status: string) => {
    setBusyId(report.id); setError(''); setNotice('');
    try {
      const result = await api.patch<{ ok: boolean; message?: string }>(`/admin/community/reports/${report.id}`, { status });
      setNotice(result.message || 'Report updated.');
      await load();
    } catch (caught: any) { setError(caught.message || 'Unable to update this report.'); }
    finally { setBusyId(0); }
  };

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="font-display text-2xl text-midnight flex items-center gap-2"><Flag size={20} className="text-gold-dark" />Community Message Reports <span className="text-sm font-body text-midnight/45">({reports.length})</span></h3>
          <p className="text-sm text-midnight/55 mt-1">Messages flagged by members in Community Chat. Deleted messages show as removed.</p>
        </div>
        <button type="button" onClick={load} disabled={loading} className="inline-flex items-center gap-1.5 px-3 py-2 border border-midnight/15 bg-white text-sm font-semibold text-midnight hover:border-gold disabled:opacity-50"><RefreshCw size={14} className={loading ? 'animate-spin' : ''} />Refresh</button>
      </div>
      {notice && <div role="status" className="mb-4 p-3 bg-green-50 border border-green-200 text-green-800 text-sm rounded-sm flex items-center gap-2"><CheckCircle2 size={15} />{notice}</div>}
      {error && <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm flex items-center justify-between gap-2"><span className="inline-flex items-center gap-2"><AlertCircle size={15} />{error}</span><button type="button" onClick={load} className="px-2 py-1 border border-red-300 text-xs font-semibold">Retry</button></div>}
      {loading && !reports.length ? <div role="status" className="space-y-3">{[0, 1, 2].map(i => <div key={i} className="h-28 bg-white border border-midnight/10 animate-pulse rounded-sm" />)}</div>
        : reports.length === 0 ? <div className="bg-white border border-gold/10 p-8 text-center text-midnight/55 rounded-sm">No community message reports have been submitted.</div>
        : (
          <ul className="space-y-4">
            {reports.map(report => (
              <li key={report.id} className="bg-white border border-gold/10 shadow-card rounded-sm p-5">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wide ${report.status === 'open' ? 'bg-red-100 text-red-700' : report.status === 'reviewed' ? 'bg-amber-100 text-amber-800' : 'bg-midnight/10 text-midnight/60'}`}>{report.status}</span>
                      <span className="text-sm font-semibold text-midnight capitalize">{report.reason.replace(/_/g, ' ')}</span>
                    </div>
                    <p className="text-xs text-midnight/55">Reported by {report.reporter_name || 'Member'} · {report.created_at ? formatDate(report.created_at) : ''}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {['open', 'reviewed', 'dismissed'].filter(status => status !== report.status).map(status => (
                      <button key={status} type="button" disabled={busyId === report.id} onClick={() => updateStatus(report, status)} className="px-2.5 py-1.5 border border-midnight/15 text-[11px] font-semibold text-midnight hover:border-gold capitalize disabled:opacity-50">{status}</button>
                    ))}
                  </div>
                </div>
                {report.details && <p className="text-sm text-midnight/75 mb-3 whitespace-pre-line">{report.details}</p>}
                <div className="rounded-sm border border-midnight/10 bg-ivory/50 p-3 text-sm">
                  <p className="text-xs text-midnight/50 mb-1.5">
                    Conversation: <span className="font-semibold text-midnight/75">{report.conversation_subject || `#${report.conversation_id}`}</span>
                    {report.message_sender_name ? ` · Sender: ${report.message_sender_name}` : ''}
                  </p>
                  {report.message_body ? (
                    <p className="text-midnight/80 whitespace-pre-line break-words">{report.message_body}</p>
                  ) : (
                    <p className="text-xs text-midnight/50 italic">This message has been deleted and its content is no longer available.</p>
                  )}
                  {report.conversation_id ? (
                    <Link to={`/portal/community?conversation=${report.conversation_id}`} className="inline-flex items-center gap-1.5 mt-3 px-3 py-1.5 border border-midnight/15 text-xs font-semibold text-midnight hover:border-gold">Open in Community Chat</Link>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
    </section>
  );
}

export default function AdminMessagesPage() {
  const { hasRole } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const canMessages = hasRole(...MESSAGE_ROLES);
  const canTeam = hasRole(...TEAM_ROLES);
  const requestedTab = searchParams.get('tab');
  const conversationParam = Number(searchParams.get('conversation'));
  const conversationId = Number.isInteger(conversationParam) && conversationParam > 0 ? conversationParam : null;

  const resolveTab = (value: string | null): Tab => {
    if (value === 'prayer' && canMessages) return 'prayer';
    if (value === 'team' && canTeam) return 'team';
    if (value === 'members' && canTeam) return 'members';
    if (value === 'community-reports' && canMessages) return 'community-reports';
    return canMessages ? 'contact' : 'team';
  };
  const [tab, setTab] = useState<Tab>(() => resolveTab(requestedTab));
  const [contactRows, setContactRows] = useState<Inquiry[]>([]);
  const [prayerRows, setPrayerRows] = useState<Inquiry[]>([]);
  const [contactLoading, setContactLoading] = useState(false);
  const [prayerLoading, setPrayerLoading] = useState(false);
  const [contactError, setContactError] = useState('');
  const [prayerError, setPrayerError] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (requestedTab && ['contact', 'prayer', 'team', 'members', 'community-reports'].includes(requestedTab)) {
      const next = resolveTab(requestedTab);
      if (next !== tab) setTab(next);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestedTab, canMessages, canTeam]);

  const loadContact = async () => {
    if (!canMessages) return;
    setContactLoading(true); setContactError('');
    try { const result = await api.get<{ data: Inquiry[] }>('/admin/messages'); setContactRows(result.data || []); }
    catch (caught: any) { setContactError(caught.message || 'Unable to load contact messages.'); }
    finally { setContactLoading(false); }
  };
  const loadPrayer = async () => {
    if (!canMessages) return;
    setPrayerLoading(true); setPrayerError('');
    try { const result = await api.get<{ data: Inquiry[] }>('/admin/prayer-requests'); setPrayerRows(result.data || []); }
    catch (caught: any) { setPrayerError(caught.message || 'Unable to load prayer requests.'); }
    finally { setPrayerLoading(false); }
  };
  const loadCurrent = () => {
    setMessage(''); setError('');
    if (tab === 'contact') loadContact();
    else if (tab === 'prayer') loadPrayer();
  };
  useEffect(() => { if (tab === 'contact') loadContact(); else if (tab === 'prayer') loadPrayer(); }, [tab]);

  const selectTab = (next: Tab) => {
    if (next === tab) return;
    setTab(next); setMessage(''); setError('');
    const params: Record<string, string> = {};
    if (next !== 'contact') params.tab = next;
    if ((next === 'team' || next === 'members') && conversationId) params.conversation = String(conversationId);
    setSearchParams(params, { replace: true });
  };

  const updateInquiry = async (kind: 'messages' | 'prayer-requests', id: number, status: string, note: string): Promise<string> => {
    setMessage(''); setError('');
    try {
      const result = await api.patch<{ ok: boolean; message?: string }>(`/admin/${kind}/${id}`, { status, response_note: note });
      const msg = result.message || 'Communication updated.';
      setMessage(msg);
      if (kind === 'messages') await loadContact(); else await loadPrayer();
      return msg;
    } catch (caught: any) {
      const msg = caught.message || 'Unable to update communication status.';
      setError(msg);
      throw caught;
    }
  };

  const contactStatuses: [string, string][] = [['in_progress', 'Working'], ['responded', 'Mark Responded'], ['closed', 'Close']];
  const prayerStatuses: [string, string][] = [['praying', 'Praying'], ['responded', 'Mark Responded'], ['closed', 'Close']];

  const tabs: { key: Tab; label: string; show: boolean }[] = [
    { key: 'contact', label: 'Contact Messages', show: canMessages },
    { key: 'prayer', label: 'Prayer Requests', show: canMessages },
    { key: 'members', label: 'Member Messages', show: canTeam },
    { key: 'team', label: 'Team Messages', show: canTeam },
    { key: 'community-reports', label: 'Community Reports', show: canMessages },
  ];

  return (
    <div>
      <div className="mb-8"><p className="section-kicker mb-2">Communications</p><h2 className="font-display text-3xl text-midnight">Messages &amp; Prayer Requests</h2><p className="text-midnight/65 mt-2">Review contact inquiries, prayer requests, messages from members, and team conversations.</p></div>
      <div className="flex flex-wrap gap-2 border-b border-midnight/10 mb-5" role="tablist" aria-label="Message sections">
        {tabs.filter(t => t.show).map(t => (
          <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} onClick={() => selectTab(t.key)} className={`px-4 py-2.5 text-sm font-semibold border-b-2 -mb-px ${tab === t.key ? 'border-gold text-midnight' : 'border-transparent text-midnight/55 hover:text-midnight'}`}>{t.label}</button>
        ))}
      </div>
      {message && <div role="status" className="mb-4 p-4 bg-green-50 border border-green-200 text-green-800 text-sm rounded-sm">{message}</div>}
      {error && <div role="alert" className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm">{error}</div>}

      {tab === 'community-reports' && canMessages && <CommunityReportsPanel />}

      {tab === 'contact' && canMessages && (
        <section>
          <div className="flex items-center justify-between gap-3 mb-4">
            <h3 className="font-display text-2xl text-midnight">Contact Messages <span className="text-sm font-body text-midnight/45">({contactRows.length})</span></h3>
            <button type="button" onClick={loadContact} disabled={contactLoading} className="inline-flex items-center gap-1.5 px-3 py-2 border border-midnight/15 bg-white text-sm font-semibold text-midnight hover:border-gold disabled:opacity-50"><RefreshCw size={14} className={contactLoading ? 'animate-spin' : ''} />Refresh</button>
          </div>
          {contactError && <div role="alert" className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm flex items-center justify-between gap-2"><span>{contactError}</span><button type="button" onClick={loadContact} className="px-3 py-1.5 border border-red-300 text-xs font-semibold">Retry</button></div>}
          {contactLoading && !contactRows.length ? <div role="status" className="grid xl:grid-cols-2 gap-4">{[0,1].map(i => <div key={i} className="h-52 bg-white border border-midnight/10 animate-pulse rounded-sm" />)}</div>
            : contactRows.length ? <div className="grid xl:grid-cols-2 gap-6">{contactRows.map(m => <InquiryCard key={m.id} kind="messages" item={m} statuses={contactStatuses} onUpdate={updateInquiry} />)}</div>
            : <div className="bg-white border border-gold/10 p-8 text-center text-midnight/55 rounded-sm">No messages yet.</div>}
        </section>
      )}

      {tab === 'prayer' && canMessages && (
        <section>
          <div className="flex items-center justify-between gap-3 mb-4">
            <h3 className="font-display text-2xl text-midnight flex items-center gap-2"><HeartHandshake size={20} className="text-gold-dark" />Prayer Requests <span className="text-sm font-body text-midnight/45">({prayerRows.length})</span></h3>
            <button type="button" onClick={loadPrayer} disabled={prayerLoading} className="inline-flex items-center gap-1.5 px-3 py-2 border border-midnight/15 bg-white text-sm font-semibold text-midnight hover:border-gold disabled:opacity-50"><RefreshCw size={14} className={prayerLoading ? 'animate-spin' : ''} />Refresh</button>
          </div>
          {prayerError && <div role="alert" className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm flex items-center justify-between gap-2"><span>{prayerError}</span><button type="button" onClick={loadPrayer} className="px-3 py-1.5 border border-red-300 text-xs font-semibold">Retry</button></div>}
          {prayerLoading && !prayerRows.length ? <div role="status" className="grid xl:grid-cols-2 gap-4">{[0,1].map(i => <div key={i} className="h-52 bg-white border border-midnight/10 animate-pulse rounded-sm" />)}</div>
            : prayerRows.length ? <div className="grid xl:grid-cols-2 gap-6">{prayerRows.map(p => <InquiryCard key={p.id} kind="prayer-requests" item={p} statuses={prayerStatuses} onUpdate={updateInquiry} />)}</div>
            : <div className="bg-white border border-gold/10 p-8 text-center text-midnight/55 rounded-sm">No prayer requests yet.</div>}
        </section>
      )}

      {tab === 'members' && canTeam && (
        <section>
          <MemberMessagesPanel
            conversationId={conversationId}
            onSelectConversation={id => {
              const params: Record<string, string> = { tab: 'members' };
              if (id) params.conversation = String(id);
              setSearchParams(params, { replace: true });
              if (!params.conversation) loadCurrent();
            }}
          />
        </section>
      )}

      {tab === 'team' && canTeam && (
        <section>
          <TeamMessagesPanel
            conversationId={conversationId}
            onSelectConversation={id => {
              const params: Record<string, string> = { tab: 'team' };
              if (id) params.conversation = String(id);
              setSearchParams(params, { replace: true });
              if (!params.conversation) loadCurrent();
            }}
          />
        </section>
      )}
    </div>
  );
}
