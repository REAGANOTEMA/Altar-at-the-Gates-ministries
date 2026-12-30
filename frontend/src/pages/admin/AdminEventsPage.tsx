import { useEffect, useMemo, useState } from 'react';
import { api } from '@/services/api';
import type { EventItem } from '@/types';
import { CalendarDays, Download, Edit3, Plus, Power, RefreshCw, Users, X } from 'lucide-react';
import { formatDate } from '@/utilities/format';

type AdminEvent = EventItem & { active_registrations?: number; created_at?: string };
type Registration = {
  id: number; event_id: number; user_id?: number | null; name: string; email: string; phone?: string | null;
  country?: string | null; notes?: string | null; status: 'registered' | 'confirmed' | 'cancelled' | string; created_at?: string;
};
type RegistrationPayload = {
  data: Registration[];
  event: { id: number; title: string; capacity?: number | null; registration_enabled?: number | boolean | string; is_paid?: number | boolean | string; price?: number | string | null; currency?: string | null };
  counts: { registered: number; confirmed: number; cancelled: number; active: number; capacity: number | null };
};

const empty = {
  title: '', slug: '', description: '', location: '', start_date: '', end_date: '', start_time: '', end_time: '',
  banner_url: '', is_published: true, registration_enabled: true, is_featured: false, is_paid: false, price: '', currency: 'UGX',
  capacity: '', template_key: '',
};

function csvCell(value: unknown): string {
  const text = value === null || value === undefined ? '' : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

export default function AdminEventsPage() {
  const [rows, setRows] = useState<AdminEvent[]>([]);
  const [form, setForm] = useState<any>(empty);
  const [editing, setEditing] = useState<number | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [registrationsFor, setRegistrationsFor] = useState<AdminEvent | null>(null);
  const [registrations, setRegistrations] = useState<RegistrationPayload | null>(null);
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState('');
  const [regNotice, setRegNotice] = useState('');
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const load = async () => {
    setLoading(true); setError('');
    try { const result = await api.get<{ data: AdminEvent[] }>('/admin/events'); setRows(result.data || []); }
    catch (caught: any) { setError(caught.message || 'Unable to load events.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  const set = (key: string) => (event: any) => setForm((current: any) => ({ ...current, [key]: event.target.type === 'checkbox' ? event.target.checked : event.target.value }));
  const openCreate = () => { setEditing(null); setForm(empty); setFormOpen(true); setMessage(''); setError(''); };
  const openEdit = (item: AdminEvent) => {
    setEditing(item.id);
    setForm({
      ...item,
      start_date: item.start_date?.slice(0, 10) || '',
      end_date: item.end_date?.slice(0, 10) || '',
      start_time: item.start_time || '',
      end_time: item.end_time || '',
      banner_url: item.banner_url || '',
      price: item.price === null || item.price === undefined ? '' : String(item.price),
      currency: item.currency || 'UGX',
      capacity: item.capacity === null || item.capacity === undefined ? '' : String(item.capacity),
      template_key: item.template_key || '',
    });
    setFormOpen(true); setMessage(''); setError('');
  };
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setMessage(''); setError('');
    if (!form.title.trim() || form.title.trim().length < 2) { setError('Enter an event title of at least 2 characters.'); return; }
    if (!form.start_date) { setError('Choose a start date.'); return; }
    if (form.end_date && form.end_date < form.start_date) { setError('The end date cannot be before the start date.'); return; }
    if (form.banner_url.trim() && !/^https?:\/\//i.test(form.banner_url.trim()) && !form.banner_url.trim().startsWith('/')) { setError('Banner image URL must start with http://, https://, or /.'); return; }
    if (form.is_paid && (form.price === '' || Number(form.price) < 0 || Number.isNaN(Number(form.price)))) { setError('Enter a valid non-negative price for a paid event.'); return; }
    if (form.capacity !== '' && (!Number.isInteger(Number(form.capacity)) || Number(form.capacity) < 0)) { setError('Capacity must be a whole number of 0 or more.'); return; }
    setSaving(true);
    try {
      const payload = {
        ...form,
        title: form.title.trim(), slug: form.slug.trim(), location: form.location.trim(), banner_url: form.banner_url.trim(),
        price: form.price === '' ? null : Number(form.price),
        capacity: form.capacity === '' ? null : Number(form.capacity),
        currency: (form.currency || 'UGX').toUpperCase().trim(),
        template_key: (form.template_key || '').trim(),
      };
      if (editing) { const res = await api.put<{ ok: boolean; message?: string }>(`/admin/events/${editing}`, payload); setMessage(res?.message || 'Event updated.'); }
      else { const res = await api.post<{ ok: boolean; message?: string }>('/admin/events', payload); setMessage(res?.message || 'Event created.'); }
      setFormOpen(false); setForm(empty); setEditing(null); await load();
    } catch (caught: any) {
      setError(caught.message || 'Unable to save event.');
      if (caught?.errors) setError(Object.values(caught.errors).flat().join(' ') || caught.message);
    } finally { setSaving(false); }
  };
  const deactivate = async (item: AdminEvent) => {
    if (!window.confirm(`Deactivate "${item.title}"? This will unpublish the event but preserve its record.`)) return;
    setError(''); setMessage('');
    try { const res = await api.del<{ ok: boolean; message?: string }>(`/admin/events/${item.id}`); setMessage(res?.message || 'Event unpublished and preserved.'); await load(); }
    catch (caught: any) { setError(caught.message || 'Unable to deactivate event.'); }
  };

  const openRegistrations = async (item: AdminEvent) => {
    setRegistrationsFor(item); setRegistrations(null); setRegError(''); setRegNotice(''); setRegLoading(true);
    try {
      const result = await api.get<RegistrationPayload>(`/admin/events/${item.id}/registrations`);
      setRegistrations(result);
    } catch (caught: any) { setRegError(caught.message || 'Unable to load registrations.'); }
    finally { setRegLoading(false); }
  };
  const refreshRegistrations = async () => {
    if (!registrationsFor) return;
    setRegLoading(true); setRegError('');
    try { const result = await api.get<RegistrationPayload>(`/admin/events/${registrationsFor.id}/registrations`); setRegistrations(result); }
    catch (caught: any) { setRegError(caught.message || 'Unable to load registrations.'); }
    finally { setRegLoading(false); }
  };
  const updateRegistration = async (registration: Registration, status: string) => {
    if (status === 'cancelled' && !window.confirm(`Cancel the registration for ${registration.name}?`)) return;
    setUpdatingId(registration.id); setRegError(''); setRegNotice('');
    try {
      const res = await api.patch<{ ok: boolean; message?: string }>(`/admin/event-registrations/${registration.id}`, { status });
      setRegNotice(res?.message || 'Registration updated.');
      await refreshRegistrations();
      await load();
    } catch (caught: any) { setRegError(caught.message || 'Unable to update registration.'); }
    finally { setUpdatingId(null); }
  };
  const exportCsv = () => {
    if (!registrationsFor || !registrations?.data?.length) return;
    const header = ['ID', 'Name', 'Email', 'Phone', 'Country', 'Status', 'Notes', 'Registered At'];
    const lines = [header.join(','), ...registrations.data.map(r => [r.id, r.name, r.email, r.phone || '', r.country || '', r.status, r.notes || '', r.created_at || ''].map(csvCell).join(','))];
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `event-${registrations.event?.id || registrationsFor.id}-registrations.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const summary = useMemo(() => {
    const published = rows.filter(r => !!r.is_published).length;
    const activeRegs = rows.reduce((sum, r) => sum + Number(r.active_registrations || 0), 0);
    return { published, unpublished: rows.length - published, activeRegs };
  }, [rows]);

  return (
    <div>
      <div className="mb-7 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div><p className="section-kicker mb-2">Events Management</p><h2 className="font-display text-3xl text-midnight">Events</h2><p className="text-midnight/65 mt-2">Create, publish, and manage ministry gatherings and registrations.</p></div>
        <button onClick={openCreate} className="btn-gold self-start"><Plus size={16} />New Event</button>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <div className="bg-white border border-gold/10 shadow-card rounded-sm p-4"><p className="text-xs uppercase tracking-wider text-midnight/50">Total Events</p><p className="font-display text-2xl text-midnight mt-1">{rows.length}</p></div>
        <div className="bg-white border border-gold/10 shadow-card rounded-sm p-4"><p className="text-xs uppercase tracking-wider text-midnight/50">Published</p><p className="font-display text-2xl text-midnight mt-1">{summary.published}</p></div>
        <div className="bg-white border border-gold/10 shadow-card rounded-sm p-4"><p className="text-xs uppercase tracking-wider text-midnight/50">Unpublished</p><p className="font-display text-2xl text-midnight mt-1">{summary.unpublished}</p></div>
        <div className="bg-white border border-gold/10 shadow-card rounded-sm p-4"><p className="text-xs uppercase tracking-wider text-midnight/50">Active Registrations</p><p className="font-display text-2xl text-midnight mt-1">{summary.activeRegs}</p></div>
      </div>
      {message && <div role="status" className="mb-4 p-3 bg-green-50 border border-green-200 text-green-800 text-sm rounded-sm">{message}</div>}
      {error && <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm flex flex-wrap items-center justify-between gap-2"><span>{error}</span><button type="button" onClick={load} className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-red-300 text-xs font-semibold"><RefreshCw size={13} />Retry</button></div>}

      {formOpen && <div className="fixed inset-0 z-50 bg-midnight/45 p-3 sm:p-6 overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="event-form-title">
        <div className="max-w-4xl mx-auto my-3 sm:my-8 bg-white rounded-sm shadow-2xl border border-gold/20">
          <div className="flex items-center justify-between px-5 sm:px-8 py-5 border-b border-midnight/10"><div><p className="section-kicker mb-1">Event Details</p><h3 id="event-form-title" className="font-display text-2xl text-midnight">{editing ? 'Edit Event' : 'Create Event'}</h3></div><button type="button" onClick={() => setFormOpen(false)} className="p-2 text-midnight/60 hover:text-midnight" aria-label="Close event form"><X size={20} /></button></div>
          <form onSubmit={submit} noValidate className="p-5 sm:p-8 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <label><span className="label-premium">Event Title</span><input className="input-premium" value={form.title} onChange={set('title')} required maxLength={255} /></label>
              <label><span className="label-premium">Slug (optional)</span><input className="input-premium" value={form.slug} onChange={set('slug')} placeholder="auto-from-title" maxLength={200} /></label>
            </div>
            <label className="block"><span className="label-premium">Description</span><textarea className="input-premium min-h-[120px]" value={form.description} onChange={set('description')} maxLength={50000} /></label>
            <div className="grid sm:grid-cols-2 gap-4">
              <label><span className="label-premium">Location</span><input className="input-premium" value={form.location} onChange={set('location')} maxLength={255} /></label>
              <label><span className="label-premium">Banner Image URL</span><input className="input-premium" value={form.banner_url} onChange={set('banner_url')} placeholder="https://... or /imgs/..." maxLength={500} /></label>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <label><span className="label-premium">Start Date</span><input type="date" className="input-premium" value={form.start_date} onChange={set('start_date')} required /></label>
              <label><span className="label-premium">End Date</span><input type="date" className="input-premium" value={form.end_date} onChange={set('end_date')} /></label>
              <label><span className="label-premium">Start Time</span><input type="time" className="input-premium" value={form.start_time} onChange={set('start_time')} /></label>
              <label><span className="label-premium">End Time</span><input type="time" className="input-premium" value={form.end_time} onChange={set('end_time')} /></label>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <label><span className="label-premium">Capacity (0 = unlimited)</span><input type="number" min={0} step={1} className="input-premium" value={form.capacity} onChange={set('capacity')} placeholder="Unlimited" /></label>
              <label><span className="label-premium">Currency</span><input className="input-premium" value={form.currency} onChange={set('currency')} maxLength={10} /></label>
              <label><span className="label-premium">Registration Fee</span><input type="number" min={0} step="0.01" className="input-premium" value={form.price} onChange={set('price')} disabled={!form.is_paid} placeholder={form.is_paid ? '0.00' : 'Free event'} /></label>
            </div>
            <label className="block"><span className="label-premium">Template Key (optional)</span><input className="input-premium" value={form.template_key} onChange={set('template_key')} placeholder="e.g. conference, prayer" maxLength={100} /></label>
            <div className="flex flex-wrap gap-5 text-sm">
              <label className="flex items-center gap-2"><input type="checkbox" className="accent-[#C9A34E]" checked={form.is_published} onChange={set('is_published')} />Published</label>
              <label className="flex items-center gap-2"><input type="checkbox" className="accent-[#C9A34E]" checked={form.registration_enabled} onChange={set('registration_enabled')} />Registration enabled</label>
              <label className="flex items-center gap-2"><input type="checkbox" className="accent-[#C9A34E]" checked={form.is_featured} onChange={set('is_featured')} />Featured</label>
              <label className="flex items-center gap-2"><input type="checkbox" className="accent-[#C9A34E]" checked={form.is_paid} onChange={set('is_paid')} />Paid event</label>
            </div>
            {error && <div role="alert" className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm">{error}</div>}
            <div className="flex gap-3 pt-2"><button type="submit" disabled={saving} className="btn-gold disabled:opacity-60">{saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Event'}</button><button type="button" onClick={() => setFormOpen(false)} className="px-5 py-3 border border-midnight/15 text-sm font-semibold rounded-sm">Cancel</button></div>
          </form>
        </div>
      </div>}

      {registrationsFor && <div className="fixed inset-0 z-50 bg-midnight/45 p-3 sm:p-6 overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="registrations-title">
        <div className="max-w-5xl mx-auto my-3 sm:my-8 bg-white rounded-sm shadow-2xl border border-gold/20">
          <div className="flex items-start justify-between gap-4 px-5 sm:px-8 py-5 border-b border-midnight/10">
            <div><p className="section-kicker mb-1">Event Registrations</p><h3 id="registrations-title" className="font-display text-2xl text-midnight">{registrationsFor.title}</h3></div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={refreshRegistrations} disabled={regLoading} className="inline-flex items-center gap-1.5 px-3 py-2 border border-midnight/15 text-sm font-semibold disabled:opacity-50"><RefreshCw size={14} className={regLoading ? 'animate-spin' : ''} />Refresh</button>
              <button type="button" onClick={exportCsv} disabled={!registrations?.data?.length} className="inline-flex items-center gap-1.5 px-3 py-2 border border-midnight/15 text-sm font-semibold disabled:opacity-50"><Download size={14} />Export CSV</button>
              <button type="button" onClick={() => { setRegistrationsFor(null); setRegistrations(null); setRegError(''); setRegNotice(''); }} className="p-2 text-midnight/60 hover:text-midnight" aria-label="Close registrations"><X size={20} /></button>
            </div>
          </div>
          <div className="p-5 sm:p-8 space-y-4">
            {regNotice && <div role="status" className="p-3 bg-green-50 border border-green-200 text-green-800 text-sm rounded-sm">{regNotice}</div>}
            {regError && <div role="alert" className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm flex items-center justify-between gap-2"><span>{regError}</span><button type="button" onClick={refreshRegistrations} className="px-3 py-1.5 border border-red-300 text-xs font-semibold">Retry</button></div>}
            {registrations && <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 bg-ivory border border-gold/20 rounded-sm"><p className="text-[11px] uppercase tracking-wider text-midnight/50">Active</p><p className="font-display text-2xl text-midnight">{registrations.counts.active}</p></div>
              <div className="p-3 bg-ivory border border-gold/20 rounded-sm"><p className="text-[11px] uppercase tracking-wider text-midnight/50">Confirmed</p><p className="font-display text-2xl text-midnight">{registrations.counts.confirmed}</p></div>
              <div className="p-3 bg-ivory border border-gold/20 rounded-sm"><p className="text-[11px] uppercase tracking-wider text-midnight/50">Pending Confirmation</p><p className="font-display text-2xl text-midnight">{registrations.counts.registered}</p></div>
              <div className="p-3 bg-ivory border border-gold/20 rounded-sm"><p className="text-[11px] uppercase tracking-wider text-midnight/50">Capacity</p><p className="font-display text-2xl text-midnight">{registrations.counts.capacity && registrations.counts.capacity > 0 ? registrations.counts.capacity : 'Unlimited'}</p></div>
            </div>}
            {registrations?.event?.registration_enabled === false || registrations?.event?.registration_enabled === 0 || registrations?.event?.registration_enabled === '0' ? <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 p-3 rounded-sm">Registration is currently disabled for this event. Existing registrations are preserved below.</p> : null}
            {regLoading && !registrations ? <div role="status" className="space-y-2">{[0,1,2].map(i => <div key={i} className="h-14 bg-midnight/5 animate-pulse rounded-sm" />)}</div>
              : registrations?.data?.length ? <div className="overflow-x-auto border border-midnight/10 rounded-sm">
                <table className="w-full text-sm">
                  <thead className="bg-ivory text-left text-xs uppercase tracking-wider text-midnight/55">
                    <tr><th className="px-3 py-3">Attendee</th><th className="px-3 py-3">Contact</th><th className="px-3 py-3">Registered</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Actions</th></tr>
                  </thead>
                  <tbody>
                    {registrations.data.map(r => <tr key={r.id} className="border-t border-midnight/5 align-top">
                      <td className="px-3 py-3"><p className="font-semibold text-midnight">{r.name}</p>{r.country && <p className="text-xs text-midnight/50">{r.country}</p>}{r.notes && <p className="text-xs text-midnight/60 mt-1 whitespace-pre-line max-w-xs">{r.notes}</p>}</td>
                      <td className="px-3 py-3"><p className="text-midnight/75 break-all">{r.email}</p>{r.phone && <p className="text-xs text-midnight/50">{r.phone}</p>}</td>
                      <td className="px-3 py-3 text-midnight/60 whitespace-nowrap">{r.created_at ? formatDate(r.created_at) : '—'}</td>
                      <td className="px-3 py-3"><span className={`text-[11px] px-2 py-1 rounded-sm capitalize ${r.status === 'confirmed' ? 'bg-green-50 text-green-700' : r.status === 'cancelled' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-800'}`}>{r.status}</span></td>
                      <td className="px-3 py-3"><div className="flex flex-wrap gap-1.5">
                        {r.status !== 'confirmed' && <button type="button" disabled={updatingId === r.id} onClick={() => updateRegistration(r, 'confirmed')} className="px-2.5 py-1.5 border border-green-200 text-green-700 text-xs font-semibold hover:bg-green-50 disabled:opacity-50">Confirm</button>}
                        {r.status !== 'registered' && <button type="button" disabled={updatingId === r.id} onClick={() => updateRegistration(r, 'registered')} className="px-2.5 py-1.5 border border-midnight/15 text-xs font-semibold hover:bg-midnight/5 disabled:opacity-50">Mark Registered</button>}
                        {r.status !== 'cancelled' && <button type="button" disabled={updatingId === r.id} onClick={() => updateRegistration(r, 'cancelled')} className="px-2.5 py-1.5 border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-50 disabled:opacity-50">Cancel</button>}
                      </div></td>
                    </tr>)}
                  </tbody>
                </table>
              </div>
              : <div className="p-8 text-center bg-ivory border border-midnight/10 text-midnight/55 rounded-sm">{regLoading ? 'Loading registrations…' : 'No registrations for this event yet.'}</div>}
          </div>
        </div>
      </div>}

      <div className="grid gap-3">
        {loading ? [0, 1, 2].map(i => <div key={i} className="h-24 bg-white border border-midnight/10 animate-pulse rounded-sm" />) : rows.length ? rows.map(item => (
          <article key={item.id} className="bg-white border border-gold/10 shadow-card rounded-sm p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="w-12 h-12 shrink-0 bg-midnight text-gold flex items-center justify-center rounded-sm overflow-hidden">
              {item.banner_url ? <img src={item.banner_url} alt="" className="w-full h-full object-cover" /> : <CalendarDays size={20} />}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-lg text-midnight truncate">{item.title}</h3>
                {item.is_featured && <span className="text-[10px] uppercase tracking-wider px-2 py-1 bg-gold/15 text-gold-dark">Featured</span>}
                {item.is_paid && <span className="text-[10px] uppercase tracking-wider px-2 py-1 bg-midnight/5 text-midnight/65">{item.currency || 'UGX'} {Number(item.price || 0).toLocaleString()}</span>}
              </div>
              <p className="text-sm text-midnight/55 mt-1">{formatDate(item.start_date)}{item.location ? ` · ${item.location}` : ''}{item.capacity ? ` · Capacity ${item.capacity}` : ''}</p>
              <p className="text-xs text-midnight/50 mt-1 inline-flex items-center gap-1.5"><Users size={13} />{Number(item.active_registrations || 0)} active registration{Number(item.active_registrations || 0) === 1 ? '' : 's'}</p>
            </div>
            <div className="flex items-center justify-between sm:justify-end gap-2">
              <span className={`text-xs px-2 py-1 rounded-sm ${item.is_published ? 'bg-green-50 text-green-700' : 'bg-midnight/5 text-midnight/55'}`}>{item.is_published ? 'Published' : 'Unpublished'}</span>
              <button onClick={() => openRegistrations(item)} className="inline-flex items-center gap-1.5 px-3 py-2 border border-midnight/10 text-xs font-semibold text-midnight/75 hover:text-midnight" aria-label={`View registrations for ${item.title}`}><Users size={15} />Registrations</button>
              <button onClick={() => openEdit(item)} className="p-2.5 border border-midnight/10 text-midnight/70 hover:text-midnight" aria-label={`Edit ${item.title}`}><Edit3 size={16} /></button>
              {item.is_published && <button onClick={() => deactivate(item)} className="p-2.5 border border-red-200 text-red-700 hover:bg-red-50" aria-label={`Deactivate ${item.title}`}><Power size={16} /></button>}
            </div>
          </article>
        )) : <div className="p-10 text-center bg-white border border-midnight/10 text-midnight/55 rounded-sm">No events have been created.</div>}
      </div>
    </div>
  );
}
