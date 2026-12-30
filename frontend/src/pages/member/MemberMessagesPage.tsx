import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import {
  AlertCircle, CheckCircle2, ChevronLeft, Lock, MessageSquare, Plus, RefreshCw, Search, Send, ShieldCheck, Users, X,
} from 'lucide-react';

type Leader = { id: number; name: string; email?: string | null; avatar_url?: string | null; role_label?: string | null };
type Participant = { user_id: number; name: string; email?: string | null; role_label?: string | null };
type Conversation = {
  id: number; subject: string; type: string; status: string; created_by: number;
  created_at?: string | null; updated_at?: string | null; last_message?: string | null; last_message_at?: string | null;
  unread_count: number; participants: Participant[];
};
type MemberMessage = { id: number; sender_user_id: number | null; body: string; created_at?: string | null; sender_name?: string | null };
type ConversationDetail = {
  conversation: { id: number; subject: string; type: string; status: string; created_by: number; created_at?: string | null };
  participants: Participant[];
  messages: MemberMessage[];
  me: { id: number };
};

const TYPE_OPTIONS = [
  { value: 'direct', label: 'General question', hint: 'Ask a leader a general question or follow up.' },
  { value: 'prayer', label: 'Prayer request', hint: 'Ask the prayer team and leaders to pray with you.' },
  { value: 'support', label: 'Pastoral care', hint: 'Request encouragement, counsel, or pastoral support.' },
  { value: 'admin', label: 'Ministry / leadership', hint: 'Contact leadership about ministry matters.' },
];
const TYPE_LABELS: Record<string, string> = { direct: 'General', prayer: 'Prayer', support: 'Pastoral Care', admin: 'Ministry' };

function typeLabel(value: string): string {
  return TYPE_LABELS[value] || 'General';
}

function normalizeTypeParam(value: string | null): string {
  if (!value) return 'direct';
  if (value === 'general') return 'direct';
  if (value === 'pastoral') return 'support';
  if (value === 'ministry' || value === 'leadership') return 'admin';
  return TYPE_LABELS[value] ? value : 'direct';
}

function formatDateTime(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-UG', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function MemberMessagesPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const conversationParam = Number(searchParams.get('conversation'));
  const conversationId = Number.isInteger(conversationParam) && conversationParam > 0 ? conversationParam : null;
  const composeParam = searchParams.get('compose');

  const [leaders, setLeaders] = useState<Leader[]>([]);
  const [leadersLoading, setLeadersLoading] = useState(true);
  const [leadersError, setLeadersError] = useState('');

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [unreadTotal, setUnreadTotal] = useState(0);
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

  const [createOpen, setCreateOpen] = useState(false);
  const [createType, setCreateType] = useState('direct');
  const [createSubject, setCreateSubject] = useState('');
  const [createBody, setCreateBody] = useState('');
  const [createParticipants, setCreateParticipants] = useState<number[]>([]);
  const [leaderQuery, setLeaderQuery] = useState('');
  const [createError, setCreateError] = useState('');
  const [creating, setCreating] = useState(false);

  const loadLeaders = useCallback(async () => {
    setLeadersLoading(true); setLeadersError('');
    try {
      const result = await api.get<{ data: Leader[] }>('/member/leaders');
      setLeaders(result.data || []);
    } catch (caught: any) {
      setLeadersError(caught.message || 'Unable to load ministry leaders right now.');
    } finally { setLeadersLoading(false); }
  }, []);

  const loadConversations = useCallback(async (showSpinner = true) => {
    if (showSpinner) setListLoading(true);
    setListError('');
    try {
      const result = await api.get<{ data: Conversation[]; unread_total?: number }>('/member/conversations');
      setConversations(result.data || []);
      setUnreadTotal(Number(result.unread_total || 0));
    } catch (caught: any) {
      setListError(caught.message || 'Unable to load your messages right now.');
    } finally { if (showSpinner) setListLoading(false); }
  }, []);

  const loadDetail = useCallback(async (id: number, showSpinner = true) => {
    if (showSpinner) setDetailLoading(true);
    setDetailError('');
    try {
      const result = await api.get<ConversationDetail>(`/member/conversations/${id}`);
      setDetail(result);
      await loadConversations(false);
    } catch (caught: any) {
      setDetailError(caught.message || 'Unable to load this conversation right now.');
      if (showSpinner) setDetail(null);
    } finally { if (showSpinner) setDetailLoading(false); }
  }, [loadConversations]);

  useEffect(() => { loadLeaders(); loadConversations(); }, [loadLeaders, loadConversations]);

  useEffect(() => {
    if (composeParam === '1') {
      setCreateError('');
      setCreateType(normalizeTypeParam(searchParams.get('type')));
      setCreateSubject('');
      setCreateBody('');
      setCreateParticipants([]);
      setLeaderQuery('');
      setCreateOpen(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [composeParam]);

  useEffect(() => {
    setReplyBody('');
    setSendError('');
    setDetailNotice('');
    if (conversationId) loadDetail(conversationId);
    else { setDetail(null); setDetailError(''); setDetailLoading(false); }
  }, [conversationId, loadDetail]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      loadConversations(false);
      if (conversationId) loadDetail(conversationId, false);
    }, 15000);
    return () => window.clearInterval(timer);
  }, [conversationId, loadConversations, loadDetail]);

  const filteredConversations = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return conversations;
    return conversations.filter(c => {
      const haystack = [c.subject, c.type, c.last_message || '', ...(c.participants || []).map(p => p.name)].join(' ').toLowerCase();
      return haystack.includes(needle);
    });
  }, [conversations, query]);

  const filteredLeaders = useMemo(() => {
    const needle = leaderQuery.trim().toLowerCase();
    if (!needle) return leaders;
    return leaders.filter(l => [l.name, l.email || '', l.role_label || ''].some(v => v.toLowerCase().includes(needle)));
  }, [leaders, leaderQuery]);

  const selectConversation = (id: number | null) => {
    const params: Record<string, string> = {};
    if (id) params.conversation = String(id);
    setSearchParams(params, { replace: true });
  };

  const openCreate = (preLeaderId?: number) => {
    setCreateError('');
    setCreateType('direct');
    setCreateSubject('');
    setCreateBody('');
    setCreateParticipants(preLeaderId ? [preLeaderId] : []);
    setLeaderQuery('');
    setCreateOpen(true);
    setListNotice('');
  };

  const closeCreate = () => {
    if (creating) return;
    setCreateOpen(false);
    setCreateError('');
    if (searchParams.has('compose')) {
      const params: Record<string, string> = {};
      if (conversationId) params.conversation = String(conversationId);
      setSearchParams(params, { replace: true });
    }
  };

  const toggleParticipant = (id: number) => {
    setCreateParticipants(current => current.includes(id) ? current.filter(x => x !== id) : [...current, id]);
  };

  const submitCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    setCreateError('');
    const subject = createSubject.trim();
    const body = createBody.trim();
    if (subject.length < 2) { setCreateError('Enter a subject between 2 and 255 characters.'); return; }
    if (subject.length > 255) { setCreateError('Subject is too long (maximum 255 characters).'); return; }
    if (!createParticipants.length) { setCreateError('Select at least one leader to message.'); return; }
    if (!body) { setCreateError('Write a message before sending.'); return; }
    if (body.length > 5000) { setCreateError('Message is too long (maximum 5000 characters).'); return; }
    setCreating(true);
    try {
      const result = await api.post<{ ok: boolean; id: number; message?: string }>('/member/conversations', {
        subject, type: createType, body, participant_ids: createParticipants,
      });
      setCreateOpen(false);
      setListNotice(result.message || 'Your message has been sent.');
      setCreateSubject('');
      setCreateBody('');
      setCreateParticipants([]);
      setSearchParams({ conversation: String(result.id) }, { replace: true });
      await loadConversations();
    } catch (caught: any) {
      setCreateError(caught.message || 'Unable to send your message right now. Please try again.');
    } finally { setCreating(false); }
  };

  const sendReply = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!conversationId) return;
    setSendError(''); setDetailNotice('');
    const body = replyBody.trim();
    if (!body) { setSendError('Write a message before sending.'); return; }
    if (body.length > 5000) { setSendError('Message is too long (maximum 5000 characters).'); return; }
    setSending(true);
    try {
      const result = await api.post<{ ok: boolean; message?: string }>(`/member/conversations/${conversationId}/messages`, { body });
      setReplyBody('');
      setDetailNotice(result.message || 'Message sent.');
      await loadDetail(conversationId, false);
    } catch (caught: any) {
      setSendError(caught.message || 'Unable to send your message right now. Please try again.');
    } finally { setSending(false); }
  };

  const changeStatus = async (status: 'open' | 'closed') => {
    if (!conversationId) return;
    setStatusBusy(true); setDetailError(''); setDetailNotice('');
    try {
      const result = await api.patch<{ ok: boolean; message?: string }>(`/member/conversations/${conversationId}`, { status });
      setDetailNotice(result.message || 'Conversation updated.');
      await loadDetail(conversationId, false);
    } catch (caught: any) {
      setDetailError(caught.message || 'Unable to update this conversation.');
    } finally { setStatusBusy(false); }
  };

  const activeConversation = detail?.conversation;
  const isClosed = activeConversation?.status === 'closed';
  const myId = detail?.me?.id ?? user?.id;
  const participantNames = (c: Conversation) => {
    const leadersInConversation = (c.participants || []).filter(p => p.user_id !== user?.id).map(p => p.name);
    return leadersInConversation.length ? leadersInConversation.join(', ') : 'Ministry leaders';
  };

  return (
    <div>
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="section-kicker mb-2">Member Portal</p>
          <h2 className="font-display text-3xl text-midnight">Messages &amp; Leaders</h2>
          <p className="text-midnight/65 mt-2 max-w-2xl">Talk directly with your ministry leaders about prayer, pastoral care, or ministry questions. Only you and the leaders you select can see each conversation.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start">
          <button type="button" onClick={() => { loadLeaders(); loadConversations(); }} disabled={listLoading} className="inline-flex items-center gap-2 px-4 py-2.5 border border-midnight/15 bg-white text-sm font-semibold text-midnight hover:border-gold disabled:opacity-50">
            <RefreshCw size={15} className={listLoading ? 'animate-spin' : ''} />Refresh
          </button>
          <button type="button" onClick={() => openCreate()} className="btn-gold inline-flex items-center gap-2">
            <Plus size={16} />New Message
          </button>
        </div>
      </div>

      {listNotice && <div role="status" className="mb-4 p-3 bg-green-50 border border-green-200 text-green-800 text-sm rounded-sm flex items-center gap-2"><CheckCircle2 size={15} />{listNotice}</div>}
      {listError && <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm flex flex-wrap items-center justify-between gap-2"><span className="inline-flex items-center gap-2"><AlertCircle size={15} />{listError}</span><button type="button" onClick={() => loadConversations()} className="px-3 py-1.5 border border-red-300 text-xs font-semibold">Retry</button></div>}

      <div className="grid xl:grid-cols-[340px_1fr] gap-6 items-start">
        <div className="bg-white border border-gold/10 shadow-card rounded-sm">
          <div className="p-4 border-b border-midnight/10 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-xl text-midnight">My Conversations</h3>
              <p className="text-xs text-midnight/50">{conversations.length} conversation{conversations.length === 1 ? '' : 's'}{unreadTotal > 0 ? ` · ${unreadTotal} unread` : ''}</p>
            </div>
            <button type="button" onClick={() => loadConversations()} disabled={listLoading} className="p-2 border border-midnight/15 text-midnight hover:border-gold disabled:opacity-50" aria-label="Refresh conversations">
              <RefreshCw size={15} className={listLoading ? 'animate-spin' : ''} />
            </button>
          </div>
          <div className="p-3 border-b border-midnight/5">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-midnight/35" />
              <input value={query} onChange={event => setQuery(event.target.value)} className="input-premium !pl-9" placeholder="Search your messages…" aria-label="Search conversations" />
            </div>
          </div>
          {listLoading && !conversations.length ? (
            <div role="status" className="p-4 space-y-2">{[0, 1, 2].map(i => <div key={i} className="h-16 bg-midnight/5 animate-pulse rounded-sm" />)}</div>
          ) : conversations.length ? (
            filteredConversations.length ? (
              <ul className="divide-y divide-midnight/5 max-h-[600px] overflow-y-auto">
                {filteredConversations.map(c => (
                  <li key={c.id}>
                    <button type="button" onClick={() => selectConversation(c.id)} className={`w-full text-left p-3.5 hover:bg-ivory transition-colors ${conversationId === c.id ? 'bg-ivory border-l-2 border-gold' : ''}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-midnight truncate">{c.subject}</p>
                          <p className="text-[11px] text-midnight/50 truncate mt-0.5">To: {participantNames(c)}</p>
                        </div>
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          {c.unread_count > 0 && <span className="px-1.5 py-0.5 bg-burgundy text-white text-[10px] font-bold rounded-full">{c.unread_count}</span>}
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-sm ${c.status === 'closed' ? 'bg-midnight/10 text-midnight/55' : 'bg-green-50 text-green-700'}`}>{c.status}</span>
                        </div>
                      </div>
                      {c.last_message && <p className="text-xs text-midnight/55 truncate mt-1.5">{c.last_message}</p>}
                      <p className="text-[10px] text-midnight/40 mt-1">{formatDateTime(c.last_message_at || c.updated_at || c.created_at)} · {typeLabel(c.type)}</p>
                    </button>
                  </li>
                ))}
              </ul>
            ) : <div className="p-8 text-center text-sm text-midnight/55">No conversations match your search.</div>
          ) : (
            <div className="p-8 text-center">
              <MessageSquare size={24} className="mx-auto text-gold-dark mb-2" />
              <p className="text-sm text-midnight/55">You have not sent any messages yet. Start a conversation with a leader whenever you need prayer, guidance, or support.</p>
              <button type="button" onClick={() => openCreate()} className="btn-gold !py-2 !px-4 text-xs mt-4 inline-flex items-center gap-1.5"><Plus size={14} />New Message</button>
            </div>
          )}
        </div>

        <div className="bg-white border border-gold/10 shadow-card rounded-sm min-h-[440px] flex flex-col">
          {!conversationId ? (
            <div className="flex-1 p-6 sm:p-8">
              <div className="max-w-xl">
                <div className="w-14 h-14 bg-midnight text-gold rounded-sm flex items-center justify-center mb-4"><Users size={26} /></div>
                <h3 className="font-display text-2xl text-midnight">Talk with your leaders</h3>
                <p className="text-sm text-midnight/60 mt-2">Select a conversation from the list, or start a new message. You can choose one or more leaders and a category so your message reaches the right people.</p>
                <button type="button" onClick={() => openCreate()} className="btn-gold mt-4 inline-flex items-center gap-2"><Plus size={16} />Start a New Message</button>
              </div>
              <div className="mt-8 border-t border-midnight/10 pt-6">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <h4 className="font-display text-xl text-midnight">Available Leaders</h4>
                  <span className="text-xs text-midnight/45">{leaders.length} leader{leaders.length === 1 ? '' : 's'}</span>
                </div>
                {leadersLoading ? <div role="status" className="grid sm:grid-cols-2 gap-2">{[0, 1, 2, 3].map(i => <div key={i} className="h-16 bg-midnight/5 animate-pulse rounded-sm" />)}</div>
                  : leadersError ? <div role="alert" className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-sm flex items-center justify-between gap-2"><span>{leadersError}</span><button type="button" onClick={loadLeaders} className="px-2 py-1 border border-red-300 font-semibold">Retry</button></div>
                  : leaders.length ? (
                    <div className="grid sm:grid-cols-2 gap-2 max-h-80 overflow-y-auto">
                      {leaders.map(leader => (
                        <div key={leader.id} className="flex items-center justify-between gap-3 p-3 border border-midnight/10 rounded-sm bg-ivory/40">
                          <div className="min-w-0">
                            <p className="font-semibold text-sm text-midnight truncate">{leader.name}</p>
                            <p className="text-xs text-midnight/50 truncate">{leader.role_label || 'Ministry leader'}</p>
                          </div>
                          <button type="button" onClick={() => openCreate(leader.id)} className="shrink-0 px-2.5 py-1.5 border border-gold/40 text-xs font-semibold text-gold-dark hover:bg-gold/10">Message</button>
                        </div>
                      ))}
                    </div>
                  ) : <p className="text-sm text-midnight/55">No active ministry leaders are listed right now. You can still use the public contact page for urgent assistance.</p>}
              </div>
            </div>
          ) : detailLoading && !detail ? (
            <div role="status" className="p-6 space-y-3">{[0, 1, 2, 3].map(i => <div key={i} className="h-12 bg-midnight/5 animate-pulse rounded-sm" />)}</div>
          ) : detailError && !detail ? (
            <div role="alert" className="m-6 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm flex items-center justify-between gap-3">
              <span>{detailError}</span>
              <button type="button" onClick={() => conversationId && loadDetail(conversationId)} className="px-3 py-1.5 border border-red-300 text-xs font-semibold">Retry</button>
            </div>
          ) : detail && activeConversation ? (
            <>
              <div className="p-4 sm:p-5 border-b border-midnight/10 flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <button type="button" onClick={() => selectConversation(null)} className="p-2 border border-midnight/15 text-midnight hover:border-gold xl:hidden" aria-label="Back to conversations"><ChevronLeft size={16} /></button>
                  <div className="min-w-0">
                    <h3 className="font-display text-xl text-midnight break-words">{activeConversation.subject}</h3>
                    <p className="text-xs text-midnight/55 mt-1">With {(detail.participants || []).filter(p => p.user_id !== myId).map(p => `${p.name}${p.role_label ? ` (${p.role_label})` : ''}`).join(', ') || 'Ministry leaders'} · {typeLabel(activeConversation.type)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[11px] px-2 py-1 rounded-sm capitalize ${isClosed ? 'bg-midnight/10 text-midnight/60' : 'bg-green-50 text-green-700'}`}>{activeConversation.status}</span>
                  <button type="button" disabled={statusBusy} onClick={() => changeStatus(isClosed ? 'open' : 'closed')} className="px-3 py-2 border border-midnight/15 text-xs font-semibold text-midnight hover:border-gold disabled:opacity-50">
                    {statusBusy ? 'Updating…' : isClosed ? 'Reopen Conversation' : 'Close Conversation'}
                  </button>
                </div>
              </div>
              {detailError && <div role="alert" className="m-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-sm flex items-center gap-2"><AlertCircle size={14} />{detailError}</div>}
              {detailNotice && <div role="status" className="mx-4 mt-4 p-3 bg-green-50 border border-green-200 text-green-800 text-xs rounded-sm flex items-center gap-2"><CheckCircle2 size={14} />{detailNotice}</div>}
              <div className="flex-1 p-4 sm:p-5 space-y-3 overflow-y-auto max-h-[460px] bg-ivory/40">
                {(detail.messages || []).length ? detail.messages.map(m => {
                  const mine = m.sender_user_id === myId;
                  const sender = (detail.participants || []).find(p => p.user_id === m.sender_user_id);
                  return (
                    <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] rounded-sm px-3.5 py-2.5 text-sm ${mine ? 'bg-midnight text-ivory' : 'bg-white border border-midnight/10 text-midnight'}`}>
                        <p className={`text-[11px] mb-1 font-semibold ${mine ? 'text-gold' : 'text-gold-dark'}`}>
                          {mine ? 'You' : `${m.sender_name || 'Ministry leader'}${sender?.role_label ? ` · ${sender.role_label}` : ''}`}
                        </p>
                        <p className="whitespace-pre-line leading-relaxed break-words">{m.body}</p>
                        <p className={`text-[10px] mt-1.5 ${mine ? 'text-ivory/55' : 'text-midnight/40'}`}>{formatDateTime(m.created_at)}</p>
                      </div>
                    </div>
                  );
                }) : <p className="text-center text-sm text-midnight/50 py-8">No messages in this conversation yet.</p>}
              </div>
              <form onSubmit={sendReply} className="p-4 border-t border-midnight/10 space-y-2">
                {isClosed && <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 p-2.5 rounded-sm flex items-center gap-2"><Lock size={13} />This conversation is closed. Reopen it to send another message, or start a new conversation.</p>}
                {sendError && <div role="alert" className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-sm flex items-center gap-2"><AlertCircle size={14} />{sendError}</div>}
                <div className="flex items-end gap-2">
                  <textarea value={replyBody} onChange={event => setReplyBody(event.target.value)} disabled={isClosed || sending} maxLength={5000} placeholder={isClosed ? 'Conversation closed' : 'Write a reply to your leader…'} className="input-premium min-h-[70px] flex-1 disabled:bg-midnight/5" aria-label="Reply message" />
                  <button type="submit" disabled={isClosed || sending || !replyBody.trim()} className="btn-gold !py-3 !px-4 disabled:opacity-50" aria-label="Send reply">
                    {sending ? 'Sending…' : <Send size={16} />}
                  </button>
                </div>
                <p className="text-[11px] text-midnight/40 text-right">{replyBody.trim().length}/5000</p>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center p-8 text-sm text-midnight/55">Choose a conversation from the list.</div>
          )}
        </div>
      </div>

      {createOpen && (
        <div className="fixed inset-0 z-50 bg-midnight/45 p-3 sm:p-6 overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="member-new-message-title">
          <div className="max-w-2xl mx-auto my-3 sm:my-8 bg-white rounded-sm shadow-2xl border border-gold/20">
            <div className="flex items-center justify-between px-5 sm:px-8 py-5 border-b border-midnight/10">
              <div>
                <p className="section-kicker mb-1">Private Message</p>
                <h3 id="member-new-message-title" className="font-display text-2xl text-midnight">New Message to Leaders</h3>
              </div>
              <button type="button" onClick={closeCreate} disabled={creating} className="p-2 text-midnight/60 hover:text-midnight disabled:opacity-40" aria-label="Close new message"><X size={20} /></button>
            </div>
            <form onSubmit={submitCreate} noValidate className="p-5 sm:p-8 space-y-4">
              <div className="grid sm:grid-cols-[1fr_210px] gap-4">
                <label>
                  <span className="label-premium">Subject</span>
                  <input className="input-premium" value={createSubject} onChange={event => setCreateSubject(event.target.value)} maxLength={255} placeholder="e.g. Prayer request for my family" disabled={creating} />
                </label>
                <label>
                  <span className="label-premium">Category</span>
                  <select className="input-premium" value={createType} onChange={event => setCreateType(event.target.value)} disabled={creating}>
                    {TYPE_OPTIONS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                </label>
              </div>
              <p className="text-xs text-midnight/50 -mt-2">{TYPE_OPTIONS.find(option => option.value === createType)?.hint}</p>

              <fieldset className="border border-midnight/10 p-4 rounded-sm">
                <legend className="px-1 text-sm font-semibold text-midnight">Send to ({createParticipants.length} selected)</legend>
                <div className="relative mb-2">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-midnight/35" />
                  <input value={leaderQuery} onChange={event => setLeaderQuery(event.target.value)} className="input-premium !pl-9 !py-2 text-sm" placeholder="Search leaders by name or role…" aria-label="Search leaders" disabled={creating} />
                </div>
                {leadersLoading ? <p role="status" className="text-sm text-midnight/55">Loading ministry leaders…</p>
                  : leadersError ? <div role="alert" className="text-sm text-red-700 flex items-center justify-between gap-2">{leadersError}<button type="button" onClick={loadLeaders} className="px-2 py-1 border border-red-300 text-xs font-semibold">Retry</button></div>
                  : filteredLeaders.length ? (
                    <div className="grid sm:grid-cols-2 gap-1.5 max-h-56 overflow-y-auto">
                      {filteredLeaders.map(leader => (
                        <label key={leader.id} className="flex items-center gap-2 p-2 text-sm text-midnight/80 hover:bg-ivory rounded-sm cursor-pointer">
                          <input type="checkbox" className="accent-[#C9A34E] w-4 h-4" checked={createParticipants.includes(leader.id)} onChange={() => toggleParticipant(leader.id)} disabled={creating} />
                          <span className="min-w-0">
                            <span className="block truncate">{leader.name}</span>
                            <span className="block text-[11px] text-midnight/50 truncate">{leader.role_label || leader.email || 'Ministry leader'}</span>
                          </span>
                        </label>
                      ))}
                    </div>
                  ) : <p className="text-sm text-midnight/55">{leaders.length ? 'No leaders match your search.' : 'No active ministry leaders are available right now.'}</p>}
              </fieldset>

              <label className="block">
                <span className="label-premium">Message</span>
                <textarea className="input-premium min-h-[120px]" value={createBody} onChange={event => setCreateBody(event.target.value)} maxLength={5000} placeholder="Write your message here…" disabled={creating} />
                <span className="block text-[11px] text-midnight/40 mt-1 text-right">{createBody.trim().length}/5000</span>
              </label>

              {createError && <div role="alert" className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm flex items-center gap-2"><AlertCircle size={15} />{createError}</div>}
              <div className="flex flex-wrap gap-3 pt-1">
                <button type="submit" disabled={creating} className="btn-gold inline-flex items-center gap-2 disabled:opacity-60">{creating ? 'Sending…' : <><Send size={15} />Send Message</>}</button>
                <button type="button" onClick={closeCreate} disabled={creating} className="px-5 py-3 border border-midnight/15 text-sm font-semibold rounded-sm disabled:opacity-50">Cancel</button>
              </div>
              <p className="text-[11px] text-midnight/45 flex items-center gap-1.5"><ShieldCheck size={13} />Your message is shared only with the leaders you select.</p>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
