import { useState } from 'react';
import { KeyRound, ShieldCheck, LockKeyhole } from 'lucide-react';
import { api } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';

export default function AccountSecurityPage() {
  const { user, refresh } = useAuth();
  const [form, setForm] = useState({ current_password: '', new_password: '', confirm: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    setError('');
    if (form.new_password.length < 12) {
      setError('Use at least 12 characters for your new password.');
      return;
    }
    if (form.new_password !== form.confirm) {
      setError('New passwords do not match.');
      return;
    }
    setSaving(true);
    try {
      await api.post('/auth/change-password', { current_password: form.current_password, new_password: form.new_password });
      await refresh();
      setForm({ current_password: '', new_password: '', confirm: '' });
      setMessage('Password updated successfully.');
    } catch (caught: any) {
      setError(caught.message || 'Unable to update password.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <div className="mb-8">
        <p className="section-kicker mb-2">Account Security</p>
        <h2 className="font-display text-3xl text-midnight">Password &amp; Protection</h2>
        <p className="text-midnight/65 mt-2">Use a unique password that you do not use elsewhere.</p>
      </div>
      {user?.must_change_password && (
        <div role="alert" className="mb-6 flex gap-3 p-4 border border-amber-300 bg-amber-50 text-amber-900 rounded-sm">
          <ShieldCheck className="shrink-0 mt-0.5" size={20} />
          <div><strong className="block">Temporary password change required</strong><span className="text-sm">Update your password before continuing.</span></div>
        </div>
      )}
      <form onSubmit={submit} className="bg-white border border-gold/10 shadow-card rounded-sm p-5 sm:p-8">
        <div className="flex items-center gap-3 mb-6 pb-5 border-b border-midnight/10">
          <div className="w-11 h-11 rounded-sm bg-midnight text-gold flex items-center justify-center"><LockKeyhole size={20} /></div>
          <div><h3 className="font-display text-xl text-midnight">Change Password</h3><p className="text-xs text-midnight/55">Minimum 12 characters</p></div>
        </div>
        {message && <div role="status" className="mb-4 p-3 bg-green-50 border border-green-200 text-green-800 text-sm rounded-sm">{message}</div>}
        {error && <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm">{error}</div>}
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block sm:col-span-2"><span className="label-premium">Current or temporary password</span><input type="password" autoComplete="current-password" className="input-premium" value={form.current_password} onChange={e => setForm({ ...form, current_password: e.target.value })} required /></label>
          <label className="block"><span className="label-premium">New password</span><input type="password" autoComplete="new-password" className="input-premium" value={form.new_password} onChange={e => setForm({ ...form, new_password: e.target.value })} required minLength={12} /></label>
          <label className="block"><span className="label-premium">Confirm new password</span><input type="password" autoComplete="new-password" className="input-premium" value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })} required minLength={12} /></label>
        </div>
        <button type="submit" disabled={saving} className="btn-gold mt-6 disabled:opacity-60"><KeyRound size={16} />{saving ? 'Updating...' : 'Update Password'}</button>
      </form>
    </div>
  );
}
