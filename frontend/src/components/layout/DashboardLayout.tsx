import { useEffect, useState } from 'react';
import { NavLink, Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, FileText, Calendar, BookOpen, Heart, MessageSquare, MessageCircle, Sparkles, Phone, Users, Settings, Menu, X, LogOut, Globe, Bell, Bot, ShieldCheck, Building2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/services/api';
import { CallProvider } from '@/contexts/CallContext';
import CallOverlay from '@/components/calls/CallOverlay';

const logo = `${import.meta.env.BASE_URL}imgs/logo-altar-real.jpeg`;

type NotificationItem = { id: number; title: string; body?: string | null; link?: string | null; created_at?: string | null; is_read?: number | boolean };

const ALL_ADMIN_ROLES = ['super_admin','founder','executive_director','board_member','board_chair','committee_chair','assistant_chair','ministry_admin','national_gate_coordinator','international_gate_coordinator','events_manager','missions_manager','daily_word_editor','communications_officer','prayer_coordinator','finance_officer','accountant','media_manager','content_editor'];
const OFFICE_ROLES = ['founder', 'board_chair', 'committee_chair', 'finance_officer'];

const adminNav: { to: string; label: string; icon: any; end?: boolean; roles?: string[] }[] = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/website', label: 'Website Manager', icon: FileText, roles: ALL_ADMIN_ROLES },
  { to: '/admin/departments', label: 'Departments', icon: Building2, roles: ALL_ADMIN_ROLES },
  { to: '/admin/events', label: 'Events', icon: Calendar, roles: ALL_ADMIN_ROLES },
  { to: '/admin/daily-words', label: 'Daily Words', icon: BookOpen, roles: ALL_ADMIN_ROLES },
  { to: '/admin/donations', label: 'Donations', icon: Heart, roles: ['super_admin','founder','executive_director','board_member','board_chair','committee_chair','assistant_chair','ministry_admin','finance_officer','accountant'] },
  { to: '/admin/messages', label: 'Messages', icon: MessageSquare, roles: ALL_ADMIN_ROLES },
  { to: '/portal/community', label: 'Community Chat', icon: MessageCircle },
  { to: '/portal/verses', label: '24h Verses', icon: Sparkles },
  { to: '/portal/calls', label: 'Calls', icon: Phone },
  { to: '/admin/users', label: 'Users & Roles', icon: Users, roles: ['super_admin','founder','executive_director','ministry_admin'] },
  { to: '/admin/settings', label: 'Settings', icon: Settings, roles: ['super_admin','founder','executive_director','ministry_admin','board_chair','committee_chair','finance_officer'] },
  { to: '/admin/chatbot', label: 'Chatbot', icon: Bot, roles: ['super_admin','founder','executive_director','ministry_admin','communications_officer','media_manager','content_editor'] },
];

const memberNav = [
  { to: '/portal', label: 'My Dashboard', icon: LayoutDashboard, end: true },
  { to: '/portal/messages', label: 'Messages & Leaders', icon: MessageSquare },
  { to: '/portal/community', label: 'Community Chat', icon: MessageCircle },
  { to: '/portal/verses', label: '24h Verses', icon: Sparkles },
  { to: '/portal/calls', label: 'Calls', icon: Phone },
  { to: '/portal/profile', label: 'My Profile', icon: Users },
  { to: '/daily-word', label: 'Daily Word', icon: BookOpen },
  { to: '/events', label: 'Events', icon: Calendar },
  { to: '/give', label: 'Give', icon: Heart },
];

const roleTitles: Record<string, string> = {
  founder: 'Founder / Vision Bearer',
  board_member: 'Board Member',
  board_chair: 'Chairman, Board of Directors',
  committee_chair: 'Executive Committee Chair',
  assistant_chair: 'Assistant Chairperson',
  executive_director: 'Executive Director',
  ministry_admin: 'Ministry Administrator',
  events_manager: 'Events Manager',
  national_gate_coordinator: 'National Gate Coordinator',
  international_gate_coordinator: 'International Gate Coordinator',
  daily_word_editor: 'Daily Word Editor',
  communications_officer: 'Communications Officer',
  prayer_coordinator: 'Prayer Coordinator',
  finance_officer: 'Finance Officer',
  accountant: 'Accountant',
  missions_manager: 'Missions Manager',
  media_manager: 'Media Manager',
  content_editor: 'Content Editor',
  super_admin: 'Super Administrator',
  member: 'Member',
};

export default function DashboardLayout({ scope }: { scope: 'admin' | 'member' }) {
  const [open, setOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const { user, logout } = useAuth();
  useEffect(() => { setAvatarFailed(false); }, [user?.avatar_url]);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!user?.must_change_password) return;
    const target = scope === 'admin' ? '/admin/security' : '/portal/profile';
    if (location.pathname !== target) navigate(target, { replace: true });
  }, [user?.must_change_password, location.pathname, navigate, scope]);

  const refreshNotifications = async () => {
    try {
      const result = await api.get<{ data: NotificationItem[]; unread_count: number }>('/notifications');
      setNotifications(result.data || []);
      const count = Math.max(0, Number(result.unread_count || 0));
      setUnreadCount(count);
      const badgeApi = navigator as any;
      if (count > 0) badgeApi.setAppBadge?.(count); else badgeApi.clearAppBadge?.();
    } catch { /* keep the dashboard usable if notifications are offline */ }
  };

  useEffect(() => {
    if (!user) return;
    refreshNotifications();
    const timer = window.setInterval(refreshNotifications, 30000);
    const onFocus = () => refreshNotifications();
    window.addEventListener('focus', onFocus);
    return () => { window.clearInterval(timer); window.removeEventListener('focus', onFocus); };
  }, [user?.id]);

  const openNotification = async (item: NotificationItem) => {
    try { await api.post('/notifications/read', { notification_id: item.id }); } catch { /* retain navigation */ }
    setNotificationsOpen(false);
    await refreshNotifications();
    const target = item.link || (scope === 'admin' ? '/admin/messages' : '/portal');
    if (target.startsWith('/')) navigate(target);
  };

  const markAllNotificationsRead = async () => {
    try { await api.post('/notifications/read', {}); await refreshNotifications(); } catch { /* keep the panel open */ }
  };
  const hasOffice = !!user?.roles?.some(role => OFFICE_ROLES.includes(role));
  const canAccess = (roles?: string[]) => !roles || !!user?.roles?.some(role => roles.includes(role) || role === 'super_admin');
  const departmentNav = scope === 'admin'
    ? adminNav.filter(item => canAccess(item.roles)).map(item => item.to === '/admin' && hasOffice ? { ...item, label: 'My Office' } : item)
    : adminNav;
  const items = scope === 'admin' ? [...departmentNav, { to: '/admin/security', label: 'Account Security', icon: ShieldCheck }] : memberNav;
  const title = scope === 'admin' ? 'Ministry Administration' : 'Member Portal';
  const prominentRoles = (user?.roles || [])
    .map(role => roleTitles[role] || role.replace(/_/g, ' '))
    .filter(Boolean);

  return (
    <CallProvider>
    <div className="min-h-screen bg-[#F3EEE6] text-midnight flex">
      <aside className={`fixed inset-y-0 left-0 z-40 w-72 bg-midnight text-ivory border-r border-gold/15 transform transition-transform duration-300 lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-full flex flex-col">
          <div className="px-6 py-6 border-b border-gold/15">
            <Link to="/" className="flex items-center gap-3">
              <img src={logo} alt="Altar at the Gates logo" className="logo-emblem h-12 w-12 object-contain" />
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
            {scope === 'admin' && prominentRoles.length > 0 && (
              <div className="mx-1 mt-4 p-3 rounded-sm border border-gold/15 bg-gold/[0.06]" aria-label="Assigned ministry roles">
                <p className="text-[10px] uppercase tracking-[0.18em] text-gold mb-2">Role / Office</p>
                <div className="flex flex-wrap gap-1.5">
                  {prominentRoles.map(role => (
                    <span key={role} className="px-2 py-1 border border-gold/20 bg-midnight/30 text-[10px] leading-tight text-ivory/85 rounded-sm">{role}</span>
                  ))}
                </div>
              </div>
            )}
            <div className="pt-4 mt-4 border-t border-white/10">
              <Link to="/" className="flex items-center gap-3 px-4 py-3 rounded-sm text-sm text-ivory/75 hover:bg-white/5 hover:text-ivory"><Globe size={18} /> View Website</Link>
            </div>
          </nav>
          <div className="p-4 border-t border-gold/15">
            <div className="px-3 py-3 mb-3 bg-white/[0.03] rounded-sm border border-white/5">
              <p className="text-sm font-medium text-ivory truncate">{user?.name}</p>
              <p className="text-xs text-ivory/50 truncate">{user?.email}</p>
              <p className="text-[10px] text-gold/80 mt-1 uppercase tracking-wider line-clamp-2">{user?.roles?.map(role => roleTitles[role] || role.replace(/_/g,' ')).join(' · ')}</p>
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
              <div className="relative">
                <button onClick={() => setNotificationsOpen(v => !v)} className="p-2 text-midnight/70 hover:text-midnight relative rounded-full hover:bg-midnight/5" aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`} aria-expanded={notificationsOpen}>
                  <Bell size={19} />
                  {unreadCount > 0 && <span className="absolute -top-0.5 -right-1 min-w-[19px] h-[19px] px-1 rounded-full bg-red-600 text-white text-[10px] leading-[19px] font-bold text-center ring-2 ring-[#F3EEE6]">{unreadCount > 99 ? '99+' : unreadCount}</span>}
                </button>
                {notificationsOpen && <div className="absolute right-0 top-full mt-3 w-[min(22rem,calc(100vw-2rem))] max-h-[70vh] overflow-y-auto rounded-xl border border-midnight/10 bg-white shadow-2xl z-50">
                  <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-midnight/10"><strong className="text-sm text-midnight">Notifications</strong><button onClick={markAllNotificationsRead} className="text-xs font-semibold text-red-600 hover:underline">Mark all read</button></div>
                  {notifications.length === 0 ? <p className="px-4 py-7 text-sm text-midnight/55 text-center">You&apos;re all caught up.</p> : notifications.map(item => <button key={item.id} onClick={() => openNotification(item)} className={`w-full text-left px-4 py-3 border-b border-midnight/5 hover:bg-[#F8F6F1] ${!item.is_read ? 'bg-red-50/60' : ''}`}><span className="flex items-start gap-2"><span className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${!item.is_read ? 'bg-red-600' : 'bg-transparent'}`} /><span className="min-w-0"><strong className="block text-sm text-midnight">{item.title}</strong>{item.body && <span className="block text-xs text-midnight/60 mt-1 line-clamp-2">{item.body}</span>}<span className="block text-[10px] text-midnight/40 mt-1">{item.created_at || ''}</span></span></span></button>)}
                </div>}
              </div>
              <div className="w-9 h-9 rounded-full bg-midnight text-gold flex items-center justify-center font-semibold text-sm overflow-hidden">{user?.avatar_url && !avatarFailed ? <img src={(user.avatar_url.startsWith('http')?user.avatar_url:`${import.meta.env.BASE_URL}${user.avatar_url.replace(/^\.\//,'')}`)} alt="" className="w-full h-full object-cover" onError={() => setAvatarFailed(true)} /> : (user?.name?.charAt(0) || 'U')}</div>
            </div>
          </div>
        </header>
        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
      {open && <button className="fixed inset-0 bg-midnight/40 z-30 lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu" />}
    </div>
    <CallOverlay />
    </CallProvider>
  );
}

