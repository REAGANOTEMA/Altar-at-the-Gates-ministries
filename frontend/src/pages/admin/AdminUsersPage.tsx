import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { formatDate } from '@/utilities/format';

export default function AdminUsersPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [err, setErr] = useState('');
  useEffect(()=>{ api.get<any>('/admin/users').then(r=>setRows(r.data||[])).catch(e=>setErr(e.message)); },[]);
  return (
    <div>
      <div className="mb-8"><p className="section-kicker mb-2">User Management</p><h2 className="font-display text-3xl text-midnight">Users & Roles</h2><p className="text-midnight/65 mt-2">Manage registered members and administrative users. Role assignment is controlled by secure backend permissions.</p></div>
      {err && <div className="mb-4 p-4 bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-sm">Connect the database to manage users. ({err})</div>}
      <div className="bg-white border border-gold/10 shadow-card rounded-sm overflow-x-auto">
        <table className="w-full text-sm min-w-[760px]">
          <thead className="bg-ivory text-midnight/70"><tr><th className="text-left p-4 font-semibold">Name</th><th className="text-left p-4 font-semibold">Email</th><th className="text-left p-4 font-semibold">Phone</th><th className="text-left p-4 font-semibold">Status</th><th className="text-left p-4 font-semibold">Joined</th></tr></thead>
          <tbody>
            {rows.length ? rows.map(u=>(
              <tr key={u.id} className="border-t border-midnight/5">
                <td className="p-4 font-medium text-midnight">{u.name}</td>
                <td className="p-4 text-midnight/70">{u.email}</td>
                <td className="p-4 text-midnight/70">{u.phone || ' - '}</td>
                <td className="p-4"><span className="px-2 py-1 bg-gold/10 text-gold-dark rounded-sm text-xs capitalize">{u.status}</span></td>
                <td className="p-4 text-midnight/60">{formatDate(u.created_at)}</td>
              </tr>
            )) : <tr><td className="p-8 text-center text-midnight/55" colSpan={5}>No users found.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="mt-6 p-5 bg-ivory border border-gold/10 rounded-sm text-sm text-midnight/70">
        <strong className="text-midnight">Security note:</strong> create the first Super Administrator using the secure setup SQL in <code>docs/installation.md</code> after configuring <code>.env</code>. Do not use default production passwords.
      </div>
    </div>
  );
}
