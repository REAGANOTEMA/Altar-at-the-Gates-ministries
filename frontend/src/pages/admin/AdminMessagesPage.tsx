import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { formatDate } from '@/utilities/format';

export default function AdminMessagesPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [prayers, setPrayers] = useState<any[]>([]);
  const [err, setErr] = useState('');
  const [message, setMessage] = useState('');
  const load = () => {
    api.get<any>('/admin/messages').then(r=>setRows(r.data||[])).catch(e=>setErr(e.message));
    api.get<any>('/admin/prayer-requests').then(r=>setPrayers(r.data||[])).catch(()=>{});
  };
  useEffect(()=>{ 
    load();
  },[]);
  const updateStatus = async (kind:'messages'|'prayer-requests', id:number, status:string) => {
    setErr(''); setMessage('');
    try {
      await api.patch(`/admin/${kind}/${id}`, { status });
      setMessage('Communication status updated.');
      load();
    } catch(e:any) { setErr(e.message || 'Unable to update communication status.'); }
  };
  return (
    <div>
      <div className="mb-8"><p className="section-kicker mb-2">Communications</p><h2 className="font-display text-3xl text-midnight">Messages & Prayer Requests</h2><p className="text-midnight/65 mt-2">Review contact inquiries and prayer requests submitted from the website.</p></div>
      {err && <div className="mb-4 p-4 bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-sm">Connect the database to see live messages. ({err})</div>}
      {message && <div className="mb-4 p-4 bg-green-50 border border-green-200 text-green-700 text-sm rounded-sm">{message}</div>}
      <div className="grid xl:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h3 className="font-display text-2xl text-midnight">Contact Messages</h3>
          {rows.length ? rows.map(m => (
            <div key={m.id} className="bg-white border border-gold/10 shadow-card rounded-sm p-5">
              <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                <div><h4 className="font-display text-xl text-midnight">{m.subject || 'Message'}</h4><p className="text-sm text-midnight/60">{m.name} • {m.email}{m.phone ? ` • ${m.phone}` : ''}</p></div>
                <div className="text-right text-xs text-midnight/50"><div className="capitalize px-2 py-1 bg-gold/10 text-gold-dark rounded-sm inline-block mb-1">{m.status}</div><div>{formatDate(m.created_at)}</div></div>
              </div>
              <p className="text-xs text-gold-dark font-semibold uppercase tracking-wider mb-2">{m.category || 'General'}</p>
              <p className="text-midnight/75 text-sm leading-relaxed whitespace-pre-line">{m.message}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {[
                  ['in_progress','Working'],
                  ['responded','Responded'],
                  ['closed','Close'],
                ].map(([status,label])=>(
                  <button key={status} onClick={()=>updateStatus('messages',m.id,status)} className="px-3 py-2 border border-midnight/10 text-xs font-semibold text-midnight hover:bg-midnight/5">{label}</button>
                ))}
              </div>
            </div>
          )) : <div className="bg-white border border-gold/10 p-8 text-center text-midnight/55 rounded-sm">No messages yet.</div>}
        </div>
        <div className="space-y-4">
          <h3 className="font-display text-2xl text-midnight">Prayer Requests</h3>
          {prayers.length ? prayers.map((p:any) => (
            <div key={p.id} className="bg-white border border-gold/10 shadow-card rounded-sm p-5">
              <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                <div><h4 className="font-display text-xl text-midnight">{p.name}</h4><p className="text-sm text-midnight/60">{p.email || 'No email'}{p.phone ? ` • ${p.phone}` : ''}</p></div>
                <div className="text-right text-xs text-midnight/50"><div className="capitalize px-2 py-1 bg-burgundy/10 text-burgundy rounded-sm inline-block mb-1">{p.status}</div><div>{formatDate(p.created_at)}</div></div>
              </div>
              <p className="text-xs text-gold-dark font-semibold uppercase tracking-wider mb-2">{p.category || 'Prayer'}</p>
              <p className="text-midnight/75 text-sm leading-relaxed whitespace-pre-line">{p.request_text}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {[
                  ['praying','Praying'],
                  ['responded','Responded'],
                  ['closed','Close'],
                ].map(([status,label])=>(
                  <button key={status} onClick={()=>updateStatus('prayer-requests',p.id,status)} className="px-3 py-2 border border-midnight/10 text-xs font-semibold text-midnight hover:bg-midnight/5">{label}</button>
                ))}
              </div>
            </div>
          )) : <div className="bg-white border border-gold/10 p-8 text-center text-midnight/55 rounded-sm">No prayer requests yet.</div>}
        </div>
      </div>
    </div>
  );
}
