import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '@/services/api';
import { formatDate } from '@/utilities/format';
import ResourceManager from './ResourceManager';
import type { ResourceConfig, ResourceField } from './ResourceManager';
import {
  AlertCircle, CheckCircle2, Compass, Copy, FileText, Flag, FolderOpen, Globe2, Image as ImageIcon, Map,
  Megaphone, Quote, RefreshCcw, Save, Settings, Trash2, Upload, Users,
} from 'lucide-react';

type TabKey = 'profile' | 'hero-slides' | 'national-gates' | 'international-gates' | 'missions' | 'leadership' | 'testimonies' | 'announcements' | 'media';

const TABS: { key: TabKey; label: string; icon: any }[] = [
  { key: 'profile', label: 'Ministry Profile', icon: Settings },
  { key: 'hero-slides', label: 'Hero Slides', icon: ImageIcon },
  { key: 'national-gates', label: 'National Gates', icon: Flag },
  { key: 'international-gates', label: 'International Gates', icon: Compass },
  { key: 'missions', label: 'Missions', icon: Map },
  { key: 'leadership', label: 'Leadership', icon: Users },
  { key: 'testimonies', label: 'Testimonies', icon: Quote },
  { key: 'announcements', label: 'Announcements', icon: Megaphone },
  { key: 'media', label: 'Media Library', icon: FolderOpen },
];

const toneClasses: Record<string, string> = {
  green: 'bg-green-100 text-green-800',
  gold: 'bg-gold/15 text-gold-dark',
  gray: 'bg-gray-200 text-gray-600',
  red: 'bg-red-100 text-red-700',
  blue: 'bg-blue-100 text-blue-800',
};

function Badge({ label, tone = 'green' }: { label: string; tone?: string }) {
  return <span className={`inline-block px-2 py-0.5 text-[11px] font-medium capitalize rounded-sm whitespace-nowrap ${toneClasses[tone] || toneClasses.gray}`}>{label}</span>;
}

const activeBadge = (value: any, on = 'Active', off = 'Inactive') => Number(value) ? <Badge label={on} tone="green" /> : <Badge label={off} tone="gray" />;

const gateFields = (international: boolean): ResourceField[] => {
  const fields: ResourceField[] = [
    { key: 'name', label: 'Gate Name', required: true, placeholder: international ? 'e.g. Egypt Gate' : 'e.g. Kampala Gate' },
    { key: 'slug', label: 'URL Slug', help: 'Leave blank to generate from the name. Existing slugs are kept unique.' },
    { key: 'country', label: 'Country', placeholder: 'e.g. Egypt' },
    { key: 'location', label: 'Location', placeholder: 'City / region' },
    { key: 'leader_name', label: 'Gate Leader' },
    { key: 'focus', label: 'Focus', placeholder: 'e.g. Apostolic alignment' },
    { key: 'scripture_ref', label: 'Scripture Reference', placeholder: 'e.g. Isaiah 19:19' },
    { key: 'scripture_text', label: 'Scripture Text', type: 'textarea' },
    { key: 'spiritual_significance', label: 'Spiritual Significance', type: 'textarea' },
    { key: 'description', label: 'Description', type: 'textarea' },
    { key: 'activities', label: 'Activities', type: 'list', placeholder: 'One activity per line' },
    { key: 'image_url', label: 'Image URL', placeholder: 'https://... or /imgs/...' },
    { key: 'sort_order', label: 'Sort Order', type: 'number', defaultValue: 0 },
    { key: 'is_active', label: 'Active on the public website', type: 'checkbox', defaultValue: true },
  ];
  if (!international) return fields.filter(field => !['country', 'focus'].includes(field.key));
  return fields;
};

const gateColumns: ResourceConfig['columns'] = [
  { key: 'name', label: 'Gate', render: row => <div><p className="font-semibold text-midnight">{row.name}</p><p className="text-xs text-midnight/50">{(row as any).location || (row as any).country || '—'}</p></div> },
  { key: 'leader_name', label: 'Leader', render: row => row.leader_name || '—' },
  { key: 'scripture_ref', label: 'Scripture', render: row => row.scripture_ref || '—' },
  { key: 'sort_order', label: 'Order', render: row => row.sort_order },
  { key: 'is_active', label: 'Status', render: row => activeBadge(row.is_active) },
];

const gateConfig = (type: 'national' | 'international'): ResourceConfig => ({
  endpoint: `/admin/gates/${type}`,
  title: type === 'national' ? 'National Gates' : 'International Gates',
  description: type === 'national'
    ? 'Manage the national gates shown on the public National Gates page.'
    : 'Manage the international gates, their countries and focus areas.',
  singular: type === 'national' ? 'National Gate' : 'International Gate',
  fields: gateFields(type === 'international'),
  columns: gateColumns,
  labelField: 'name',
  deactivateLabel: 'Deactivate',
});

const heroSlidesConfig: ResourceConfig = {
  endpoint: '/admin/hero-slides',
  title: 'Hero Slides',
  description: 'Control the homepage hero carousel: images or video, captions and calls to action.',
  singular: 'Hero Slide',
  labelField: 'title',
  deactivateLabel: 'Deactivate',
  reorderEndpoint: '/admin/hero-slides/reorder',
  canHardDelete: true,
  fields: [
    { key: 'title', label: 'Slide Title', required: true },
    { key: 'media_type', label: 'Media Type', type: 'select', options: [{ value: 'image', label: 'Image' }, { value: 'video', label: 'Video' }] },
    { key: 'media_url', label: 'Media URL', placeholder: 'https://... or /imgs/...' },
    { key: 'fallback_image_url', label: 'Fallback / Poster Image URL', placeholder: 'Shown while video loads or if it fails' },
    { key: 'focal_point', label: 'Image Focal Point', type: 'select', defaultValue: 'center', help: 'Keeps the important part of the image visible on phones.', options: [
      { value: 'center', label: 'Center' }, { value: 'top', label: 'Top' }, { value: 'bottom', label: 'Bottom' },
      { value: 'left', label: 'Left' }, { value: 'right', label: 'Right' },
      { value: 'top-left', label: 'Top left' }, { value: 'top-right', label: 'Top right' },
      { value: 'bottom-left', label: 'Bottom left' }, { value: 'bottom-right', label: 'Bottom right' },
    ] },
    { key: 'overlay_strength', label: 'Text Overlay Strength', type: 'select', defaultValue: 'balanced', options: [
      { value: 'light', label: 'Light (brighter image)' }, { value: 'balanced', label: 'Balanced' }, { value: 'strong', label: 'Strong (best text contrast)' },
    ] },
    { key: 'subtitle', label: 'Subtitle', type: 'textarea' },
    { key: 'cta_primary_label', label: 'Primary Button Label', placeholder: 'e.g. Plan a Visit' },
    { key: 'cta_primary_link', label: 'Primary Button Link', placeholder: 'e.g. /contact' },
    { key: 'cta_secondary_label', label: 'Secondary Button Label' },
    { key: 'cta_secondary_link', label: 'Secondary Button Link' },
    { key: 'duration_ms', label: 'Duration (ms)', type: 'number', defaultValue: 6500 },
    { key: 'sort_order', label: 'Sort Order', type: 'number', defaultValue: 0 },
    { key: 'is_active', label: 'Active on the homepage', type: 'checkbox', defaultValue: true },
  ],
  columns: [
    { key: 'title', label: 'Slide', render: row => <div><p className="font-semibold text-midnight">{row.title}</p><p className="text-xs text-midnight/50 line-clamp-1">{row.subtitle || '—'}</p></div> },
    { key: 'media_type', label: 'Media', render: row => <Badge label={row.media_type || 'image'} tone="gold" /> },
    { key: 'sort_order', label: 'Order', render: row => row.sort_order },
    { key: 'is_active', label: 'Status', render: row => activeBadge(row.is_active) },
  ],
};

const missionsConfig: ResourceConfig = {
  endpoint: '/admin/missions',
  title: 'Missions',
  description: 'Publish mission outreaches, their locations, highlights and galleries.',
  singular: 'Mission',
  labelField: 'title',
  deactivateLabel: 'Unpublish',
  fields: [
    { key: 'title', label: 'Mission Title', required: true },
    { key: 'slug', label: 'URL Slug', help: 'Leave blank to generate from the title.' },
    { key: 'location', label: 'Location' },
    { key: 'gate', label: 'Gate / Region' },
    { key: 'date_label', label: 'Date Label', placeholder: 'e.g. March 2027' },
    { key: 'start_date', label: 'Start Date', placeholder: 'YYYY-MM-DD' },
    { key: 'lead_minister', label: 'Lead Minister' },
    { key: 'description', label: 'Description', type: 'textarea' },
    { key: 'highlights', label: 'Highlights', type: 'list', placeholder: 'One highlight per line' },
    { key: 'cover_image_url', label: 'Cover Image URL' },
    { key: 'gallery', label: 'Gallery Image URLs', type: 'list', placeholder: 'One image URL per line' },
    { key: 'is_published', label: 'Published on the public website', type: 'checkbox', defaultValue: true },
  ],
  columns: [
    { key: 'title', label: 'Mission', render: row => <div><p className="font-semibold text-midnight">{row.title}</p><p className="text-xs text-midnight/50">{row.location || '—'}{row.date_label ? ` · ${row.date_label}` : ''}</p></div> },
    { key: 'gate', label: 'Gate', render: row => row.gate || '—' },
    { key: 'start_date', label: 'Start Date', render: row => row.start_date || '—' },
    { key: 'is_published', label: 'Status', render: row => activeBadge(row.is_published, 'Published', 'Unpublished') },
  ],
};

const leadershipConfig: ResourceConfig = {
  endpoint: '/admin/leadership',
  title: 'Leadership Profiles',
  description: 'Manage the leaders, directors and chairpersons shown on the public Leadership page.',
  singular: 'Leadership Profile',
  labelField: 'name',
  deactivateLabel: 'Unpublish',
  fields: [
    { key: 'name', label: 'Full Name', required: true },
    { key: 'title', label: 'Title / Position', placeholder: 'e.g. Chairman, Board of Directors' },
    { key: 'role_category', label: 'Category', type: 'select', options: [
      { value: 'executive', label: 'Executive' }, { value: 'board', label: 'Board' },
      { value: 'national_gate', label: 'National Gate' }, { value: 'international_gate', label: 'International Gate' },
      { value: 'staff', label: 'Staff' }, { value: 'other', label: 'Other' },
    ] },
    { key: 'bio', label: 'Biography', type: 'textarea' },
    { key: 'photo_url', label: 'Photo URL' },
    { key: 'sort_order', label: 'Sort Order', type: 'number', defaultValue: 0 },
    { key: 'is_published', label: 'Published on the public website', type: 'checkbox', defaultValue: true },
  ],
  columns: [
    { key: 'name', label: 'Leader', render: row => <div><p className="font-semibold text-midnight">{row.name}</p><p className="text-xs text-midnight/50">{row.title || '—'}</p></div> },
    { key: 'role_category', label: 'Category', render: row => <Badge label={String(row.role_category || 'other').replace(/_/g, ' ')} tone="gold" /> },
    { key: 'sort_order', label: 'Order', render: row => row.sort_order },
    { key: 'is_published', label: 'Status', render: row => activeBadge(row.is_published, 'Published', 'Unpublished') },
  ],
};

const testimoniesConfig: ResourceConfig = {
  endpoint: '/admin/testimonies',
  title: 'Testimonies',
  description: 'Approve, feature or reject testimony submissions. Rejected records are preserved, never deleted.',
  singular: 'Testimony',
  labelField: 'name',
  deactivateLabel: 'Reject',
  fields: [
    { key: 'name', label: 'Testifier Name', required: true },
    { key: 'location', label: 'Location' },
    { key: 'status', label: 'Status', type: 'select', options: [{ value: 'approved', label: 'Approved (public)' }, { value: 'pending', label: 'Pending' }, { value: 'rejected', label: 'Rejected' }] },
    { key: 'content', label: 'Testimony', type: 'textarea', required: true },
    { key: 'is_featured', label: 'Feature this testimony', type: 'checkbox' },
  ],
  columns: [
    { key: 'name', label: 'Testifier', render: row => <div><p className="font-semibold text-midnight">{row.name}</p><p className="text-xs text-midnight/50">{row.location || '—'}</p></div> },
    { key: 'content', label: 'Testimony', render: row => <span className="line-clamp-2 text-midnight/70">{row.content}</span> },
    { key: 'status', label: 'Status', render: row => <Badge label={row.status} tone={row.status === 'approved' ? 'green' : row.status === 'rejected' ? 'red' : 'gold'} /> },
    { key: 'is_featured', label: 'Featured', render: row => Number(row.is_featured) ? <Badge label="Featured" tone="gold" /> : '—' },
    { key: 'created_at', label: 'Submitted', render: row => row.created_at ? formatDate(row.created_at) : '—' },
  ],
};

const announcementsConfig: ResourceConfig = {
  endpoint: '/admin/announcements',
  title: 'Announcements',
  description: 'Publish ministry announcements. Unpublishing keeps the record intact.',
  singular: 'Announcement',
  labelField: 'title',
  deactivateLabel: 'Unpublish',
  fields: [
    { key: 'title', label: 'Title', required: true },
    { key: 'category', label: 'Category', defaultValue: 'announcement', placeholder: 'announcement, event, ministry' },
    { key: 'link', label: 'Link', placeholder: 'Optional e.g. /events' },
    { key: 'published_at', label: 'Publish Date & Time', type: 'datetime', help: 'Leave blank to publish now.' },
    { key: 'body', label: 'Announcement', type: 'textarea' },
    { key: 'is_important', label: 'Mark as important', type: 'checkbox' },
    { key: 'is_published', label: 'Published on the public website', type: 'checkbox', defaultValue: true },
  ],
  columns: [
    { key: 'title', label: 'Announcement', render: row => <div><p className="font-semibold text-midnight">{row.title}</p><p className="text-xs text-midnight/50 line-clamp-1">{row.body || '—'}</p></div> },
    { key: 'category', label: 'Category', render: row => <Badge label={row.category || 'announcement'} tone="gold" /> },
    { key: 'is_important', label: 'Important', render: row => Number(row.is_important) ? <Badge label="Important" tone="red" /> : '—' },
    { key: 'published_at', label: 'Publish Date', render: row => row.published_at ? formatDate(row.published_at) : '—' },
    { key: 'is_published', label: 'Status', render: row => activeBadge(row.is_published, 'Published', 'Unpublished') },
  ],
};

const profileFields: { key: string; label: string; type?: 'textarea' | 'text'; placeholder?: string }[] = [
  { key: 'ministry_name', label: 'Ministry Name' },
  { key: 'tagline', label: 'Tagline', type: 'textarea' },
  { key: 'email', label: 'Contact Email', placeholder: 'info@example.org' },
  { key: 'phone_primary', label: 'Primary Phone' },
  { key: 'phone_secondary', label: 'Secondary Phone' },
  { key: 'address', label: 'Postal Address' },
  { key: 'headquarters', label: 'Headquarters' },
  { key: 'verse_ref', label: 'Theme Verse Reference', placeholder: 'e.g. Isaiah 19:19' },
  { key: 'verse_text', label: 'Theme Verse Text', type: 'textarea' },
  { key: 'youtube_url', label: 'YouTube URL' },
  { key: 'facebook_url', label: 'Facebook URL' },
  { key: 'instagram_url', label: 'Instagram URL' },
  { key: 'x_url', label: 'X (Twitter) URL' },
  { key: 'giving_title', label: 'Giving Section Title', placeholder: 'e.g. Partner With the Ministry' },
  { key: 'giving_instructions', label: 'Giving Instructions', type: 'textarea', placeholder: 'Explain how partners can give or request giving details.' },
];

function ProfileSettings() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get<{ settings: Record<string, string> }>('/admin/settings');
      const next: Record<string, string> = {};
      for (const field of profileFields) next[field.key] = String((response.settings || {})[field.key] ?? '');
      setSettings(next);
    } catch (caught: any) {
      setError(caught.message || 'Unable to load ministry settings.');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const response = await api.post<{ settings?: Record<string, string> }>('/admin/settings', { settings });
      if (response.settings) {
        const next: Record<string, string> = {};
        for (const field of profileFields) next[field.key] = String(response.settings[field.key] ?? '');
        setSettings(next);
      }
      setMessage('Ministry profile saved. The public website now uses these details.');
    } catch (caught: any) {
      setError(caught.message || 'Unable to save ministry settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="h-64 bg-white border border-midnight/10 animate-pulse rounded-sm" />;

  return (
    <div className="max-w-4xl">
      {message && <div role="status" className="mb-4 p-3 bg-green-50 border border-green-200 text-green-800 text-sm rounded-sm flex items-start gap-2"><CheckCircle2 size={16} className="mt-0.5 shrink-0" /><span>{message}</span></div>}
      {error && <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm flex items-start gap-2"><AlertCircle size={16} className="mt-0.5 shrink-0" /><span>{error}</span></div>}
      <form onSubmit={save} className="bg-white border border-gold/10 shadow-card rounded-sm p-6 sm:p-8 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          {profileFields.map(field => (
            <div key={field.key} className={field.type === 'textarea' ? 'sm:col-span-2' : ''}>
              <label className="label-premium" htmlFor={`profile-${field.key}`}>{field.label}</label>
              {field.type === 'textarea' ? (
                <textarea id={`profile-${field.key}`} className="input-premium min-h-[90px]" value={settings[field.key] || ''} placeholder={field.placeholder} onChange={event => setSettings(prev => ({ ...prev, [field.key]: event.target.value }))} />
              ) : (
                <input id={`profile-${field.key}`} className="input-premium" value={settings[field.key] || ''} placeholder={field.placeholder} onChange={event => setSettings(prev => ({ ...prev, [field.key]: event.target.value }))} />
              )}
            </div>
          ))}
        </div>
        <button type="submit" disabled={saving} className="btn-gold disabled:opacity-60 inline-flex items-center gap-2"><Save size={16} /> {saving ? 'Saving...' : 'Save Ministry Profile'}</button>
      </form>
    </div>
  );
}

type MediaItem = {
  id: number; title: string; file_name: string; file_url: string; mime_type?: string | null;
  file_size?: number | null; media_type: string; alt_text?: string | null; category?: string | null; created_at?: string | null;
};

function MediaLibrary({ onLibraryChanged }: { onLibraryChanged: () => void }) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [form, setForm] = useState({ title: '', alt_text: '', category: '', file_url: '' });
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get<{ data: MediaItem[] }>('/admin/media');
      setItems(response.data || []);
    } catch (caught: any) {
      setError(caught.message || 'Unable to load the media library.');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setNotice('');
    if (!file && !form.file_url.trim()) {
      setError('Choose a file to upload or enter a media URL.');
      return;
    }
    setSaving(true);
    try {
      if (file) {
        const data = new FormData();
        data.append('file', file);
        data.append('title', form.title);
        data.append('alt_text', form.alt_text);
        data.append('category', form.category);
        const response = await api.post<{ message?: string }>('/admin/media', data);
        setNotice(response.message || 'Media uploaded to the library.');
      } else {
        const response = await api.post<{ message?: string }>('/admin/media', { ...form });
        setNotice(response.message || 'Media added to the library.');
      }
      setFile(null);
      setForm({ title: '', alt_text: '', category: '', file_url: '' });
      const input = document.getElementById('media-file-input') as HTMLInputElement | null;
      if (input) input.value = '';
      await load();
      onLibraryChanged();
    } catch (caught: any) {
      setError(caught.message || 'Unable to save the media item.');
    } finally {
      setSaving(false);
    }
  };

  const copyUrl = async (item: MediaItem) => {
    try {
      await navigator.clipboard.writeText(item.file_url);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(current => current === item.id ? null : current), 1600);
    } catch { setError('Copy failed. Select and copy the URL manually.'); }
  };

  const removeItem = async (item: MediaItem) => {
    if (!window.confirm(`Delete "${item.title}" from the media library? This cannot be undone.`)) return;
    setError(''); setNotice('');
    try {
      const response = await api.del<{ message?: string }>(`/admin/media/${item.id}`);
      setNotice(response?.message || 'Media item deleted.');
      await load();
      onLibraryChanged();
    } catch (caught: any) {
      setError(caught.message || 'Unable to delete this media item.');
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="bg-white border border-gold/10 shadow-card rounded-sm p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div><h3 className="font-display text-xl text-midnight">Add Media</h3><p className="text-sm text-midnight/55 mt-1">Upload an image or PDF (max 10MB), or register an external media URL.</p></div>
          <Upload size={20} className="text-gold-dark" />
        </div>
        {notice && <div role="status" className="mb-4 p-3 bg-green-50 border border-green-200 text-green-800 text-sm rounded-sm">{notice}</div>}
        {error && <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm">{error}</div>}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="label-premium" htmlFor="media-file-input">Upload File (JPG, PNG, WebP, GIF or PDF)</label>
            <input id="media-file-input" type="file" accept="image/jpeg,image/png,image/webp,image/gif,application/pdf" onChange={event => setFile(event.target.files?.[0] || null)} className="block w-full text-sm text-midnight/70 file:mr-3 file:px-4 file:py-2 file:border-0 file:bg-midnight file:text-ivory file:text-sm file:font-semibold" />
          </div>
          <div><label className="label-premium" htmlFor="media-title">Title</label><input id="media-title" className="input-premium" value={form.title} placeholder="Defaults to the file name" onChange={event => setForm(prev => ({ ...prev, title: event.target.value }))} /></div>
          <div><label className="label-premium" htmlFor="media-category">Category</label><input id="media-category" className="input-premium" value={form.category} placeholder="e.g. events, gates, hero" onChange={event => setForm(prev => ({ ...prev, category: event.target.value }))} /></div>
          <div><label className="label-premium" htmlFor="media-alt">Alt Text</label><input id="media-alt" className="input-premium" value={form.alt_text} onChange={event => setForm(prev => ({ ...prev, alt_text: event.target.value }))} /></div>
          <div><label className="label-premium" htmlFor="media-url">Or Media URL</label><input id="media-url" className="input-premium" value={form.file_url} placeholder="https://... (used when no file is selected)" onChange={event => setForm(prev => ({ ...prev, file_url: event.target.value }))} /></div>
        </div>
        <button type="submit" disabled={saving} className="btn-gold mt-4 disabled:opacity-60 inline-flex items-center gap-2"><Upload size={16} /> {saving ? 'Saving...' : 'Add to Media Library'}</button>
      </form>

      <div className="flex items-center justify-between gap-3">
        <h3 className="font-display text-xl text-midnight">Library <span className="text-sm font-body text-midnight/45">({items.length})</span></h3>
        <button type="button" onClick={load} disabled={loading} className="inline-flex items-center gap-2 px-3 py-2 border border-midnight/15 bg-white text-sm font-semibold text-midnight hover:border-gold"><RefreshCcw size={15} className={loading ? 'animate-spin' : ''} /> Refresh</button>
      </div>
      {loading && items.length === 0 ? <div className="h-40 bg-white border border-midnight/10 animate-pulse rounded-sm" /> : items.length === 0 ? (
        <div className="bg-white border border-gold/10 shadow-card rounded-sm p-10 text-center text-sm text-midnight/55">No media has been added yet.</div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {items.map(item => (
            <article key={item.id} className="bg-white border border-gold/10 shadow-card rounded-sm overflow-hidden flex flex-col">
              <div className="h-36 bg-ivory flex items-center justify-center overflow-hidden">
                {item.media_type === 'image' ? <img src={item.file_url} alt={item.alt_text || item.title} loading="lazy" className="w-full h-full object-cover" /> : <FileText size={36} className="text-midnight/35" />}
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-semibold text-sm text-midnight break-words">{item.title}</h4>
                  <Badge label={item.media_type} tone="gold" />
                </div>
                <p className="text-[11px] text-midnight/45 mt-1">{item.category || 'Uncategorised'}{item.created_at ? ` · ${formatDate(item.created_at)}` : ''}</p>
                <div className="mt-3 flex items-center gap-2">
                  <input readOnly value={item.file_url} aria-label="Media URL" className="flex-1 min-w-0 text-xs px-2 py-1.5 border border-midnight/10 bg-ivory/50 text-midnight/70" />
                  <button type="button" onClick={() => copyUrl(item)} className="p-2 border border-midnight/15 text-midnight hover:border-gold" aria-label="Copy media URL">{copiedId === item.id ? <CheckCircle2 size={14} className="text-green-700" /> : <Copy size={14} />}</button>
                  <button type="button" onClick={() => removeItem(item)} className="p-2 border border-red-200 text-red-700 hover:bg-red-50" aria-label={`Delete ${item.title}`}><Trash2 size={14} /></button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminContentPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requested = searchParams.get('section') as TabKey | null;
  const [tab, setTab] = useState<TabKey>(() => (requested && TABS.some(item => item.key === requested) ? requested : 'profile'));

  useEffect(() => {
    if (requested && TABS.some(item => item.key === requested) && requested !== tab) setTab(requested);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requested]);

  const selectTab = (next: TabKey) => {
    setTab(next);
    setSearchParams(next === 'profile' ? {} : { section: next }, { replace: true });
  };

  const config = useMemo<ResourceConfig | null>(() => {
    switch (tab) {
      case 'hero-slides': return heroSlidesConfig;
      case 'national-gates': return gateConfig('national');
      case 'international-gates': return gateConfig('international');
      case 'missions': return missionsConfig;
      case 'leadership': return leadershipConfig;
      case 'testimonies': return testimoniesConfig;
      case 'announcements': return announcementsConfig;
      default: return null;
    }
  }, [tab]);

  return (
    <div>
      <div className="mb-6 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <p className="section-kicker mb-2">Website Management</p>
          <h2 className="font-display text-3xl text-midnight">Website Manager</h2>
          <p className="text-midnight/65 mt-2 max-w-2xl">Manage the public website: ministry profile, homepage hero slides, gates, missions, leadership, testimonies, announcements and media.</p>
        </div>
        <a href="./" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-4 py-2.5 border border-midnight/15 bg-white text-sm font-semibold text-midnight hover:border-gold self-start lg:self-auto"><Globe2 size={16} /> View public website</a>
      </div>

      <div className="mb-6 -mx-1 px-1 overflow-x-auto">
        <div className="flex gap-1 min-w-max border-b border-midnight/10" role="tablist" aria-label="Website management sections">
          {TABS.map(item => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button key={item.key} type="button" role="tab" aria-selected={active} onClick={() => selectTab(item.key)} className={`inline-flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium border-b-2 transition whitespace-nowrap ${active ? 'border-gold text-midnight bg-white' : 'border-transparent text-midnight/55 hover:text-midnight hover:bg-white/50'}`}>
                <Icon size={15} /> {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {tab === 'profile' && <ProfileSettings />}
      {tab === 'media' && <MediaLibrary onLibraryChanged={() => undefined} />}
      {config && <ResourceManager key={tab} config={config} />}
    </div>
  );
}
