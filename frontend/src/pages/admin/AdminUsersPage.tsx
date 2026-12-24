import { useEffect, useMemo, useState } from 'react';
import { api } from '@/services/api';
import { formatDate } from '@/utilities/format';
import { Check, Copy, KeyRound, Pencil, Plus, Search, ShieldCheck, UserRound, X } from 'lucide-react';

type UserRow = {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  country?: string | null;
  status: 'active' | 'disabled' | 'pending' | string;
  created_at?: string;
  last_login_at?: string | null;
  roles: string[];
};
type RoleOption = { name: string; label: string };
type UserForm = { name: string; email: string; phone: string; country: string; status: string; roles: string[] };
type CredentialNotice = { title: string; password: string; requiresChange: boolean };
const blankForm: UserForm = { name: '', email: '', phone: '', country: '', status: 'active', roles: [] };
const roleLabel = (name: string, roles: RoleOption[]) => roles.find(role => role.name === name)?.label || name.replace(/_/g, ' ');

export default function AdminUsersPage() {
  const [rows, setRows] = useState<UserRow[]>([]);
  const [roles, setRoles] = useState<RoleOption[]>([]);
  const [form, setForm] = useState<UserForm>(blankForm);
  const [editing, setEditing] = useState<number | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [credentials, setCredentials] = useState<CredentialNotice | null>(null);
  const [copied, setCopied] = useState(false);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [workingId, setWorkingId] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await api.get<{ data: UserRow[]; roles: RoleOption[] }>('/admin/users');
      setRows(result.data || []);
      setRoles(result.roles || []);
    } catch (caught: any) { setError(caught.message || 'Unable to load user accounts.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return needle ? rows.filter(user => [user.name, user.email, user.phone, user.country, ...user.roles].some(value => value?.toLowerCase().includes(needle))) : rows;
  }, [rows, query]);

  const startCreate = () => { setEditing(null); setForm({ ...blankForm }); setFormOpen(true); setError(''); setMessage(''); };
  const startEdit = (user: UserRow) => {
    setEditing(user.id);
    setForm({ name: user.name, email: user.email, phone: user.phone || '', country: user.country || '', status: user.status, roles: user.roles || [] });
    setFormOpen(true); setError(''); setMessage('');
  };
  const toggleRole = (name: string) => setForm(current => ({
    ...current,
    roles: current.roles.includes(name) ? current.roles.filter(role => role !== name) : [...current.roles, name],
  }));
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(''); setMessage('');
    if (!form.roles.length) { setError('Choose at least one role for this account.'); return; }
    setSaving(true);
    try {
      const payload = { ...form, name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), country: form.country.trim() };
      if (editing !== null) {
        await api.put(`/admin/users/${editing}`, payload);
        setMessage('Account updated.');
      } else {
        const result = await api.post<{ ok: boolean; id: number; temp_password: string; requires_password_change: boolean }>('/admin/users', payload);
        setCredentials({ title: 'Account created', password: result.temp_password, requiresChange: result.requires_password_change });
      }
      setFormOpen(false);
      setForm({ ...blankForm });
      setEditing(null);
      await load();
    } catch (caught: any) { setError(caught.message || 'Unable to save this account.'); }
    finally { setSaving(false); }
  };
  const resetPassword = async (user: UserRow) => {
    if (!window.confirm(`Reset the password for ${user.name}? The new one-time password will only be shown here once.`)) return;
    setWorkingId(user.id); setError(''); setMessage('');
    try {
      const result = await api.post<{ ok: boolean; temp_password: string; requires_password_change: boolean }>(`/admin/users/${user.id}/reset-password`, {});
      setCredentials({ title: `Temporary password for ${user.name}`, password: result.temp_password, requiresChange: result.requires_password_change });
    } catch (caught: any) { setError(caught.message || 'Unable to reset the password.'); }
    finally { setWorkingId(null); }
  };
  const copyPassword = async () => {
    if (!credentials) return;
    try { await navigator.clipboard.writeText(credentials.password); setCopied(true); window.setTimeout(() => setCopied(false), 1800); }
    catch { setError('Clipboard access is unavailable. Select and copy the password manually.'); }
  };

  return (
    <div>
      <div className="mb-7 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div><p className="section-kicker mb-2">User Management</p><h2 className="font-display text-3xl text-midnight">Users &amp; Roles</h2><p className="text-midnight/65 mt-2">Manage access for existing and newly authorized accounts.</p></div>
        <button onClick={startCreate} className="btn-gold self-start"><Plus size={16} />Create Account</button>
      </div>
      {message && <div role="status" className="mb-4 p-3 bg-green-50 border border-green-200 text-green-800 text-sm rounded-sm">{message}</div>}
      {error && <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm">{error}</div>}

      <div className="flex flex-col sm:flex-row gap-3 justify-between mb-4">
        <label className="relative block w-full sm:max-w-sm"><span className="sr-only">Search accounts</span><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-midnight/45" /><input value={query} onChange={event => setQuery(event.target.value)} className="input-premium !pl-10" placeholder="Search name, email, role…" /></label>
        <p className="text-xs text-midnight/50 self-center">{rows.length} {rows.length === 1 ? 'account' : 'accounts'}</p>
      </div>

      {loading ? <div role="status" className="grid gap-3">{[0,1,2].map(item => <div key={item} className="h-28 bg-white border border-midnight/10 animate-pulse rounded-sm" />)}</div>
        : filtered.length ? <div className="grid gap-3">
          {filtered.map(user => <article key={user.id} className="bg-white border border-gold/10 shadow-card rounded-sm p-4 sm:p-5">
            <div className="flex flex-col md:flex-row md:items-center gap-4">
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className="w-11 h-11 shrink-0 bg-midnight text-gold flex items-center justify-center rounded-sm"><UserRound size={20} /></div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold text-midnight">{user.name}</h3><span className={`px-2 py-1 text-[10px] uppercase tracking-wide rounded-sm ${user.status === 'active' ? 'bg-green-50 text-green-700' : user.status === 'disabled' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-800'}`}>{user.status}</span></div>
                  <p className="text-sm text-midnight/65 break-all">{user.email}</p>
                  {(user.phone || user.country) && <p className="text-xs text-midnight/50 mt-1">{[user.phone, user.country].filter(Boolean).join(' · ')}</p>}
                  <div className="flex flex-wrap gap-1.5 mt-2">{(user.roles || []).map(role => <span key={role} className="px-2 py-1 bg-gold/10 text-gold-dark text-[10px] rounded-sm">{roleLabel(role, roles)}</span>)}</div>
                </div>
              </div>
              <div className="flex items-center justify-between md:justify-end gap-2 border-t border-midnight/5 md:border-0 pt-3 md:pt-0">
                <span className="text-[11px] text-midnight/45">{user.created_at ? `Joined ${formatDate(user.created_at)}` : ''}</span>
                <button onClick={() => startEdit(user)} className="inline-flex items-center gap-1.5 px-3 py-2 border border-midnight/10 text-sm text-midnight hover:border-gold rounded-sm" aria-label={`Edit ${user.name}`}><Pencil size={14} />Edit</button>
                <button onClick={() => resetPassword(user)} disabled={workingId === user.id} className="inline-flex items-center gap-1.5 px-3 py-2 border border-midnight/10 text-sm text-midnight hover:border-gold rounded-sm disabled:opacity-50"><KeyRound size={14} />{workingId === user.id ? 'Resetting…' : 'Reset password'}</button>
              </div>
            </div>
          </article>)}
        </div> : <div className="p-10 text-center bg-white border border-midnight/10 text-midnight/55 rounded-sm">{query ? 'No accounts match your search.' : 'No user accounts found.'}</div>}

      {formOpen && <div className="fixed inset-0 z-50 bg-midnight/45 p-3 sm:p-6 overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="account-form-title">
        <div className="max-w-3xl mx-auto my-3 sm:my-8 bg-white rounded-sm shadow-2xl border border-gold/20">
          <div className="flex items-center justify-between px-5 sm:px-8 py-5 border-b border-midnight/10"><div><p className="section-kicker mb-1">Account Access</p><h3 id="account-form-title" className="font-display text-2xl text-midnight">{editing === null ? 'Create Account' : 'Edit Account'}</h3></div><button type="button" onClick={() => setFormOpen(false)} className="p-2 text-midnight/60 hover:text-midnight" aria-label="Close account form"><X size={20} /></button></div>
          <form onSubmit={submit} className="p-5 sm:p-8 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <label><span className="label-premium">Full name</span><input className="input-premium" value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} autoComplete="name" required minLength={2} /></label>
              <label><span className="label-premium">Email address</span><input className="input-premium" type="email" value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} autoComplete="email" required /></label>
              <label><span className="label-premium">Phone (optional)</span><input className="input-premium" type="tel" value={form.phone} onChange={event => setForm({ ...form, phone: event.target.value })} autoComplete="tel" /></label>
              <label><span className="label-premium">Country (optional)</span><input className="input-premium" value={form.country} onChange={event => setForm({ ...form, country: event.target.value })} autoComplete="country-name" /></label>
              {editing !== null && <label><span className="label-premium">Account status</span><select className="input-premium" value={form.status} onChange={event => setForm({ ...form, status: event.target.value })}><option value="active">Active</option><option value="disabled">Disabled</option><option value="pending">Pending</option></select></label>}
            </div>
            <fieldset className="border border-midnight/10 p-4 rounded-sm">
              <legend className="px-1 text-sm font-semibold text-midnight">Assign existing roles</legend>
              {roles.length ? <div className="grid sm:grid-cols-2 gap-2 max-h-52 overflow-y-auto">{roles.map(role => <label key={role.name} className="flex items-center gap-2 p-2 text-sm text-midnight/80 hover:bg-ivory rounded-sm"><input type="checkbox" className="accent-[#C9A34E] w-4 h-4" checked={form.roles.includes(role.name)} onChange={() => toggleRole(role.name)} />{role.label}</label>)}</div> : <p className="text-sm text-midnight/50">Available roles could not be loaded.</p>}
              <p className="text-xs text-midnight/50 mt-3">New accounts receive a one-time temporary password that must be changed at first sign-in.</p>
            </fieldset>
            {error && <div role="alert" className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm">{error}</div>}
            <div className="flex flex-wrap gap-3 pt-1"><button type="submit" disabled={saving || !roles.length} className="btn-gold disabled:opacity-60">{saving ? 'Saving…' : editing === null ? 'Create Account' : 'Save Changes'}</button><button type="button" onClick={() => setFormOpen(false)} className="px-5 py-3 border border-midnight/15 text-sm font-semibold rounded-sm">Cancel</button></div>
          </form>
        </div>
      </div>}

      {credentials && <div className="fixed inset-0 z-[60] bg-midnight/55 p-3 sm:p-6 flex items-center justify-center" role="dialog" aria-modal="true" aria-labelledby="credential-title">
        <div className="w-full max-w-lg bg-white rounded-sm shadow-2xl border border-gold/25 p-5 sm:p-7" onClick={event => event.stopPropagation()}>
          <div className="flex items-start gap-3"><div className="w-10 h-10 shrink-0 bg-amber-50 text-amber-800 flex items-center justify-center rounded-sm"><ShieldCheck size={20} /></div><div><h3 id="credential-title" className="font-display text-xl text-midnight">{credentials.title}</h3><p className="text-sm text-midnight/65 mt-1">This temporary password is shown once. It is not sent by email.</p></div></div>
          <div className="mt-5 p-3 bg-ivory border border-gold/20 flex items-center gap-3"><code className="flex-1 select-all break-all text-sm font-semibold text-midnight">{credentials.password}</code><button onClick={copyPassword} className="shrink-0 p-2 border border-midnight/15 hover:border-gold" aria-label="Copy temporary password">{copied ? <Check size={16} /> : <Copy size={16} />}</button></div>
          <p className="mt-3 text-xs leading-relaxed text-amber-900 bg-amber-50 border border-amber-200 p-3">Share this credential only through a private, secure channel. Ask the account holder to change it immediately{credentials.requiresChange ? '; password change is required at next sign-in.' : '.'}</p>
          <button onClick={() => { setCredentials(null); setCopied(false); }} className="btn-gold mt-5 w-full justify-center">I have saved it</button>
        </div>
      </div>}
    </div>
  );
}
