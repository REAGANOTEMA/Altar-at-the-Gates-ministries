import { useState } from 'react';
import { api } from '@/services/api';

export default function AdminDailyWordsPage() {
  const [form, setForm] = useState({ title:'', scripture_reference:'', scripture_text:'', content:'', author:'Evangelist Catherine Tagoboleka', prayer_points:'', status:'published', is_featured:false });
  const [msg, setMsg] = useState(''); const [err, setErr] = useState(''); const [loading, setLoading] = useState(false);
  const set = (k:string)=>(e:any)=>setForm(f=>({...f,[k]: e.target.type==='checkbox'?e.target.checked:e.target.value}));
  const submit = async (e:React.FormEvent) => {
    e.preventDefault(); setLoading(true); setMsg(''); setErr('');
    try { await api.post('/admin/daily-words', { ...form, published_at: new Date().toISOString().slice(0,19).replace('T',' ') }); setMsg('Daily word published successfully.'); setForm({ title:'', scripture_reference:'', scripture_text:'', content:'', author:'Evangelist Catherine Tagoboleka', prayer_points:'', status:'published', is_featured:false }); }
    catch(ex:any){ setErr(ex.message || 'Failed to save.'); } finally{ setLoading(false); }
  };
  return (
    <div>
      <div className="mb-8"><p className="section-kicker mb-2">Content Management</p><h2 className="font-display text-3xl text-midnight">Daily Words</h2><p className="text-midnight/65 mt-2">Publish devotionals, scriptures, and prayer points to the public website.</p></div>
      <div className="bg-white border border-gold/10 shadow-card rounded-sm p-6 sm:p-8 max-w-4xl">
        {msg && <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-800 text-sm rounded-sm">{msg}</div>}
        {err && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm">{err}</div>}
        <form onSubmit={submit} className="space-y-4">
          <div><label className="label-premium">Title</label><input className="input-premium" value={form.title} onChange={set('title')} required /></div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label-premium">Scripture Reference</label><input className="input-premium" value={form.scripture_reference} onChange={set('scripture_reference')} required placeholder="e.g. Isaiah 19:19" /></div>
            <div><label className="label-premium">Author</label><input className="input-premium" value={form.author} onChange={set('author')} /></div>
          </div>
          <div><label className="label-premium">Scripture Text</label><textarea className="input-premium min-h-[100px]" value={form.scripture_text} onChange={set('scripture_text')} required /></div>
          <div><label className="label-premium">Devotional Content</label><textarea className="input-premium min-h-[180px]" value={form.content} onChange={set('content')} required /></div>
          <div><label className="label-premium">Prayer Points (optional)</label><textarea className="input-premium min-h-[100px]" value={form.prayer_points} onChange={set('prayer_points')} /></div>
          <div className="flex flex-wrap gap-6 items-center">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-[#C9A34E]" checked={form.is_featured} onChange={set('is_featured')} /> Featured</label>
            <div><label className="label-premium mb-1">Status</label><select className="input-premium !py-2" value={form.status} onChange={set('status')}><option value="published">Published</option><option value="draft">Draft</option><option value="review">Review</option><option value="archived">Archived</option></select></div>
          </div>
          <button disabled={loading} className="btn-gold disabled:opacity-60">{loading?'Saving...':'Publish Daily Word'}</button>
        </form>
      </div>
    </div>
  );
}
