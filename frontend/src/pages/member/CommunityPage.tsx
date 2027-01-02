import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle, ArrowLeft, Ban, BellOff, Check, CheckCheck, Download, Edit3, FileText, Flag, Forward,
  MessageSquare, Paperclip, Phone, Plus, RefreshCw, Reply, Search, Send, Trash2, Users, Video, X, UserPlus, ShieldCheck,
} from 'lucide-react';
import { api, apiBlob } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { useCall } from '@/contexts/CallContext';

type Attachment = { id: number; original_name: string; mime_type: string; size_bytes: number; is_image: boolean; created_at?: string };
type ReplyPreview = { id: number; sender_name: string; body: string };
type CommunityMessage = {
  id: number; conversation_id: number; sender_user_id: number | null; sender_name: string; sender_avatar?: string | null;
  body: string; is_deleted: boolean; is_mine: boolean; is_system: boolean; edited_at?: string | null; can_edit: boolean;
  deleted_at?: string | null; forwarded_from_id?: number | null; reply_to_id?: number | null; reply_to?: ReplyPreview | null;
  created_at: string; attachments: Attachment[];
};
type Participant = { user_id: number; last_read_at?: string | null; last_read_message_id?: number | null; name: string; avatar_url?: string | null; role_label?: string | null };
type Conversation = {
  id: number; subject: string; type: string; status: string; created_by: number; created_at?: string; updated_at?: string;
  last_message?: string | null; last_message_at?: string | null; unread_count: number; participants: Participant[]; is_group: boolean;
};
type ConversationDetail = {
  conversation: { id: number; subject: string; type: string; status: string; created_by: number; created_at?: string; updated_at?: string };
  participants: Participant[]; messages: CommunityMessage[]; typing: { user_id: number; name: string }[];
  blocked: boolean; me: { id: number }; server_time?: string;
};
type DirectoryMember = { id: number; name: string; email?: string | null; avatar_url?: string | null; role_label?: string | null; is_leader: boolean; blocked_by_me: boolean };
type ReportReason = 'harassment' | 'spam' | 'inappropriate' | 'other';

const REPORT_REASONS: { value: ReportReason; label: string }[] = [
  { value: 'harassment', label: 'Harassment or bullying' },
  { value: 'spam', label: 'Spam or unwanted contact' },
  { value: 'inappropriate', label: 'Inappropriate content' },
  { value: 'other', label: 'Other concern' },
];

function resolveMedia(url?: string | null): string {
  if (!url) return '';
  if (/^(https?:|blob:|data:)/i.test(url)) return url;
  return `${import.meta.env.BASE_URL}${url.replace(/^\.?\//, '')}`;
}

function parseUtc(value?: string | null): Date | null {
  if (!value) return null;
  const normalized = value.includes('T') ? value : value.replace(' ', 'T');
  const d = new Date(/([zZ]|[+-]\d{2}:?\d{2})$/.test(normalized) ? normalized : `${normalized}Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatWhen(value?: string | null): string {
  const d = parseUtc(value);
  if (!d) return '';
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  if (sameDay) return d.toLocaleTimeString('en-UG', { hour: '2-digit', minute: '2-digit' });
  return d.toLocaleDateString('en-UG', { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString('en-UG', { hour: '2-digit', minute: '2-digit' });
}

function initials(name?: string): string {
  return (name || 'Member').split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0]?.toUpperCase()).join('') || 'M';
}

function conversationTitle(c: { subject?: string; participants: Participant[]; is_group?: boolean }, meId: number): string {
  const others = (c.participants || []).filter(p => Number(p.user_id) !== meId);
  if (c.is_group || others.length > 1) return c.subject || 'Group conversation';
  return others[0]?.name || c.subject || 'Conversation';
}

function Avatar({ name, url, size = 'md' }: { name?: string; url?: string | null; size?: 'sm' | 'md' | 'lg' }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [url]);
  const dims = size === 'lg' ? 'w-12 h-12 text-base' : size === 'sm' ? 'w-8 h-8 text-[11px]' : 'w-10 h-10 text-sm';
  return (
    <span className={`${dims} rounded-full bg-midnight/10 border border-gold/25 text-midnight font-semibold flex items-center justify-center overflow-hidden shrink-0`}>
      {url && !failed ? <img src={resolveMedia(url)} alt="" className="w-full h-full object-cover" onError={() => setFailed(true)} /> : initials(name)}
    </span>
  );
}

function AttachmentView({ attachment }: { attachment: Attachment }) {
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    if (!attachment.is_image) return;
    let cancelled = false;
    (async () => {
      try {
        const { blob } = await apiBlob(`/member/community/attachments/${attachment.id}`);
        if (cancelled) return;
        const url = URL.createObjectURL(blob);
        objectUrlRef.current = url;
        setPreview(url);
      } catch { if (!cancelled) setError('Image unavailable'); }
    })();
    return () => {
      cancelled = true;
      if (objectUrlRef.current) { URL.revokeObjectURL(objectUrlRef.current); objectUrlRef.current = null; }
    };
  }, [attachment.id, attachment.is_image]);

  const download = async () => {
    setLoading(true); setError('');
    try {
      if (preview) {
        const a = document.createElement('a'); a.href = preview; a.download = attachment.original_name; document.body.appendChild(a); a.click(); a.remove();
        return;
      }
      const { blob } = await apiBlob(`/member/community/attachments/${attachment.id}`);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = attachment.original_name; document.body.appendChild(a); a.click(); a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch (caught: any) {
      setError(caught.message || 'Download failed');
    } finally { setLoading(false); }
  };

  if (attachment.is_image) {
    return (
      <div className="mt-2 max-w-[240px]">
        {preview ? (
          <button type="button" onClick={download} className="block rounded-md overflow-hidden border border-midnight/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold" title={`Download ${attachment.original_name}`}>
            <img src={preview} alt={attachment.original_name} className="max-h-56 w-auto object-cover" loading="lazy" />
          </button>
        ) : <div className="h-28 w-44 rounded-md bg-midnight/5 animate-pulse" />}
        <button type="button" onClick={download} disabled={loading} className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-semibold text-gold-dark hover:underline disabled:opacity-50">
          <Download size={12} /> {loading ? 'Preparing…' : attachment.original_name}
        </button>
        {error && <p className="text-[11px] text-red-600">{error}</p>}
      </div>
    );
  }
  return (
    <div className="mt-2">
      <button type="button" onClick={download} disabled={loading} className="inline-flex items-center gap-2 px-3 py-2 border border-midnight/15 bg-white/70 rounded-sm text-xs font-semibold text-midnight hover:border-gold disabled:opacity-60 max-w-full">
        <FileText size={15} className="shrink-0" /><span className="truncate">{attachment.original_name}</span><Download size={13} className="shrink-0" />
      </button>
      <p className="text-[10px] text-midnight/45 mt-1">{Math.max(1, Math.round(attachment.size_bytes / 1024))} KB{loading ? ' · Preparing…' : ''}</p>
      {error && <p className="text-[11px] text-red-600 mt-1">{error}</p>}
    </div>
  );
}

function NewConversationModal({ initialMemberId, onClose, onCreated }: { initialMemberId?: number | null; onClose: () => void; onCreated: (conversationId: number) => void }) {
  const [members, setMembers] = useState<DirectoryMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<number[]>(initialMemberId ? [initialMemberId] : []);
  const [groupName, setGroupName] = useState('');
  const [body, setBody] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true); setError('');
      try {
        const result = await api.get<{ data: DirectoryMember[] }>('/member/directory');
        setMembers(result.data || []);
      } catch (caught: any) { setError(caught.message || 'Unable to load members.'); }
      finally { setLoading(false); }
    })();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return members;
    return members.filter(m => m.name.toLowerCase().includes(q) || (m.role_label || '').toLowerCase().includes(q));
  }, [members, query]);

  const toggle = (id: number) => setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  const isGroup = selected.length > 1;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (!selected.length) { setError('Select at least one member.'); return; }
    if (!body.trim() && !file) { setError('Write a message or attach a file.'); return; }
    if (isGroup && groupName.trim().length > 0 && groupName.trim().length < 2) { setError('Group name must be at least 2 characters.'); return; }
    setSending(true);
    try {
      const form = new FormData();
      selected.forEach(id => form.append('recipient_ids[]', String(id)));
      form.append('is_group', isGroup ? '1' : '0');
      if (isGroup && groupName.trim()) form.append('subject', groupName.trim());
      form.append('body', body.trim());
      if (file) form.append('attachment', file);
      const result = await api.post<{ ok: boolean; id: number; message?: string }>('/member/community/conversations', form);
      onCreated(Number(result.id));
    } catch (caught: any) { setError(caught.message || 'Unable to start this conversation.'); }
    finally { setSending(false); }
  };

  return (
    <div className="fixed inset-0 z-50 bg-midnight/55 overflow-y-auto p-3 sm:p-4" role="dialog" aria-modal="true" aria-label="New conversation">
      <div className="max-w-xl mx-auto my-4 sm:my-8 bg-white rounded-xl shadow-2xl border border-gold/15 overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-midnight/10">
          <div><h3 className="font-display text-xl text-midnight">New conversation</h3><p className="text-xs text-midnight/55 mt-0.5">Select one member for a private chat or several for a group.</p></div>
          <button type="button" onClick={onClose} disabled={sending} className="p-2 text-midnight/50 hover:text-midnight" aria-label="Close"><X size={18} /></button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-4">
          {error && <div role="alert" className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm flex items-start gap-2"><AlertCircle size={15} className="mt-0.5 shrink-0" /><span>{error}</span></div>}
          <div>
            <label className="label-premium" htmlFor="new-conv-search">Find members</label>
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-midnight/40" />
              <input id="new-conv-search" className="input-premium !pl-9" placeholder="Search by name or role" value={query} onChange={e => setQuery(e.target.value)} />
            </div>
          </div>
          <div className="max-h-56 overflow-y-auto border border-midnight/10 rounded-md divide-y divide-midnight/5">
            {loading ? <p className="p-4 text-sm text-midnight/55">Loading members…</p>
              : filtered.length === 0 ? <p className="p-4 text-sm text-midnight/55">No available members match your search.</p>
              : filtered.map(member => (
                <label key={member.id} className={`flex items-center gap-3 p-3 cursor-pointer hover:bg-ivory/60 ${selected.includes(member.id) ? 'bg-gold/10' : ''}`}>
                  <input type="checkbox" className="accent-[#C9A34E] w-4 h-4 shrink-0" checked={selected.includes(member.id)} onChange={() => toggle(member.id)} />
                  <Avatar name={member.name} url={member.avatar_url} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-midnight truncate">{member.name}</span>
                    <span className="block text-[11px] text-midnight/50 truncate">{member.role_label || (member.is_leader ? 'Ministry leader' : 'Member')}</span>
                  </span>
                  {member.is_leader && <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 bg-gold/15 text-gold-dark rounded-sm shrink-0">Leader</span>}
                </label>
              ))}
          </div>
          {selected.length > 0 && <p className="text-xs text-midnight/55">{selected.length} selected{isGroup ? ' · group conversation' : ' · private message'}</p>}
          {isGroup && (
            <div><label className="label-premium" htmlFor="new-conv-group">Group name <span className="font-normal text-midnight/45">(optional)</span></label><input id="new-conv-group" className="input-premium" maxLength={255} placeholder="e.g. Prayer Team Planning" value={groupName} onChange={e => setGroupName(e.target.value)} /></div>
          )}
          <div>
            <label className="label-premium" htmlFor="new-conv-body">First message</label>
            <textarea id="new-conv-body" className="input-premium min-h-[96px]" maxLength={5000} placeholder="Write a message…" value={body} onChange={e => setBody(e.target.value)} />
          </div>
          <div>
            <label className="label-premium" htmlFor="new-conv-file">Attachment <span className="font-normal text-midnight/45">(optional, max 5 MB)</span></label>
            <input id="new-conv-file" type="file" accept="image/jpeg,image/png,image/webp,image/gif,application/pdf,text/plain,.doc,.docx" onChange={e => setFile(e.target.files?.[0] || null)} className="block w-full text-sm text-midnight/70 file:mr-3 file:px-3 file:py-2 file:border-0 file:bg-midnight file:text-ivory file:text-sm file:font-semibold" />
          </div>
          <div className="flex flex-wrap justify-end gap-2 pt-1">
            <button type="button" onClick={onClose} disabled={sending} className="px-4 py-2.5 border border-midnight/15 text-sm font-semibold text-midnight hover:border-gold">Cancel</button>
            <button type="submit" disabled={sending || loading} className="btn-gold !py-2.5 !px-5 text-sm disabled:opacity-60 inline-flex items-center gap-2"><Send size={15} /> {sending ? 'Sending…' : 'Send message'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ForwardModal({ message, conversations, onClose, onDone }: { message: CommunityMessage; conversations: Conversation[]; onClose: () => void; onDone: (result: { forwarded: number; conversation_ids: number[]; message?: string }) => void }) {
  const [members, setMembers] = useState<DirectoryMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [userIds, setUserIds] = useState<number[]>([]);
  const [convIds, setConvIds] = useState<number[]>([]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try { const res = await api.get<{ data: DirectoryMember[] }>('/member/directory'); setMembers(res.data || []); }
      catch (caught: any) { setError(caught.message || 'Unable to load members.'); }
      finally { setLoading(false); }
    })();
  }, []);

  const toggle = (list: number[], set: (v: number[]) => void, id: number) => set(list.includes(id) ? list.filter(x => x !== id) : [...list, id]);
  const availableConversations = conversations.filter(c => c.status === 'open' && !c.is_group ? true : c.status === 'open');

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (!userIds.length && !convIds.length) { setError('Select at least one member or conversation.'); return; }
    setBusy(true);
    try {
      const result = await api.post<{ ok: boolean; forwarded: number; conversation_ids: number[]; message?: string }>(`/member/community/messages/${message.id}/forward`, { recipient_ids: userIds, conversation_ids: convIds, note: note.trim() });
      onDone(result);
    } catch (caught: any) { setError(caught.message || 'Unable to forward this message.'); }
    finally { setBusy(false); }
  };

  return (
    <div className="fixed inset-0 z-50 bg-midnight/55 overflow-y-auto p-3 sm:p-4" role="dialog" aria-modal="true" aria-label="Forward message">
      <div className="max-w-xl mx-auto my-4 sm:my-8 bg-white rounded-xl shadow-2xl border border-gold/15 overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-midnight/10">
          <div><h3 className="font-display text-xl text-midnight">Forward message</h3><p className="text-xs text-midnight/55 mt-0.5">Share with members or existing open conversations.</p></div>
          <button type="button" onClick={onClose} disabled={busy} className="p-2 text-midnight/50 hover:text-midnight" aria-label="Close"><X size={18} /></button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-4">
          {error && <div role="alert" className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm flex items-start gap-2"><AlertCircle size={15} className="mt-0.5 shrink-0" /><span>{error}</span></div>}
          <div className="p-3 bg-ivory border border-gold/15 rounded-sm text-xs text-midnight/70 line-clamp-3">{message.body || 'Attachment message'}</div>
          {availableConversations.length > 0 && (
            <div>
              <p className="label-premium">Forward to conversations</p>
              <div className="max-h-32 overflow-y-auto border border-midnight/10 rounded-md divide-y divide-midnight/5">
                {availableConversations.map(c => (
                  <label key={c.id} className="flex items-center gap-2.5 p-2.5 text-sm cursor-pointer hover:bg-ivory/60">
                    <input type="checkbox" className="accent-[#C9A34E] w-4 h-4" checked={convIds.includes(c.id)} onChange={() => toggle(convIds, setConvIds, c.id)} />
                    <span className="truncate">{conversationTitle(c, 0)}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
          <div>
            <p className="label-premium">Forward to members</p>
            <div className="max-h-48 overflow-y-auto border border-midnight/10 rounded-md divide-y divide-midnight/5">
              {loading ? <p className="p-3 text-sm text-midnight/55">Loading members…</p>
                : members.length === 0 ? <p className="p-3 text-sm text-midnight/55">No members available.</p>
                : members.map(m => (
                  <label key={m.id} className="flex items-center gap-2.5 p-2.5 text-sm cursor-pointer hover:bg-ivory/60">
                    <input type="checkbox" className="accent-[#C9A34E] w-4 h-4" checked={userIds.includes(m.id)} onChange={() => toggle(userIds, setUserIds, m.id)} />
                    <span className="truncate flex-1">{m.name}</span>
                    {m.is_leader && <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 bg-gold/15 text-gold-dark rounded-sm">Leader</span>}
                  </label>
                ))}
            </div>
          </div>
          <div>
            <label className="label-premium" htmlFor="forward-note">Add a note <span className="font-normal text-midnight/45">(optional)</span></label>
            <input id="forward-note" className="input-premium" maxLength={500} placeholder="Add context for the recipient" value={note} onChange={e => setNote(e.target.value)} />
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" onClick={onClose} disabled={busy} className="px-4 py-2.5 border border-midnight/15 text-sm font-semibold text-midnight hover:border-gold">Cancel</button>
            <button type="submit" disabled={busy || loading} className="btn-gold !py-2.5 !px-5 text-sm disabled:opacity-60 inline-flex items-center gap-2"><Forward size={15} /> {busy ? 'Forwarding…' : 'Forward'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ReportModal({ message, onClose, onDone }: { message: CommunityMessage; onClose: () => void; onDone: (text: string) => void }) {
  const [reason, setReason] = useState<ReportReason>('inappropriate');
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(''); setBusy(true);
    try {
      const res = await api.post<{ message?: string }>(`/member/community/messages/${message.id}/report`, { reason, details: details.trim() });
      onDone(res.message || 'Report submitted. Thank you.');
    } catch (caught: any) { setError(caught.message || 'Unable to submit your report.'); }
    finally { setBusy(false); }
  };
  return (
    <div className="fixed inset-0 z-50 bg-midnight/55 overflow-y-auto p-3 sm:p-4" role="dialog" aria-modal="true" aria-label="Report message">
      <div className="max-w-md mx-auto my-8 bg-white rounded-xl shadow-2xl border border-gold/15 overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-midnight/10">
          <h3 className="font-display text-xl text-midnight">Report message</h3>
          <button type="button" onClick={onClose} disabled={busy} className="p-2 text-midnight/50 hover:text-midnight" aria-label="Close"><X size={18} /></button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-4">
          {error && <div role="alert" className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm">{error}</div>}
          <div>
            <label className="label-premium" htmlFor="report-reason">Reason</label>
            <select id="report-reason" className="input-premium" value={reason} onChange={e => setReason(e.target.value as ReportReason)}>
              {REPORT_REASONS.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label-premium" htmlFor="report-details">Details <span className="font-normal text-midnight/45">(optional)</span></label>
            <textarea id="report-details" className="input-premium min-h-[88px]" maxLength={1000} value={details} onChange={e => setDetails(e.target.value)} placeholder="Tell the ministry team what happened." />
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" onClick={onClose} disabled={busy} className="px-4 py-2.5 border border-midnight/15 text-sm font-semibold text-midnight hover:border-gold">Cancel</button>
            <button type="submit" disabled={busy} className="px-5 py-2.5 bg-red-600 text-white text-sm font-semibold rounded-sm hover:bg-red-700 disabled:opacity-60 inline-flex items-center gap-2"><Flag size={15} /> {busy ? 'Submitting…' : 'Submit report'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function CommunityPage() {
  const { user } = useAuth();
  const meId = Number(user?.id || 0);
  const { startCall } = useCall();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlConversation = Number(searchParams.get('conversation') || 0);

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [unreadTotal, setUnreadTotal] = useState(0);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState('');
  const [view, setView] = useState<'chats' | 'people'>('chats');
  const [listQuery, setListQuery] = useState('');

  const [directory, setDirectory] = useState<DirectoryMember[]>([]);
  const [dirQuery, setDirQuery] = useState('');
  const [dirLoading, setDirLoading] = useState(false);
  const [dirError, setDirError] = useState('');

  const [selectedId, setSelectedId] = useState<number>(urlConversation || 0);
  const [detail, setDetail] = useState<ConversationDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');

  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [composer, setComposer] = useState('');
  const [attachment, setAttachment] = useState<File | null>(null);
  const [sending, setSending] = useState(false);
  const [replyTo, setReplyTo] = useState<CommunityMessage | null>(null);
  const [editing, setEditing] = useState<CommunityMessage | null>(null);
  const [statusBusy, setStatusBusy] = useState(false);
  const [blockBusy, setBlockBusy] = useState(false);

  const [composeOpen, setComposeOpen] = useState(false);
  const [composeInitialMember, setComposeInitialMember] = useState<number | null>(null);
  const [forwarding, setForwarding] = useState<CommunityMessage | null>(null);
  const [reporting, setReporting] = useState<CommunityMessage | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const messageScrollRef = useRef<HTMLDivElement | null>(null);
  const stickToBottomRef = useRef(true);
  const lastTypingRef = useRef(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const detailLoadingRef = useRef(false);
  const lastScrollMessageIdRef = useRef(0);

  const showNotice = (text: string) => { setNotice(text); setError(''); window.setTimeout(() => setNotice(current => current === text ? '' : current), 4000); };

  const loadConversations = useCallback(async (showSpinner = false) => {
    if (showSpinner) setListLoading(true);
    try {
      const result = await api.get<{ data: Conversation[]; unread_total: number }>('/member/community/conversations');
      setConversations(result.data || []);
      setUnreadTotal(Number(result.unread_total || 0));
      setListError('');
    } catch (caught: any) {
      if (showSpinner) setListError(caught.message || 'Unable to load your conversations.');
    } finally { if (showSpinner) setListLoading(false); }
  }, []);

  const loadDirectory = useCallback(async (q: string, showSpinner = true) => {
    if (showSpinner) setDirLoading(true);
    try {
      const result = await api.get<{ data: DirectoryMember[] }>(`/member/directory${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
      setDirectory(result.data || []);
      setDirError('');
    } catch (caught: any) { setDirError(caught.message || 'Unable to load the member directory.'); }
    finally { if (showSpinner) setDirLoading(false); }
  }, []);

  const loadConversation = useCallback(async (id: number, silent = false) => {
    if (!id) { setDetail(null); return; }
    if (detailLoadingRef.current) return;
    detailLoadingRef.current = true;
    if (!silent) { setDetailLoading(true); setDetailError(''); }
    try {
      const result = await api.get<ConversationDetail>(`/member/community/conversations/${id}`);
      setDetail(result);
      setDetailError('');
      if (!silent) { stickToBottomRef.current = true; }
    } catch (caught: any) {
      if (!silent) { setDetailError(caught.message || 'Unable to load this conversation.'); setDetail(null); }
      if (caught?.status === 404) {
        setSelectedId(0);
        setSearchParams({}, { replace: true });
      }
    } finally {
      detailLoadingRef.current = false;
      if (!silent) setDetailLoading(false);
    }
  }, [setSearchParams]);

  useEffect(() => { loadConversations(true); }, [loadConversations]);

  useEffect(() => {
    const timer = window.setTimeout(() => { loadDirectory(dirQuery, true); }, 300);
    return () => window.clearTimeout(timer);
  }, [dirQuery, loadDirectory]);

  useEffect(() => {
    if (urlConversation && urlConversation !== selectedId) setSelectedId(urlConversation);
  }, [urlConversation]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!selectedId) { setDetail(null); return; }
    loadConversation(selectedId, false);
    setReplyTo(null); setEditing(null); setComposer(''); setAttachment(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  // Conversation list polling.
  useEffect(() => {
    if (!meId) return;
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') loadConversations(false); }, 7000);
    return () => window.clearInterval(timer);
  }, [meId, loadConversations]);

  // Active conversation polling (messages, typing, read receipts).
  useEffect(() => {
    if (!selectedId) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible' && !sending) loadConversation(selectedId, true);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [selectedId, sending, loadConversation]);

  // Keep the newest message in view only while the reader is near the bottom.
  useEffect(() => {
    const messages = detail?.messages || [];
    const lastId = messages.length ? messages[messages.length - 1].id : 0;
    if (lastId !== lastScrollMessageIdRef.current) {
      const grew = lastId > lastScrollMessageIdRef.current;
      lastScrollMessageIdRef.current = lastId;
      if (stickToBottomRef.current || grew) {
        window.requestAnimationFrame(() => messagesEndRef.current?.scrollIntoView({ block: 'end' }));
      }
    }
  }, [detail?.messages]);

  const onMessageScroll = () => {
    const el = messageScrollRef.current;
    if (!el) return;
    stickToBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 140;
  };

  const selectConversation = (id: number) => {
    setSelectedId(id);
    setView('chats');
    setSearchParams({ conversation: String(id) }, { replace: true });
    setDetailError(''); setError('');
  };

  const closeConversationMobile = () => {
    setSelectedId(0);
    setSearchParams({}, { replace: true });
  };

  const refreshActive = async () => {
    await loadConversations(false);
    if (selectedId) await loadConversation(selectedId, true);
  };

  const cancelEdit = () => { setEditing(null); setComposer(''); };

  const submitMessage = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (!selectedId || !detail) return;
    const bodyText = composer.trim();
    if (editing) {
      if (!bodyText) { setError('Message cannot be empty.'); return; }
      setSending(true);
      try {
        await api.patch(`/member/community/messages/${editing.id}`, { body: bodyText });
        cancelEdit();
        await loadConversation(selectedId, true);
        await loadConversations(false);
      } catch (caught: any) { setError(caught.message || 'Unable to edit this message.'); }
      finally { setSending(false); }
      return;
    }
    if (!bodyText && !attachment) { setError('Write a message or attach a file.'); return; }
    setSending(true);
    try {
      if (attachment) {
        const form = new FormData();
        form.append('body', bodyText);
        if (replyTo) form.append('reply_to_id', String(replyTo.id));
        form.append('attachment', attachment);
        await api.post(`/member/community/conversations/${selectedId}/messages`, form);
      } else {
        await api.post(`/member/community/conversations/${selectedId}/messages`, { body: bodyText, reply_to_id: replyTo?.id || null });
      }
      setComposer(''); setAttachment(null); setReplyTo(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      stickToBottomRef.current = true;
      await loadConversation(selectedId, true);
      await loadConversations(false);
    } catch (caught: any) { setError(caught.message || 'Unable to send your message.'); }
    finally { setSending(false); }
  };

  const onComposerChange = (value: string) => {
    setComposer(value);
    if (!selectedId || editing) return;
    if (!value.trim()) return;
    const now = Date.now();
    if (now - lastTypingRef.current > 3500) {
      lastTypingRef.current = now;
      api.post(`/member/community/conversations/${selectedId}/typing`, {}).catch(() => { /* typing is best-effort */ });
    }
  };

  const startReply = (msg: CommunityMessage) => {
    setEditing(null); setReplyTo(msg);
    setError('');
    window.setTimeout(() => document.getElementById('community-composer')?.focus(), 50);
  };

  const startEdit = (msg: CommunityMessage) => {
    setReplyTo(null); setEditing(msg); setComposer(msg.body); setAttachment(null); setError('');
    window.setTimeout(() => document.getElementById('community-composer')?.focus(), 50);
  };

  const deleteMessage = async (msg: CommunityMessage) => {
    if (!window.confirm('Delete this message for everyone? This cannot be undone.')) return;
    setError('');
    try {
      const res = await api.del<{ message?: string }>(`/member/community/messages/${msg.id}`);
      if (editing?.id === msg.id) cancelEdit();
      showNotice(res.message || 'Message deleted.');
      await loadConversation(selectedId, true);
      await loadConversations(false);
    } catch (caught: any) { setError(caught.message || 'Unable to delete this message.'); }
  };

  const toggleConversationStatus = async () => {
    if (!detail) return;
    const nextStatus = detail.conversation.status === 'closed' ? 'open' : 'closed';
    setStatusBusy(true); setError('');
    try {
      const res = await api.patch<{ message?: string }>(`/member/community/conversations/${selectedId}`, { status: nextStatus });
      showNotice(res.message || (nextStatus === 'closed' ? 'Conversation closed.' : 'Conversation reopened.'));
      await loadConversation(selectedId, true);
      await loadConversations(false);
    } catch (caught: any) { setError(caught.message || 'Unable to update this conversation.'); }
    finally { setStatusBusy(false); }
  };

  const toggleBlock = async (memberId: number, currentlyBlocked: boolean) => {
    setBlockBusy(true); setError('');
    try {
      const res = currentlyBlocked
        ? await api.del<{ message?: string }>(`/member/blocks/${memberId}`)
        : await api.post<{ message?: string }>(`/member/blocks/${memberId}`, {});
      showNotice(res.message || (currentlyBlocked ? 'Member unblocked.' : 'Member blocked.'));
      await loadDirectory(dirQuery, false);
      await loadConversations(false);
      if (selectedId) await loadConversation(selectedId, true);
    } catch (caught: any) { setError(caught.message || 'Unable to update block status.'); }
    finally { setBlockBusy(false); }
  };

  const launchCall = async (memberId: number, callType: 'audio' | 'video') => {
    setError('');
    try { await startCall(memberId, callType); }
    catch (caught: any) { setError(caught.message || 'Unable to start the call.'); }
  };

  const filteredConversations = useMemo(() => {
    const q = listQuery.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter(c => {
      const title = conversationTitle(c, meId).toLowerCase();
      const names = (c.participants || []).map(p => p.name.toLowerCase()).join(' ');
      return title.includes(q) || names.includes(q) || (c.last_message || '').toLowerCase().includes(q);
    });
  }, [conversations, listQuery, meId]);

  const activeConversation = detail?.conversation;
  const otherParticipants = (detail?.participants || []).filter(p => Number(p.user_id) !== meId);
  const directPeer = otherParticipants.length === 1 ? otherParticipants[0] : null;
  const activeTitle = detail ? conversationTitle({ subject: activeConversation?.subject, participants: detail.participants, is_group: otherParticipants.length > 1 }, meId) : '';
  const participantBlockedByMe = directPeer ? directory.some(m => m.id === directPeer.user_id && m.blocked_by_me) : false;
  const typingNames = (detail?.typing || []).map(t => t.name);

  const readStateFor = (msg: CommunityMessage): 'read' | 'delivered' | null => {
    if (!msg.is_mine || !detail) return null;
    const others = detail.participants.filter(p => Number(p.user_id) !== meId);
    if (!others.length) return null;
    const allRead = others.every(p => Number(p.last_read_message_id || 0) >= msg.id);
    return allRead ? 'read' : 'delivered';
  };

  return (
    <div className="min-w-0">
      <div className="mb-5 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <p className="section-kicker mb-1.5">Community</p>
          <h2 className="font-display text-3xl text-midnight">Messages</h2>
          <p className="text-sm text-midnight/60 mt-1 max-w-2xl">Private one-to-one and group conversations with members and ministry leaders. Messages stay inside the ministry system.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setView(view === 'people' ? 'chats' : 'people')} className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 border text-sm font-semibold transition ${view === 'people' ? 'bg-midnight text-ivory border-midnight' : 'bg-white text-midnight border-midnight/15 hover:border-gold'}`}>
            {view === 'people' ? <MessageSquare size={15} /> : <Users size={15} />}{view === 'people' ? 'Conversations' : 'People & Calls'}
          </button>
          <button type="button" onClick={() => { setComposeInitialMember(null); setComposeOpen(true); }} className="btn-gold !py-2.5 !px-4 text-sm inline-flex items-center gap-1.5"><Plus size={16} /> New message</button>
        </div>
      </div>

      {notice && <div role="status" className="mb-3 p-3 bg-green-50 border border-green-200 text-green-800 text-sm rounded-sm flex items-center gap-2"><Check size={15} className="shrink-0" /><span className="flex-1">{notice}</span><button type="button" onClick={() => setNotice('')} aria-label="Dismiss"><X size={14} /></button></div>}
      {error && <div role="alert" className="mb-3 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm flex items-start gap-2"><AlertCircle size={15} className="mt-0.5 shrink-0" /><span className="flex-1">{error}</span><button type="button" onClick={() => setError('')} aria-label="Dismiss"><X size={14} /></button></div>}

      {view === 'people' ? (
        <div className="bg-white border border-gold/10 shadow-card rounded-xl overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-midnight/10 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
            <div>
              <h3 className="font-display text-xl text-midnight">Members &amp; Leaders</h3>
              <p className="text-xs text-midnight/55 mt-0.5">Start a private chat, audio call or video call. Calls ring only the selected person.</p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-midnight/40" />
              <input value={dirQuery} onChange={e => setDirQuery(e.target.value)} className="input-premium !pl-9 !py-2 !min-h-0" placeholder="Search members" aria-label="Search members" />
            </div>
          </div>
          {dirError && <div role="alert" className="m-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm">{dirError}</div>}
          {dirLoading && directory.length === 0 ? (
            <div className="p-5 space-y-3">{[0, 1, 2, 3].map(i => <div key={i} className="h-16 bg-midnight/5 rounded animate-pulse" />)}</div>
          ) : directory.length === 0 ? (
            <div className="p-10 text-center text-sm text-midnight/55">No available members match your search. Members you blocked or who blocked you are hidden.</div>
          ) : (
            <ul className="divide-y divide-midnight/5">
              {directory.map(member => (
                <li key={member.id} className="p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <Avatar name={member.name} url={member.avatar_url} />
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-midnight truncate flex items-center gap-2">{member.name}{member.is_leader && <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 bg-gold/15 text-gold-dark rounded-sm shrink-0">Leader</span>}</p>
                      <p className="text-xs text-midnight/55 truncate">{member.role_label || (member.is_leader ? 'Ministry leader' : 'Member')}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    {member.blocked_by_me ? (
                      <button type="button" onClick={() => toggleBlock(member.id, true)} disabled={blockBusy} className="inline-flex items-center gap-1.5 px-3 py-2 border border-midnight/15 text-xs font-semibold text-midnight hover:border-gold disabled:opacity-50"><Ban size={13} />Unblock</button>
                    ) : (
                      <>
                        <button type="button" onClick={() => { setComposeInitialMember(member.id); setComposeOpen(true); }} className="inline-flex items-center gap-1.5 px-3 py-2 border border-midnight/15 text-xs font-semibold text-midnight hover:border-gold"><MessageSquare size={13} />Message</button>
                        <button type="button" onClick={() => launchCall(member.id, 'audio')} className="inline-flex items-center gap-1.5 px-3 py-2 border border-green-600/30 bg-green-50 text-green-800 text-xs font-semibold hover:bg-green-100" aria-label={`Audio call ${member.name}`}><Phone size={13} />Audio</button>
                        <button type="button" onClick={() => launchCall(member.id, 'video')} className="inline-flex items-center gap-1.5 px-3 py-2 border border-gold/40 bg-gold/10 text-gold-dark text-xs font-semibold hover:bg-gold/20" aria-label={`Video call ${member.name}`}><Video size={13} />Video</button>
                        <button type="button" onClick={() => toggleBlock(member.id, false)} disabled={blockBusy} className="inline-flex items-center gap-1.5 px-3 py-2 border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50" aria-label={`Block ${member.name}`}><ShieldCheck size={13} />Block</button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <div className="grid lg:grid-cols-[320px_minmax(0,1fr)] gap-4 items-start">
          {/* Conversation list: hidden on mobile while a chat is open */}
          <aside className={`${selectedId ? 'hidden lg:block' : 'block'} bg-white border border-gold/10 shadow-card rounded-xl overflow-hidden min-w-0`}>
            <div className="p-3.5 border-b border-midnight/10">
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-midnight/40" />
                <input value={listQuery} onChange={e => setListQuery(e.target.value)} className="input-premium !pl-9 !py-2 !min-h-0 text-sm" placeholder="Search conversations" aria-label="Search conversations" />
              </div>
              {unreadTotal > 0 && <p className="text-[11px] text-burgundy font-semibold mt-2">{unreadTotal} unread message{unreadTotal === 1 ? '' : 's'}</p>}
            </div>
            {listError && <div role="alert" className="m-3 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-sm flex justify-between gap-2"><span>{listError}</span><button type="button" onClick={() => loadConversations(true)} className="underline font-semibold shrink-0">Retry</button></div>}
            {listLoading && conversations.length === 0 ? (
              <div className="p-3 space-y-2.5">{[0, 1, 2, 3].map(i => <div key={i} className="h-16 bg-midnight/5 rounded animate-pulse" />)}</div>
            ) : filteredConversations.length === 0 ? (
              <div className="p-8 text-center">
                <MessageSquare size={26} className="mx-auto text-midnight/20 mb-2" />
                <p className="text-sm text-midnight/55">{listQuery ? 'No conversations match your search.' : 'No conversations yet.'}</p>
                {!listQuery && <button type="button" onClick={() => { setComposeInitialMember(null); setComposeOpen(true); }} className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-gold-dark hover:underline"><UserPlus size={14} />Start a conversation</button>}
              </div>
            ) : (
              <ul className="max-h-[65vh] lg:max-h-[calc(100vh-280px)] overflow-y-auto divide-y divide-midnight/5">
                {filteredConversations.map(c => {
                  const title = conversationTitle(c, meId);
                  const others = (c.participants || []).filter(p => Number(p.user_id) !== meId);
                  const preview = c.last_message || (c.is_group ? `${c.participants.length} participants` : 'No messages yet');
                  const active = c.id === selectedId;
                  return (
                    <li key={c.id}>
                      <button type="button" onClick={() => selectConversation(c.id)} className={`w-full text-left px-3.5 py-3 flex items-start gap-3 transition ${active ? 'bg-gold/10 border-l-2 border-gold' : 'hover:bg-ivory/60 border-l-2 border-transparent'}`}>
                        {c.is_group ? <span className="w-10 h-10 rounded-full bg-midnight text-gold flex items-center justify-center shrink-0"><Users size={17} /></span> : <Avatar name={others[0]?.name || title} url={others[0]?.avatar_url} />}
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center justify-between gap-2">
                            <span className={`truncate text-sm ${c.unread_count > 0 ? 'font-bold text-midnight' : 'font-semibold text-midnight/90'}`}>{title}</span>
                            <span className="text-[10px] text-midnight/40 shrink-0">{formatWhen(c.last_message_at || c.updated_at)}</span>
                          </span>
                          <span className="flex items-center justify-between gap-2 mt-0.5">
                            <span className={`truncate text-xs ${c.unread_count > 0 ? 'text-midnight/80 font-medium' : 'text-midnight/50'}`}>{preview}</span>
                            {c.unread_count > 0 && <span className="shrink-0 min-w-[18px] h-[18px] px-1 rounded-full bg-burgundy text-white text-[10px] font-bold flex items-center justify-center">{c.unread_count > 99 ? '99+' : c.unread_count}</span>}
                          </span>
                          {c.is_group && <span className="inline-block mt-1 text-[10px] text-gold-dark font-semibold">Group · {c.participants.length} members</span>}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </aside>

          {/* Active chat */}
          <section className={`${selectedId ? 'block' : 'hidden lg:flex'} bg-white border border-gold/10 shadow-card rounded-xl overflow-hidden min-w-0 flex-col lg:min-h-[620px] lg:max-h-[calc(100vh-190px)]`}>
            {!selectedId ? (
              <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
                <div className="w-16 h-16 rounded-full bg-gold/10 border border-gold/20 flex items-center justify-center text-gold-dark mb-4"><MessageSquare size={26} /></div>
                <h3 className="font-display text-2xl text-midnight mb-1">Select a conversation</h3>
                <p className="text-sm text-midnight/55 max-w-sm">Choose a chat from the list or start a new private or group conversation with members and leaders.</p>
                <button type="button" onClick={() => { setComposeInitialMember(null); setComposeOpen(true); }} className="btn-gold !py-2.5 !px-5 text-sm mt-5 inline-flex items-center gap-1.5"><Plus size={15} />New message</button>
              </div>
            ) : detailLoading && !detail ? (
              <div className="flex-1 p-6 space-y-4">{[0, 1, 2, 3].map(i => <div key={i} className="h-14 bg-midnight/5 rounded animate-pulse" />)}</div>
            ) : detailError ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <AlertCircle size={28} className="text-red-500 mb-2" />
                <p className="text-sm text-midnight/70 mb-3">{detailError}</p>
                <div className="flex gap-2">
                  <button type="button" onClick={closeConversationMobile} className="px-4 py-2 border border-midnight/15 text-sm font-semibold">Back</button>
                  <button type="button" onClick={() => loadConversation(selectedId, false)} className="btn-gold !py-2 !px-4 text-sm">Retry</button>
                </div>
              </div>
            ) : detail ? (
              <>
                <header className="px-3 sm:px-4 py-3 border-b border-midnight/10 flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button type="button" onClick={closeConversationMobile} className="lg:hidden p-2 -ml-1 text-midnight/70 hover:text-midnight" aria-label="Back to conversations"><ArrowLeft size={19} /></button>
                    {otherParticipants.length > 1 ? <span className="w-10 h-10 rounded-full bg-midnight text-gold flex items-center justify-center shrink-0"><Users size={17} /></span> : <Avatar name={directPeer?.name || activeTitle} url={directPeer?.avatar_url} />}
                    <div className="min-w-0">
                      <h3 className="font-semibold text-midnight text-sm sm:text-base truncate">{activeTitle}</h3>
                      <p className="text-[11px] text-midnight/50 truncate">
                        {detail.participants.length > 2 ? `${detail.participants.length} members · ` : ''}{detail.conversation.status === 'closed' ? 'Closed' : 'Open'}
                        {directPeer?.role_label ? ` · ${directPeer.role_label}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {directPeer && !detail.blocked && (
                      <>
                        <button type="button" onClick={() => launchCall(directPeer.user_id, 'audio')} className="p-2 border border-midnight/15 text-green-700 hover:border-green-600 rounded-sm" aria-label={`Audio call ${directPeer.name}`} title="Audio call"><Phone size={15} /></button>
                        <button type="button" onClick={() => launchCall(directPeer.user_id, 'video')} className="p-2 border border-midnight/15 text-gold-dark hover:border-gold rounded-sm" aria-label={`Video call ${directPeer.name}`} title="Video call"><Video size={15} /></button>
                      </>
                    )}
                    {directPeer && (
                      <button type="button" onClick={() => toggleBlock(directPeer.user_id, participantBlockedByMe)} disabled={blockBusy} className="p-2 border border-midnight/15 text-midnight/65 hover:border-red-400 hover:text-red-600 rounded-sm disabled:opacity-50" aria-label={participantBlockedByMe ? 'Unblock member' : 'Block member'} title={participantBlockedByMe ? 'Unblock member' : 'Block member'}>{participantBlockedByMe ? <Ban size={15} /> : <BellOff size={15} />}</button>
                    )}
                    <button type="button" onClick={toggleConversationStatus} disabled={statusBusy} className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-2 border border-midnight/15 text-xs font-semibold text-midnight hover:border-gold rounded-sm disabled:opacity-50" title={detail.conversation.status === 'closed' ? 'Reopen conversation' : 'Close conversation'}>{statusBusy ? '…' : detail.conversation.status === 'closed' ? 'Reopen' : 'Close'}</button>
                    <button type="button" onClick={() => refreshActive()} className="p-2 border border-midnight/15 text-midnight/65 hover:border-gold rounded-sm" aria-label="Refresh conversation" title="Refresh"><RefreshCw size={15} /></button>
                  </div>
                </header>

                {detail.blocked && (
                  <div className="px-4 py-2.5 bg-amber-50 border-b border-amber-200 text-amber-900 text-xs flex items-center gap-2"><Ban size={14} className="shrink-0" />Messaging is paused because of a block. Unblock this member to continue.</div>
                )}

                <div ref={messageScrollRef} onScroll={onMessageScroll} className="flex-1 overflow-y-auto px-3 sm:px-5 py-4 space-y-3 bg-[#FAF8F3] min-h-[280px] max-h-[55vh] lg:max-h-none">
                  {detail.messages.length === 0 ? (
                    <div className="py-12 text-center text-sm text-midnight/50">No messages in this conversation yet. Say hello.</div>
                  ) : detail.messages.map(msg => {
                    const state = readStateFor(msg);
                    const showSender = otherParticipants.length > 1;
                    return (
                      <div key={msg.id} className={`flex gap-2 ${msg.is_mine ? 'justify-end' : 'justify-start'}`}>
                        {!msg.is_mine && showSender && <Avatar name={msg.sender_name} url={msg.sender_avatar} size="sm" />}
                        <div className={`max-w-[86%] sm:max-w-[74%] min-w-0 ${msg.is_mine ? 'items-end' : 'items-start'}`}>
                          {!msg.is_mine && showSender && <p className="text-[11px] font-semibold text-midnight/55 mb-0.5 ml-1">{msg.sender_name}</p>}
                          <div className={`chat-bubble rounded-2xl px-3.5 py-2.5 shadow-sm border ${msg.is_mine ? 'bg-midnight text-ivory border-midnight rounded-br-sm' : 'bg-white text-midnight border-midnight/10 rounded-bl-sm'} ${msg.is_deleted ? 'italic opacity-70' : ''}`}>
                            {msg.reply_to && (
                              <div className={`mb-2 pl-2.5 border-l-2 text-[11px] ${msg.is_mine ? 'border-gold/70 text-ivory/70' : 'border-gold text-midnight/55'}`}>
                                <span className="block font-semibold">{msg.reply_to.sender_name}</span>
                                <span className="block line-clamp-2">{msg.reply_to.body || 'Message'}</span>
                              </div>
                            )}
                            {msg.forwarded_from_id && !msg.is_deleted && (
                              <p className={`text-[10px] mb-1 inline-flex items-center gap-1 ${msg.is_mine ? 'text-gold' : 'text-gold-dark'} font-semibold uppercase tracking-wider`}><Forward size={11} />Forwarded</p>
                            )}
                            {msg.is_deleted ? (
                              <p className="text-xs italic opacity-80">This message was deleted.</p>
                            ) : (
                              <>
                                {msg.body && <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.body}</p>}
                                {msg.attachments?.map(att => <AttachmentView key={att.id} attachment={att} />)}
                              </>
                            )}
                            <div className={`mt-1 flex items-center gap-1.5 text-[10px] ${msg.is_mine ? 'text-ivory/50 justify-end' : 'text-midnight/40'}`}>
                              {formatWhen(msg.created_at)}
                              {msg.edited_at && !msg.is_deleted && <span>· edited</span>}
                              {msg.is_mine && state && (
                                <span className="inline-flex items-center gap-0.5" title={state === 'read' ? 'Read by all participants' : 'Sent to recipients'}>
                                  {state === 'read' ? <CheckCheck size={12} className="text-gold" /> : <Check size={12} />}
                                  {state === 'read' ? 'Read' : 'Delivered'}
                                </span>
                              )}
                            </div>
                          </div>
                          {!msg.is_deleted && (
                            <div className={`mt-1 flex flex-wrap items-center gap-1 ${msg.is_mine ? 'justify-end' : ''}`}>
                              <button type="button" onClick={() => startReply(msg)} className="p-1.5 text-midnight/45 hover:text-gold-dark rounded" aria-label="Reply to message" title="Reply"><Reply size={13} /></button>
                              {msg.is_mine && msg.can_edit && <button type="button" onClick={() => startEdit(msg)} className="p-1.5 text-midnight/45 hover:text-gold-dark rounded" aria-label="Edit message" title="Edit"><Edit3 size={13} /></button>}
                              <button type="button" onClick={() => setForwarding(msg)} className="p-1.5 text-midnight/45 hover:text-gold-dark rounded" aria-label="Forward message" title="Forward"><Forward size={13} /></button>
                              {msg.is_mine ? (
                                <button type="button" onClick={() => deleteMessage(msg)} className="p-1.5 text-midnight/45 hover:text-red-600 rounded" aria-label="Delete message" title="Delete"><Trash2 size={13} /></button>
                              ) : (
                                <button type="button" onClick={() => setReporting(msg)} className="p-1.5 text-midnight/45 hover:text-red-600 rounded" aria-label="Report message" title="Report"><Flag size={13} /></button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {typingNames.length > 0 && (
                    <div className="flex items-center gap-2 text-xs text-midnight/55 pl-1">
                      <span className="inline-flex gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-gold animate-bounce" />
                        <span className="w-1.5 h-1.5 rounded-full bg-gold animate-bounce" style={{ animationDelay: '120ms' }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-gold animate-bounce" style={{ animationDelay: '240ms' }} />
                      </span>
                      {typingNames.slice(0, 2).join(', ')}{typingNames.length > 2 ? ` +${typingNames.length - 2}` : ''} typing…
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                <div className="border-t border-midnight/10 p-3 sm:p-4 bg-white shrink-0">
                  {editing && (
                    <div className="mb-2 flex items-center justify-between gap-2 px-3 py-2 bg-gold/10 border border-gold/25 rounded-sm text-xs">
                      <span className="inline-flex items-center gap-1.5 text-midnight/75 min-w-0"><Edit3 size={13} className="shrink-0" /><span className="truncate">Editing message</span></span>
                      <button type="button" onClick={cancelEdit} className="font-semibold text-gold-dark hover:underline shrink-0">Cancel</button>
                    </div>
                  )}
                  {replyTo && !editing && (
                    <div className="mb-2 flex items-start justify-between gap-2 px-3 py-2 bg-ivory border border-midnight/10 rounded-sm text-xs">
                      <div className="min-w-0"><span className="font-semibold text-midnight">Replying to {replyTo.sender_name}</span><span className="block text-midnight/55 truncate">{replyTo.body || 'Attachment'}</span></div>
                      <button type="button" onClick={() => setReplyTo(null)} className="p-0.5 text-midnight/50 hover:text-midnight shrink-0" aria-label="Cancel reply"><X size={14} /></button>
                    </div>
                  )}
                  {detail.blocked || detail.conversation.status === 'closed' ? (
                    <div className="p-3 bg-midnight/[0.04] border border-midnight/10 rounded-md text-sm text-midnight/65 flex flex-wrap items-center justify-between gap-2">
                      <span>{detail.blocked ? 'Messaging is paused because of a block.' : 'This conversation is closed.'}</span>
                      {detail.conversation.status === 'closed' && !detail.blocked && <button type="button" onClick={toggleConversationStatus} disabled={statusBusy} className="px-3 py-1.5 border border-gold/40 text-gold-dark text-xs font-semibold hover:bg-gold/10 disabled:opacity-50">Reopen conversation</button>}
                    </div>
                  ) : (
                    <form onSubmit={submitMessage} className="space-y-2">
                      {attachment && !editing && (
                        <div className="flex items-center justify-between gap-2 px-3 py-2 bg-ivory border border-gold/20 rounded-sm text-xs">
                          <span className="inline-flex items-center gap-1.5 min-w-0 text-midnight/75"><Paperclip size={13} className="shrink-0" /><span className="truncate">{attachment.name}</span><span className="text-midnight/40 shrink-0">({Math.max(1, Math.round(attachment.size / 1024))} KB)</span></span>
                          <button type="button" onClick={() => { setAttachment(null); if (fileInputRef.current) fileInputRef.current.value = ''; }} className="text-midnight/50 hover:text-midnight shrink-0" aria-label="Remove attachment"><X size={14} /></button>
                        </div>
                      )}
                      <div className="flex items-end gap-2">
                        {!editing && (
                          <>
                            <input ref={fileInputRef} id="community-file" type="file" className="hidden" accept="image/jpeg,image/png,image/webp,image/gif,application/pdf,text/plain,.doc,.docx" onChange={e => setAttachment(e.target.files?.[0] || null)} />
                            <button type="button" onClick={() => fileInputRef.current?.click()} className="shrink-0 w-11 h-11 border border-midnight/15 text-midnight/65 hover:border-gold hover:text-gold-dark flex items-center justify-center rounded-md" aria-label="Attach file" title="Attach file (max 5 MB)"><Paperclip size={18} /></button>
                          </>
                        )}
                        <textarea
                          id="community-composer"
                          className="input-premium flex-1 min-w-0 !min-h-[46px] max-h-32 resize-y !py-2.5 text-sm"
                          rows={1}
                          maxLength={5000}
                          placeholder={editing ? 'Edit your message…' : detail.blocked ? 'Messaging paused' : 'Write a message…'}
                          value={composer}
                          onChange={e => onComposerChange(e.target.value)}
                          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submitMessage(e as any); } }}
                          disabled={sending}
                        />
                        <button type="submit" disabled={sending || (editing ? !composer.trim() : (!composer.trim() && !attachment))} className="shrink-0 h-11 px-4 btn-gold !py-0 !px-4 text-sm disabled:opacity-50 inline-flex items-center gap-1.5" aria-label={editing ? 'Save edit' : 'Send message'}>
                          {editing ? <Check size={17} /> : <Send size={16} />}<span className="hidden sm:inline">{sending ? 'Sending…' : editing ? 'Save' : 'Send'}</span>
                        </button>
                      </div>
                      <p className="text-[10px] text-midnight/40">Enter sends · Shift+Enter adds a line. Members can edit their own message within 24 hours.</p>
                    </form>
                  )}
                </div>
              </>
            ) : null}
          </section>
        </div>
      )}

      {composeOpen && <NewConversationModal initialMemberId={composeInitialMember} onClose={() => setComposeOpen(false)} onCreated={(id) => { setComposeOpen(false); setSelectedId(id); setSearchParams({ conversation: String(id) }, { replace: true }); setView('chats'); showNotice('Conversation started.'); loadConversations(false); }} />}
      {forwarding && <ForwardModal message={forwarding} conversations={conversations} onClose={() => setForwarding(null)} onDone={(result) => { setForwarding(null); showNotice(result.message || `Forwarded to ${result.forwarded} conversation${result.forwarded === 1 ? '' : 's'}.`); loadConversations(false); if (result.conversation_ids?.length && selectedId) loadConversation(selectedId, true); }} />}
      {reporting && <ReportModal message={reporting} onClose={() => setReporting(null)} onDone={(text) => { setReporting(null); showNotice(text); }} />}
    </div>
  );
}
