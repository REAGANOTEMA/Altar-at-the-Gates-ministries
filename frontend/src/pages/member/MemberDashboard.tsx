import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { BookOpen, Calendar, Heart, MessageSquare, User, Bell } from 'lucide-react';

export default function MemberDashboard() {
  const { user } = useAuth();
  const cards = [
    { to:'/daily-word', icon:BookOpen, label:'Daily Word', desc:'Read today\'s devotional and scripture.' },
    { to:'/events', icon:Calendar, label:'Events', desc:'View upcoming conferences and gatherings.' },
    { to:'/give', icon:Heart, label:'My Giving', desc:'Give securely and track your partnership.' },
    { to:'/contact', icon:MessageSquare, label:'Prayer Requests', desc:'Send a prayer request to the ministry team.' },
    { to:'/portal', icon:Bell, label:'Notifications', desc:'Your ministry updates and announcements.' },
    { to:'/portal', icon:User, label:'My Profile', desc:'Manage your account details.' },
  ];
  return (
    <div>
      <div className="mb-8">
        <p className="section-kicker mb-2">Member Portal</p>
        <h2 className="font-display text-3xl text-midnight">Welcome, {user?.name?.split(' ')[0] || 'Member'}</h2>
        <p className="text-midnight/65 mt-2">Your personal space for devotionals, events, giving, and ministry updates.</p>
      </div>
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {cards.map((c) => (
          <Link key={c.label} to={c.to} className="card-premium p-6 group">
            <div className="w-12 h-12 rounded-sm bg-gold/10 border border-gold/20 flex items-center justify-center text-gold-dark mb-4 group-hover:bg-gold group-hover:text-midnight transition"><c.icon size={22} /></div>
            <h3 className="font-display text-xl text-midnight mb-1">{c.label}</h3>
            <p className="text-midnight/65 text-sm">{c.desc}</p>
          </Link>
        ))}
      </div>
      <div className="mt-8 bg-midnight text-ivory p-8 rounded-sm">
        <p className="font-accent text-gold text-xs tracking-[0.25em] uppercase mb-2">Daily Word</p>
        <h3 className="font-display text-2xl mb-3">"In that day shall there be an altar to the LORD..."</h3>
        <p className="text-ivory/70 mb-5">Isaiah 19:19  -  Continue in prayer and stand firm at the gate God has assigned to you.</p>
        <Link to="/daily-word" className="btn-gold">Read Daily Word</Link>
      </div>
    </div>
  );
}
