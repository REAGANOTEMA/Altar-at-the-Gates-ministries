import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '@/services/api';
import { AlertCircle, Building2, CheckCircle2, ExternalLink, Globe2, Pencil, Plus, RefreshCcw, Settings, ShieldCheck, Users, X } from 'lucide-react';

type TeamMember = { id: number; name: string; email: string; status: string; role: string; role_label: string };
type Department = {
  id: number; name: string; slug: string; sort_order: number; is_active: boolean; updated_at?: string | null;
  module: { label: string; path: string; noun: string } | null;
  content_count: number | null; team: TeamMember[]; team_roles: string[]; can_manage: boolean;
};
type Office = { key: string; role: string; title: string; role_label: string; accent: string; scope: 'all' | string[]; manages_all: boolean };
type Chair = { id: number; name: string; role_name: string; role_label: string; sort_order: number; is_active: boolean };
type DepartmentsResponse = { data: Department[]; offices: Office[]; chairs: Chair[]; can_manage_all: boolean; can_manage_finance: boolean };

const officeAccents: Record<string, string> = {
  gold: 'border-gold/40 bg-gradient-to-br from-[#12233F] to-[#0C1830] text-ivory',
  midnight: 'border-gold/20 bg-gradient-to-br from-[#0E1B31] to-[#204B7A] text-ivory',
  burgundy: 'border-gold/25 bg-gradient-to-br from-[#3B1420] to-[#4A1622] text-ivory',
  emerald: 'border-gold/25 bg-gradient-to-br from-[#0B2E24] to-[#0A3A28] text-ivory',
};

type FormState = { name: string; slug: string; sort_order: number; is_active: boolean };

export default function AdminDepartmentsPage() {
  const [data, setData] = useState<DepartmentsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [form, setForm] = useState<FormState>({ name: '', slug: '', sort_order: 100, is_active: true });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try { setData(await api.get<DepartmentsResponse>('/admin/departments')); }
    catch (caught: any) { setError(caught.message || 'Unable to load departments.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', slug: '', sort_order: 100, is_active: true });
    setFormError('');
    setModalOpen(true);
  };
  const openEdit = (dept: Department) => {
    setEditing(dept);
    setForm({ name: dept.name, slug: dept.slug, sort_order: dept.sort_order, is_active: dept.is_active });
    setFormError('');
    setModalOpen(true);
  };
  const closeModal = () => { if (!saving) { setModalOpen(false); setEditing(null); setFormError(''); } };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError('');
    if (form.name.trim() === '') { setFormError('Enter a department name.'); return; }
    if (!editing && form.slug.trim() === '') { setFormError('Enter a department slug.'); return; }
    setSaving(true);
    try {
      const body = editing
        ? { name: form.name, sort_order: Number(form.sort_order) || 0, is_active: form.is_active }
        : { name: form.name, slug: form.slug, sort_order: Number(form.sort_order) || 0, is_active: form.is_active };
      const result = editing
        ? await api.put<{ message?: string }>(`/admin/departments/${editing.id}`, body)
        : await api.post<{ message?: string }>('/admin/departments', body);
      setNotice(result?.message || 'Department saved.');
      setModalOpen(false);
      setEditing(null);
      await load();
    } catch (caught: any) {
      setFormError(caught.message || 'Unable to save the department.');
    } finally {
      setSaving(false);
    }
  };

  if (loading && !data) return <div className="h-64 bg-white border border-midnight/10 animate-pulse rounded-sm" />;

  const departments = data?.data || [];
  const offices = data?.offices || [];
  const chairs = data?.chairs || [];
  const canManageAll = !!data?.can_manage_all;
  const manageableCount = departments.filter(dept => dept.can_manage).length;

  return (
    <div>
      <div className="mb-7 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <p className="section-kicker mb-2">Ministry Structure</p>
          <h2 className="font-display text-3xl text-midnight">Departments & Offices</h2>
          <p className="text-midnight/65 mt-2 max-w-2xl">Every ministry department, its team and its website module. {canManageAll ? 'Your office can manage all departments.' : manageableCount > 0 ? `Your office can manage ${manageableCount} department${manageableCount === 1 ? '' : 's'}.` : 'You have view-only access to departments.'}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={load} disabled={loading} className="inline-flex items-center gap-2 px-4 py-2.5 border border-midnight/15 bg-white text-sm font-semibold text-midnight hover:border-gold disabled:opacity-60"><RefreshCcw size={16} className={loading ? 'animate-spin' : ''} /> Refresh</button>
          {canManageAll && <button type="button" onClick={openCreate} className="btn-gold !py-2.5 !min-h-0 text-sm inline-flex items-center gap-2"><Plus size={16} /> Add Department</button>}
        </div>
      </div>

      {notice && <div role="status" className="mb-5 p-3 bg-green-50 border border-green-200 text-green-800 text-sm rounded-sm flex items-start gap-2"><CheckCircle2 size={16} className="mt-0.5 shrink-0" /><span className="flex-1">{notice}</span><button type="button" onClick={() => setNotice('')} aria-label="Dismiss"><X size={14} /></button></div>}
      {error && <div role="alert" className="mb-5 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm flex items-start gap-2"><AlertCircle size={16} className="mt-0.5 shrink-0" /><span>{error}</span></div>}

      {offices.length > 0 && (
        <section className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8" aria-label="Ministry offices">
          {offices.map(office => {
            const slugs = Array.isArray(office.scope) ? office.scope : departments.map(dept => dept.slug);
            const scoped = departments.filter(dept => slugs.includes(dept.slug));
            return (
              <article key={office.key} className={`rounded-sm border p-5 shadow-card ${officeAccents[office.accent] || officeAccents.midnight}`}>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-gold"><ShieldCheck size={12} /> Office</span>
                  <span className="text-[10px] uppercase tracking-wider text-ivory/60">{office.manages_all ? 'All departments' : `${scoped.length} department${scoped.length === 1 ? '' : 's'}`}</span>
                </div>
                <h3 className="font-display text-xl leading-tight">{office.title}</h3>
                <p className="text-xs text-ivory/65 mt-1">{office.role_label}</p>
                <div className="flex flex-wrap gap-1.5 mt-4">
                  {scoped.slice(0, 4).map(dept => <span key={dept.slug} className="px-2 py-0.5 bg-white/10 border border-white/10 text-[10px] text-ivory/80 rounded-sm">{dept.name}</span>)}
                  {scoped.length > 4 && <span className="px-2 py-0.5 text-[10px] text-ivory/60">+{scoped.length - 4} more</span>}
                </div>
              </article>
            );
          })}
        </section>
      )}

      <section aria-label="Departments">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h3 className="font-display text-xl text-midnight">All Departments <span className="text-sm font-body text-midnight/45">({departments.length})</span></h3>
        </div>
        {departments.length === 0 ? <div className="bg-white border border-gold/10 shadow-card rounded-sm p-10 text-center text-sm text-midnight/55">No departments are configured yet.</div> : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {departments.map(dept => (
              <article key={dept.id} className="bg-white border border-gold/10 shadow-card rounded-sm p-5 flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h4 className="font-display text-lg text-midnight leading-tight">{dept.name}</h4>
                    <p className="text-xs text-midnight/45 mt-0.5">Order #{dept.sort_order} · <code>{dept.slug}</code></p>
                  </div>
                  <span className={`shrink-0 px-2 py-0.5 text-[10px] uppercase tracking-wider rounded-sm ${dept.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-600'}`}>{dept.is_active ? 'Active' : 'Inactive'}</span>
                </div>

                <div className="flex items-center gap-4 mt-4 text-xs text-midnight/65">
                  <span className="inline-flex items-center gap-1.5"><Building2 size={13} /> {dept.module ? dept.module.label : 'General department'}</span>
                  {dept.content_count !== null && <span className="inline-flex items-center gap-1.5"><Globe2 size={13} /> {dept.content_count} {dept.module?.noun || 'records'}</span>}
                </div>

                <div className="mt-4">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-midnight/45 mb-1.5">Department Team</p>
                  {dept.team.length === 0 ? (
                    <p className="text-xs text-midnight/50">No accounts are assigned yet.{dept.team_roles.length > 0 ? ` Expected role: ${dept.team_roles.join(', ').replace(/_/g, ' ')}.` : ''}</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {dept.team.map((member, index) => (
                        <li key={`${member.id}-${index}`} className="flex items-center justify-between gap-2 text-xs">
                          <span className="min-w-0"><span className="font-medium text-midnight">{member.name}</span> <span className="text-midnight/45 truncate">· {member.role_label}</span></span>
                          <span className={`shrink-0 px-1.5 py-0.5 text-[9px] uppercase rounded-sm ${member.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-600'}`}>{member.status}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 mt-5 pt-4 border-t border-midnight/5">
                  {dept.module && <Link to={dept.module.path} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-midnight text-ivory text-xs font-semibold hover:bg-[#173B63] rounded-sm"><ExternalLink size={13} /> Open {dept.module.label}</Link>}
                  {dept.can_manage ? (
                    <button type="button" onClick={() => openEdit(dept)} className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-midnight/15 text-xs font-semibold text-midnight hover:border-gold rounded-sm"><Pencil size={13} /> Manage</button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-midnight/40"><Users size={12} /> View only</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {chairs.length > 0 && (
        <section className="mt-8 bg-white border border-gold/10 shadow-card rounded-sm p-5 sm:p-6" aria-label="Chair positions">
          <div className="flex items-center gap-2 mb-4"><ShieldCheck size={18} className="text-gold-dark" /><h3 className="font-display text-xl text-midnight">Chair Positions</h3></div>
          <div className="grid sm:grid-cols-3 gap-3">
            {chairs.map(chair => (
              <div key={chair.id} className="p-3 border border-midnight/10 bg-ivory/40 rounded-sm">
                <p className="text-[10px] uppercase tracking-[0.16em] text-gold-dark">{chair.role_label}</p>
                <p className="font-medium text-midnight text-sm mt-1">{chair.name}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-midnight/55 overflow-y-auto p-4" role="dialog" aria-modal="true" aria-label={editing ? 'Edit department' : 'Add department'}>
          <div className="max-w-lg mx-auto my-8 bg-white rounded-sm shadow-2xl border border-gold/15">
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-midnight/10">
              <h4 className="font-display text-xl text-midnight">{editing ? `Manage ${editing.name}` : 'Add Department'}</h4>
              <button type="button" onClick={closeModal} className="p-1.5 text-midnight/50 hover:text-midnight" aria-label="Close"><X size={18} /></button>
            </div>
            <form onSubmit={submit} className="p-6 space-y-4">
              {formError && <div role="alert" className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm">{formError}</div>}
              <div>
                <label className="label-premium" htmlFor="dept-name">Department Name</label>
                <input id="dept-name" className="input-premium" value={form.name} onChange={event => setForm(prev => ({ ...prev, name: event.target.value }))} required />
              </div>
              {!editing && (
                <div>
                  <label className="label-premium" htmlFor="dept-slug">Slug</label>
                  <input id="dept-slug" className="input-premium" value={form.slug} placeholder="e.g. youth-ministry" onChange={event => setForm(prev => ({ ...prev, slug: event.target.value }))} required />
                  <p className="mt-1 text-xs text-midnight/50">Lowercase letters, numbers and hyphens. Slugs are permanent after creation.</p>
                </div>
              )}
              <div className="grid sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="label-premium" htmlFor="dept-order">Sort Order</label>
                  <input id="dept-order" type="number" min={0} max={9999} className="input-premium" value={form.sort_order} onChange={event => setForm(prev => ({ ...prev, sort_order: Number(event.target.value) }))} />
                </div>
                <label className="flex items-center gap-2 text-sm font-medium text-midnight/85 sm:mt-6">
                  <input type="checkbox" className="accent-[#C9A34E] w-4 h-4" checked={form.is_active} onChange={event => setForm(prev => ({ ...prev, is_active: event.target.checked }))} /> Active
                </label>
              </div>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button type="button" onClick={closeModal} disabled={saving} className="px-4 py-2.5 border border-midnight/15 text-sm font-semibold text-midnight hover:border-gold">Cancel</button>
                <button type="submit" disabled={saving} className="btn-gold disabled:opacity-60 inline-flex items-center gap-2"><Settings size={15} /> {saving ? 'Saving...' : (editing ? 'Save changes' : 'Create Department')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
