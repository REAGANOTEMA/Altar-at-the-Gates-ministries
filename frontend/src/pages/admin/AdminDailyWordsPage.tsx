import { formatDate } from '@/utilities/format';
import ResourceManager from './ResourceManager';
import type { ResourceConfig } from './ResourceManager';

const statusTones: Record<string, string> = {
  published: 'bg-green-100 text-green-800',
  draft: 'bg-gray-200 text-gray-600',
  review: 'bg-amber-100 text-amber-800',
  archived: 'bg-red-100 text-red-700',
};

const dailyWordsConfig: ResourceConfig = {
  endpoint: '/admin/daily-words',
  title: 'Daily Words',
  description: 'Publish devotionals, scriptures, media links and prayer points to the public website. Archiving keeps the record and its history intact.',
  singular: 'Daily Word',
  labelField: 'title',
  createLabel: 'Publish Daily Word',
  deactivateLabel: 'Archive',
  fields: [
    { key: 'title', label: 'Title', required: true },
    { key: 'scripture_reference', label: 'Scripture Reference', required: true, placeholder: 'e.g. Isaiah 19:19' },
    { key: 'author', label: 'Author', defaultValue: 'Evangelist Catherine Tagoboleka' },
    { key: 'status', label: 'Status', type: 'select', defaultValue: 'published', options: [
      { value: 'published', label: 'Published' }, { value: 'draft', label: 'Draft' },
      { value: 'review', label: 'In review' }, { value: 'archived', label: 'Archived' },
    ] },
    { key: 'published_at', label: 'Publish Date & Time', type: 'datetime', help: 'Leave blank to publish now.' },
    { key: 'is_featured', label: 'Feature this devotional', type: 'checkbox' },
    { key: 'scripture_text', label: 'Scripture Text', type: 'textarea' },
    { key: 'content', label: 'Devotional Content', type: 'textarea', required: true },
    { key: 'prayer_points', label: 'Prayer Points', type: 'textarea' },
    { key: 'featured_image_url', label: 'Featured Image URL', placeholder: 'https://... or /imgs/...' },
    { key: 'audio_url', label: 'Audio URL', placeholder: 'Optional audio teaching link' },
    { key: 'video_url', label: 'Video URL', placeholder: 'Optional video link' },
  ],
  columns: [
    { key: 'title', label: 'Devotional', render: row => (
      <div>
        <p className="font-semibold text-midnight">{row.title}</p>
        <p className="text-xs text-midnight/50">{row.scripture_reference}{row.author ? ` · ${row.author}` : ''}</p>
      </div>
    ) },
    { key: 'status', label: 'Status', render: row => <span className={`inline-block px-2 py-0.5 text-[11px] font-medium capitalize rounded-sm ${statusTones[String(row.status)] || statusTones.draft}`}>{String(row.status || 'draft').replace('_', ' ')}</span> },
    { key: 'is_featured', label: 'Featured', render: row => Number(row.is_featured) ? <span className="inline-block px-2 py-0.5 text-[11px] font-medium rounded-sm bg-gold/15 text-gold-dark">Featured</span> : '—' },
    { key: 'published_at', label: 'Published', render: row => row.published_at ? formatDate(row.published_at) : '—' },
  ],
};

export default function AdminDailyWordsPage() {
  return (
    <div>
      <div className="mb-7">
        <p className="section-kicker mb-2">Content Management</p>
        <h2 className="font-display text-3xl text-midnight">Daily Words</h2>
        <p className="text-midnight/65 mt-2 max-w-2xl">Create, edit, feature and archive daily devotionals for the public website.</p>
      </div>
      <ResourceManager config={dailyWordsConfig} />
    </div>
  );
}
