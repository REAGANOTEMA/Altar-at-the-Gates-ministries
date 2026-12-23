import { useState } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import { LayoutDashboard, FileText, Calendar, BookOpen, Heart, MessageSquare, Users, Settings, Menu, X, LogOut, Globe, Image, Bell } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const logo = `${import.meta.env.BASE_URL}imgs/altar-logo.svg`;

const adminNav = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/content', label: 'Content & Media', icon: FileText },
  { to: '/admin/events', label: 'Events', icon: Calendar },
  { to: '/admin/daily-words', label: 'Daily Words', icon: BookOpen },
  { to: '/admin/donations', label: 'Donations', icon: Heart },
  { to: '/admin/messages', label: 'Messages', icon: MessageSquare },
  { to: '/admin/users', label: 'Users & Roles', icon: Users },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

const memberNav = [
  { to: '/portal', label: 'My Dashboard', icon: LayoutDashboard, end: true },
  { to: '/portal/profile', label: 'My Profile', icon: Users },
  { to: '/daily-word', label: 'Daily Word', icon: BookOpen },
  { to: '/events', label: 'Events', icon: Calendar },
  { to: '/give', label: 'Give', icon: Heart },
];

export default function DashboardLayout({ scope }: { scope: 'admin' | 'member' }) {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const items = scope === 'admin' ? adminNav : memberNav;
  const title = scope === 'admin' ? 'Ministry Administration' : 'Member Portal';

  return (
    <div className="min-h-screen bg-[#F3EEE6] text-midnight flex">
      <aside className={`fixed inset-y-0 left-0 z-40 w-72 bg-midnight text-ivory border-r border-gold/15 transform transition-transform duration-300 lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-full flex flex-col">
          <div className="px-6 py-6 border-b border-gold/15">
            <Link to="/" className="flex items-center gap-3">
              <img src={logo} alt="Altar at the Gates logo" className="h-12 w-12 object-contain" />
              <div>
                <div className="font-accent text-gold text-[10px] tracking-[0.25em] uppercase">Altar at the Gates</div>
                <div className="font-display text-ivory text-lg leading-tight">{scope === 'admin' ? 'Admin Console' : 'Member Portal'}</div>
              </div>
            </Link>
          </div>
          <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
            {items.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)} className={({isActive}) => `flex items-center gap-3 px-4 py-3 rounded-sm text-sm font-medium transition ${isActive ? 'bg-gold/15 text-gold border border-gold/20' : 'text-ivory/75 hover:bg-white/5 hover:text-ivory'}`}>
                <Icon size={18} /> {label}
              </NavLink>
            ))}
            <div className="pt-4 mt-4 border-t border-white/10">
              <Link to="/" className="flex items-center gap-3 px-4 py-3 rounded-sm text-sm text-ivory/75 hover:bg-white/5 hover:text-ivory"><Globe size={18} /> View Website</Link>
            </div>
          </nav>
          <div className="p-4 border-t border-gold/15">
            <div className="px-3 py-3 mb-3 bg-white/[0.03] rounded-sm border border-white/5">
              <p className="text-sm font-medium text-ivory truncate">{user?.name}</p>
              <p className="text-xs text-ivory/50 truncate">{user?.email}</p>
              <p className="text-[10px] text-gold/80 mt-1 uppercase tracking-wider">{user?.roles?.[0]?.replace(/_/g,' ')}</p>
            </div>
            <button onClick={() => logout()} className="w-full flex items-center gap-3 px-4 py-3 rounded-sm text-sm text-ivory/75 hover:bg-white/5 hover:text-ivory"><LogOut size={18} /> Sign out</button>
          </div>
        </div>
      </aside>

      <div className="flex-1 lg:ml-72 min-w-0">
        <header className="sticky top-0 z-20 bg-[#F3EEE6]/90 backdrop-blur border-b border-midnight/10">
          <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button className="lg:hidden p-2 -ml-2 text-midnight" onClick={() => setOpen(v=>!v)} aria-label="Open menu">{open ? <X size={22} /> : <Menu size={22} />}</button>
              <div>
                <p className="font-accent text-[10px] tracking-[0.2em] uppercase text-gold-dark">{title}</p>
                <h1 className="font-display text-xl text-midnight leading-tight">Altar at the Gates Ministries</h1>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link to="/" className="hidden sm:inline-flex items-center gap-2 px-3 py-2 text-sm text-midnight/70 hover:text-midnight"><Globe size={16} /> Website</Link>
              <button className="p-2 text-midnight/60 hover:text-midnight relative" aria-label="Notifications"><Bell size={18} /><span className="absolute top-1.5 right-1.5 w-2 h-2 bg-gold rounded-full" /></button>
              <div className="w-9 h-9 rounded-full bg-midnight text-gold flex items-center justify-center font-semibold text-sm overflow-hidden">{user?.avatar_url ? <img src={(user.avatar_url.startsWith('http')?user.avatar_url:`${import.meta.env.BASE_URL}${user.avatar_url.replace(/^\.\//,'')}`)} alt="" className="w-full h-full object-cover" /> : (user?.name?.charAt(0) || 'U')}</div>
            </div>
          </div>
        </header>
        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
      {open && <button className="fixed inset-0 bg-midnight/40 z-30 lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu" />}
    </div>
  );
}

