import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { formatDate } from '@/utilities/format';
import { BookOpen, Calendar, Heart, MessageSquare, MessageCircle, Sparkles, Phone, User, Users, Bell, Clock, CheckCircle2, XCircle, RefreshCw, MapPin, AlertCircle, Plus } from 'lucide-react';

const questions = [
  { q: 'According to Isaiah 19:19, where shall there be an altar to the LORD?', options: ['In the midst of the land of Egypt', 'On Mount Sinai only', 'In the wilderness'], answer: 0 },
  { q: 'What does Psalm 24:7 command the gates to do?', options: ['Be closed forever', 'Lift up your heads', 'Be hidden'], answer: 1 },
  { q: 'In 2 Chronicles 7:14, what must God\'s people do first?', options: ['Build a wall', 'Humble themselves and pray', 'Travel far'], answer: 1 },
  { q: 'Who sought for someone to stand in the gap in Ezekiel 22:30?', options: ['The king', 'The LORD', 'The people'], answer: 1 },
  { q: 'According to Matthew 16:18, what shall not prevail against the church?', options: ['The gates of hell', 'The rivers', 'The mountains'], answer: 0 },
  { q: 'Psalm 127:1 says the watchman waketh but in vain unless who keeps the city?', options: ['The army', 'The LORD', 'The king'], answer: 1 },
  { q: 'Jeremiah 1:10 includes which assignment?', options: ['To build and to plant', 'To sleep and rest', 'To hide and flee'], answer: 0 },
  { q: 'An altar in Scripture is primarily a place of what?', options: ['Entertainment', 'Worship and covenant', 'Trade'], answer: 1 },
];

type Overview = {
  upcoming_events: { id: number; title: string; slug: string; start_date?: string | null; end_date?: string | null; location?: string | null; start_time?: string | null; registration_enabled?: number | boolean }[];
  latest_word: { id: number; title: string; scripture_reference?: string | null; scripture_text?: string | null; content?: string | null; published_at?: string | null; author?: string | null } | null;
  notifications: { id: number; type?: string | null; title: string; body?: string | null; link?: string | null; created_at?: string | null; is_read?: number | boolean }[];
  giving_history: { id: number; amount?: number | string | null; currency?: string | null; purpose?: string | null; status?: string | null; merchant_reference?: string | null; created_at?: string | null }[];
  giving_summary: { count: number; confirmed_count: number; total_confirmed: number; currency: string };
  unread_messages: number;
  leader_count: number;
  recent_conversations: { id: number; subject: string; type?: string | null; status?: string | null; updated_at?: string | null; last_message?: string | null; last_message_at?: string | null; unread_count?: number }[];
  prayer_requests: { id: number; category?: string | null; request_text: string; status?: string | null; created_at?: string | null; updated_at?: string | null }[];
};

const emptyOverview: Overview = {
  upcoming_events: [], latest_word: null, notifications: [], giving_history: [],
  giving_summary: { count: 0, confirmed_count: 0, total_confirmed: 0, currency: 'UGX' },
  unread_messages: 0, leader_count: 0, recent_conversations: [], prayer_requests: [],
};

function notificationLink(link?: string | null): string | null {
  if (!link) return null;
  const trimmed = link.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/')) return trimmed;
  return null;
}

export default function MemberDashboard() {
  const { user } = useAuth();
  const [overview, setOverview] = useState<Overview>(emptyOverview);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [marking, setMarking] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [selected, setSelected] = useState<number | null>(null);
  const notificationsRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 60000); return () => clearInterval(t); }, []);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const result = await api.get<Partial<Overview>>('/member/overview');
      setOverview({
        upcoming_events: result.upcoming_events || [],
        latest_word: result.latest_word || null,
        notifications: result.notifications || [],
        giving_history: result.giving_history || [],
        giving_summary: result.giving_summary || emptyOverview.giving_summary,
        unread_messages: Number(result.unread_messages || 0),
        leader_count: Number(result.leader_count || 0),
        recent_conversations: result.recent_conversations || [],
        prayer_requests: result.prayer_requests || [],
      });
    } catch (caught: any) { setError(caught.message || 'Unable to load your dashboard.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const markNotificationsRead = async (notificationId?: number) => {
    setMarking(true); setNotice(''); setError('');
    try {
      await api.post('/notifications/read', notificationId ? { notification_id: notificationId } : {});
      setNotice(notificationId ? 'Notification marked as read.' : 'All notifications marked as read.');
      await load();
    } catch (caught: any) { setError(caught.message || 'Unable to update notifications.'); }
    finally { setMarking(false); }
  };

  const blockIndex = Math.floor(now / (3 * 60 * 60 * 1000));
  const question = useMemo(() => questions[blockIndex % questions.length], [blockIndex]);
  useEffect(() => { setSelected(null); }, [blockIndex]);
  const nextChangeMs = (blockIndex + 1) * 3 * 60 * 60 * 1000 - now;
  const hrs = Math.max(0, Math.floor(nextChangeMs / 3600000));
  const mins = Math.max(0, Math.floor((nextChangeMs % 3600000) / 60000));

  const unreadCount = overview.notifications.filter(n => !Number(n.is_read)).length;
  const unreadMessages = Number(overview.unread_messages || 0);
  const leaderCount = Number(overview.leader_count || 0);
  const latestWord = overview.latest_word;
  const wordLink = latestWord ? `/daily-word/${latestWord.id}` : '/daily-word';
  const giving = overview.giving_summary;
  const prayerStatusClass = (status?: string | null) => {
    if (status === 'responded') return 'bg-green-50 text-green-700';
    if (status === 'praying') return 'bg-blue-50 text-blue-700';
    if (status === 'closed') return 'bg-midnight/10 text-midnight/60';
    return 'bg-gold/10 text-gold-dark';
  };

  const cards = [
    { to: wordLink, icon: BookOpen, label: 'Daily Word', desc: 'Read today\'s devotional and scripture.' },
    { to: '/portal/messages', icon: MessageSquare, label: `Messages & Leaders${unreadMessages > 0 ? ` (${unreadMessages})` : ''}`, desc: 'Contact your leaders and follow your conversations.' },
    { to: '/portal/community', icon: MessageCircle, label: 'Community Chat', desc: 'Private chats with members and leaders, groups, replies and attachments.' },
    { to: '/portal/verses', icon: Sparkles, label: '24h Verses', desc: 'Share scripture, react and comment. Posts expire after 24 hours.' },
    { to: '/portal/calls', icon: Phone, label: 'Audio & Video Calls', desc: 'Make live, private, unrecorded calls to members and leaders.' },
    { to: '/events', icon: Calendar, label: 'Events', desc: 'View upcoming conferences and gatherings.' },
    { to: '/give', icon: Heart, label: 'My Giving', desc: 'Give securely and track your partnership.' },
    { to: '/portal/messages?compose=1&type=prayer', icon: Users, label: 'Prayer & Support', desc: 'Send a prayer request directly to your leaders.' },
    { to: '/portal/profile', icon: User, label: 'My Profile', desc: 'Manage your account, photo and password.' },
  ];

  return (
    <div>
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="section-kicker mb-2">Member Portal</p>
          <h2 className="font-display text-3xl text-midnight">Welcome, {user?.name?.split(' ')[0] || 'Member'}</h2>
          <p className="text-midnight/65 mt-2">Your personal space for devotionals, events, giving, and ministry updates.</p>
        </div>
        <button type="button" onClick={load} disabled={loading} className="self-start inline-flex items-center gap-2 px-4 py-2.5 border border-midnight/15 bg-white text-sm font-semibold text-midnight hover:border-gold disabled:opacity-50"><RefreshCw size={15} className={loading ? 'animate-spin' : ''} />Refresh</button>
      </div>

      {notice && <div role="status" className="mb-4 p-3 bg-green-50 border border-green-200 text-green-800 text-sm rounded-sm">{notice}</div>}
      {error && <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm flex flex-wrap items-center justify-between gap-2"><span className="inline-flex items-center gap-2"><AlertCircle size={15} />{error}</span><button type="button" onClick={load} className="px-3 py-1.5 border border-red-300 text-xs font-semibold">Retry</button></div>}

      {loading && !latestWord && !overview.upcoming_events.length && !overview.notifications.length ? (
        <div role="status" className="grid xl:grid-cols-2 gap-6 mb-8">{[0, 1].map(i => <div key={i} className="h-64 bg-white border border-midnight/10 animate-pulse rounded-sm" />)}</div>
      ) : (
        <div className="grid xl:grid-cols-2 gap-6 mb-8">
          <div className="bg-midnight text-ivory p-8 rounded-sm relative overflow-hidden">
            <div className="absolute inset-0 pattern-lines opacity-10" />
            <div className="relative">
              <p className="font-accent text-gold text-xs tracking-[0.25em] uppercase mb-3">Daily Bible Verse</p>
              {latestWord ? (
                <>
                  {latestWord.scripture_text && <h3 className="font-display text-2xl mb-4 leading-relaxed">"{latestWord.scripture_text}"</h3>}
                  {latestWord.scripture_reference && <p className="text-gold font-accent text-sm tracking-wider mb-2"> - {latestWord.scripture_reference}</p>}
                  <p className="text-ivory/70 text-sm mb-5">From today's devotional: <span className="text-ivory font-semibold">{latestWord.title}</span></p>
                </>
              ) : (
                <p className="text-ivory/75 text-sm mb-5">No devotional has been published yet. Visit the Daily Word page to see new devotionals when they are published.</p>
              )}
              <Link to={wordLink} className="btn-gold">Read Daily Word</Link>
            </div>
          </div>

          <div className="bg-white border border-gold/15 p-8 rounded-sm shadow-card">
            <div className="flex items-center justify-between gap-4 mb-4">
              <p className="font-accent text-gold-dark text-xs tracking-[0.25em] uppercase">Bible Trivia</p>
              <span className="inline-flex items-center gap-2 text-xs text-midnight/55"><Clock size={14} className="text-gold" />New question in {hrs}h {mins}m</span>
            </div>
            <h3 className="font-display text-xl text-midnight mb-5">{question.q}</h3>
            <div className="space-y-3">
              {question.options.map((opt, i) => {
                const picked = selected === i;
                const correct = i === question.answer;
                const show = selected !== null;
                let cls = 'border-gold/15 hover:border-gold/40 bg-ivory/40';
                if (show && correct) cls = 'border-green-500/40 bg-green-50';
                if (show && picked && !correct) cls = 'border-red-400/40 bg-red-50';
                return (
                  <button key={i} onClick={() => setSelected(i)} disabled={selected !== null} className={`w-full text-left px-4 py-3 rounded-sm border transition text-sm ${cls}`}>
                    <span className="flex items-center justify-between gap-3">
                      <span>{opt}</span>
                      {show && correct && <CheckCircle2 size={16} className="text-green-600 flex-shrink-0" />}
                      {show && picked && !correct && <XCircle size={16} className="text-red-500 flex-shrink-0" />}
                    </span>
                  </button>
                );
              })}
            </div>
            {selected !== null && (
              <p className={`mt-4 text-sm ${selected === question.answer ? 'text-green-700' : 'text-midnight/70'}`}>
                {selected === question.answer ? 'Correct. Keep growing in the Word.' : `Correct answer: ${question.options[question.answer]}.`}
              </p>
            )}
            <p className="mt-5 text-[11px] text-midnight/45">A new Bible trivia question appears automatically every 3 hours.</p>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white border border-gold/10 shadow-card rounded-sm p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h3 className="font-display text-xl text-midnight flex items-center gap-2">
              <Users size={18} className="text-gold-dark" />Messages &amp; Leaders
              {unreadMessages > 0 && <span className="text-[10px] px-1.5 py-0.5 bg-burgundy text-white rounded-full font-bold">{unreadMessages}</span>}
            </h3>
            <Link to="/portal/messages" className="text-xs font-semibold text-gold-dark hover:underline">Open Messages</Link>
          </div>
          <p className="text-sm text-midnight/60 mb-4">
            {leaderCount > 0 ? `${leaderCount} ministry leader${leaderCount === 1 ? '' : 's'} can receive your private message.` : 'Contact your ministry leaders directly from the Member Portal.'}
            {' '}Ask a question, request prayer, or share a pastoral care need.
          </p>
          <div className="flex flex-wrap gap-2 mb-4">
            <Link to="/portal/messages?compose=1" className="btn-gold !py-2 !px-4 text-xs inline-flex items-center gap-1.5"><Plus size={14} />New Message</Link>
            <Link to="/portal/messages?compose=1&type=prayer" className="px-4 py-2 border border-midnight/15 text-xs font-semibold text-midnight hover:border-gold inline-flex items-center gap-1.5"><MessageSquare size={14} />Prayer Request</Link>
          </div>
          {loading && !overview.recent_conversations.length ? <div className="h-20 bg-midnight/5 animate-pulse rounded-sm" />
            : overview.recent_conversations.length ? (
              <ul className="space-y-2">
                {overview.recent_conversations.map(c => (
                  <li key={c.id}>
                    <Link to={`/portal/messages?conversation=${c.id}`} className="flex items-start justify-between gap-3 p-3 border border-gold/15 bg-ivory/50 rounded-sm hover:border-gold transition">
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-midnight truncate">{c.subject}</p>
                        {c.last_message && <p className="text-xs text-midnight/55 truncate mt-0.5">{c.last_message}</p>}
                        <p className="text-[10px] text-midnight/40 mt-1">{c.last_message_at || c.updated_at ? formatDate(c.last_message_at || c.updated_at || '') : ''}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        {Number(c.unread_count || 0) > 0 && <span className="px-1.5 py-0.5 bg-burgundy text-white text-[10px] font-bold rounded-full">{c.unread_count}</span>}
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-sm capitalize ${c.status === 'closed' ? 'bg-midnight/10 text-midnight/55' : 'bg-green-50 text-green-700'}`}>{c.status || 'open'}</span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm text-midnight/55">You have no conversations yet. Use <strong>New Message</strong> to reach a leader directly.</p>}
        </div>

        <div className="bg-white border border-gold/10 shadow-card rounded-sm p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h3 className="font-display text-xl text-midnight">My Prayer Requests</h3>
            <Link to="/portal/messages?compose=1&type=prayer" className="text-xs font-semibold text-gold-dark hover:underline">Send new</Link>
          </div>
          {loading && !overview.prayer_requests.length ? <div className="h-20 bg-midnight/5 animate-pulse rounded-sm" />
            : overview.prayer_requests.length ? (
              <ul className="space-y-2 max-h-60 overflow-y-auto">
                {overview.prayer_requests.map(p => (
                  <li key={p.id} className="p-3 border border-midnight/10 rounded-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-gold-dark">{p.category || 'Prayer'}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-sm capitalize ${prayerStatusClass(p.status)}`}>{p.status || 'new'}</span>
                    </div>
                    <p className="text-xs text-midnight/70 mt-1.5 line-clamp-2">{p.request_text}</p>
                    <p className="text-[10px] text-midnight/40 mt-1">{p.created_at ? formatDate(p.created_at) : ''}</p>
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm text-midnight/55">No prayer requests are linked to your account email yet. Send one directly to your leaders and the prayer team will follow up.</p>}
        </div>
      </div>

      <div className="grid xl:grid-cols-3 gap-6 mb-8">
        <div className="bg-white border border-gold/10 shadow-card rounded-sm p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h3 className="font-display text-xl text-midnight">Upcoming Events</h3>
            <Link to="/events" className="text-xs font-semibold text-gold-dark hover:underline">View all</Link>
          </div>
          {loading && !overview.upcoming_events.length ? <div className="h-28 bg-midnight/5 animate-pulse rounded-sm" />
            : overview.upcoming_events.length ? <ul className="space-y-3">{overview.upcoming_events.map(ev => (
              <li key={ev.id} className="p-3 bg-ivory/60 border border-gold/15 rounded-sm">
                <Link to={`/events/${ev.slug || ev.id}`} className="font-semibold text-sm text-midnight hover:text-gold-dark">{ev.title}</Link>
                <p className="text-xs text-midnight/55 mt-1 inline-flex flex-wrap items-center gap-2"><Calendar size={12} />{ev.start_date ? formatDate(ev.start_date) : 'Date to be announced'}{ev.start_time ? ` · ${ev.start_time}` : ''}</p>
                {ev.location && <p className="text-xs text-midnight/55 mt-1 inline-flex items-center gap-1.5"><MapPin size={12} />{ev.location}</p>}
              </li>
            ))}</ul> : <p className="text-sm text-midnight/55">No upcoming events are scheduled right now.</p>}
        </div>

        <div ref={notificationsRef} id="member-notifications" className="bg-white border border-gold/10 shadow-card rounded-sm p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h3 className="font-display text-xl text-midnight flex items-center gap-2"><Bell size={18} className="text-gold-dark" />Notifications {unreadCount > 0 && <span className="text-[10px] px-1.5 py-0.5 bg-burgundy text-white rounded-full font-bold">{unreadCount}</span>}</h3>
            {unreadCount > 0 && <button type="button" onClick={() => markNotificationsRead()} disabled={marking} className="text-xs font-semibold text-gold-dark hover:underline disabled:opacity-50">{marking ? 'Updating…' : 'Mark all read'}</button>}
          </div>
          {overview.notifications.length ? <ul className="space-y-2.5 max-h-80 overflow-y-auto">{overview.notifications.map(n => {
            const link = notificationLink(n.link);
            const read = !!Number(n.is_read);
            return (
              <li key={n.id} className={`p-3 border rounded-sm ${read ? 'bg-white border-midnight/10' : 'bg-gold/5 border-gold/25'}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    {link ? <Link to={link} className="font-semibold text-sm text-midnight hover:text-gold-dark">{n.title}</Link> : <p className="font-semibold text-sm text-midnight">{n.title}</p>}
                    {n.body && <p className="text-xs text-midnight/60 mt-1 leading-relaxed whitespace-pre-line">{n.body}</p>}
                    <p className="text-[10px] text-midnight/40 mt-1">{n.created_at ? formatDate(n.created_at) : ''}</p>
                  </div>
                  {!read && <button type="button" onClick={() => markNotificationsRead(n.id)} disabled={marking} className="shrink-0 px-2 py-1 border border-midnight/15 text-[10px] font-semibold text-midnight hover:border-gold disabled:opacity-50">Mark read</button>}
                </div>
              </li>
            );
          })}</ul> : <p className="text-sm text-midnight/55">No notifications yet.</p>}
        </div>

        <div className="bg-white border border-gold/10 shadow-card rounded-sm p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h3 className="font-display text-xl text-midnight">My Giving</h3>
            <Link to="/give" className="text-xs font-semibold text-gold-dark hover:underline">Give now</Link>
          </div>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="p-3 bg-ivory border border-gold/15 rounded-sm"><p className="text-[10px] uppercase tracking-wider text-midnight/50">Confirmed Total</p><p className="font-display text-xl text-midnight mt-1">{giving.currency} {Number(giving.total_confirmed || 0).toLocaleString()}</p></div>
            <div className="p-3 bg-ivory border border-gold/15 rounded-sm"><p className="text-[10px] uppercase tracking-wider text-midnight/50">Records</p><p className="font-display text-xl text-midnight mt-1">{giving.count}</p></div>
          </div>
          {overview.giving_history.length ? <ul className="space-y-2 max-h-64 overflow-y-auto">{overview.giving_history.map(g => (
            <li key={g.id} className="flex items-center justify-between gap-2 p-2.5 border border-midnight/10 rounded-sm text-xs">
              <div className="min-w-0"><p className="font-semibold text-midnight truncate">{g.purpose || 'Giving'}</p><p className="text-midnight/45">{g.created_at ? formatDate(g.created_at) : ''}</p></div>
              <div className="text-right shrink-0"><p className="font-semibold text-midnight">{g.currency || giving.currency} {Number(g.amount || 0).toLocaleString()}</p><span className="capitalize text-midnight/50">{g.status || 'pending'}</span></div>
            </li>
          ))}</ul> : <p className="text-sm text-midnight/55">No giving records are linked to your account email yet. Giving submitted from the public form with the same email appears here.</p>}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {cards.map((c) => (
          <Link key={c.label} to={c.to} className="card-premium p-6 group">
            <div className="w-12 h-12 rounded-sm bg-gold/10 border border-gold/20 flex items-center justify-center text-gold-dark mb-4 group-hover:bg-gold group-hover:text-midnight transition"><c.icon size={22} /></div>
            <h3 className="font-display text-xl text-midnight mb-1">{c.label}</h3>
            <p className="text-midnight/65 text-sm">{c.desc}</p>
          </Link>
        ))}
        <button type="button" onClick={() => notificationsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })} className="card-premium p-6 group text-left">
          <div className="w-12 h-12 rounded-sm bg-gold/10 border border-gold/20 flex items-center justify-center text-gold-dark mb-4 group-hover:bg-gold group-hover:text-midnight transition"><Bell size={22} /></div>
          <h3 className="font-display text-xl text-midnight mb-1">Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}</h3>
          <p className="text-midnight/65 text-sm">Your ministry updates and announcements.</p>
        </button>
      </div>
    </div>
  );
}
