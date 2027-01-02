import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { api, apiUrl } from '@/services/api';
import { Save, KeyRound, Upload } from 'lucide-react';

export default function MemberProfilePage() {
  const { user, refresh } = useAuth();
  const [form, setForm] = useState({ name:'', phone:'', country:'', bio:'', ministry_role:'', location:'', avatar_url:'' });
  const [msg, setMsg] = useState(''); const [err, setErr] = useState(''); const [saving, setSaving] = useState(false);
  const [pw, setPw] = useState({ current_password:'', new_password:'', confirm:'' }); const [pwMsg,setPwMsg]=useState(''); const [pwErr,setPwErr]=useState('');
  const [usingFallback, setUsingFallback] = useState(false);
  useEffect(()=>{ if(user){ setForm({ name:user.name||'', phone:user.phone||'', country:user.country||'', bio:(user as any).bio||'', ministry_role:(user as any).ministry_role||'', location:(user as any).location||'', avatar_url:user.avatar_url||'' }); } },[user]);
  useEffect(()=>{ setUsingFallback(false); },[form.avatar_url]);
  const save = async (e:React.FormEvent)=>{ e.preventDefault(); setSaving(true); setMsg(''); setErr(''); try{ await api.post('/auth/profile', form); await refresh(); setMsg('Profile saved.'); } catch(e:any){ setErr(e.message||'Failed to save.'); } finally{ setSaving(false);} };
  const changePw = async (e:React.FormEvent)=>{ e.preventDefault(); setPwMsg(''); setPwErr(''); if(pw.new_password.length<12){ setPwErr('Use at least 12 characters for your new password.'); return; } if(pw.new_password!==pw.confirm){ setPwErr('Passwords do not match.'); return; } try{ const r=await api.post<any>('/auth/change-password', {current_password:pw.current_password,new_password:pw.new_password}); await refresh(); setPwMsg(r.message||'Password updated.'); setPw({current_password:'',new_password:'',confirm:''}); } catch(e:any){ setPwErr(e.message||'Failed.'); } };
  const upload = async (e:React.ChangeEvent<HTMLInputElement>)=>{ const f=e.target.files?.[0]; if(!f) return; setErr(''); setMsg(''); const fd=new FormData(); fd.append('avatar', f); try{ const res = await fetch(apiUrl('/auth/avatar'), { method:'POST', headers: { Authorization: `Bearer ${localStorage.getItem('altar_token')||''}` }, body: fd }); const j=await res.json(); if(!res.ok) throw new Error(j.message||'Upload failed'); setForm(v=>({...v, avatar_url:j.avatar_url})); await refresh(); setMsg('Profile photo updated.'); } catch(er:any){ setErr(er.message||'Upload failed'); } };
  const avatar = form.avatar_url ? (form.avatar_url.startsWith('http') ? form.avatar_url : `${import.meta.env.BASE_URL}${form.avatar_url.replace(/^\.\//,'')}`) : '';
  return (
    <div>
      <div className="mb-8"><p className="section-kicker mb-2">Member Portal</p><h2 className="font-display text-3xl text-midnight">My Profile</h2><p className="text-midnight/65 mt-2">Manage your personal details, photo, and password.</p></div>
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="bg-white border border-gold/10 shadow-card rounded-sm p-6">
          <div className="flex flex-col items-center text-center">
            <div className="w-28 h-28 rounded-full bg-midnight text-gold flex items-center justify-center text-3xl font-display overflow-hidden border-2 border-gold/30 mb-4">
              {avatar && !usingFallback ? <img src={avatar} alt="Profile" className="w-full h-full object-cover" onError={() => setUsingFallback(true)} /> : (user?.name?.charAt(0) || 'U')}
            </div>
            <p className="font-display text-xl text-midnight">{user?.name}</p>
            <p className="text-sm text-midnight/55 break-all">{user?.email}</p>
            <label className="btn-outline-gold mt-5 cursor-pointer !py-2.5"><Upload size={15}/> Upload Photo<input type="file" accept="image/*" className="hidden" onChange={upload} /></label>
            <p className="text-xs text-midnight/45 mt-3">JPG/PNG/WEBP, max 5MB.</p>
          </div>
        </div>
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={save} className="bg-white border border-gold/10 shadow-card rounded-sm p-6 sm:p-8">
            <h3 className="font-display text-2xl text-midnight mb-5">Profile Information</h3>
            {msg && <div className="mb-4 p-3 bg-green-50 text-green-700 text-sm rounded-sm">{msg}</div>}
            {err && <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-sm">{err}</div>}
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block"><span className="label-premium">Full Name</span><input className="input-premium" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required /></label>
              <label className="block"><span className="label-premium">Phone</span><input className="input-premium" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} /></label>
              <label className="block"><span className="label-premium">Country</span><input className="input-premium" value={form.country} onChange={e=>setForm({...form,country:e.target.value})} /></label>
              <label className="block"><span className="label-premium">Location / City</span><input className="input-premium" value={form.location} onChange={e=>setForm({...form,location:e.target.value})} /></label>
              <label className="block sm:col-span-2"><span className="label-premium">Ministry Role (optional)</span><input className="input-premium" value={form.ministry_role} onChange={e=>setForm({...form,ministry_role:e.target.value})} placeholder="Member, Intercessor, Usher..." /></label>
              <label className="block sm:col-span-2"><span className="label-premium">Bio</span><textarea className="input-premium min-h-[110px]" value={form.bio} onChange={e=>setForm({...form,bio:e.target.value})} placeholder="A short testimony or bio..." /></label>
            </div>
            <button disabled={saving} className="btn-gold mt-6 disabled:opacity-60"><Save size={16}/> {saving?'Saving...':'Save Profile'}</button>
          </form>

          <form onSubmit={changePw} className="bg-white border border-gold/10 shadow-card rounded-sm p-6 sm:p-8">
            <h3 className="font-display text-2xl text-midnight mb-5">Change Password</h3>
            {pwMsg && <div className="mb-4 p-3 bg-green-50 text-green-700 text-sm rounded-sm">{pwMsg}</div>}
            {pwErr && <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-sm">{pwErr}</div>}
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block sm:col-span-2"><span className="label-premium">Current Password</span><input type="password" className="input-premium" value={pw.current_password} onChange={e=>setPw({...pw,current_password:e.target.value})} required /></label>
              <label className="block"><span className="label-premium">New Password (12+ characters)</span><input type="password" className="input-premium" value={pw.new_password} onChange={e=>setPw({...pw,new_password:e.target.value})} required minLength={12} /></label>
              <label className="block"><span className="label-premium">Confirm New Password</span><input type="password" className="input-premium" value={pw.confirm} onChange={e=>setPw({...pw,confirm:e.target.value})} required minLength={12} /></label>
            </div>
            <button className="btn-gold mt-6"><KeyRound size={16}/> Update Password</button>
          </form>
        </div>
      </div>
    </div>
  );
}
