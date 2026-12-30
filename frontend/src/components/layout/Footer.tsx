import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Youtube, Instagram, Mail, Phone, MapPin, ArrowUpRight, ChevronDown } from 'lucide-react';
import { useSite } from '@/contexts/SiteContext';

const logo = `${import.meta.env.BASE_URL}imgs/logo-altar-real.jpeg`;

const quickLinks: [string, string][] = [
  ['About Us', '/about'],
  ['Founder', '/about/founder'],
  ['Leadership', '/about/leadership'],
  ['Events', '/events'],
  ['Daily Word', '/daily-word'],
  ['24h Verses', '/verses'],
  ['Contact', '/contact'],
];

const ministryLinks: [string, string][] = [
  ['National Gates', '/gates/national'],
  ['International Gates', '/gates/international'],
  ['Ministry Activities', '/ministry/activities'],
  ['Missions', '/ministry/missions'],
  ['Testimonies', '/ministry/testimonies'],
  ['Partner With Us', '/partner'],
  ['Giving', '/give'],
];

function MobileSection({
  title, id, open, onToggle, children,
}: { title: string; id: string; open: boolean; onToggle: () => void; children: ReactNode }) {
  return (
    <div className="border-b border-gold/15 last:border-0 lg:border-0">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={`footer-${id}`}
        className="w-full flex items-center justify-between gap-3 py-4 text-left lg:pointer-events-none lg:py-0 lg:mb-5"
      >
        <span className="font-accent text-gold text-xs tracking-[0.25em] uppercase">{title}</span>
        <ChevronDown size={18} className={`text-gold/80 transition-transform lg:hidden ${open ? 'rotate-180' : ''}`} />
      </button>
      <div id={`footer-${id}`} className={`${open ? 'block' : 'hidden'} lg:block pb-5 lg:pb-0`}>
        {children}
      </div>
    </div>
  );
}

export default function Footer() {
  const { settings } = useSite();
  const year = new Date().getFullYear();
  const [openSection, setOpenSection] = useState<string | null>('links');
  const toggle = (id: string) => setOpenSection(prev => prev === id ? null : id);

  return (
    <footer className="ministry-footer bg-midnight text-ivory/85 relative overflow-hidden">
      <div className="absolute inset-0 pattern-lines opacity-40 pointer-events-none" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
      <div className="absolute -top-24 right-[-6rem] w-80 h-80 rounded-full bg-gold/10 blur-3xl pointer-events-none" aria-hidden="true" />
      <div className="flag-ribbon absolute top-0 left-0 right-0 z-[3]" aria-hidden="true" />

      <div className="container-shell relative pt-12 sm:pt-16 pb-2">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 xl:gap-10">
          {/* Brand */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-5 min-w-0">
              <img src={logo} alt="Altar at the Gates Ministries logo" className="logo-emblem h-16 w-16 sm:h-20 sm:w-20 shrink-0 bg-transparent object-contain" loading="lazy" />
              <div className="min-w-0">
                <div className="font-accent text-gold text-[11px] sm:text-xs tracking-[0.16em] sm:tracking-[0.2em] uppercase break-words">Altar at the Gates</div>
                <div className="font-display text-ivory text-lg sm:text-xl leading-tight mt-0.5">Ministries Uganda</div>
                <div className="font-accent text-gold/75 text-[10px] sm:text-[11px] tracking-[0.14em] uppercase mt-1.5">Restoring Godly Altars • Redeeming Gates</div>
              </div>
            </div>
            <p className="text-ivory/70 leading-relaxed text-sm sm:text-[15px] mb-5 max-w-md">
              Restoring godly altars and redeeming territorial gates across Uganda and the nations through prayer, intercession, and spiritual warfare.
            </p>
            <div className="flex items-center gap-3">
              {[
                { I: Facebook, u: settings.facebook_url || 'https://www.facebook.com/', label: 'Facebook' },
                { I: Youtube, u: settings.youtube_url || 'https://www.youtube.com/@AltarAttheGatesMinistries', label: 'YouTube' },
                { I: Instagram, u: settings.instagram_url || 'https://www.instagram.com/', label: 'Instagram' },
              ].map(({ I, u, label }) => (
                <a key={label} href={u} target="_blank" rel="noreferrer" aria-label={label} className="social-link w-11 h-11 border border-gold/30 text-gold flex items-center justify-center hover:bg-gold hover:text-midnight transition rounded-full"><I size={17} /></a>
              ))}
            </div>
            <a href={settings.youtube_url || 'https://www.youtube.com/@AltarAttheGatesMinistries'} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 mt-4 text-sm text-gold hover:text-ivory transition">
              <Youtube size={16} /> Watch on YouTube
            </a>
            <div className="mt-5 p-4 border border-gold/15 bg-white/[0.025] rounded-xl hidden lg:block">
              <p className="font-display text-ivory/90 italic text-sm leading-relaxed">"In that day there will be an altar to the LORD in the midst of the land..."</p>
              <p className="text-gold text-xs mt-2 font-accent tracking-wider">Isaiah 19:19</p>
            </div>
          </div>

          {/* Mobile: stacked collapsible Quick Links + Ministry */}
          <div className="lg:hidden border-t border-gold/15">
            <MobileSection title="Quick Links" id="links" open={openSection === 'links'} onToggle={() => toggle('links')}>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                {quickLinks.map(([label, to]) => (
                  <li key={to}><Link to={to} className="hover:text-gold transition inline-flex items-center gap-1 min-h-[32px]">{label}</Link></li>
                ))}
              </ul>
            </MobileSection>
            <MobileSection title="Ministry" id="ministry" open={openSection === 'ministry'} onToggle={() => toggle('ministry')}>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                {ministryLinks.map(([label, to]) => (
                  <li key={to}><Link to={to} className="hover:text-gold transition inline-flex items-center gap-1 min-h-[32px]">{label}</Link></li>
                ))}
              </ul>
            </MobileSection>
          </div>

          {/* Desktop Quick Links */}
          <div className="hidden lg:block lg:col-span-2">
            <h4 className="font-accent text-gold text-xs tracking-[0.25em] uppercase mb-5">Quick Links</h4>
            <ul className="space-y-3 text-sm">
              {quickLinks.map(([label, to]) => (
                <li key={to}><Link to={to} className="hover:text-gold transition inline-flex items-center gap-1">{label}</Link></li>
              ))}
            </ul>
          </div>

          {/* Desktop Ministry */}
          <div className="hidden lg:block lg:col-span-2">
            <h4 className="font-accent text-gold text-xs tracking-[0.25em] uppercase mb-5">Ministry</h4>
            <ul className="space-y-3 text-sm">
              {ministryLinks.map(([label, to]) => (
                <li key={to}><Link to={to} className="hover:text-gold transition">{label}</Link></li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-4 border-t border-gold/15 pt-6 lg:border-0 lg:pt-0">
            <h4 className="font-accent text-gold text-xs tracking-[0.25em] uppercase mb-4 lg:mb-5">Contact</h4>
            <ul className="space-y-4 text-sm">
              <li className="flex gap-3">
                <MapPin size={16} className="text-gold mt-0.5 flex-shrink-0" />
                <span className="min-w-0 break-words">{settings.address}<br /><span className="text-ivory/55">Headquarters: {settings.headquarters}</span></span>
              </li>
              <li className="flex gap-3">
                <Phone size={16} className="text-gold mt-0.5 flex-shrink-0" />
                <span className="min-w-0">
                  <a className="hover:text-gold block py-0.5" href={`tel:${settings.phone_primary}`}>{settings.phone_primary}</a>
                  <a className="hover:text-gold block py-0.5" href={`tel:${settings.phone_secondary}`}>{settings.phone_secondary}</a>
                </span>
              </li>
              <li className="flex gap-3">
                <Mail size={16} className="text-gold mt-0.5 flex-shrink-0" />
                <a className="hover:text-gold break-all min-w-0" href={`mailto:${settings.email}`}>{settings.email}</a>
              </li>
            </ul>
            <div className="mt-5 p-4 border border-gold/15 bg-white/[0.025] rounded-xl lg:hidden">
              <p className="font-display text-ivory/90 italic text-sm leading-relaxed">"In that day there will be an altar to the LORD in the midst of the land..."</p>
              <p className="text-gold text-xs mt-2 font-accent tracking-wider">Isaiah 19:19</p>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-gold/10 relative mt-8 lg:mt-12">
        <div className="container-shell py-6 sm:py-7 flex flex-col lg:flex-row items-center justify-between gap-5 text-xs text-ivory/60 min-w-0">
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-4 gap-y-2 text-center lg:text-left">
            <span>© {year} Altar at the Gates Ministries. All rights reserved.</span>
            <Link to="/privacy" className="hover:text-gold">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-gold">Terms</Link>
          </div>
          <div className="flex flex-col items-center lg:items-end gap-2 w-full lg:w-auto min-w-0">
            <a href="https://reagansoftinnovation.com" target="_blank" rel="noreferrer" className="developer-credit group inline-flex items-center gap-2 sm:gap-3 rounded-xl px-3 py-3 hover:border-gold/45 hover:bg-white/[0.07] transition w-full sm:w-auto max-w-full min-w-0">
              <img src={`${import.meta.env.BASE_URL}imgs/reagansoft-logo.png`} alt="Reagansoft Innovation Limited logo" className="h-9 w-auto object-contain bg-white rounded-md px-2 py-1 shrink-0" loading="lazy" />
              <span className="leading-snug text-left min-w-0">
                <span className="block text-[10px] uppercase tracking-[0.18em] text-ivory/40">Designed, Developed &amp; Engineered by</span>
                <span className="block text-ivory/85 group-hover:text-gold font-medium">Reagansoft Innovation Limited</span>
              </span>
              <ArrowUpRight size={14} className="shrink-0 text-gold/70 group-hover:text-gold" />
            </a>
            <div className="flex flex-wrap items-center justify-center lg:justify-end gap-x-3 gap-y-2 text-[11px] text-ivory/65 text-center break-words max-w-full">
              <a href="https://wa.me/256772514889" target="_blank" rel="noreferrer" className="hover:text-gold transition">WhatsApp 0772514889</a>
              <span className="text-gold/40">|</span>
              <a href="mailto:info@reagansoftinnovation.com" className="hover:text-gold transition">info@reagansoftinnovation.com</a>
            </div>
          </div>
        </div>
        <div className="container-shell pb-6 -mt-2 text-[10px] sm:text-[11px] text-ivory/45 text-center lg:text-right break-words">
          Registered business name: ReaganSof Innovation. URSB Registration No. 80048847119307.
        </div>
      </div>

      {/* Keep footer content clear of the fixed mobile bottom navigation and device safe area */}
      <div className="h-[calc(4.75rem+env(safe-area-inset-bottom))] lg:hidden" aria-hidden="true" />
    </footer>
  );
}
