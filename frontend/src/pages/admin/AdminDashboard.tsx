import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { Users, Calendar, BookOpen, Heart, MessageSquare, HandHeart, Map, Quote, TrendingUp, RefreshCcw } from 'lucide-react';
import { formatDate, formatMoney } from '@/utilities/format';

type ActivityKey = 'events' | 'daily_words' | 'messages';
type ActivityMonth = { month: string; events?: number | null; daily_words?: number | null; messages?: number | null };
type ActivitySeries = { key: ActivityKey; label: string; color: string; allowed: boolean };
type OverviewResponse = {
  counts?: Record<string, number | string | null>;
  recent_donations?: any[] | null;
  recent_messages?: any[] | null;
  activity_by_month?: ActivityMonth[];
};

export default function AdminDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    setError('');
    try { setData(await api.get<OverviewResponse>('/admin/overview')); }
    catch (caught: any) { setError(caught.message || 'Unable to load dashboard data.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const counts = data?.counts || {};
  const roles = user?.roles || [];
  const broadOversight = roles.some(r => ['super_admin','founder','executive_director','board_member','ministry_admin'].includes(r));
  const chairOversight = roles.some(r => ['board_chair','committee_chair','assistant_chair'].includes(r));
  const finance = roles.some(r => ['super_admin','founder','executive_director','board_member','board_chair','committee_chair','assistant_chair','ministry_admin','finance_officer','accountant'].includes(r));
  const communications = roles.some(r => ['super_admin','founder','executive_director','board_member','board_chair','committee_chair','assistant_chair','ministry_admin','communications_officer'].includes(r));
  const communicationsRecords = roles.some(r => ['super_admin','founder','executive_director','ministry_admin','communications_officer','prayer_coordinator'].includes(r));
  const content = roles.some(r => ['super_admin','founder','executive_director','board_member','board_chair','committee_chair','assistant_chair','ministry_admin','daily_word_editor','media_manager','content_editor'].includes(r));
  const eventsAllowed = broadOversight || chairOversight || roles.some(r => ['events_manager','content_editor','board_member'].includes(r));
  const oversight = broadOversight || chairOversight;
  const financeAvailable = finance && (Array.isArray(data?.recent_donations) || typeof counts.donations_total !== 'undefined');
  const financeRecords = roles.some(r => ['super_admin','founder','executive_director','ministry_admin','finance_officer','accountant'].includes(r));
  const communicationsAvailable = communicationsRecords && Array.isArray(data?.recent_messages);

  const cards = [
    { label: 'Members', value: counts.members ?? counts.users ?? 'Unavailable', icon: Users, show: oversight },
    { label: 'Events', value: counts.events ?? 'Unavailable', icon: Calendar, show: eventsAllowed },
    { label: 'Daily Words', value: counts.daily_words ?? 'Unavailable', icon: BookOpen, show: content },
    { label: 'Donations', value: counts.donations_total == null ? 'Unavailable' : formatMoney(Number(counts.donations_total), 'UGX'), icon: Heart, show: finance },
    { label: 'Messages', value: counts.messages ?? 'Unavailable', icon: MessageSquare, show: communications },
    { label: 'Prayer Requests', value: counts.prayer_requests ?? 'Unavailable', icon: HandHeart, show: oversight || roles.includes('prayer_coordinator') },
    { label: 'Missions', value: counts.missions ?? 'Unavailable', icon: Map, show: oversight || roles.includes('missions_manager') },
    { label: 'Testimonies', value: counts.testimonies ?? 'Unavailable', icon: Quote, show: oversight || roles.some(r => ['media_manager','content_editor','communications_officer'].includes(r)) },
  ].filter(card => card.show && typeof card.value !== 'undefined');

  const activity: ActivityMonth[] = Array.isArray(data?.activity_by_month) ? data.activity_by_month : [];
  const candidates: ActivitySeries[] = [
    { key: 'events', label: 'Events', color: '#173B63', allowed: eventsAllowed },
    { key: 'daily_words', label: 'Daily Words', color: '#C9A34E', allowed: content && !chairOversight },
    { key: 'messages', label: 'Messages', color: '#8B5E3C', allowed: communications && !chairOversight },
  ];
  const chartSeries = candidates.filter(series => series.allowed && activity.some(row => row[series.key] !== null && typeof row[series.key] !== 'undefined' && Number.isFinite(Number(row[series.key]))));
  const valueFor = (row: ActivityMonth, key: ActivityKey) => {
    const value = Number(row[key] ?? 0);
    return Number.isFinite(value) ? Math.max(value, 0) : 0;
  };
  const maxValue = Math.max(1, ...activity.flatMap(row => chartSeries.map(series => valueFor(row, series.key))));

  return (
    <div>
      <div className="mb-7 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div><p className="section-kicker mb-2">Administration Overview</p><h2 className="font-display text-3xl text-midnight">Ministry Dashboard</h2><p className="text-midnight/65 mt-2">A focused view of ministry activity and authorized reporting.</p></div>
        <button onClick={load} disabled={loading} className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-midnight/15 bg-white text-sm font-semibold text-midnight hover:border-gold disabled:opacity-60"><RefreshCcw size={16} className={loading ? 'animate-spin' : ''} />Refresh</button>
      </div>

      {loading && !data && <div role="status" className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">{[0,1,2,3].map(i => <div key={i} className="h-32 bg-white border border-midnight/10 animate-pulse rounded-sm" />)}</div>}
      {error && <div role="alert" className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm">{error}</div>}
      {!loading && !error && cards.length === 0 && <div className="mb-6 p-8 border border-midnight/10 bg-white text-center text-midnight/60 rounded-sm">No overview fields are available for this account.</div>}

      {cards.length > 0 && <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 mb-8">
        {cards.map((card, index) => (
          <article key={card.label} className="bg-white border border-gold/10 shadow-card p-4 sm:p-5 rounded-sm">
            <div className="flex items-center justify-between mb-4"><span className="text-midnight/60 text-xs sm:text-sm font-medium">{card.label}</span><div className="w-9 h-9 sm:w-10 sm:h-10 bg-gold/10 text-gold-dark flex items-center justify-center rounded-sm"><card.icon size={18} /></div></div>
            <div className="font-display text-2xl sm:text-3xl text-midnight">{card.value}</div>
            {index === 0 && <p className="mt-2 text-xs text-midnight/45">Authorized records</p>}
          </article>
        ))}
      </div>}

      <div className="grid xl:grid-cols-5 gap-6">
        <section className="xl:col-span-3 bg-white border border-gold/10 shadow-card rounded-sm p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3 mb-6"><div><p className="section-kicker mb-1">Monthly Activity</p><h3 className="font-display text-xl text-midnight">Real ministry activity</h3></div><TrendingUp size={20} className="text-gold-dark" /></div>
          {activity.length === 0 || chartSeries.length === 0 ? <div className="h-64 flex items-center justify-center border border-dashed border-midnight/10 text-sm text-midnight/55">{activity.length ? 'No activity series are available for this account.' : 'No activity data has been recorded for this reporting period.'}</div> : (
            <div className="overflow-x-auto">
              <div className="min-w-[520px]" role="img" aria-label={`Monthly activity chart for ${chartSeries.map(series => series.label).join(', ')}`}>
                <div className="flex flex-wrap gap-x-5 gap-y-2 mb-4 text-xs">
                  {chartSeries.map(series => <span key={series.key} className="flex items-center gap-2"><i className="w-2 h-2" style={{ backgroundColor: series.color }} />{series.label}</span>)}
                </div>
                <div className="h-64 flex items-end gap-3 border-b border-midnight/10 px-2">
                  {activity.map(row => <div key={row.month} className="flex-1 h-full flex items-end justify-center gap-1">
                    {chartSeries.map(series => {
                      const value = valueFor(row, series.key);
                      return <div key={series.key} className="min-w-[6px] flex-1 max-w-8" style={{ height: `${value / maxValue * 100}%`, backgroundColor: series.color }} title={`${row.month} · ${series.label}: ${value}`} />;
                    })}
                  </div>)}
                </div>
                <div className="grid gap-3 mt-3" style={{ gridTemplateColumns: `repeat(${activity.length}, minmax(0,1fr))` }}>{activity.map(row => <div key={row.month} className="text-center text-[10px] text-midnight/55 truncate">{row.month}</div>)}</div>
                <div className="sr-only"><table><caption>Monthly ministry activity values</caption><thead><tr><th>Month</th>{chartSeries.map(series => <th key={series.key}>{series.label}</th>)}</tr></thead><tbody>{activity.map(row => <tr key={row.month}><th>{row.month}</th>{chartSeries.map(series => <td key={series.key}>{valueFor(row, series.key)}</td>)}</tr>)}</tbody></table></div>
              </div>
            </div>
          )}
        </section>

        {financeAvailable && financeRecords && Array.isArray(data?.recent_donations) && <section className="xl:col-span-2 bg-white border border-gold/10 shadow-card rounded-sm p-5 sm:p-6">
          <h3 className="font-display text-xl text-midnight mb-4">Recent Donations</h3>
          {(data?.recent_donations || []).length ? <div className="divide-y divide-midnight/5">{data.recent_donations.map((donation:any) => <div key={donation.id} className="flex items-center justify-between gap-4 py-3 text-sm"><div><p className="font-semibold text-midnight">{donation.donor_name || 'Donor'}</p><p className="text-midnight/50">{formatDate(donation.created_at)}</p></div><div className="text-right"><p className="font-semibold">{formatMoney(Number(donation.amount || 0), donation.currency || 'UGX')}</p><p className="text-midnight/50 capitalize">{donation.status}</p></div></div>)}</div> : <p className="text-midnight/55 text-sm">No donations recorded yet.</p>}
        </section>}

        {communicationsAvailable && <section className={`${financeAvailable && financeRecords ? 'xl:col-span-5' : 'xl:col-span-2'} bg-white border border-gold/10 shadow-card rounded-sm p-5 sm:p-6`}>
          <h3 className="font-display text-xl text-midnight mb-4">Recent Messages</h3>
          {(data?.recent_messages || []).length ? <div className="divide-y divide-midnight/5">{data.recent_messages.map((message:any) => <div key={message.id} className="flex items-center justify-between gap-4 py-3 text-sm"><div className="min-w-0"><p className="font-semibold text-midnight truncate">{message.name}</p><p className="text-midnight/55 truncate">{message.subject}</p></div><span className="shrink-0 px-2 py-1 bg-gold/10 text-gold-dark rounded-sm text-xs capitalize">{message.status}</span></div>)}</div> : <p className="text-midnight/55 text-sm">No messages yet.</p>}
        </section>}
      </div>
    </div>
  );
}
