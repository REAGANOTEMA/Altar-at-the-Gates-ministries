import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { Users, Calendar, BookOpen, Heart, MessageSquare, HandHeart, Map, Quote } from 'lucide-react';
import { formatDate, formatMoney } from '@/utilities/format';

export default function AdminDashboard() {
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState('');
  useEffect(() => { api.get('/admin/overview').then(setData).catch((e)=>setErr(e.message)); }, []);
  const counts = data?.counts || {};
  const cards = [
    { label:'Members', value:counts.members ?? counts.users ?? 'N/A', icon:Users },
    { label:'Events', value:counts.events ?? 'N/A', icon:Calendar },
    { label:'Daily Words', value:counts.daily_words ?? 'N/A', icon:BookOpen },
    { label:'Donations (Completed)', value: formatMoney(Number(counts.donations_total || 0), 'UGX'), icon:Heart },
    { label:'Messages', value:counts.messages ?? 'N/A', icon:MessageSquare },
    { label:'Prayer Requests', value:counts.prayer_requests ?? 'N/A', icon:HandHeart },
    { label:'Missions', value:counts.missions ?? 'N/A', icon:Map },
    { label:'Testimonies', value:counts.testimonies ?? 'N/A', icon:Quote },
  ];
  return (
    <div>
      <div className="mb-8">
        <p className="section-kicker mb-2">Administration Overview</p>
        <h2 className="font-display text-3xl text-midnight">Ministry Dashboard</h2>
        <p className="text-midnight/65 mt-2">Monitor ministry activity, content, communications, and giving.</p>
      </div>
      {err && <div className="mb-6 p-4 bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-sm">Live data will appear once the database is connected. ({err})</div>}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        {cards.map(c => (
          <div key={c.label} className="bg-white border border-gold/10 shadow-card p-5 rounded-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-midnight/60 text-sm font-medium">{c.label}</span>
              <div className="w-10 h-10 bg-gold/10 text-gold-dark flex items-center justify-center rounded-sm"><c.icon size={18} /></div>
            </div>
            <div className="font-display text-3xl text-midnight">{c.value}</div>
          </div>
        ))}
      </div>
      <div className="grid xl:grid-cols-2 gap-6">
        <div className="bg-white border border-gold/10 shadow-card rounded-sm p-6">
          <h3 className="font-display text-xl text-midnight mb-4">Recent Donations</h3>
          <div className="space-y-3">
            {(data?.recent_donations || []).length ? data.recent_donations.map((d:any)=>(
              <div key={d.id} className="flex items-center justify-between gap-4 py-2 border-b border-midnight/5 last:border-0 text-sm">
                <div><p className="font-medium text-midnight">{d.donor_name || 'Donor'}</p><p className="text-midnight/50">{formatDate(d.created_at)}</p></div>
                <div className="text-right"><p className="font-semibold text-midnight">{formatMoney(Number(d.amount||0), d.currency||'UGX')}</p><p className="text-midnight/50 capitalize">{d.status}</p></div>
              </div>
            )) : <p className="text-midnight/55 text-sm">No donations recorded yet.</p>}
          </div>
        </div>
        <div className="bg-white border border-gold/10 shadow-card rounded-sm p-6">
          <h3 className="font-display text-xl text-midnight mb-4">Recent Messages</h3>
          <div className="space-y-3">
            {(data?.recent_messages || []).length ? data.recent_messages.map((m:any)=>(
              <div key={m.id} className="flex items-center justify-between gap-4 py-2 border-b border-midnight/5 last:border-0 text-sm">
                <div><p className="font-medium text-midnight">{m.name}</p><p className="text-midnight/50">{m.subject}</p></div>
                <span className="text-xs px-2 py-1 bg-gold/10 text-gold-dark rounded-sm capitalize">{m.status}</span>
              </div>
            )) : <p className="text-midnight/55 text-sm">No messages yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
