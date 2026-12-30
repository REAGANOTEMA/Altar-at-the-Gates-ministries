import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { AlertCircle, CheckCircle2, RefreshCcw, Save, Server, ShieldCheck } from 'lucide-react';

type SettingsMap = Record<string, string>;
type SystemInfo = {
  php_version?: string; app_env?: string; app_url?: string; website_db?: boolean; system_db?: boolean;
  mail_configured?: boolean; pesapal_enabled?: boolean; pesapal_environment?: string; ai_configured?: boolean; upload_max_mb?: number;
};

const fields: { key: string; label: string; type?: 'textarea'; placeholder?: string; help?: string }[] = [
  { key: 'ministry_name', label: 'Ministry Name' },
  { key: 'tagline', label: 'Tagline', type: 'textarea' },
  { key: 'email', label: 'Contact Email', placeholder: 'info@example.org' },
  { key: 'phone_primary', label: 'Primary Phone' },
  { key: 'phone_secondary', label: 'Secondary Phone' },
  { key: 'address', label: 'Postal Address' },
  { key: 'headquarters', label: 'Headquarters' },
  { key: 'verse_ref', label: 'Theme Verse Reference', placeholder: 'e.g. Isaiah 19:19' },
  { key: 'verse_text', label: 'Theme Verse Text', type: 'textarea' },
  { key: 'youtube_url', label: 'YouTube URL', placeholder: 'https://...' },
  { key: 'facebook_url', label: 'Facebook URL', placeholder: 'https://...' },
  { key: 'instagram_url', label: 'Instagram URL', placeholder: 'https://...' },
  { key: 'x_url', label: 'X (Twitter) URL', placeholder: 'https://...' },
  { key: 'giving_title', label: 'Giving Section Title', placeholder: 'e.g. Partner With the Ministry' },
  { key: 'giving_instructions', label: 'Giving Instructions', type: 'textarea', placeholder: 'Explain how partners can give or request giving details.' },
];

const urlKeys = new Set(['youtube_url', 'facebook_url', 'instagram_url', 'x_url']);

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SettingsMap>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState<SystemInfo | null>(null);
  const [infoError, setInfoError] = useState('');
  const [infoLoading, setInfoLoading] = useState(true);

  const loadSettings = async () => {
    setLoading(true); setError('');
    try {
      const response = await api.get<{ settings: SettingsMap }>('/admin/settings');
      const next: SettingsMap = {};
      for (const field of fields) next[field.key] = String(response.settings?.[field.key] ?? '');
      setSettings(next);
    } catch (caught: any) { setError(caught.message || 'Unable to load ministry settings.'); }
    finally { setLoading(false); }
  };

  const loadInfo = async () => {
    setInfoLoading(true); setInfoError('');
    try {
      const response = await api.get<{ data: SystemInfo }>('/admin/system-info');
      setInfo(response.data || response);
    } catch (caught: any) { setInfoError(caught.message || 'Unable to load system information.'); }
    finally { setInfoLoading(false); }
  };

  useEffect(() => { loadSettings(); loadInfo(); }, []);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage(''); setError('');
    if (settings.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.email.trim())) { setError('Enter a valid contact email address.'); return; }
    for (const key of urlKeys) {
      const value = (settings[key] || '').trim();
      if (value && !/^https?:\/\//i.test(value)) { setError('Social links must start with http:// or https://.'); return; }
    }
    const payload: SettingsMap = {};
    for (const field of fields) payload[field.key] = (settings[field.key] || '').trim();
    setSaving(true);
    try {
      const response = await api.post<{ ok: boolean; settings?: SettingsMap; message?: string }>('/admin/settings', { settings: payload });
      if (response.settings) {
        const next: SettingsMap = {};
        for (const field of fields) next[field.key] = String(response.settings[field.key] ?? '');
        setSettings(next);
      }
      setMessage(response.message || 'Ministry settings saved.');
    } catch (caught: any) {
      setError(caught.message || 'Unable to save ministry settings.');
    } finally { setSaving(false); }
  };

  const infoRows: { label: string; value: string; ok?: boolean }[] = info ? [
    { label: 'PHP Version', value: info.php_version || 'Unknown' },
    { label: 'Environment', value: info.app_env || 'Unknown' },
    { label: 'Application URL', value: info.app_url || 'Not configured' },
    { label: 'Website Database', value: info.website_db ? 'Connected' : 'Unavailable', ok: !!info.website_db },
    { label: 'System Database', value: info.system_db ? 'Connected' : 'Unavailable', ok: !!info.system_db },
    { label: 'Email (SMTP)', value: info.mail_configured ? 'Configured' : 'Not configured', ok: !!info.mail_configured },
    { label: 'Pesapal', value: info.pesapal_enabled ? `Enabled (${info.pesapal_environment || 'sandbox'})` : 'Disabled', ok: !!info.pesapal_enabled },
    { label: 'Chatbot AI', value: info.ai_configured ? 'Configured' : 'Not configured', ok: !!info.ai_configured },
    { label: 'Upload Limit', value: info.upload_max_mb ? `${info.upload_max_mb} MB` : 'Unknown' },
  ] : [];

  return (
    <div>
      <div className="mb-8"><p className="section-kicker mb-2">System</p><h2 className="font-display text-3xl text-midnight">Settings</h2><p className="text-midnight/65 mt-2">Configure public ministry details, integrations, and security settings.</p></div>

      <div className="grid lg:grid-cols-2 gap-6">
        <form onSubmit={save} noValidate className="bg-white border border-gold/10 shadow-card rounded-sm p-6">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div><h3 className="font-display text-xl text-midnight">Ministry Settings</h3><p className="text-sm text-midnight/60 mt-1">These details appear on the public website.</p></div>
            <button type="button" onClick={loadSettings} disabled={loading} className="inline-flex items-center gap-1.5 px-3 py-2 border border-midnight/15 text-xs font-semibold text-midnight disabled:opacity-50"><RefreshCcw size={13} className={loading ? 'animate-spin' : ''} />Refresh</button>
          </div>
          {message && <div role="status" className="mb-4 p-3 bg-green-50 border border-green-200 text-green-800 text-sm rounded-sm flex items-center gap-2"><CheckCircle2 size={16} />{message}</div>}
          {error && <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm flex items-center gap-2"><AlertCircle size={16} />{error}</div>}
          {loading ? <div role="status" className="grid sm:grid-cols-2 gap-4">{[0,1,2,3,4,5].map(i => <div key={i} className="h-16 bg-midnight/5 animate-pulse rounded-sm" />)}</div> : (
            <>
              <div className="grid sm:grid-cols-2 gap-4">
                {fields.map(field => (
                  <div key={field.key} className={field.type === 'textarea' ? 'sm:col-span-2' : ''}>
                    <label className="label-premium" htmlFor={`settings-${field.key}`}>{field.label}</label>
                    {field.type === 'textarea' ? (
                      <textarea id={`settings-${field.key}`} className="input-premium min-h-[80px]" value={settings[field.key] || ''} placeholder={field.placeholder} onChange={event => setSettings(prev => ({ ...prev, [field.key]: event.target.value }))} />
                    ) : (
                      <input id={`settings-${field.key}`} className="input-premium" value={settings[field.key] || ''} placeholder={field.placeholder} onChange={event => setSettings(prev => ({ ...prev, [field.key]: event.target.value }))} />
                    )}
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-3 pt-5">
                <button type="submit" disabled={saving} className="btn-gold disabled:opacity-60 inline-flex items-center gap-2"><Save size={16} />{saving ? 'Saving...' : 'Save Settings'}</button>
                <button type="button" onClick={loadSettings} disabled={saving} className="px-5 py-3 border border-midnight/15 text-sm font-semibold rounded-sm disabled:opacity-50">Discard Changes</button>
              </div>
            </>
          )}
        </form>

        <div className="space-y-6">
          <div className="bg-white border border-gold/10 shadow-card rounded-sm p-6">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div><h3 className="font-display text-xl text-midnight">System Status</h3><p className="text-sm text-midnight/60 mt-1">Read-only environment diagnostics. Secrets are never displayed.</p></div>
              <button type="button" onClick={loadInfo} disabled={infoLoading} className="inline-flex items-center gap-1.5 px-3 py-2 border border-midnight/15 text-xs font-semibold text-midnight disabled:opacity-50"><RefreshCcw size={13} className={infoLoading ? 'animate-spin' : ''} />Refresh</button>
            </div>
            {infoError && <div role="alert" className="mb-3 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm">{infoError}</div>}
            {infoLoading && !info ? <div role="status" className="h-40 bg-midnight/5 animate-pulse rounded-sm" /> : (
              <dl className="divide-y divide-midnight/5 text-sm">
                {infoRows.map(row => <div key={row.label} className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-midnight/60">{row.label}</dt>
                  <dd className={`font-semibold ${row.ok === undefined ? 'text-midnight' : row.ok ? 'text-green-700' : 'text-amber-800'}`}>{row.value}</dd>
                </div>)}
              </dl>
            )}
          </div>

          <div className="bg-white border border-gold/10 shadow-card rounded-sm p-6">
            <h3 className="font-display text-xl text-midnight mb-3 flex items-center gap-2"><Server size={18} className="text-gold-dark" />Pesapal Configuration</h3>
            <p className="text-sm text-midnight/70 mb-4">Set these in <code>.env</code> (never in frontend): <code>PESAPAL_ENABLED</code>, <code>PESAPAL_ENV</code>, <code>PESAPAL_CONSUMER_KEY</code>, <code>PESAPAL_CONSUMER_SECRET</code>, <code>PESAPAL_IPN_ID</code>, <code>PESAPAL_CALLBACK_URL</code>.</p>
            <div className="text-sm text-midnight/70 space-y-2">
              <p><span className="font-medium text-midnight">Sandbox base:</span> https://cybqa.pesapal.com/pesapalv3</p>
              <p><span className="font-medium text-midnight">Live base:</span> https://pay.pesapal.com/v3</p>
              <p><span className="font-medium text-midnight">Callback:</span> /api/donations/callback</p>
              <p><span className="font-medium text-midnight">IPN:</span> /api/donations/ipn</p>
              <p className="text-amber-700">The public giving form is intentionally a secure first-contact giving request. Do not publish account numbers. The board/finance team responds privately and records the outcome in the Donations dashboard.</p>
            </div>
          </div>

          <div className="bg-white border border-gold/10 shadow-card rounded-sm p-6">
            <h3 className="font-display text-xl text-midnight mb-3 flex items-center gap-2"><ShieldCheck size={18} className="text-gold-dark" />Deployment Checklist</h3>
            <ul className="space-y-2 text-sm text-midnight/75">
              {['Copy .env.example to .env and set private secrets', 'Import database/website and database/system SQL files', 'Confirm /api/health shows both DBs connected', 'Change default admin password after first login', 'Run frontend build and deploy', 'Enable HTTPS and update APP_URL/FRONTEND_URL', 'Configure Pesapal sandbox then live credentials only when approved', 'Configure SMTP for email notifications'].map(i => <li key={i} className="flex gap-3"><span className="w-1.5 h-1.5 bg-gold rounded-full mt-2 shrink-0" />{i}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
