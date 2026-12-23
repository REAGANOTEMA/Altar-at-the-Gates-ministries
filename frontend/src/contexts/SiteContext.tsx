import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '@/services/api';
import type { SiteSettings } from '@/types';

const defaults: SiteSettings = {
  ministry_name: 'Altar at the Gates Ministries Uganda',
  tagline: 'Restoring Godly Altars. Redeeming Gates. Transforming Nations.',
  email: 'altaratthegatesministries@gmail.com',
  phone_primary: '+256 787 427 243',
  phone_secondary: '+256 752 205 423',
  address: 'P.O. Box 134366, Kampala, Uganda, East Africa',
  headquarters: 'Source of the River Nile, Jinja, Uganda',
  facebook_url: '',
  youtube_url: 'https://www.youtube.com/@AltarAttheGatesMinistries',
  instagram_url: '',
  x_url: '',
};

interface SiteCtx { settings: SiteSettings; loading: boolean; refresh: () => Promise<void>; }
const Ctx = createContext<SiteCtx>({ settings: defaults, loading: true, refresh: async () => {} });
export const useSite = () => useContext(Ctx);

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(defaults);
  const [loading, setLoading] = useState(true);
  const refresh = async () => {
    try {
      const res = await api.get<{ settings: Partial<SiteSettings> }>('/settings/public');
      setSettings({ ...defaults, ...(res.settings || {}) });
    } catch { /* use defaults */ }
    finally { setLoading(false); }
  };
  useEffect(() => { refresh(); }, []);
  return <Ctx.Provider value={{ settings, loading, refresh }}>{children}</Ctx.Provider>;
}
