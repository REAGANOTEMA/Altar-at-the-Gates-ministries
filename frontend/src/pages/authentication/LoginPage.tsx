import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

const logo = `${import.meta.env.BASE_URL}imgs/logo-altar-real.jpeg`;

export default function LoginPage() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const user = await login(email, password);
      nav(user.roles.includes('member') && user.roles.length === 1 ? '/portal' : '/admin');
    } catch (err: any) { setError(err.message || 'Login failed.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-[80vh] heavenly-atmosphere bg-ivory flex items-center py-16 sm:py-20">
      <div className="container-shell">
        <div className="login-premium-card relative max-w-md mx-auto bg-white/95 backdrop-blur border border-gold/20 shadow-premium p-7 sm:p-10 rounded-sm">
          <div className="text-center mb-8">
            <img src={logo} alt="Altar at the Gates Ministries" className="logo-emblem h-20 w-20 sm:h-24 sm:w-24 mx-auto mb-4" />
            <p className="section-kicker mb-2">Secure Ministry Access</p>
            <h1 className="font-display text-3xl text-midnight">Welcome Back</h1>
            <p className="text-sm text-midnight/55 mt-2">Sign in to your authorised ministry office or member account.</p>
          </div>
          {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm">{error}</div>}
          <form onSubmit={submit} className="space-y-4">
            <div><label className="label-premium">Email Address</label><input className="input-premium" type="email" name="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required /></div>
            <div><label className="label-premium">Password</label><input className="input-premium" type="password" name="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required /></div>
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-midnight/70"><input type="checkbox" className="accent-[#C9A34E]" /> Remember me</label>
              <Link to="/forgot-password" className="text-gold-dark hover:underline">Forgot password?</Link>
            </div>
            <button disabled={loading} className="btn-gold w-full justify-center disabled:opacity-60">{loading ? 'Signing in...' : 'Sign In'}</button>
          </form>
          <p className="mt-6 text-center text-sm text-midnight/65">No account yet? <Link to="/register" className="text-gold-dark font-semibold hover:underline">Create one</Link></p>
        </div>
      </div>
    </div>
  );
}

