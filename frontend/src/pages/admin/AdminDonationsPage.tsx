import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { formatDate, formatMoney } from '@/utilities/format';

export default function AdminDonationsPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [err, setErr] = useState('');
  useEffect(()=>{ api.get<any>('/admin/donations').then(r=>setRows(r.data||[])).catch(e=>setErr(e.message)); },[]);
  return (
    <div>
      <div className="mb-8"><p className="section-kicker mb-2">Finance</p><h2 className="font-display text-3xl text-midnight">Donations & Transactions</h2><p className="text-midnight/65 mt-2">Track Pesapal transactions, statuses, and donor records. Only authorized roles can access this page.</p></div>
      {err && <div className="mb-4 p-4 bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-sm">Connect the database and configure Pesapal to see live records. ({err})</div>}
      <div className="bg-white border border-gold/10 shadow-card rounded-sm overflow-x-auto">
        <table className="w-full text-sm min-w-[800px]">
          <thead className="bg-ivory text-midnight/70"><tr>
            <th className="text-left p-4 font-semibold">Date</th><th className="text-left p-4 font-semibold">Donor</th><th className="text-left p-4 font-semibold">Purpose</th><th className="text-left p-4 font-semibold">Amount</th><th className="text-left p-4 font-semibold">Status</th><th className="text-left p-4 font-semibold">Reference</th>
          </tr></thead>
          <tbody>
            {rows.length ? rows.map(r=>(
              <tr key={r.id} className="border-t border-midnight/5">
                <td className="p-4 text-midnight/70">{formatDate(r.created_at)}</td>
                <td className="p-4"><div className="font-medium text-midnight">{r.donor_name}</div><div className="text-midnight/50 text-xs">{r.email}</div></td>
                <td className="p-4 text-midnight/70">{r.purpose}</td>
                <td className="p-4 font-medium text-midnight">{formatMoney(Number(r.amount||0), r.currency||'UGX')}</td>
                <td className="p-4"><span className={`px-2 py-1 rounded-sm text-xs capitalize ${r.status==='completed'?'bg-green-50 text-green-700':r.status==='failed'?'bg-red-50 text-red-700':'bg-amber-50 text-amber-700'}`}>{r.status}</span></td>
                <td className="p-4 text-midnight/55 text-xs font-mono">{r.merchant_reference}</td>
              </tr>
            )) : <tr><td className="p-8 text-center text-midnight/55" colSpan={6}>No donation records yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
