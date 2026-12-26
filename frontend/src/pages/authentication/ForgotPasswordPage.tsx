import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '@/services/api';

const logo = `${import.meta.env.BASE_URL}imgs/logo-altar-real.jpeg`;

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setError('');
    try { await api.post('/auth/forgot-password', { email }); setDone(true); }
    catch (err:any) { setError(err.message || 'Unable to process request.'); }
    finally { setLoading(false); }
  };
  return (
    <div className="min-h-[80vh] bg-ivory flex items-center py-16">
      <div className="container-shell">
        <div className="max-w-md mx-auto bg-white border border-gold/10 shadow-premium p-8 sm:p-10 rounded-sm">
          <div className="text-center mb-8">
            <img src={logo} alt="Altar at the Gates Ministries" className="logo-emblem h-20 w-20 sm:h-24 sm:w-24 mx-auto mb-4" />
            <p className="section-kicker mb-2">Account Recovery</p>
            <h1 className="font-display text-3xl text-midnight">Reset Password</h1>
          </div>
          {done ? (
            <div className="text-center">
              <p className="text-midnight/75 mb-6">If an account exists for that email, contact the ministry administrator to complete your password reset.</p>
              <Link to="/login" className="btn-gold">Back to Login</Link>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm">{error}</div>}
              <div><label className="label-premium">Email Address</label><input className="input-premium" type="email" name="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required /></div>
              <button disabled={loading} className="btn-gold w-full justify-center disabled:opacity-60">{loading ? 'Submitting...' : 'Request Reset Assistance'}</button>
              <p className="text-center text-sm"><Link to="/login" className="text-gold-dark hover:underline">Back to sign in</Link></p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

