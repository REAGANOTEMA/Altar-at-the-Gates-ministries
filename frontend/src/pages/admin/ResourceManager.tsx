import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { api } from '@/services/api';
import { Archive, CheckCircle2, Pencil, Plus, RefreshCcw, Search, X, AlertCircle } from 'lucide-react';

export type ResourceField = {
  key: string;
  label: string;
  type?: 'text' | 'textarea' | 'number' | 'checkbox' | 'select' | 'list' | 'datetime';
  options?: { value: string; label: string }[];
  required?: boolean;
  placeholder?: string;
  help?: string;
  full?: boolean;
  defaultValue?: any;
};

export type ResourceColumn = {
  key: string;
  label: string;
  render?: (row: any) => ReactNode;
};

export type ResourceConfig = {
  endpoint: string;
  title: string;
  description?: string;
  singular: string;
  fields: ResourceField[];
  columns: ResourceColumn[];
  labelField: string;
  createLabel?: string;
  deactivateLabel?: string;
  canCreate?: boolean;
  canDeactivate?: boolean;
  canHardDelete?: boolean;
  reorderEndpoint?: string;
  transformLoad?: (row: any) => Record<string, any>;
  transformSave?: (values: Record<string, any>) => Record<string, any>;
  onChanged?: () => void;
};

function parseListValue(value: any): string {
  if (Array.isArray(value)) return value.join('\n');
  if (typeof value === 'string' && value.trim() !== '') {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed.join('\n');
    } catch { /* legacy plain text is edited line by line */ }
    return value;
  }
  return '';
}

function initialValues(fields: ResourceField[]): Record<string, any> {
  const values: Record<string, any> = {};
  for (const field of fields) {
    const type = field.type || 'text';
    if (field.defaultValue !== undefined) values[field.key] = field.defaultValue;
    else if (type === 'checkbox') values[field.key] = false;
    else if (type === 'select') values[field.key] = field.options?.[0]?.value ?? '';
    else if (type === 'number') values[field.key] = 0;
    else values[field.key] = '';
  }
  return values;
}

function rowToValues(row: any, fields: ResourceField[], transformLoad?: (row: any) => Record<string, any>): Record<string, any> {
  if (transformLoad) {
    const loaded = transformLoad(row) || {};
    const merged = initialValues(fields);
    for (const key of Object.keys(merged)) if (key in loaded) merged[key] = loaded[key];
    return merged;
  }
  const values: Record<string, any> = {};
  for (const field of fields) {
    const type = field.type || 'text';
    const raw = row[field.key];
    if (type === 'checkbox') values[field.key] = !!Number(raw);
    else if (type === 'list') values[field.key] = parseListValue(raw);
    else if (type === 'datetime') values[field.key] = raw ? String(raw).replace(' ', 'T').slice(0, 16) : '';
    else if (type === 'number') values[field.key] = raw === null || typeof raw === 'undefined' ? 0 : Number(raw);
    else values[field.key] = raw === null || typeof raw === 'undefined' ? '' : String(raw);
  }
  return values;
}

function valuesToPayload(values: Record<string, any>, fields: ResourceField[]): Record<string, any> {
  const payload: Record<string, any> = {};
  for (const field of fields) {
    const type = field.type || 'text';
    const raw = values[field.key];
    if (type === 'checkbox') payload[field.key] = !!raw;
    else if (type === 'number') payload[field.key] = raw === '' || raw === null || typeof raw === 'undefined' ? '' : Number(raw);
    else if (type === 'list') payload[field.key] = String(raw || '').split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    else if (type === 'datetime') payload[field.key] = raw ? String(raw).replace('T', ' ') : '';
    else payload[field.key] = raw ?? '';
  }
  return payload;
}

export default function ResourceManager({ config, headerExtra }: { config: ResourceConfig; headerExtra?: ReactNode }) {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [values, setValues] = useState<Record<string, any>>({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get<Record<string, any>>(config.endpoint);
      const list = Array.isArray(response) ? response : (response.data || response.items || response.rows || []);
      setRows(Array.isArray(list) ? list : []);
    } catch (caught: any) {
      setError(caught.message || 'Unable to load records.');
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [config.endpoint]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter(row => Object.values(row).some(value => String(value ?? '').toLowerCase().includes(needle)));
  }, [rows, query]);

  const openCreate = () => {
    setEditing(null);
    setValues(initialValues(config.fields));
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (row: any) => {
    setEditing(row);
    setValues(rowToValues(row, config.fields, config.transformLoad));
    setFormError('');
    setFormOpen(true);
  };

  const closeForm = () => {
    if (saving) return;
    setFormOpen(false);
    setEditing(null);
    setFormError('');
  };

  const setField = (key: string, value: any) => setValues(prev => ({ ...prev, [key]: value }));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError('');
    for (const field of config.fields) {
      const type = field.type || 'text';
      if (!field.required || type === 'checkbox') continue;
      if (String(values[field.key] ?? '').trim() === '') {
        setFormError(`${field.label} is required.`);
        return;
      }
    }
    const payload = valuesToPayload(values, config.fields);
    const body = config.transformSave ? config.transformSave(payload) : payload;
    setSaving(true);
    try {
      const result = editing
        ? await api.put<{ message?: string }>(`${config.endpoint}/${editing.id}`, body)
        : await api.post<{ message?: string }>(config.endpoint, body);
      setNotice(result?.message || `${config.singular} saved.`);
      setFormOpen(false);
      setEditing(null);
      await load();
      config.onChanged?.();
    } catch (caught: any) {
      setFormError(caught.message || `Unable to save this ${config.singular.toLowerCase()}.`);
    } finally {
      setSaving(false);
    }
  };

  const deactivate = async (row: any) => {
    setBusyId(Number(row.id));
    setError('');
    try {
      const result = await api.del<{ message?: string }>(`${config.endpoint}/${row.id}`);
      setNotice(result?.message || `${config.singular} deactivated. The record was preserved.`);
      setConfirmId(null);
      await load();
      config.onChanged?.();
    } catch (caught: any) {
      setError(caught.message || `Unable to deactivate this ${config.singular.toLowerCase()}.`);
    } finally {
      setBusyId(null);
    }
  };

  const canCreate = config.canCreate !== false;
  const canDeactivate = config.canDeactivate !== false;
  const canHardDelete = !!config.canHardDelete;

  const reorder = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= rows.length) return;
    const next = [...rows];
    [next[index], next[target]] = [next[target], next[index]];
    setRows(next);
    setBusyId(-1); setError('');
    try {
      const result = await api.post<{ message?: string }>(config.reorderEndpoint || `${config.endpoint}/reorder`, { order: next.map(row => Number(row.id)) });
      setNotice(result?.message || 'Order updated.');
      await load();
      config.onChanged?.();
    } catch (caught: any) {
      setError(caught.message || 'Unable to reorder these records.');
      await load();
    } finally { setBusyId(null); }
  };

  const hardDelete = async (row: any) => {
    if (!canHardDelete) return;
    if (!window.confirm(`Permanently delete "${row[config.labelField] || config.singular}"? This cannot be undone.`)) return;
    setBusyId(Number(row.id)); setError(''); setNotice('');
    try {
      const result = await api.del<{ message?: string }>(`${config.endpoint}/${row.id}?hard=1`);
      setNotice(result?.message || `${config.singular} deleted permanently.`);
      await load();
      config.onChanged?.();
    } catch (caught: any) {
      setError(caught.message || `Unable to delete this ${config.singular.toLowerCase()}.`);
    } finally { setBusyId(null); }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-5">
        <div>
          <h3 className="font-display text-2xl text-midnight">{config.title}</h3>
          {config.description && <p className="text-midnight/60 text-sm mt-1 max-w-2xl">{config.description}</p>}
          {headerExtra}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-midnight/40" />
            <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search records" aria-label={`Search ${config.title}`} className="input-premium !py-2 !pl-9 !pr-3 !min-h-0 w-44 sm:w-56 text-sm" />
          </div>
          <button type="button" onClick={load} disabled={loading} className="inline-flex items-center gap-2 px-3 py-2 border border-midnight/15 bg-white text-sm font-semibold text-midnight hover:border-gold disabled:opacity-60" aria-label="Refresh list">
            <RefreshCcw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
          {canCreate && <button type="button" onClick={openCreate} className="btn-gold !py-2 !px-4 !min-h-0 text-sm inline-flex items-center gap-2"><Plus size={16} /> {config.createLabel || `Add ${config.singular}`}</button>}
        </div>
      </div>

      {notice && <div role="status" className="mb-4 p-3 bg-green-50 border border-green-200 text-green-800 text-sm rounded-sm flex items-start gap-2"><CheckCircle2 size={16} className="mt-0.5 shrink-0" /><span className="flex-1">{notice}</span><button type="button" onClick={() => setNotice('')} aria-label="Dismiss message"><X size={14} /></button></div>}
      {error && <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm flex items-start gap-2"><AlertCircle size={16} className="mt-0.5 shrink-0" /><span className="flex-1">{error}</span></div>}

      {loading && rows.length === 0 ? <div className="h-40 bg-white border border-midnight/10 animate-pulse rounded-sm" /> : (
        <div className="bg-white border border-gold/10 shadow-card rounded-sm overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-10 text-center text-sm text-midnight/55">{query ? 'No records match this search.' : 'No records yet.'}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[640px]">
                <thead>
                  <tr className="bg-ivory/70 border-b border-midnight/10 text-left text-xs uppercase tracking-wider text-midnight/55">
                    {config.columns.map(column => <th key={column.key} className="px-4 py-3 font-semibold">{column.label}</th>)}
                    <th className="px-4 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(row => (
                    <tr key={row.id} className="border-b border-midnight/5 hover:bg-ivory/40 align-top">
                      {config.columns.map(column => (
                        <td key={column.key} className="px-4 py-3 text-midnight/85">
                          {column.render ? column.render(row) : <span className="line-clamp-2 break-words">{String(row[column.key] ?? '—')}</span>}
                        </td>
                      ))}
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          {config.reorderEndpoint && (
                            <span className="inline-flex items-center gap-1">
                              <button type="button" onClick={() => reorder(filtered.indexOf(row), -1)} disabled={filtered.indexOf(row) === 0 || busyId === -1 || !!query.trim()} className="px-2 py-1.5 border border-midnight/15 text-xs font-semibold text-midnight hover:border-gold disabled:opacity-35" aria-label={`Move ${row[config.labelField] || 'record'} up`}>↑</button>
                              <button type="button" onClick={() => reorder(filtered.indexOf(row), 1)} disabled={filtered.indexOf(row) === filtered.length - 1 || busyId === -1 || !!query.trim()} className="px-2 py-1.5 border border-midnight/15 text-xs font-semibold text-midnight hover:border-gold disabled:opacity-35" aria-label={`Move ${row[config.labelField] || 'record'} down`}>↓</button>
                            </span>
                          )}
                          <button type="button" onClick={() => openEdit(row)} className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-midnight/15 text-xs font-semibold text-midnight hover:border-gold"><Pencil size={13} /> Edit</button>
                          {canHardDelete && (
                            <button type="button" onClick={() => hardDelete(row)} disabled={busyId === Number(row.id)} className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-red-300 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"><Archive size={13} /> Delete</button>
                          )}
                          {canDeactivate && (confirmId === Number(row.id) ? (
                            <span className="inline-flex items-center gap-1">
                              <button type="button" onClick={() => deactivate(row)} disabled={busyId === Number(row.id)} className="px-2.5 py-1.5 bg-red-600 text-white text-xs font-semibold disabled:opacity-60">{busyId === Number(row.id) ? 'Working...' : 'Confirm'}</button>
                              <button type="button" onClick={() => setConfirmId(null)} className="px-2 py-1.5 border border-midnight/15 text-xs">Cancel</button>
                            </span>
                          ) : (
                            <button type="button" onClick={() => setConfirmId(Number(row.id))} className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-50"><Archive size={13} /> {config.deactivateLabel || 'Deactivate'}</button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {formOpen && (
        <div className="fixed inset-0 z-50 bg-midnight/55 overflow-y-auto p-4" role="dialog" aria-modal="true" aria-label={`${editing ? 'Edit' : 'Add'} ${config.singular}`}>
          <div className="max-w-2xl mx-auto my-6 bg-white rounded-sm shadow-2xl border border-gold/15">
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-midnight/10">
              <h4 className="font-display text-xl text-midnight">{editing ? `Edit ${config.singular}` : (config.createLabel || `Add ${config.singular}`)}</h4>
              <button type="button" onClick={closeForm} className="p-1.5 text-midnight/50 hover:text-midnight" aria-label="Close form"><X size={18} /></button>
            </div>
            <form onSubmit={submit} className="p-6 space-y-4">
              {formError && <div role="alert" className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm">{formError}</div>}
              <div className="grid sm:grid-cols-2 gap-4">
                {config.fields.map(field => {
                  const type = field.type || 'text';
                  const id = `field-${config.endpoint.replace(/[^a-z0-9]/gi, '-')}-${field.key}`;
                  const value = values[field.key];
                  return (
                    <div key={field.key} className={field.full || type === 'textarea' || type === 'list' ? 'sm:col-span-2' : ''}>
                      {type === 'checkbox' ? (
                        <label htmlFor={id} className="flex items-center gap-2 text-sm font-medium text-midnight/85 mt-6">
                          <input id={id} type="checkbox" className="accent-[#C9A34E] w-4 h-4" checked={!!value} onChange={event => setField(field.key, event.target.checked)} /> {field.label}
                        </label>
                      ) : (
                        <>
                          <label htmlFor={id} className="label-premium">{field.label}{field.required && <span className="text-red-600"> *</span>}</label>
                          {type === 'textarea' ? (
                            <textarea id={id} className="input-premium min-h-[110px]" value={value ?? ''} placeholder={field.placeholder} onChange={event => setField(field.key, event.target.value)} />
                          ) : type === 'list' ? (
                            <textarea id={id} className="input-premium min-h-[100px]" value={value ?? ''} placeholder={field.placeholder || 'One item per line'} onChange={event => setField(field.key, event.target.value)} />
                          ) : type === 'select' ? (
                            <select id={id} className="input-premium !py-2" value={value ?? ''} onChange={event => setField(field.key, event.target.value)}>
                              {(field.options || []).map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
                            </select>
                          ) : type === 'number' ? (
                            <input id={id} type="number" className="input-premium" value={value ?? 0} placeholder={field.placeholder} onChange={event => setField(field.key, event.target.value)} />
                          ) : type === 'datetime' ? (
                            <input id={id} type="datetime-local" className="input-premium" value={value ?? ''} onChange={event => setField(field.key, event.target.value)} />
                          ) : (
                            <input id={id} type="text" className="input-premium" value={value ?? ''} placeholder={field.placeholder} onChange={event => setField(field.key, event.target.value)} />
                          )}
                          {field.help && <p className="mt-1 text-xs text-midnight/50">{field.help}</p>}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button type="button" onClick={closeForm} disabled={saving} className="px-4 py-2.5 border border-midnight/15 text-sm font-semibold text-midnight hover:border-gold">Cancel</button>
                <button type="submit" disabled={saving} className="btn-gold disabled:opacity-60">{saving ? 'Saving...' : (editing ? 'Save changes' : `Create ${config.singular}`)}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
