import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { formatDate } from '@/utilities/format';

export default function AdminMessagesPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [err, setErr] = useState('');
  useEffect(()=>{ api.get<any>('/admin/messages').then(r=>setRows(r.data||[])).catch(e=>setErr(e.message)); },[]);
  return (
    <div>
      <div className="mb-8"><p className="section-kicker mb-2">Communications</p><h2 className="font-display text-3xl text-midnight">Messages & Inquiries</h2><p className="text-midnight/65 mt-2">Review contact inquiries and prayer requests submitted from the website.</p></div>
      {err && <div className="mb-4 p-4 bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-sm">Connect the database to see live messages. ({err})</div>}
      <div className="space-y-4">
        {rows.length ? rows.map(m => (
          <div key={m.id} className="bg-white border border-gold/10 shadow-card rounded-sm p-5">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
              <div>
                <h3 className="font-display text-xl text-midnight">{m.subject}</h3>
                <p className="text-sm text-midnight/60">{m.name} • {m.email}{m.phone ? ` • ${m.phone}` : ''}</p>
              </div>
              <div className="text-right text-xs text-midnight/50"><div className="capitalize px-2 py-1 bg-gold/10 text-gold-dark rounded-sm inline-block mb-1">{m.status}</div><div>{formatDate(m.created_at)}</div></div>
            </div>
            <p className="text-xs text-gold-dark font-semibold uppercase tracking-wider mb-2">{m.category}</p>
            <p className="text-midnight/75 text-sm leading-relaxed whitespace-pre-line">{m.message}</p>
          </div>
        )) : <div className="bg-white border border-gold/10 p-8 text-center text-midnight/55 rounded-sm">No messages yet.</div>}
      </div>
    </div>
  );
}
