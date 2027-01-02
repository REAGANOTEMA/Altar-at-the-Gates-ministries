import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, BookOpen, Check, Clock, Eye, Flag, MessageCircle, RefreshCw, Reply, Send, ShieldCheck, Sparkles, Trash2, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/services/api';

const logo = `${import.meta.env.BASE_URL}imgs/logo-altar-real.jpeg`;

type Verse = {
  id: number;
  user_id: number;
  author_name: string;
  author_avatar?: string | null;
  scripture_reference: string;
  scripture_text: string;
  message?: string | null;
  background_style: string;
  created_at: string;
  expires_at: string;
  remaining_seconds: number;
  reactions: Record<string, number>;
  reaction_count: number;
  my_reaction?: string | null;
  comment_count: number;
  view_count: number;
  is_owner: boolean;
  can_moderate: boolean;
};

type VerseComment = {
  id: number;
  verse_id: number;
  user_id: number;
  parent_id: number | null;
  body: string;
  created_at: string;
  author_name: string;
  author_avatar?: string | null;
  is_owner: boolean;
};

type ReportRow = {
  id: number;
  verse_id: number;
  reporter_name?: string | null;
  reason: string;
  details?: string | null;
  status: string;
  created_at: string;
  scripture_reference?: string | null;
  scripture_text?: string | null;
  message?: string | null;
  verse_author?: string | null;
  expires_at?: string | null;
};

const REACTIONS: { key: string; label: string }[] = [
  { key: 'amen', label: 'Amen' },
  { key: 'love', label: 'Love' },
  { key: 'prayer', label: 'Prayer' },
  { key: 'like', label: 'Like' },
  { key: 'praise', label: 'Praise' },
  { key: 'encouragement', label: 'Encourage' },
];

const BACKGROUNDS: { key: string; label: string; card: string; accent: string; soft: string; swatch: string }[] = [
  { key: 'midnight', label: 'Midnight', card: 'bg-gradient-to-br from-[#101a33] via-[#16264d] to-[#0b1224] text-ivory border-gold/30', accent: 'text-gold', soft: 'text-ivory/75', swatch: 'bg-[#16264d]' },
  { key: 'gold', label: 'Gold', card: 'bg-gradient-to-br from-[#f8e9c4] via-[#efd293] to-[#d9b25b] text-[#2a1c05] border-[#b38b3a]/50', accent: 'text-[#7a5310]', soft: 'text-[#3b2a0c]/80', swatch: 'bg-[#d9b25b]' },
  { key: 'teal', label: 'Teal', card: 'bg-gradient-to-br from-[#0d3b3f] via-[#115e63] to-[#08272b] text-ivory border-teal-200/25', accent: 'text-[#9ee6dc]', soft: 'text-ivory/80', swatch: 'bg-[#115e63]' },
  { key: 'burgundy', label: 'Burgundy', card: 'bg-gradient-to-br from-[#4a0f1c] via-[#6b1628] to-[#2c0810] text-ivory border-gold/25', accent: 'text-[#f3c98b]', soft: 'text-ivory/80', swatch: 'bg-[#6b1628]' },
  { key: 'dawn', label: 'Dawn', card: 'bg-gradient-to-br from-[#fde8d7] via-[#f7c8ae] to-[#e7a386] text-[#3a1d12] border-[#c98364]/40', accent: 'text-[#8c3b1d]', soft: 'text-[#4a2518]/80', swatch: 'bg-[#e7a386]' },
  { key: 'ivory', label: 'Ivory', card: 'bg-gradient-to-br from-[#fffdf7] via-[#f8f1e2] to-[#efe3cb] text-midnight border-gold/35', accent: 'text-gold-dark', soft: 'text-midnight/70', swatch: 'bg-[#efe3cb]' },
];

function backgroundFor(key: string) {
  return BACKGROUNDS.find(b => b.key === key) || BACKGROUNDS[0];
}

function resolveMedia(url?: string | null): string {
  if (!url) return '';
  if (url.startsWith('http') || url.startsWith('data:')) return url;
  return `${import.meta.env.BASE_URL}${url.replace(/^\.\//, '').replace(/^\//, '')}`;
}

function parseUtc(value?: string | null): number {
  if (!value) return 0;
  const normalized = /[zZ]|[+-]\d{2}:?\d{2}$/.test(value) ? value : value.replace(' ', 'T') + 'Z';
  return new Date(normalized).getTime();
}

function formatRemaining(seconds: number): string {
  if (seconds <= 0) return 'Expired';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  if (m > 0) return `${m}m ${String(s).padStart(2, '0')}s`;
  return `${s}s`;
}

function formatWhen(value?: string | null): string {
  const ms = parseUtc(value);
  if (!ms) return '';
  const diff = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return new Date(ms).toLocaleDateString();
}

function Avatar({ name, url, size = 'md' }: { name: string; url?: string | null; size?: 'sm' | 'md' }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [url]);
  const dim = size === 'sm' ? 'w-7 h-7 text-[11px]' : 'w-9 h-9 text-xs';
  const src = resolveMedia(url);
  return (
    <span className={`${dim} rounded-full overflow-hidden shrink-0 bg-gold/20 text-gold-dark font-bold flex items-center justify-center border border-current/10`}>
      {src && !failed ? <img src={src} alt="" className="w-full h-full object-cover" onError={() => setFailed(true)} /> : (name.trim().charAt(0).toUpperCase() || 'M')}
    </span>
  );
}

export default function TemporaryVersesPage({ publicView = false }: { publicView?: boolean }) {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const deepVerse = Number(searchParams.get('verse') || 0);
  const moderationOpen = searchParams.get('moderation') === '1';

  const [verses, setVerses] = useState<Verse[]>([]);
  const [serverOffset, setServerOffset] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [posting, setPosting] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [form, setForm] = useState({ reference: '', text: '', message: '', background: 'midnight' });
  const [busyId, setBusyId] = useState(0);

  const [expandedId, setExpandedId] = useState<number | null>(deepVerse || null);
  const [commentsByVerse, setCommentsByVerse] = useState<Record<number, VerseComment[]>>({});
  const [commentsLoadingId, setCommentsLoadingId] = useState<number | null>(null);
  const [commentText, setCommentText] = useState('');
  const [replyTarget, setReplyTarget] = useState<VerseComment | null>(null);
  const [commentBusy, setCommentBusy] = useState(false);

  const [reporting, setReporting] = useState<Verse | null>(null);
  const [reportReason, setReportReason] = useState('inappropriate');
  const [reportDetails, setReportDetails] = useState('');
  const [reportBusy, setReportBusy] = useState(false);

  const [reports, setReports] = useState<ReportRow[]>([]);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [reportsError, setReportsError] = useState('');
  const [noticeTimer, setNoticeTimer] = useState<number | null>(null);

  const viewedRef = useRef<Set<number>>(new Set());
  const deepHandledRef = useRef(0);
  const canModerate = !!user?.roles?.some(role => ['super_admin', 'ministry_admin', 'communications_officer', 'prayer_coordinator', 'content_editor', 'media_manager'].includes(role));

  const flash = (message: string) => {
    setNotice(message);
    if (noticeTimer) window.clearTimeout(noticeTimer);
    const timer = window.setTimeout(() => setNotice(''), 5000);
    setNoticeTimer(timer);
  };
  useEffect(() => () => { if (noticeTimer) window.clearTimeout(noticeTimer); }, [noticeTimer]);

  const loadFeed = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const result = await api.get<{ data: Verse[]; server_time?: string }>('/temporary-verses?limit=60');
      setVerses(Array.isArray(result.data) ? result.data : []);
      const serverMs = parseUtc(result.server_time);
      if (serverMs) setServerOffset(serverMs - Date.now());
    } catch (caught: any) {
      setError(caught?.message || 'Unable to load shared verses right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadFeed(); }, [loadFeed]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') loadFeed(true);
    }, 45000);
    const onVisible = () => { if (document.visibilityState === 'visible') loadFeed(true); };
    document.addEventListener('visibilitychange', onVisible);
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', onVisible); };
  }, [loadFeed]);

  const serverNow = now + serverOffset;

  const remainingFor = useCallback((verse: Verse) => {
    const expiresMs = parseUtc(verse.expires_at);
    if (!expiresMs) return Math.max(0, verse.remaining_seconds);
    return Math.max(0, Math.floor((expiresMs - serverNow) / 1000));
  }, [serverNow]);

  useEffect(() => {
    const visible = verses.filter(v => remainingFor(v) > 0);
    if (visible.length !== verses.length) {
      setVerses(prev => prev.filter(v => parseUtc(v.expires_at) > serverNow));
    }
  }, [serverNow, verses, remainingFor]);

  const loadComments = useCallback(async (verseId: number) => {
    setCommentsLoadingId(verseId);
    try {
      const result = await api.get<{ data: VerseComment[] }>(`/temporary-verses/${verseId}/comments`);
      setCommentsByVerse(prev => ({ ...prev, [verseId]: Array.isArray(result.data) ? result.data : [] }));
    } catch (caught: any) {
      setError(caught?.message || 'Unable to load comments for this verse.');
    } finally {
      setCommentsLoadingId(null);
    }
  }, []);

  const recordView = useCallback(async (verseId: number) => {
    if (!user || viewedRef.current.has(verseId)) return;
    viewedRef.current.add(verseId);
    try {
      const result = await api.post<{ ok: boolean; view_count: number }>(`/temporary-verses/${verseId}/view`, {});
      setVerses(prev => prev.map(v => v.id === verseId ? { ...v, view_count: Number(result.view_count || v.view_count) } : v));
    } catch { viewedRef.current.delete(verseId); }
  }, [user]);

  // Deep link: open the verse and scroll to it once loaded.
  useEffect(() => {
    if (!deepVerse || deepHandledRef.current === deepVerse || loading) return;
    deepHandledRef.current = deepVerse;
    setExpandedId(deepVerse);
    const exists = verses.some(v => v.id === deepVerse);
    if (exists) {
      recordView(deepVerse);
      loadComments(deepVerse);
      window.setTimeout(() => document.getElementById(`verse-${deepVerse}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 150);
    }
  }, [deepVerse, loading, verses, recordView, loadComments]);

  const toggleComments = async (verse: Verse) => {
    if (expandedId === verse.id) { setExpandedId(null); setReplyTarget(null); setCommentText(''); return; }
    setExpandedId(verse.id);
    setReplyTarget(null);
    setCommentText('');
    recordView(verse.id);
    await loadComments(verse.id);
  };

  const submitVerse = async (event: FormEvent) => {
    event.preventDefault();
    if (posting) return;
    setError(''); setPosting(true);
    try {
      const result = await api.post<{ ok: boolean; id: number; data: Verse; message: string }>('/temporary-verses', {
        scripture_reference: form.reference.trim(),
        scripture_text: form.text.trim(),
        message: form.message.trim(),
        background_style: form.background,
      });
      setForm({ reference: '', text: '', message: '', background: 'midnight' });
      setComposerOpen(false);
      flash(result.message || 'Your verse is live for 24 hours.');
      await loadFeed(true);
      if (result.id) {
        setExpandedId(null);
        window.setTimeout(() => document.getElementById(`verse-${result.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 200);
      }
    } catch (caught: any) {
      setError(caught?.message || 'Unable to share your verse right now.');
    } finally { setPosting(false); }
  };

  const react = async (verse: Verse, reaction: string) => {
    if (!user) { setError('Sign in to react to shared verses.'); return; }
    if (busyId) return;
    setBusyId(verse.id); setError('');
    try {
      const result = await api.post<{ ok: boolean; my_reaction: string | null; reactions: Record<string, number>; reaction_count: number }>(`/temporary-verses/${verse.id}/react`, { reaction_type: reaction });
      setVerses(prev => prev.map(v => v.id === verse.id ? {
        ...v,
        my_reaction: result.my_reaction ?? null,
        reactions: result.reactions || {},
        reaction_count: Number(result.reaction_count || 0),
      } : v));
    } catch (caught: any) {
      setError(caught?.message || 'Unable to save your reaction.');
      if (caught?.status === 404) setVerses(prev => prev.filter(v => v.id !== verse.id));
    } finally { setBusyId(0); }
  };

  const removeVerse = async (verse: Verse) => {
    if (!window.confirm('Remove this temporary verse now? It will disappear for everyone.')) return;
    setError(''); setBusyId(verse.id);
    try {
      await api.del(`/temporary-verses/${verse.id}`);
      setVerses(prev => prev.filter(v => v.id !== verse.id));
      setExpandedId(prev => prev === verse.id ? null : prev);
      flash('Verse removed.');
    } catch (caught: any) {
      setError(caught?.message || 'Unable to remove this verse.');
    } finally { setBusyId(0); }
  };

  const submitComment = async (event: FormEvent, verse: Verse) => {
    event.preventDefault();
    if (commentBusy) return;
    if (!user) { setError('Sign in to comment on shared verses.'); return; }
    const body = commentText.trim();
    if (!body) return;
    setCommentBusy(true); setError('');
    try {
      const payload: Record<string, unknown> = { body };
      if (replyTarget) payload.parent_id = replyTarget.id;
      const result = await api.post<{ ok: boolean; data: VerseComment }>(`/temporary-verses/${verse.id}/comments`, payload);
      if (result.data) {
        setCommentsByVerse(prev => ({ ...prev, [verse.id]: [...(prev[verse.id] || []), result.data] }));
        setVerses(prev => prev.map(v => v.id === verse.id ? { ...v, comment_count: v.comment_count + 1 } : v));
      }
      setCommentText(''); setReplyTarget(null);
    } catch (caught: any) {
      setError(caught?.message || 'Unable to post your comment.');
      if (caught?.status === 404) setVerses(prev => prev.filter(v => v.id !== verse.id));
    } finally { setCommentBusy(false); }
  };

  const deleteComment = async (verse: Verse, comment: VerseComment) => {
    if (!window.confirm('Delete this comment?')) return;
    setError('');
    try {
      await api.del(`/temporary-verses/${verse.id}/comments/${comment.id}`);
      const all = commentsByVerse[verse.id] || [];
      const removal = comment.parent_id === null ? all.filter(c => c.id === comment.id || c.parent_id === comment.id).length : 1;
      setCommentsByVerse(prev => ({ ...prev, [verse.id]: (prev[verse.id] || []).filter(c => c.id !== comment.id && c.parent_id !== comment.id) }));
      setVerses(prev => prev.map(v => v.id === verse.id ? { ...v, comment_count: Math.max(0, v.comment_count - removal) } : v));
      if (replyTarget?.id === comment.id) setReplyTarget(null);
    } catch (caught: any) {
      setError(caught?.message || 'Unable to delete this comment.');
    }
  };

  const submitReport = async (event: FormEvent) => {
    event.preventDefault();
    if (!reporting || reportBusy) return;
    setReportBusy(true); setError('');
    try {
      const result = await api.post<{ ok: boolean; message: string }>(`/temporary-verses/${reporting.id}/report`, { reason: reportReason, details: reportDetails.trim() });
      flash(result.message || 'Thank you. The ministry team will review this verse.');
      setReporting(null); setReportDetails('');
    } catch (caught: any) {
      setError(caught?.message || 'Unable to submit your report.');
    } finally { setReportBusy(false); }
  };

  const loadReports = useCallback(async () => {
    setReportsLoading(true); setReportsError('');
    try {
      const result = await api.get<{ data: ReportRow[] }>('/admin/temporary-verses/reports');
      setReports(Array.isArray(result.data) ? result.data : []);
    } catch (caught: any) {
      setReportsError(caught?.message || 'Unable to load verse reports.');
    } finally { setReportsLoading(false); }
  }, []);

  useEffect(() => {
    if (moderationOpen && canModerate) loadReports();
  }, [moderationOpen, canModerate, loadReports]);

  const updateReport = async (report: ReportRow, status: string) => {
    setReportsError('');
    try {
      await api.patch(`/admin/temporary-verses/reports/${report.id}`, { status });
      setReports(prev => prev.map(r => r.id === report.id ? { ...r, status } : r));
      flash('Report updated.');
    } catch (caught: any) {
      setReportsError(caught?.message || 'Unable to update the report.');
    }
  };

  const openModeration = () => {
    const next = new URLSearchParams(searchParams);
    if (moderationOpen) next.delete('moderation'); else next.set('moderation', '1');
    setSearchParams(next, { replace: true });
  };

  const groupedComments = useMemo(() => {
    const map: Record<number, { roots: VerseComment[]; replies: Record<number, VerseComment[]> }> = {};
    for (const [key, list] of Object.entries(commentsByVerse)) {
      const roots = list.filter(c => c.parent_id === null);
      const replies: Record<number, VerseComment[]> = {};
      for (const c of list) if (c.parent_id !== null) (replies[c.parent_id] = replies[c.parent_id] || []).push(c);
      map[Number(key)] = { roots, replies };
    }
    return map;
  }, [commentsByVerse]);

  return (
    <div className={publicView ? 'max-w-5xl mx-auto' : ''}>
      <div className="mb-6 sm:mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="section-kicker mb-2">24-Hour Scripture Sharing</p>
          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl text-midnight">Temporary Verses &amp; Daily Words</h1>
          <p className="text-midnight/65 mt-2 max-w-2xl text-sm sm:text-base">Share a scripture, a word of encouragement or a short devotion with the ministry family. Every post expires automatically after exactly 24 hours and is permanently removed.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => loadFeed()} disabled={loading} className="inline-flex items-center gap-2 px-4 py-2.5 border border-midnight/15 bg-white text-sm font-semibold text-midnight hover:border-gold disabled:opacity-50">
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
          {canModerate && (
            <button type="button" onClick={openModeration} className={`inline-flex items-center gap-2 px-4 py-2.5 border text-sm font-semibold ${moderationOpen ? 'bg-midnight text-ivory border-midnight' : 'bg-white text-midnight border-midnight/15 hover:border-gold'}`}>
              <ShieldCheck size={15} /> Reports
            </button>
          )}
          {user ? (
            <button type="button" onClick={() => setComposerOpen(v => !v)} className="btn-gold !py-2.5 !px-4 text-sm inline-flex items-center gap-2">
              {composerOpen ? <X size={15} /> : <Sparkles size={15} />} {composerOpen ? 'Close' : 'Share a verse'}
            </button>
          ) : (
            <Link to="/login" className="btn-gold !py-2.5 !px-4 text-sm">Sign in to share</Link>
          )}
        </div>
      </div>

      <div className="mb-6 flex items-start gap-3 rounded-lg border border-gold/30 bg-gold/[0.08] px-4 py-3 text-xs sm:text-sm text-midnight/80">
        <Clock size={17} className="text-gold-dark shrink-0 mt-0.5" />
        <p>Scripture posts are temporary by design. They disappear for everyone once the 24-hour timer ends — including from direct links, reactions, comments and member feeds. Nothing is archived.</p>
      </div>

      {notice && <div role="status" className="mb-4 p-3 bg-green-50 border border-green-200 text-green-800 text-sm rounded-lg flex items-start gap-2"><Check size={16} className="shrink-0 mt-0.5" /><span>{notice}</span></div>}
      {error && <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg flex flex-wrap items-center justify-between gap-2"><span className="inline-flex items-start gap-2"><AlertCircle size={16} className="shrink-0 mt-0.5" /><span>{error}</span></span><button type="button" onClick={() => setError('')} className="px-2 py-1 border border-red-300 text-xs font-semibold">Dismiss</button></div>}

      {moderationOpen && canModerate && (
        <section className="mb-8 rounded-xl border border-midnight/10 bg-white shadow-card overflow-hidden">
          <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-4 border-b border-midnight/10">
            <h2 className="font-display text-lg sm:text-xl text-midnight flex items-center gap-2"><ShieldCheck size={18} className="text-gold-dark" />Verse Moderation Reports</h2>
            <button type="button" onClick={loadReports} disabled={reportsLoading} className="text-xs font-semibold text-gold-dark hover:underline disabled:opacity-50">{reportsLoading ? 'Loading…' : 'Reload'}</button>
          </div>
          {reportsError && <p role="alert" className="px-5 py-3 text-sm text-red-700 bg-red-50 border-b border-red-100">{reportsError}</p>}
          {reportsLoading && !reports.length ? <div className="p-5 space-y-3"><div className="h-16 bg-midnight/5 animate-pulse rounded" /><div className="h-16 bg-midnight/5 animate-pulse rounded" /></div>
            : reports.length === 0 ? <p className="px-5 py-8 text-sm text-midnight/55 text-center">No verse reports have been submitted.</p>
            : (
              <ul className="divide-y divide-midnight/10">
                {reports.map(report => (
                  <li key={report.id} className="p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className={`px-2 py-0.5 rounded-full font-bold uppercase tracking-wide ${report.status === 'open' ? 'bg-red-100 text-red-700' : report.status === 'reviewed' ? 'bg-amber-100 text-amber-800' : 'bg-midnight/10 text-midnight/60'}`}>{report.status}</span>
                        <span className="font-semibold text-midnight capitalize">{report.reason.replace(/_/g, ' ')}</span>
                        <span className="text-midnight/50">by {report.reporter_name || 'Member'} · {formatWhen(report.created_at)}</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {['open', 'reviewed', 'dismissed'].filter(s => s !== report.status).map(status => (
                          <button key={status} type="button" onClick={() => updateReport(report, status)} className="px-2.5 py-1.5 border border-midnight/15 text-[11px] font-semibold text-midnight hover:border-gold capitalize">{status}</button>
                        ))}
                      </div>
                    </div>
                    {report.details && <p className="text-sm text-midnight/75 mb-2">{report.details}</p>}
                    {report.scripture_reference ? (
                      <div className="rounded-lg bg-ivory border border-gold/20 p-3 text-sm">
                        <p className="font-semibold text-midnight">{report.scripture_reference} <span className="font-normal text-midnight/50">· by {report.verse_author || 'Member'}</span></p>
                        <p className="text-midnight/75 mt-1 whitespace-pre-line">{report.scripture_text}</p>
                        {report.message && <p className="text-midnight/60 mt-2 italic">{report.message}</p>}
                        <div className="mt-3 flex flex-wrap gap-2">
                          <Link to={`?verse=${report.verse_id}`} className="px-3 py-1.5 border border-midnight/15 text-xs font-semibold text-midnight hover:border-gold">Open verse</Link>
                          <button type="button" onClick={() => { const found = verses.find(v => v.id === report.verse_id); if (found) removeVerse(found); else { api.del(`/temporary-verses/${report.verse_id}`).then(() => { loadReports(); flash('Verse removed.'); }).catch((caught: any) => setReportsError(caught?.message || 'Unable to remove verse.')); } }} className="px-3 py-1.5 border border-red-300 text-xs font-semibold text-red-700 hover:bg-red-50">Remove verse</button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-midnight/50 italic">This verse has already expired or was removed.</p>
                    )}
                  </li>
                ))}
              </ul>
            )}
        </section>
      )}

      {user && composerOpen && (
        <form onSubmit={submitVerse} className="mb-8 rounded-xl border border-gold/25 bg-white shadow-card p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-xl text-midnight flex items-center gap-2"><Sparkles size={18} className="text-gold-dark" />Share a temporary verse</h2>
            <span className="text-[11px] text-midnight/50 hidden sm:inline">Expires 24 hours after posting</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="block text-xs font-semibold uppercase tracking-wider text-midnight/60 mb-1.5">Scripture reference</span>
              <input value={form.reference} onChange={e => setForm(f => ({ ...f, reference: e.target.value }))} required minLength={2} maxLength={120} placeholder="e.g. Psalm 24:7-8" className="w-full px-3 py-2.5 border border-midnight/15 rounded-lg bg-ivory/40 text-sm focus:outline-none focus:border-gold" />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold uppercase tracking-wider text-midnight/60 mb-1.5">Card style</span>
              <select value={form.background} onChange={e => setForm(f => ({ ...f, background: e.target.value }))} className="w-full px-3 py-2.5 border border-midnight/15 rounded-lg bg-ivory/40 text-sm focus:outline-none focus:border-gold">
                {BACKGROUNDS.map(b => <option key={b.key} value={b.key}>{b.label}</option>)}
              </select>
            </label>
          </div>
          <label className="block">
            <span className="block text-xs font-semibold uppercase tracking-wider text-midnight/60 mb-1.5">Verse text</span>
            <textarea value={form.text} onChange={e => setForm(f => ({ ...f, text: e.target.value }))} required minLength={2} maxLength={1500} rows={3} placeholder="Type the scripture text…" className="w-full px-3 py-2.5 border border-midnight/15 rounded-lg bg-ivory/40 text-sm focus:outline-none focus:border-gold" />
          </label>
          <label className="block">
            <span className="block text-xs font-semibold uppercase tracking-wider text-midnight/60 mb-1.5">Encouragement / daily word <span className="font-normal normal-case tracking-normal">(optional)</span></span>
            <textarea value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} maxLength={1000} rows={2} placeholder="Add a short reflection or prayer…" className="w-full px-3 py-2.5 border border-midnight/15 rounded-lg bg-ivory/40 text-sm focus:outline-none focus:border-gold" />
          </label>
          <div className="flex flex-wrap items-center gap-2">
            {BACKGROUNDS.map(b => (
              <button key={b.key} type="button" onClick={() => setForm(f => ({ ...f, background: b.key }))} className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-[11px] font-semibold ${form.background === b.key ? 'border-midnight text-midnight bg-midnight/5' : 'border-midnight/15 text-midnight/60 hover:border-gold'}`}>
                <span className={`w-3.5 h-3.5 rounded-full ${b.swatch} border border-black/10`} />{b.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-[11px] text-midnight/50 max-w-md">Posts are public to the ministry community for 24 hours and are never archived. Do not include private or sensitive information.</p>
            <button type="submit" disabled={posting} className="btn-gold !py-2.5 !px-5 text-sm inline-flex items-center gap-2 disabled:opacity-50"><Send size={15} />{posting ? 'Publishing…' : 'Publish for 24 hours'}</button>
          </div>
        </form>
      )}

      {loading && !verses.length ? (
        <div className="grid gap-5 md:grid-cols-2">{[0, 1, 2, 3].map(i => <div key={i} className="h-72 rounded-2xl bg-midnight/5 animate-pulse" />)}</div>
      ) : !verses.length ? (
        <div className="rounded-2xl border border-dashed border-gold/40 bg-white/70 px-6 py-14 text-center">
          <BookOpen size={34} className="mx-auto text-gold-dark mb-3" />
          <h2 className="font-display text-xl text-midnight">No temporary verses are live right now</h2>
          <p className="text-sm text-midnight/60 mt-2 max-w-md mx-auto">Shared verses stay visible for 24 hours and then expire automatically. Be the first to encourage the ministry family with a scripture.</p>
          {user ? <button type="button" onClick={() => setComposerOpen(true)} className="btn-gold mt-5 !py-2.5 !px-5 text-sm inline-flex items-center gap-2"><Sparkles size={15} />Share a verse</button> : <Link to="/login" className="btn-gold mt-5 !py-2.5 !px-5 text-sm inline-block">Sign in to share</Link>}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {verses.map(verse => {
            const theme = backgroundFor(verse.background_style);
            const remaining = remainingFor(verse);
            const expanded = expandedId === verse.id;
            const comments = groupedComments[verse.id] || { roots: [], replies: {} };
            const urgent = remaining > 0 && remaining < 3600;
            return (
              <article key={verse.id} id={`verse-${verse.id}`} className={`relative flex flex-col rounded-2xl border shadow-card overflow-hidden ${theme.card} ${expanded ? 'md:col-span-2 ring-2 ring-gold/40' : ''}`}>
                <div className="absolute inset-0 opacity-[0.07] pattern-lines pointer-events-none" />
                <div className="relative p-5 sm:p-6 flex-1">
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar name={verse.author_name} url={verse.author_avatar} />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{verse.author_name}</p>
                        <p className={`text-[11px] ${theme.soft}`}>{formatWhen(verse.created_at)}</p>
                      </div>
                    </div>
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${urgent ? 'border-red-400/50 bg-red-500/15 text-red-200' : theme.key === 'midnight' || theme.key === 'teal' || theme.key === 'burgundy' ? 'border-white/20 bg-white/10 text-white/90' : 'border-black/10 bg-black/5 text-current'}`} title="Time remaining before automatic deletion">
                      <Clock size={12} />{formatRemaining(remaining)}
                    </span>
                  </div>

                  <p className={`font-accent text-[11px] uppercase tracking-[0.22em] mb-2 ${theme.accent}`}>{verse.scripture_reference}</p>
                  <blockquote className={`font-display text-xl sm:text-2xl leading-relaxed ${expanded ? 'sm:text-[1.7rem]' : 'line-clamp-6'}`}>
                    “{verse.scripture_text}”
                  </blockquote>
                  {verse.message && <p className={`mt-3 text-sm leading-relaxed whitespace-pre-line ${theme.soft}`}>{verse.message}</p>}

                  <div className={`mt-5 pt-4 border-t flex flex-wrap items-center gap-1.5 ${theme.key === 'midnight' || theme.key === 'teal' || theme.key === 'burgundy' ? 'border-white/10' : 'border-black/10'}`}>
                    {REACTIONS.map(reaction => {
                      const count = Number(verse.reactions?.[reaction.key] || 0);
                      const mine = verse.my_reaction === reaction.key;
                      const activeStyle = theme.key === 'midnight' || theme.key === 'teal' || theme.key === 'burgundy'
                        ? 'bg-gold text-midnight border-gold'
                        : 'bg-midnight text-ivory border-midnight';
                      const idleStyle = theme.key === 'midnight' || theme.key === 'teal' || theme.key === 'burgundy'
                        ? 'border-white/20 hover:border-gold/70 hover:bg-white/10'
                        : 'border-black/15 hover:border-midnight/50 hover:bg-black/5';
                      return (
                        <button key={reaction.key} type="button" onClick={() => react(verse, reaction.key)} disabled={!user || (busyId === verse.id)} aria-pressed={mine} title={user ? (mine ? `Remove ${reaction.label}` : `React with ${reaction.label}`) : 'Sign in to react'} className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border text-[11px] font-semibold transition disabled:opacity-60 ${mine ? activeStyle : idleStyle}`}>
                          <span>{reaction.label}</span>
                          {count > 0 && <span className="tabular-nums opacity-80">{count}</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className={`relative px-5 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-[11px] border-t ${theme.key === 'midnight' || theme.key === 'teal' || theme.key === 'burgundy' ? 'border-white/10 bg-black/15' : 'border-black/10 bg-black/[0.03]'}`}>
                  <div className="flex flex-wrap items-center gap-3">
                    <button type="button" onClick={() => toggleComments(verse)} className="inline-flex items-center gap-1.5 font-semibold hover:underline" aria-expanded={expanded}>
                      <MessageCircle size={14} />{verse.comment_count > 0 ? `${verse.comment_count} comment${verse.comment_count === 1 ? '' : 's'}` : 'Comment'}
                    </button>
                    <span className={`inline-flex items-center gap-1 ${theme.soft}`}><Eye size={13} />{verse.view_count} view{verse.view_count === 1 ? '' : 's'}</span>
                    {verse.reaction_count > 0 && <span className={theme.soft}>{verse.reaction_count} reaction{verse.reaction_count === 1 ? '' : 's'}</span>}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {user && !verse.is_owner && (
                      <button type="button" onClick={() => { setReporting(verse); setReportReason('inappropriate'); setReportDetails(''); }} className="p-1.5 rounded hover:bg-black/10" aria-label="Report this verse" title="Report"><Flag size={14} /></button>
                    )}
                    {(verse.is_owner || verse.can_moderate) && (
                      <button type="button" onClick={() => removeVerse(verse)} disabled={busyId === verse.id} className="p-1.5 rounded hover:bg-red-500/20 text-red-500 disabled:opacity-50" aria-label="Remove verse" title="Remove verse"><Trash2 size={14} /></button>
                    )}
                  </div>
                </div>

                {expanded && (
                  <div className={`relative border-t px-5 sm:px-6 py-4 ${theme.key === 'midnight' || theme.key === 'teal' || theme.key === 'burgundy' ? 'border-white/10 bg-black/20' : 'border-black/10 bg-white/45'}`}>
                    {commentsLoadingId === verse.id && !commentsByVerse[verse.id] ? <div className="h-16 rounded-lg bg-black/5 animate-pulse" />
                      : comments.roots.length === 0 ? <p className={`text-sm ${theme.soft}`}>No comments yet. Start the conversation.</p>
                      : (
                        <ul className="space-y-4">
                          {comments.roots.map(root => (
                            <li key={root.id}>
                              <div className="flex items-start gap-2.5">
                                <Avatar name={root.author_name} url={root.author_avatar} size="sm" />
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-xs font-semibold">{root.author_name}</span>
                                    <span className={`text-[10px] ${theme.soft}`}>{formatWhen(root.created_at)}</span>
                                  </div>
                                  <p className={`text-sm mt-0.5 whitespace-pre-line chat-bubble ${theme.soft}`}>{root.body}</p>
                                  <div className="mt-1 flex items-center gap-2">
                                    {user && <button type="button" onClick={() => { setReplyTarget(root); setCommentText(''); window.setTimeout(() => document.getElementById(`comment-input-${verse.id}`)?.focus(), 50); }} className="text-[11px] font-semibold inline-flex items-center gap-1 hover:underline"><Reply size={12} />Reply</button>}
                                    {root.is_owner && <button type="button" onClick={() => deleteComment(verse, root)} className="text-[11px] font-semibold text-red-500 inline-flex items-center gap-1 hover:underline"><Trash2 size={12} />Delete</button>}
                                  </div>
                                </div>
                              </div>
                              {(comments.replies[root.id] || []).length > 0 && (
                                <ul className="mt-3 ml-9 space-y-3 border-l border-current/15 pl-3">
                                  {(comments.replies[root.id] || []).map(reply => (
                                    <li key={reply.id} className="flex items-start gap-2.5">
                                      <Avatar name={reply.author_name} url={reply.author_avatar} size="sm" />
                                      <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                          <span className="text-xs font-semibold">{reply.author_name}</span>
                                          <span className={`text-[10px] ${theme.soft}`}>{formatWhen(reply.created_at)}</span>
                                        </div>
                                        <p className={`text-sm mt-0.5 whitespace-pre-line chat-bubble ${theme.soft}`}>{reply.body}</p>
                                        {reply.is_owner && <button type="button" onClick={() => deleteComment(verse, reply)} className="mt-1 text-[11px] font-semibold text-red-500 inline-flex items-center gap-1 hover:underline"><Trash2 size={12} />Delete</button>}
                                      </div>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                    {user ? (
                      <form onSubmit={e => submitComment(e, verse)} className="mt-4">
                        {replyTarget && (
                          <div className={`mb-2 flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-[11px] ${theme.key === 'midnight' || theme.key === 'teal' || theme.key === 'burgundy' ? 'bg-white/10' : 'bg-black/5'}`}>
                            <span className="truncate">Replying to {replyTarget.author_name}</span>
                            <button type="button" onClick={() => setReplyTarget(null)} aria-label="Cancel reply" className="p-1 hover:opacity-70"><X size={13} /></button>
                          </div>
                        )}
                        <div className="flex items-end gap-2">
                          <textarea id={`comment-input-${verse.id}`} value={commentText} onChange={e => setCommentText(e.target.value)} maxLength={1000} rows={1} placeholder={replyTarget ? `Reply to ${replyTarget.author_name}…` : 'Write a comment or prayer…'} className={`flex-1 min-w-0 rounded-lg border px-3 py-2.5 text-sm resize-y focus:outline-none ${theme.key === 'midnight' || theme.key === 'teal' || theme.key === 'burgundy' ? 'bg-white/10 border-white/20 text-ivory placeholder:text-white/45 focus:border-gold' : 'bg-white border-black/15 text-midnight placeholder:text-midnight/40 focus:border-gold'}`} />
                          <button type="submit" disabled={commentBusy || !commentText.trim()} className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-bold disabled:opacity-50 ${theme.key === 'midnight' || theme.key === 'teal' || theme.key === 'burgundy' ? 'bg-gold text-midnight' : 'bg-midnight text-ivory'}`}>
                            <Send size={14} /><span className="hidden sm:inline">{commentBusy ? 'Posting…' : 'Post'}</span>
                          </button>
                        </div>
                      </form>
                    ) : (
                      <p className={`mt-4 text-sm ${theme.soft}`}><Link to="/login" className="font-semibold underline">Sign in</Link> to join the conversation.</p>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {reporting && (
        <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-midnight/60 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4" role="dialog" aria-modal="true" aria-label="Report verse">
          <form onSubmit={submitReport} className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="font-display text-xl text-midnight">Report this verse</h2>
                <p className="text-xs text-midnight/55 mt-1">Flag inappropriate or sensitive content for ministry moderators.</p>
              </div>
              <button type="button" onClick={() => setReporting(null)} aria-label="Close" className="p-2 -mr-2 -mt-2 text-midnight/50 hover:text-midnight"><X size={18} /></button>
            </div>
            <label className="block mb-3">
              <span className="block text-xs font-semibold uppercase tracking-wider text-midnight/60 mb-1.5">Reason</span>
              <select value={reportReason} onChange={e => setReportReason(e.target.value)} className="w-full px-3 py-2.5 border border-midnight/15 rounded-lg bg-ivory/40 text-sm">
                <option value="inappropriate">Inappropriate content</option>
                <option value="offensive">Offensive content</option>
                <option value="false_teaching">False teaching</option>
                <option value="harassment">Harassment</option>
                <option value="spam">Spam or promotion</option>
                <option value="other">Other</option>
              </select>
            </label>
            <label className="block mb-4">
              <span className="block text-xs font-semibold uppercase tracking-wider text-midnight/60 mb-1.5">Details <span className="font-normal normal-case tracking-normal">(optional)</span></span>
              <textarea value={reportDetails} onChange={e => setReportDetails(e.target.value)} maxLength={1000} rows={3} placeholder="Tell the moderators what you noticed…" className="w-full px-3 py-2.5 border border-midnight/15 rounded-lg bg-ivory/40 text-sm" />
            </label>
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
              <button type="button" onClick={() => setReporting(null)} className="px-4 py-2.5 border border-midnight/15 text-sm font-semibold text-midnight rounded-lg">Cancel</button>
              <button type="submit" disabled={reportBusy} className="btn-gold !py-2.5 !px-4 text-sm disabled:opacity-50">{reportBusy ? 'Sending…' : 'Submit report'}</button>
            </div>
          </form>
        </div>
      )}

      {publicView && !user && (
        <div className="mt-8 rounded-xl border border-gold/20 bg-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <img src={logo} alt="Altar at the Gates Ministries" className="h-11 w-11 object-contain shrink-0" />
            <p className="text-sm text-midnight/70">Are you a member or leader? Sign in to share verses, react and comment with the ministry family.</p>
          </div>
          <div className="flex gap-2 shrink-0"><Link to="/login" className="btn-gold !py-2 !px-4 text-sm">Sign in</Link><Link to="/register" className="px-4 py-2 border border-midnight/15 text-sm font-semibold text-midnight hover:border-gold">Join us</Link></div>
        </div>
      )}
    </div>
  );
}
