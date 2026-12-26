import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

const logo = `${import.meta.env.BASE_URL}imgs/logo-altar-real.jpeg`;

export default function RegisterPage() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name:'', email:'', phone:'', country:'Uganda', password:'', password_confirmation:'' });
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const set = (k:string) => (e:any) => setForm(f=>({...f,[k]:e.target.value}));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    if (form.password !== form.password_confirmation) return setError('Passwords do not match.');
    if (!agree) return setError('Please agree to the privacy policy.');
    setLoading(true);
    try { await register({ ...form, consent: true }); nav('/portal'); }
    catch (err: any) { setError(err.message || 'Registration failed.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-[80vh] bg-ivory flex items-center py-16">
      <div className="container-shell">
        <div className="max-w-lg mx-auto bg-white border border-gold/10 shadow-premium p-8 sm:p-10 rounded-sm">
          <div className="text-center mb-8">
            <img src={logo} alt="Altar at the Gates Ministries" className="logo-emblem h-20 w-20 sm:h-24 sm:w-24 mx-auto mb-4" />
            <p className="section-kicker mb-2">Join the Movement</p>
            <h1 className="font-display text-3xl text-midnight">Create Account</h1>
          </div>
          {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm">{error}</div>}
          <form onSubmit={submit} className="space-y-4">
            <div><label className="label-premium">Full Name</label><input className="input-premium" name="name" autoComplete="name" value={form.name} onChange={set('name')} required /></div>
            <div><label className="label-premium">Email Address</label><input className="input-premium" type="email" name="email" autoComplete="username" value={form.email} onChange={set('email')} required /></div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><label className="label-premium">Phone Number</label><input className="input-premium" name="phone" autoComplete="tel" value={form.phone} onChange={set('phone')} /></div>
              <div><label className="label-premium">Country</label><input className="input-premium" name="country" autoComplete="country-name" value={form.country} onChange={set('country')} /></div>
            </div>
            <div><label className="label-premium">Password</label><input className="input-premium" type="password" name="password" autoComplete="new-password" value={form.password} onChange={set('password')} required minLength={8} /></div>
            <div><label className="label-premium">Confirm Password</label><input className="input-premium" type="password" name="password_confirmation" autoComplete="new-password" value={form.password_confirmation} onChange={set('password_confirmation')} required /></div>
            <label className="flex items-start gap-3 text-sm text-midnight/70">
              <input type="checkbox" className="mt-1 accent-[#C9A34E]" checked={agree} onChange={e=>setAgree(e.target.checked)} />
              <span>I agree to the <Link to="/privacy" className="text-gold-dark underline">Privacy Policy</Link> and consent to ministry communications.</span>
            </label>
            <button disabled={loading} className="btn-gold w-full justify-center disabled:opacity-60">{loading ? 'Creating account...' : 'Create Account'}</button>
          </form>
          <p className="mt-6 text-center text-sm text-midnight/65">Already have an account? <Link to="/login" className="text-gold-dark font-semibold hover:underline">Sign in</Link></p>
        </div>
      </div>
    </div>
  );
}

