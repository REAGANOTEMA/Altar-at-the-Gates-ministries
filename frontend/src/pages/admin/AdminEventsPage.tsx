import { useState } from 'react';
import { api } from '@/services/api';

export default function AdminEventsPage() {
  const [form, setForm] = useState({ title:'', slug:'', description:'', location:'', start_date:'', end_date:'', start_time:'', end_time:'', is_published:true, registration_enabled:true, is_featured:false });
  const [msg,setMsg]=useState(''); const [err,setErr]=useState(''); const [loading,setLoading]=useState(false);
  const set = (k:string)=>(e:any)=>setForm(f=>({...f,[k]: e.target.type==='checkbox'?e.target.checked:e.target.value}));
  const submit = async (e:React.FormEvent)=>{ e.preventDefault(); setLoading(true); setMsg(''); setErr(''); try{ await api.post('/admin/events', form); setMsg('Event saved and published.'); setForm({ title:'', slug:'', description:'', location:'', start_date:'', end_date:'', start_time:'', end_time:'', is_published:true, registration_enabled:true, is_featured:false }); } catch(ex:any){ setErr(ex.message||'Failed to save event.'); } finally{ setLoading(false);} };
  return (
    <div>
      <div className="mb-8"><p className="section-kicker mb-2">Events Management</p><h2 className="font-display text-3xl text-midnight">Events</h2><p className="text-midnight/65 mt-2">Create, publish, and manage conferences and ministry gatherings.</p></div>
      <div className="bg-white border border-gold/10 shadow-card rounded-sm p-6 sm:p-8 max-w-4xl">
        {msg && <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-800 text-sm rounded-sm">{msg}</div>}
        {err && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm">{err}</div>}
        <form onSubmit={submit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label-premium">Event Title</label><input className="input-premium" value={form.title} onChange={set('title')} required /></div>
            <div><label className="label-premium">Slug (optional)</label><input className="input-premium" value={form.slug} onChange={set('slug')} placeholder="auto-from-title" /></div>
          </div>
          <div><label className="label-premium">Description</label><textarea className="input-premium min-h-[140px]" value={form.description} onChange={set('description')} /></div>
          <div><label className="label-premium">Location</label><input className="input-premium" value={form.location} onChange={set('location')} /></div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div><label className="label-premium">Start Date</label><input className="input-premium" type="date" value={form.start_date} onChange={set('start_date')} required /></div>
            <div><label className="label-premium">End Date</label><input className="input-premium" type="date" value={form.end_date} onChange={set('end_date')} /></div>
            <div><label className="label-premium">Start Time</label><input className="input-premium" type="time" value={form.start_time} onChange={set('start_time')} /></div>
            <div><label className="label-premium">End Time</label><input className="input-premium" type="time" value={form.end_time} onChange={set('end_time')} /></div>
          </div>
          <div className="flex flex-wrap gap-6 text-sm">
            <label className="flex items-center gap-2"><input type="checkbox" className="accent-[#C9A34E]" checked={form.is_published} onChange={set('is_published')} /> Published</label>
            <label className="flex items-center gap-2"><input type="checkbox" className="accent-[#C9A34E]" checked={form.registration_enabled} onChange={set('registration_enabled')} /> Registration enabled</label>
            <label className="flex items-center gap-2"><input type="checkbox" className="accent-[#C9A34E]" checked={form.is_featured} onChange={set('is_featured')} /> Featured</label>
          </div>
          <button disabled={loading} className="btn-gold disabled:opacity-60">{loading?'Saving...':'Save Event'}</button>
        </form>
      </div>
    </div>
  );
}
