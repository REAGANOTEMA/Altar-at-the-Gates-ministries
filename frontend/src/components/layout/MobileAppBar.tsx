import { NavLink } from 'react-router-dom';
import { Home, BookOpen, Calendar, Heart, User } from 'lucide-react';

const items = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/daily-word', label: 'Daily Word', icon: BookOpen },
  { to: '/events', label: 'Events', icon: Calendar },
  { to: '/give', label: 'Give', icon: Heart },
  { to: '/portal', label: 'Profile', icon: User },
];

export default function MobileAppBar() {
  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-midnight/97 backdrop-blur-md border-t border-gold/20 pb-[env(safe-area-inset-bottom)]">
      <div className="grid grid-cols-5">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to==='/'} className={({isActive})=>`flex flex-col items-center justify-center py-2.5 gap-1 text-[10px] tracking-wide ${isActive?'text-gold':'text-ivory/65'}`}>
            <Icon size={20} />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

