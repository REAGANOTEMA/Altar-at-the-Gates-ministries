import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  Facebook, Youtube, Instagram, Mail, Phone, MapPin, ArrowUpRight, ArrowUp, ChevronDown, ChevronRight,
  Compass, Landmark, Quote, Sparkles,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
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

function Ornament({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-2.5 ${className}`} aria-hidden="true">
      <span className="h-px w-14 bg-gradient-to-r from-transparent via-gold/35 to-gold/65" />
      <span className="relative grid h-3 w-3 place-items-center">
        <span className="absolute h-2 w-2 rotate-45 border border-gold/70 bg-gold/30 shadow-[0_0_12px_rgba(201,163,78,.5)]" />
        <span className="h-0.5 w-0.5 rounded-full bg-gold-light" />
      </span>
      <span className="h-px w-14 bg-gradient-to-l from-transparent via-gold/35 to-gold/65" />
    </div>
  );
}

function MobileSection({
  title, subtitle, icon: Icon, id, open, onToggle, children,
}: {
  title: string; subtitle: string; icon: LucideIcon; id: string; open: boolean; onToggle: () => void; children: ReactNode;
}) {
  return (
    <div className="footer-mobile-card overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={`footer-${id}`}
        className="footer-section-toggle w-full flex items-center gap-3 px-3.5 py-3.5 text-left"
      >
        <span className="footer-icon-badge"><Icon size={17} strokeWidth={1.8} /></span>
        <span className="min-w-0 flex-1">
          <span className="block font-accent text-gold text-[10.5px] tracking-[0.22em] uppercase">{title}</span>
          <span className="block text-[11px] text-ivory/45 mt-0.5">{subtitle}</span>
        </span>
        <span className="footer-section-chevron"><ChevronDown size={15} className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`} /></span>
      </button>
      {open && (
        <div id={`footer-${id}`} className="footer-section-content px-3.5 pb-4 pt-0.5">
          {children}
        </div>
      )}
    </div>
  );
}

function MobileLinkList({ links }: { links: [string, string][] }) {
  return (
    <ul className="footer-mobile-link-grid">
      {links.map(([label, to]) => (
        <li key={to}>
          <Link to={to} className="footer-mobile-link">
            <span className="footer-link-diamond" aria-hidden="true" />
            <span className="min-w-0 flex-1 leading-snug">{label}</span>
            <ChevronRight size={13} className="shrink-0 text-gold/45" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Footer() {
  const { settings } = useSite();
  const year = new Date().getFullYear();
  const [openSection, setOpenSection] = useState<string | null>('links');
  const toggle = (id: string) => setOpenSection(prev => prev === id ? null : id);
  const backToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const socials = [
    { I: Facebook, u: settings.facebook_url || 'https://www.facebook.com/', label: 'Facebook' },
    { I: Youtube, u: settings.youtube_url || 'https://www.youtube.com/@AltarAttheGatesMinistries', label: 'YouTube' },
    { I: Instagram, u: settings.instagram_url || 'https://www.instagram.com/', label: 'Instagram' },
  ];

  return (
    <footer className="ministry-footer bg-midnight text-ivory/85 relative overflow-hidden">
      <div className="absolute inset-0 pattern-lines opacity-40 pointer-events-none" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
      <div className="absolute -top-24 right-[-6rem] w-80 h-80 rounded-full bg-gold/10 blur-3xl pointer-events-none" aria-hidden="true" />
      <div className="flag-ribbon absolute top-0 left-0 right-0 z-[3]" aria-hidden="true" />

      {/* Dedicated mobile footer */}
      <div className="lg:hidden relative z-10">
        <div className="footer-mobile-bg" aria-hidden="true">
          <div className="footer-mobile-rays" />
          <div className="footer-mobile-stars" />
        </div>

        <div className="relative mx-auto w-full max-w-xl px-4 pt-10">
          {/* Brand */}
          <div className="text-center">
            <div className="footer-mobile-emblem">
              <img src={logo} alt="Altar at the Gates Ministries logo" loading="lazy" />
              <Sparkles size={15} className="absolute -top-1.5 -right-1 text-gold/85" aria-hidden="true" />
              <span className="absolute -bottom-0.5 -left-1 h-2 w-2 rounded-full bg-gold shadow-[0_0_12px_rgba(212,179,107,.9)]" aria-hidden="true" />
            </div>
            <p className="font-accent text-gold text-[10px] tracking-[0.3em] uppercase">Altar at the Gates</p>
            <h2 className="font-display text-[1.75rem] leading-tight text-ivory mt-1">Ministries Uganda</h2>
            <p className="mt-2 font-accent text-[9px] tracking-[0.16em] text-gold/70 uppercase leading-relaxed">
              Restoring Godly Altars • Redeeming Gates
            </p>
            <Ornament className="mt-4" />
            <p className="mx-auto mt-4 max-w-[21rem] text-[13.5px] leading-relaxed text-ivory/70">
              Restoring godly altars and redeeming territorial gates across Uganda and the nations through prayer, intercession, and spiritual warfare.
            </p>

            <div className="mt-5 flex items-center justify-center gap-3">
              {socials.map(({ I, u, label }) => (
                <a key={label} href={u} target="_blank" rel="noreferrer" aria-label={label} className="footer-mobile-social">
                  <I size={17} />
                </a>
              ))}
            </div>
            <a
              href={settings.youtube_url || 'https://www.youtube.com/@AltarAttheGatesMinistries'}
              target="_blank"
              rel="noreferrer"
              className="footer-mobile-youtube mt-4"
            >
              <span className="footer-mobile-youtube-icon"><Youtube size={15} /></span>
              <span>Watch on YouTube</span>
              <ArrowUpRight size={14} className="text-gold/75" />
            </a>
          </div>

          {/* Scripture card */}
          <div className="footer-mobile-verse mt-7">
            <Quote size={34} className="absolute left-3.5 top-3 text-gold/20" strokeWidth={1.4} aria-hidden="true" />
            <p className="relative font-display italic text-[15px] leading-relaxed text-ivory/90">
              &ldquo;In that day there will be an altar to the LORD in the midst of the land of Egypt, and a pillar at the border thereof to the LORD.&rdquo;
            </p>
            <div className="relative mt-3.5 flex items-center gap-2.5">
              <span className="h-px flex-1 bg-gradient-to-r from-gold/50 to-transparent" />
              <span className="font-accent text-gold text-[10px] tracking-[0.22em]">ISAIAH 19:19</span>
              <span className="h-px flex-1 bg-gradient-to-l from-gold/50 to-transparent" />
            </div>
          </div>

          {/* Navigation accordions */}
          <div className="footer-mobile-groups mt-7">
            <MobileSection title="Quick Links" subtitle="Explore the ministry" icon={Compass} id="links" open={openSection === 'links'} onToggle={() => toggle('links')}>
              <MobileLinkList links={quickLinks} />
            </MobileSection>
            <MobileSection title="Ministry" subtitle="Gates, missions & giving" icon={Landmark} id="ministry" open={openSection === 'ministry'} onToggle={() => toggle('ministry')}>
              <MobileLinkList links={ministryLinks} />
            </MobileSection>
          </div>

          {/* Contact */}
          <div className="footer-mobile-card mt-4 px-4 py-4">
            <div className="flex items-center gap-3">
              <span className="footer-icon-badge"><Phone size={16} strokeWidth={1.8} /></span>
              <div>
                <h4 className="font-accent text-gold text-[10.5px] tracking-[0.22em] uppercase">Contact &amp; Visit</h4>
                <p className="text-[11px] text-ivory/45 mt-0.5">We would love to hear from you</p>
              </div>
            </div>
            <div className="footer-mobile-contact-divider my-3.5" />
            <ul className="space-y-3.5">
              <li className="flex gap-3">
                <span className="footer-contact-icon"><MapPin size={15} /></span>
                <div className="min-w-0">
                  <p className="text-[13px] leading-relaxed text-ivory/80">{settings.address}</p>
                  <p className="text-[11.5px] leading-relaxed text-ivory/50 mt-1">HQ: {settings.headquarters}</p>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="footer-contact-icon"><Phone size={15} /></span>
                <div className="min-w-0 flex flex-col">
                  <a className="footer-contact-link" href={`tel:${settings.phone_primary}`}>{settings.phone_primary}</a>
                  <a className="footer-contact-link" href={`tel:${settings.phone_secondary}`}>{settings.phone_secondary}</a>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="footer-contact-icon"><Mail size={15} /></span>
                <a className="footer-contact-link min-w-0 break-all" href={`mailto:${settings.email}`}>{settings.email}</a>
              </li>
            </ul>
          </div>

          <button type="button" onClick={backToTop} className="footer-mobile-top">
            <ArrowUp size={14} /> Back to top
          </button>

          {/* Bottom meta */}
          <div className="footer-mobile-bottom mt-7">
            <Ornament />
            <p className="mt-4 text-center text-[11.5px] text-ivory/55">© {year} Altar at the Gates Ministries. All rights reserved.</p>
            <div className="mt-3 flex items-center justify-center gap-2.5">
              <Link to="/privacy" className="footer-mobile-legal-link">Privacy Policy</Link>
              <Link to="/terms" className="footer-mobile-legal-link">Terms</Link>
            </div>

            <a href="https://reagansoftinnovation.com" target="_blank" rel="noreferrer" className="developer-credit footer-mobile-dev group">
              <img src={`${import.meta.env.BASE_URL}imgs/reagansoft-logo.png`} alt="Reagansoft Innovation Limited logo" className="h-9 w-auto object-contain bg-white rounded-md px-2 py-1 shrink-0" loading="lazy" />
              <span className="leading-snug text-left min-w-0 flex-1">
                <span className="block text-[9.5px] uppercase tracking-[0.16em] text-ivory/40">Designed, Developed &amp; Engineered by</span>
                <span className="block text-[13px] text-ivory/85 group-hover:text-gold font-medium mt-0.5">Reagansoft Innovation Limited</span>
              </span>
              <ArrowUpRight size={14} className="shrink-0 text-gold/70 group-hover:text-gold" />
            </a>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-[11px] text-ivory/60 text-center">
              <a href="https://wa.me/256772514889" target="_blank" rel="noreferrer" className="hover:text-gold transition">WhatsApp 0772514889</a>
              <span className="text-gold/35">•</span>
              <a href="mailto:info@reagansoftinnovation.com" className="hover:text-gold transition break-all">info@reagansoftinnovation.com</a>
            </div>
            <p className="mt-3 text-center text-[10px] leading-relaxed text-ivory/35">
              Registered business name: ReaganSof Innovation. URSB Registration No. 80048847119307.
            </p>
          </div>
        </div>

        {/* Clear the fixed mobile bottom navigation, the assistant launcher and the device safe area */}
        <div className="h-[calc(8.75rem+env(safe-area-inset-bottom))]" aria-hidden="true" />
      </div>

      {/* Desktop footer */}
      <div className="hidden lg:block relative">
        <div className="container-shell relative pt-16 pb-2">
          <div className="grid grid-cols-12 gap-8 xl:gap-10">
            {/* Brand */}
            <div className="col-span-4">
              <div className="flex items-center gap-4 mb-5 min-w-0">
                <img src={logo} alt="Altar at the Gates Ministries logo" className="logo-emblem h-20 w-20 shrink-0 bg-transparent object-contain" loading="lazy" />
                <div className="min-w-0">
                  <div className="font-accent text-gold text-xs tracking-[0.2em] uppercase break-words">Altar at the Gates</div>
                  <div className="font-display text-ivory text-xl leading-tight mt-0.5">Ministries Uganda</div>
                  <div className="font-accent text-gold/75 text-[11px] tracking-[0.14em] uppercase mt-1.5">Restoring Godly Altars • Redeeming Gates</div>
                </div>
              </div>
              <p className="text-ivory/70 leading-relaxed text-[15px] mb-5 max-w-md">
                Restoring godly altars and redeeming territorial gates across Uganda and the nations through prayer, intercession, and spiritual warfare.
              </p>
              <div className="flex items-center gap-3">
                {socials.map(({ I, u, label }) => (
                  <a key={label} href={u} target="_blank" rel="noreferrer" aria-label={label} className="social-link w-11 h-11 border border-gold/30 text-gold flex items-center justify-center hover:bg-gold hover:text-midnight transition rounded-full"><I size={17} /></a>
                ))}
              </div>
              <a href={settings.youtube_url || 'https://www.youtube.com/@AltarAttheGatesMinistries'} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 mt-4 text-sm text-gold hover:text-ivory transition">
                <Youtube size={16} /> Watch on YouTube
              </a>
              <div className="mt-5 p-4 border border-gold/15 bg-white/[0.025] rounded-xl">
                <p className="font-display text-ivory/90 italic text-sm leading-relaxed">"In that day there will be an altar to the LORD in the midst of the land..."</p>
                <p className="text-gold text-xs mt-2 font-accent tracking-wider">Isaiah 19:19</p>
              </div>
            </div>

            {/* Quick Links */}
            <div className="col-span-2">
              <h4 className="font-accent text-gold text-xs tracking-[0.25em] uppercase mb-5">Quick Links</h4>
              <ul className="space-y-3 text-sm">
                {quickLinks.map(([label, to]) => (
                  <li key={to}><Link to={to} className="hover:text-gold transition inline-flex items-center gap-1">{label}</Link></li>
                ))}
              </ul>
            </div>

            {/* Ministry */}
            <div className="col-span-2">
              <h4 className="font-accent text-gold text-xs tracking-[0.25em] uppercase mb-5">Ministry</h4>
              <ul className="space-y-3 text-sm">
                {ministryLinks.map(([label, to]) => (
                  <li key={to}><Link to={to} className="hover:text-gold transition">{label}</Link></li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div className="col-span-4">
              <h4 className="font-accent text-gold text-xs tracking-[0.25em] uppercase mb-5">Contact</h4>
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
            </div>
          </div>
        </div>

        <div className="border-t border-gold/10 relative mt-12">
          <div className="container-shell py-7 flex flex-row items-center justify-between gap-5 text-xs text-ivory/60 min-w-0">
            <div className="flex flex-wrap items-center justify-start gap-x-4 gap-y-2 text-left">
              <span>© {year} Altar at the Gates Ministries. All rights reserved.</span>
              <Link to="/privacy" className="hover:text-gold">Privacy Policy</Link>
              <Link to="/terms" className="hover:text-gold">Terms</Link>
            </div>
            <div className="flex flex-col items-end gap-2 w-auto min-w-0">
              <a href="https://reagansoftinnovation.com" target="_blank" rel="noreferrer" className="developer-credit group inline-flex items-center gap-3 rounded-xl px-3 py-3 hover:border-gold/45 hover:bg-white/[0.07] transition max-w-full min-w-0">
                <img src={`${import.meta.env.BASE_URL}imgs/reagansoft-logo.png`} alt="Reagansoft Innovation Limited logo" className="h-9 w-auto object-contain bg-white rounded-md px-2 py-1 shrink-0" loading="lazy" />
                <span className="leading-snug text-left min-w-0">
                  <span className="block text-[10px] uppercase tracking-[0.18em] text-ivory/40">Designed, Developed &amp; Engineered by</span>
                  <span className="block text-ivory/85 group-hover:text-gold font-medium">Reagansoft Innovation Limited</span>
                </span>
                <ArrowUpRight size={14} className="shrink-0 text-gold/70 group-hover:text-gold" />
              </a>
              <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-2 text-[11px] text-ivory/65 text-center break-words max-w-full">
                <a href="https://wa.me/256772514889" target="_blank" rel="noreferrer" className="hover:text-gold transition">WhatsApp 0772514889</a>
                <span className="text-gold/40">|</span>
                <a href="mailto:info@reagansoftinnovation.com" className="hover:text-gold transition">info@reagansoftinnovation.com</a>
              </div>
            </div>
          </div>
          <div className="container-shell pb-6 -mt-2 text-[11px] text-ivory/45 text-right break-words">
            Registered business name: ReaganSof Innovation. URSB Registration No. 80048847119307.
          </div>
        </div>
      </div>
    </footer>
  );
}
