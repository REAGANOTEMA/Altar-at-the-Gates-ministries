import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { formatDate, formatMoney } from '@/utilities/format';

export default function AdminDonationsPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [err, setErr] = useState('');
  const [message, setMessage] = useState('');
  const [updating, setUpdating] = useState<number | null>(null);
  const load = () => api.get<any>('/admin/donations').then(r=>setRows(r.data||[])).catch(e=>setErr(e.message));
  useEffect(()=>{ load(); },[]);
  const update = async (id:number, status:string, responseNote:string) => {
    setUpdating(id); setErr(''); setMessage('');
    try {
      await api.patch(`/admin/donations/${id}`, { status, response_note:responseNote });
      setMessage('Giving request updated and the secure response status saved.');
      await load();
    } catch(e:any) { setErr(e.message || 'Unable to update the giving request.'); }
    finally { setUpdating(null); }
  };
  return (
    <div>
      <div className="mb-8"><p className="section-kicker mb-2">Finance</p><h2 className="font-display text-3xl text-midnight">Giving Requests & Transactions</h2><p className="text-midnight/65 mt-2">Respond to donor requests only after verification. Official account details must be shared privately through an authorized contact channel.</p></div>
      {err && <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm">{err}</div>}
      {message && <div className="mb-4 p-4 bg-green-50 border border-green-200 text-green-700 text-sm rounded-sm">{message}</div>}
      <div className="mb-4 p-4 border border-amber-200 bg-amber-50 text-amber-900 text-sm rounded-sm">Security protocol: confirm the donor’s identity, contact details, purpose, and amount. Never publish account numbers publicly or share them before a board/finance verification.</div>
      <div className="bg-white border border-gold/10 shadow-card rounded-sm overflow-x-auto">
        <table className="w-full text-sm min-w-[800px]">
          <thead className="bg-ivory text-midnight/70"><tr>
            <th className="text-left p-4 font-semibold">Date</th><th className="text-left p-4 font-semibold">Donor</th><th className="text-left p-4 font-semibold">Purpose</th><th className="text-left p-4 font-semibold">Amount</th><th className="text-left p-4 font-semibold">Status</th><th className="text-left p-4 font-semibold">Reference / Response</th>
          </tr></thead>
          <tbody>
            {rows.length ? rows.map(r=>(
              <tr key={r.id} className="border-t border-midnight/5">
                <td className="p-4 text-midnight/70">{formatDate(r.created_at)}</td>
                <td className="p-4"><div className="font-medium text-midnight">{r.donor_name}</div><div className="text-midnight/50 text-xs">{r.email}</div><div className="text-midnight/50 text-xs">{r.phone || 'No phone'} · {r.country || 'Country not supplied'}</div></td>
                <td className="p-4 text-midnight/70">{r.purpose}</td>
                <td className="p-4 font-medium text-midnight">{formatMoney(Number(r.amount||0), r.currency||'UGX')}</td>
                <td className="p-4"><span className={`px-2 py-1 rounded-sm text-xs capitalize ${['completed','payment_confirmed'].includes(r.status)?'bg-green-50 text-green-700':r.status==='cancelled'||r.status==='failed'?'bg-red-50 text-red-700':'bg-amber-50 text-amber-700'}`}>{String(r.status||'pending').replace(/_/g,' ')}</span></td>
                <td className="p-4 min-w-[240px]">
                  <div className="text-midnight/55 text-xs font-mono mb-2">{r.merchant_reference}</div>
                  <textarea id={`response-${r.id}`} defaultValue={r.response_note||''} className="input-premium min-h-[72px] text-xs mb-2" placeholder="Private response / verification note" />
                  <div className="flex flex-wrap gap-2">
                    {[
                      ['responded','Mark responded'],
                      ['accounts_shared','Accounts shared privately'],
                      ['payment_confirmed','Payment confirmed'],
                      ['cancelled','Cancel'],
                    ].map(([status,label])=>(
                      <button key={status} disabled={updating===r.id} onClick={()=>update(r.id,status,(document.getElementById(`response-${r.id}`) as HTMLTextAreaElement)?.value||'')} className="px-2.5 py-2 border border-midnight/10 text-xs font-semibold text-midnight hover:bg-midnight/5 disabled:opacity-50">{updating===r.id?'Saving...':label}</button>
                    ))}
                  </div>
                </td>
              </tr>
            )) : <tr><td className="p-8 text-center text-midnight/55" colSpan={6}>No donation records yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
