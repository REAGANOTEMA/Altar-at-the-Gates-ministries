import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, Info, Phone, PhoneCall, RefreshCw, Search, ShieldCheck, Video, WifiOff } from 'lucide-react';
import { api } from '@/services/api';
import { useCall } from '@/contexts/CallContext';

type DirectoryMember = { id: number; name: string; email?: string | null; avatar_url?: string | null; role_label?: string | null; is_leader: boolean; blocked_by_me: boolean };

function resolveMedia(url?: string | null): string {
  if (!url) return '';
  if (/^(https?:|blob:|data:)/i.test(url)) return url;
  return `${import.meta.env.BASE_URL}${url.replace(/^\.?\//, '')}`;
}

function initials(name?: string): string {
  return (name || 'Member').split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0]?.toUpperCase()).join('') || 'M';
}

export default function CallsPage() {
  const [searchParams] = useSearchParams();
  const linkedCallId = Number(searchParams.get('call') || 0);
  const { call, phase, incoming, statusText, callError, startCall } = useCall();
  const [members, setMembers] = useState<DirectoryMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [startingId, setStartingId] = useState(0);
  const [failedAvatars, setFailedAvatars] = useState<Record<number, boolean>>({});

  const secure = typeof window !== 'undefined' ? window.isSecureContext : false;
  const mediaSupported = typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const result = await api.get<{ data: DirectoryMember[] }>('/member/directory');
      setMembers((result.data || []).filter(m => !m.blocked_by_me));
    } catch (caught: any) {
      setError(caught?.message || 'Unable to load the member directory.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return members;
    return members.filter(m => `${m.name} ${m.email || ''} ${m.role_label || ''}`.toLowerCase().includes(q));
  }, [members, query]);

  const busy = phase !== 'idle' || !!call || !!incoming;

  const launch = async (member: DirectoryMember, type: 'audio' | 'video') => {
    if (busy || startingId) return;
    setError(''); setStartingId(member.id);
    try {
      await startCall(member.id, type);
    } catch (caught: any) {
      setError(caught?.message || 'Unable to start the call right now.');
    } finally { setStartingId(0); }
  };

  return (
    <div>
      <div className="mb-6 sm:mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="section-kicker mb-2">Live Audio &amp; Video Calls</p>
          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl text-midnight">Calls</h1>
          <p className="text-midnight/65 mt-2 max-w-2xl text-sm sm:text-base">Start a live voice or video call with a member or ministry leader. Calls connect directly between browsers and are never recorded or stored.</p>
        </div>
        <button type="button" onClick={load} disabled={loading} className="self-start inline-flex items-center gap-2 px-4 py-2.5 border border-midnight/15 bg-white text-sm font-semibold text-midnight hover:border-gold disabled:opacity-50">
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3 mb-6">
        <div className="rounded-xl border border-gold/25 bg-white p-4 flex items-start gap-3">
          <ShieldCheck size={19} className="text-gold-dark shrink-0 mt-0.5" />
          <div><p className="text-sm font-semibold text-midnight">Live only — never recorded</p><p className="text-xs text-midnight/60 mt-1 leading-relaxed">No audio, video, camera frames or call recordings are saved anywhere. Only basic call details (who, when, type, status) are stored.</p></div>
        </div>
        <div className="rounded-xl border border-midnight/10 bg-white p-4 flex items-start gap-3">
          <Info size={19} className="text-gold-dark shrink-0 mt-0.5" />
          <div><p className="text-sm font-semibold text-midnight">Permission required</p><p className="text-xs text-midnight/60 mt-1 leading-relaxed">Your microphone and camera stay off until you accept or start a call. The browser will ask for permission the first time.</p></div>
        </div>
        <div className={`rounded-xl border p-4 flex items-start gap-3 ${secure && mediaSupported ? 'border-midnight/10 bg-white' : 'border-amber-300 bg-amber-50'}`}>
          {secure && mediaSupported ? <PhoneCall size={19} className="text-gold-dark shrink-0 mt-0.5" /> : <WifiOff size={19} className="text-amber-700 shrink-0 mt-0.5" />}
          <div>
            <p className="text-sm font-semibold text-midnight">{secure && mediaSupported ? 'Ready for calls on this device' : 'Calling is limited in this browser'}</p>
            <p className="text-xs text-midnight/60 mt-1 leading-relaxed">
              {secure && mediaSupported ? 'Use a modern Chrome, Edge, Safari or Firefox browser. If a call cannot connect on strict networks, the ministry may configure a TURN relay on the server.' : (!secure ? 'Camera and microphone require HTTPS (or localhost during development). Open the site over a secure connection to place calls.' : 'This browser does not expose camera and microphone access. Try Chrome, Edge, Safari or Firefox.')}
            </p>
          </div>
        </div>
      </div>

      {linkedCallId > 0 && !call && (
        <div className="mb-5 rounded-xl border border-gold/30 bg-gold/[0.08] px-4 py-3 text-sm text-midnight/80 flex items-start gap-2">
          <PhoneCall size={17} className="text-gold-dark shrink-0 mt-0.5" />
          <p>Call #{linkedCallId} was opened from a notification. If it is still ringing or active, the call window appears automatically. If nothing appears, the call has already ended or was missed.</p>
        </div>
      )}

      {call && (
        <div className="mb-5 rounded-xl border border-midnight/15 bg-midnight text-ivory px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-accent text-[10px] uppercase tracking-[0.22em] text-gold">Call in progress</p>
            <p className="font-display text-lg truncate">{call.call_type === 'video' ? 'Video' : 'Audio'} call with {call.peer_name}</p>
            <p className="text-xs text-ivory/60 mt-0.5">{statusText || phase}</p>
          </div>
          <span className="inline-flex items-center gap-2 text-xs text-ivory/70"><span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />Use the call window controls to mute, switch camera or end.</span>
        </div>
      )}

      {error && <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg flex flex-wrap items-center justify-between gap-2"><span className="inline-flex items-start gap-2"><AlertCircle size={16} className="shrink-0 mt-0.5" /><span>{error}</span></span><button type="button" onClick={() => setError('')} className="px-2 py-1 border border-red-300 text-xs font-semibold">Dismiss</button></div>}
      {callError && <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">{callError}</div>}

      <div className="rounded-xl border border-gold/15 bg-white shadow-card overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-midnight/10 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <div>
            <h2 className="font-display text-xl text-midnight">Members &amp; Leaders</h2>
            <p className="text-xs text-midnight/55 mt-1">Blocked members are hidden automatically. Manage blocks from <Link to="/portal/community?view=people" className="font-semibold text-gold-dark hover:underline">Community → People</Link>.</p>
          </div>
          <label className="relative block w-full sm:w-64">
            <span className="sr-only">Search members</span>
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-midnight/40" />
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search members…" className="w-full pl-9 pr-3 py-2.5 border border-midnight/15 rounded-lg bg-ivory/40 text-sm focus:outline-none focus:border-gold" />
          </label>
        </div>

        {loading && !members.length ? (
          <div className="p-4 space-y-3">{[0, 1, 2, 3].map(i => <div key={i} className="h-16 rounded-lg bg-midnight/5 animate-pulse" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <p className="font-display text-lg text-midnight">{members.length === 0 ? 'No members are available to call right now' : 'No members match your search'}</p>
            <p className="text-sm text-midnight/55 mt-1">{members.length === 0 ? 'Invite other members to join the ministry portal, or check back later.' : 'Try a different name or role.'}</p>
          </div>
        ) : (
          <ul className="divide-y divide-midnight/10">
            {filtered.map(member => {
              const avatar = resolveMedia(member.avatar_url);
              const isBusy = busy || (startingId !== 0 && startingId !== member.id);
              return (
                <li key={member.id} className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span className="w-11 h-11 rounded-full bg-midnight text-gold font-semibold overflow-hidden flex items-center justify-center shrink-0">
                      {avatar && !failedAvatars[member.id] ? <img src={avatar} alt="" className="w-full h-full object-cover" onError={() => setFailedAvatars(prev => ({ ...prev, [member.id]: true }))} /> : initials(member.name)}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-midnight truncate">{member.name}</p>
                        {member.is_leader && <span className="px-1.5 py-0.5 rounded-full bg-gold/15 border border-gold/30 text-[10px] font-bold uppercase tracking-wide text-gold-dark">Leader</span>}
                      </div>
                      <p className="text-xs text-midnight/55 truncate">{member.role_label || member.email || 'Ministry member'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button type="button" onClick={() => launch(member, 'audio')} disabled={isBusy} className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border border-midnight/15 text-sm font-semibold text-midnight hover:border-gold hover:bg-gold/5 disabled:opacity-40" aria-label={`Audio call ${member.name}`}>
                      <Phone size={16} />{startingId === member.id && phase === 'ringing' ? 'Starting…' : 'Audio'}
                    </button>
                    <button type="button" onClick={() => launch(member, 'video')} disabled={isBusy} className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-midnight text-ivory text-sm font-semibold hover:bg-midnight/90 disabled:opacity-40" aria-label={`Video call ${member.name}`}>
                      <Video size={16} />Video
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-midnight/50">
        Calls are transmitted live using encrypted WebRTC. Nothing from the call is recorded, uploaded, stored in the database, saved to the hosting server, or kept after the call ends. Only call metadata (caller, recipient, type, start/end time, status) is retained so the call can connect and show its status. If a call is rejected, missed, or disconnected, the window shows the outcome automatically.
      </p>
    </div>
  );
}
