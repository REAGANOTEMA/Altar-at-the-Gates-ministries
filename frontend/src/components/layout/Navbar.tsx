import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown, Phone, Mail, Search, Heart, User, Bell, Youtube } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useSite } from '@/contexts/SiteContext';

const logo = `${import.meta.env.BASE_URL}imgs/logo-altar-real.jpeg`;

const nav = [
  { label: 'Home', to: '/' },
  { label: 'About', children: [
    { label: 'About Us', to: '/about' },
    { label: 'Founder', to: '/about/founder' },
    { label: 'Leadership', to: '/about/leadership' },
    { label: 'Vision & Mission', to: '/about#vision' },
  ]},
  { label: 'Gates', children: [
    { label: 'National Gates', to: '/gates/national' },
    { label: 'International Gates', to: '/gates/international' },
  ]},
  { label: 'Ministry', children: [
    { label: 'Ministry Activities', to: '/ministry/activities' },
    { label: 'Missions', to: '/ministry/missions' },
    { label: 'Prayer Movements', to: '/ministry/activities#prayer-movements' },
    { label: 'Testimonies', to: '/ministry/testimonies' },
  ]},
  { label: 'Events', to: '/events' },
  { label: 'Daily Word', to: '/daily-word' },
  { label: 'Verses', to: '/verses' },
  { label: 'Partner', to: '/partner' },
  { label: 'Contact', to: '/contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [drop, setDrop] = useState<string | null>(null);
  const { user } = useAuth();
  const { settings } = useSite();
  const loc = useLocation();
  useEffect(() => { setOpen(false); setDrop(null); }, [loc.pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll(); window.addEventListener('scroll', onScroll); return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${scrolled ? 'nav-solid shadow-lg' : 'nav-glass'}`}>
      <div className="hidden lg:block border-b border-gold/10 text-ivory/75 text-xs">
        <div className="container-shell flex items-center justify-between py-2">
          <div className="flex items-center gap-5">
            <a href={`tel:${settings.phone_primary}`} className="flex items-center gap-1.5 hover:text-gold transition"><Phone size={13} className="text-gold" />{settings.phone_primary}</a>
            <a href={`mailto:${settings.email}`} className="flex items-center gap-1.5 hover:text-gold transition"><Mail size={13} className="text-gold" />{settings.email}</a>
          </div>
          <div className="flex items-center gap-4">
            <a href={settings.youtube_url || 'https://www.youtube.com/@AltarAttheGatesMinistries'} target="_blank" rel="noreferrer" className="hover:text-gold transition inline-flex items-center gap-2"><Youtube size={13} /> YouTube</a>
            <span className="font-accent tracking-[0.2em] text-gold/90">Restoring Godly Altars • Redeeming Gates</span>
          </div>
        </div>
      </div>
      <div className="container-shell">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="flex items-center gap-3 min-w-0">
            <img src={logo} alt="Altar at the Gates Ministries logo" className="logo-emblem h-12 w-12 sm:h-14 sm:w-14 lg:h-16 lg:w-16 flex-shrink-0" />
            <div className="leading-tight min-w-0">
              <div className="font-accent text-ivory text-[11px] sm:text-xs tracking-[0.22em] uppercase">Altar at the Gates</div>
              <div className="font-display text-gold text-sm sm:text-base">Ministries Uganda</div>
            </div>
          </Link>

          <nav className="hidden xl:flex items-center gap-1">
            {nav.map((item) => item.children ? (
              <div key={item.label} className="relative" onMouseEnter={() => setDrop(item.label)} onMouseLeave={() => setDrop(null)}>
                <button className="px-3 py-2 text-sm text-ivory/90 hover:text-gold flex items-center gap-1 transition font-medium">
                  {item.label} <ChevronDown size={14} className={`transition ${drop===item.label?'rotate-180':''}`} />
                </button>
                <div className={`absolute left-0 top-full pt-2 transition-all duration-200 ${drop===item.label?'opacity-100 visible translate-y-0':'opacity-0 invisible -translate-y-2'}`}>
                  <div className="bg-midnight/98 border border-gold/20 rounded-sm shadow-premium min-w-[220px] py-2 backdrop-blur-md">
                    {item.children.map(c => (
                      <NavLink key={c.to} to={c.to} className={({isActive})=>`block px-4 py-2.5 text-sm hover:bg-gold/10 hover:text-gold transition ${isActive?'text-gold':'text-ivory/85'}`}>{c.label}</NavLink>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <NavLink key={item.to} to={item.to!} className={({isActive})=>`px-3 py-2 text-sm font-medium transition hover:text-gold ${isActive?'text-gold':'text-ivory/90'}`}>{item.label}</NavLink>
            ))}
          </nav>

          <div className="hidden xl:flex items-center gap-3">
            <Link to="/search" className="p-2 text-ivory/80 hover:text-gold transition" aria-label="Search"><Search size={18} /></Link>
            {user ? (
              <Link to={user.roles.includes('member') && user.roles.length===1 ? '/portal' : '/admin'} className="p-2 text-ivory/80 hover:text-gold transition" aria-label="Dashboard"><User size={18} /></Link>
            ) : (
              <Link to="/login" className="text-sm text-ivory/85 hover:text-gold font-medium px-2">Login</Link>
            )}
            <Link to="/give" className="btn-gold !py-2.5 !px-5 text-sm"><Heart size={15} /> Give</Link>
          </div>

          <button className="xl:hidden p-2 text-ivory" onClick={() => setOpen(v=>!v)} aria-label="Toggle menu">
            {open ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </div>

      {/* Mobile */}
      <div className={`xl:hidden overflow-hidden transition-all duration-300 ${open ? 'max-h-[85vh] border-t border-gold/30' : 'max-h-0'}`}>
        <div className="bg-[#0B1224]/98 backdrop-blur-md px-4 py-4 overflow-y-auto max-h-[85vh]">
          {nav.map(item => item.children ? (
            <div key={item.label} className="border-b border-gold/10">
              <button onClick={() => setDrop(drop===item.label?null:item.label)} className="w-full flex items-center justify-between py-3.5 text-ivory font-semibold tracking-wide">
                <span className="text-[15px]">{item.label}</span> <ChevronDown size={18} className={`text-gold transition ${drop===item.label?'rotate-180':''}`} />
              </button>
              {drop===item.label && <div className="pb-3 pl-3 space-y-1">
                {item.children.map(c => <NavLink key={c.to} to={c.to} className={({isActive})=>`block py-2.5 text-[14px] ${isActive?'text-gold font-semibold':'text-ivory/90 hover:text-gold'}`}>{c.label}</NavLink>)}
              </div>}
            </div>
          ) : (
            <NavLink key={item.to} to={item.to!} className={({isActive})=>`block py-3.5 border-b border-gold/10 font-semibold text-[15px] ${isActive?'text-gold':'text-ivory hover:text-gold'}`}>{item.label}</NavLink>
          ))}
          <div className="mt-5 rounded-sm border border-gold/15 bg-white/[0.03] p-4">
            <p className="text-gold font-accent text-[10px] tracking-[0.2em] uppercase mb-2">24/7 Prayer Watch</p>
            <p className="text-ivory/85 text-sm leading-relaxed">We watch and pray every day: 6am, 9am, 12pm, 3pm, 6pm, 9pm, 12am, 3am. Day and night shifts.</p>
          </div>
          <a href={settings.youtube_url || 'https://www.youtube.com/@AltarAttheGatesMinistries'} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-gold font-medium"><Youtube size={16} /> Watch on YouTube</a>
          <div className="flex gap-3 pt-5 pb-2">
            <Link to="/give" className="btn-gold flex-1 justify-center text-sm">Give / Tithe</Link>
            <Link to={user ? (user.roles.includes('member') && user.roles.length===1 ? '/portal' : '/admin') : '/login'} className="btn-outline-light flex-1 justify-center text-sm">{user ? 'Dashboard' : 'Login'}</Link>
          </div>
        </div>
      </div>
    </header>
  );
}

