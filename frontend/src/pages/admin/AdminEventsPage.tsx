import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import type { EventItem } from '@/types';
import { CalendarDays, Edit3, Plus, Power, X } from 'lucide-react';
import { formatDate } from '@/utilities/format';

const empty = { title:'', slug:'', description:'', location:'', start_date:'', end_date:'', start_time:'', end_time:'', is_published:true, registration_enabled:true, is_featured:false };

export default function AdminEventsPage() {
  const [rows, setRows] = useState<EventItem[]>([]);
  const [form, setForm] = useState<any>(empty);
  const [editing, setEditing] = useState<number | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true); setError('');
    try { const result = await api.get<{ data: EventItem[] }>('/admin/events'); setRows(result.data || []); }
    catch (caught: any) { setError(caught.message || 'Unable to load events.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  const set = (key:string) => (event:any) => setForm((current:any) => ({ ...current, [key]: event.target.type === 'checkbox' ? event.target.checked : event.target.value }));
  const openCreate = () => { setEditing(null); setForm(empty); setFormOpen(true); setMessage(''); setError(''); };
  const openEdit = (item: EventItem) => { setEditing(item.id); setForm({ ...item, start_date:item.start_date?.slice(0,10), end_date:item.end_date?.slice(0,10) || '', start_time:item.start_time || '', end_time:item.end_time || '' }); setFormOpen(true); setMessage(''); setError(''); };
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setSaving(true); setMessage(''); setError('');
    try {
      if (editing) { await api.put(`/admin/events/${editing}`, form); setMessage('Event updated.'); }
      else { await api.post('/admin/events', form); setMessage('Event created.'); }
      setFormOpen(false); setForm(empty); setEditing(null); await load();
    } catch (caught: any) { setError(caught.message || 'Unable to save event.'); }
    finally { setSaving(false); }
  };
  const deactivate = async (item: EventItem) => {
    if (!window.confirm(`Deactivate "${item.title}"? This will unpublish the event but preserve its record.`)) return;
    setError('');
    try { await api.del(`/admin/events/${item.id}`); setMessage('Event unpublished and preserved.'); await load(); }
    catch (caught: any) { setError(caught.message || 'Unable to deactivate event.'); }
  };

  return (
    <div>
      <div className="mb-7 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div><p className="section-kicker mb-2">Events Management</p><h2 className="font-display text-3xl text-midnight">Events</h2><p className="text-midnight/65 mt-2">Create, publish, and manage ministry gatherings.</p></div>
        <button onClick={openCreate} className="btn-gold self-start"><Plus size={16} />New Event</button>
      </div>
      {message && <div role="status" className="mb-4 p-3 bg-green-50 border border-green-200 text-green-800 text-sm rounded-sm">{message}</div>}
      {error && <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm">{error}</div>}
      {formOpen && <div className="fixed inset-0 z-50 bg-midnight/45 p-3 sm:p-6 overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="event-form-title">
        <div className="max-w-4xl mx-auto my-3 sm:my-8 bg-white rounded-sm shadow-2xl border border-gold/20">
          <div className="flex items-center justify-between px-5 sm:px-8 py-5 border-b border-midnight/10"><div><p className="section-kicker mb-1">Event Details</p><h3 id="event-form-title" className="font-display text-2xl text-midnight">{editing ? 'Edit Event' : 'Create Event'}</h3></div><button type="button" onClick={() => setFormOpen(false)} className="p-2 text-midnight/60 hover:text-midnight" aria-label="Close event form"><X size={20} /></button></div>
          <form onSubmit={submit} className="p-5 sm:p-8 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <label><span className="label-premium">Event Title</span><input className="input-premium" value={form.title} onChange={set('title')} required /></label>
              <label><span className="label-premium">Slug (optional)</span><input className="input-premium" value={form.slug} onChange={set('slug')} placeholder="auto-from-title" /></label>
            </div>
            <label className="block"><span className="label-premium">Description</span><textarea className="input-premium min-h-[120px]" value={form.description} onChange={set('description')} /></label>
            <label className="block"><span className="label-premium">Location</span><input className="input-premium" value={form.location} onChange={set('location')} /></label>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <label><span className="label-premium">Start Date</span><input type="date" className="input-premium" value={form.start_date} onChange={set('start_date')} required /></label>
              <label><span className="label-premium">End Date</span><input type="date" className="input-premium" value={form.end_date} onChange={set('end_date')} /></label>
              <label><span className="label-premium">Start Time</span><input type="time" className="input-premium" value={form.start_time} onChange={set('start_time')} /></label>
              <label><span className="label-premium">End Time</span><input type="time" className="input-premium" value={form.end_time} onChange={set('end_time')} /></label>
            </div>
            <div className="flex flex-wrap gap-5 text-sm"><label className="flex items-center gap-2"><input type="checkbox" className="accent-[#C9A34E]" checked={form.is_published} onChange={set('is_published')} />Published</label><label className="flex items-center gap-2"><input type="checkbox" className="accent-[#C9A34E]" checked={form.registration_enabled} onChange={set('registration_enabled')} />Registration enabled</label><label className="flex items-center gap-2"><input type="checkbox" className="accent-[#C9A34E]" checked={form.is_featured} onChange={set('is_featured')} />Featured</label></div>
            <div className="flex gap-3 pt-2"><button type="submit" disabled={saving} className="btn-gold disabled:opacity-60">{saving?'Saving...':editing?'Save Changes':'Create Event'}</button><button type="button" onClick={() => setFormOpen(false)} className="px-5 py-3 border border-midnight/15 text-sm font-semibold rounded-sm">Cancel</button></div>
          </form>
        </div>
      </div>}

      <div className="grid gap-3">
        {loading ? [0,1,2].map(i => <div key={i} className="h-24 bg-white border border-midnight/10 animate-pulse rounded-sm" />) : rows.length ? rows.map(item => (
          <article key={item.id} className="bg-white border border-gold/10 shadow-card rounded-sm p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="w-12 h-12 shrink-0 bg-midnight text-gold flex items-center justify-center rounded-sm"><CalendarDays size={20} /></div>
            <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="font-display text-lg text-midnight truncate">{item.title}</h3>{item.is_featured && <span className="text-[10px] uppercase tracking-wider px-2 py-1 bg-gold/15 text-gold-dark">Featured</span>}</div><p className="text-sm text-midnight/55 mt-1">{formatDate(item.start_date)}{item.location ? ` · ${item.location}` : ''}</p></div>
            <div className="flex items-center justify-between sm:justify-end gap-2">
              <span className={`text-xs px-2 py-1 rounded-sm ${item.is_published ? 'bg-green-50 text-green-700' : 'bg-midnight/5 text-midnight/55'}`}>{item.is_published ? 'Published' : 'Unpublished'}</span>
              <button onClick={() => openEdit(item)} className="p-2.5 border border-midnight/10 text-midnight/70 hover:text-midnight" aria-label={`Edit ${item.title}`}><Edit3 size={16} /></button>
              {item.is_published && <button onClick={() => deactivate(item)} className="p-2.5 border border-red-200 text-red-700 hover:bg-red-50" aria-label={`Deactivate ${item.title}`}><Power size={16} /></button>}
            </div>
          </article>
        )) : <div className="p-10 text-center bg-white border border-midnight/10 text-midnight/55 rounded-sm">No events have been created.</div>}
      </div>
    </div>
  );
}
