import { useState } from 'react';
import { api } from '@/services/api';

export default function AdminContentPage() {
  const [settings, setSettings] = useState({ ministry_name:'Altar at the Gates Ministries Uganda', tagline:'Restoring Godly Altars. Redeeming Gates. Transforming Nations.', email:'altaratthegatesministries@gmail.com', phone_primary:'+256 787 427 243', phone_secondary:'+256 752 205 423', headquarters:'Source of the River Nile, Jinja, Uganda' });
  const [msg, setMsg] = useState('');
  const set = (k:string)=>(e:any)=>setSettings(s=>({...s,[k]:e.target.value}));
  const save = async (e:React.FormEvent) => {
    e.preventDefault();
    try { await api.post('/admin/settings', { settings }); setMsg('Settings saved.'); }
    catch { setMsg('Settings UI ready. Connect backend settings endpoint to persist changes.'); }
  };
  return (
    <div>
      <div className="mb-8"><p className="section-kicker mb-2">Content Management</p><h2 className="font-display text-3xl text-midnight">Website Content</h2><p className="text-midnight/65 mt-2">Manage core ministry information, homepage content, and media placeholders.</p></div>
      <div className="grid xl:grid-cols-2 gap-6">
        <form onSubmit={save} className="bg-white border border-gold/10 shadow-card rounded-sm p-6 space-y-4">
          <h3 className="font-display text-xl text-midnight">Ministry Profile</h3>
          {msg && <div className="p-3 bg-ivory border border-gold/15 text-sm text-midnight/75">{msg}</div>}
          <div><label className="label-premium">Ministry Name</label><input className="input-premium" value={settings.ministry_name} onChange={set('ministry_name')} /></div>
          <div><label className="label-premium">Tagline</label><input className="input-premium" value={settings.tagline} onChange={set('tagline')} /></div>
          <div><label className="label-premium">Email</label><input className="input-premium" value={settings.email} onChange={set('email')} /></div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label-premium">Primary Phone</label><input className="input-premium" value={settings.phone_primary} onChange={set('phone_primary')} /></div>
            <div><label className="label-premium">Secondary Phone</label><input className="input-premium" value={settings.phone_secondary} onChange={set('phone_secondary')} /></div>
          </div>
          <div><label className="label-premium">Headquarters</label><input className="input-premium" value={settings.headquarters} onChange={set('headquarters')} /></div>
          <button className="btn-gold">Save Settings</button>
        </form>
        <div className="bg-white border border-gold/10 shadow-card rounded-sm p-6">
          <h3 className="font-display text-xl text-midnight mb-3">Media & Page Management</h3>
          <p className="text-midnight/65 text-sm leading-relaxed mb-4">This foundation includes database tables and API routes for hero slides, gates, missions, events, daily words, testimonies, leadership, media library, donations, and settings. Upload official images/videos through the Media Library module after connecting storage.</p>
          <ul className="space-y-2 text-sm text-midnight/75">
            {['Homepage hero slides (video/image support)','National & international gates','Missions and galleries','Leadership profiles','Founder profile content','Events and registrations','Daily words and comments','Testimonials moderation','Media library uploads'].map(i=><li key={i} className="flex gap-3"><span className="w-1.5 h-1.5 bg-gold rounded-full mt-2" />{i}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}
