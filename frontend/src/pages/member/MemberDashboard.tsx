import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { BookOpen, Calendar, Heart, MessageSquare, User, Bell, Clock, CheckCircle2, XCircle } from 'lucide-react';

const verses = [
  { ref: 'Isaiah 19:19', text: 'In that day shall there be an altar to the LORD in the midst of the land of Egypt, and a pillar at the border thereof to the LORD.' },
  { ref: 'Psalm 24:7', text: 'Lift up your heads, O ye gates; and be ye lift up, ye everlasting doors; and the King of glory shall come in.' },
  { ref: '2 Chronicles 7:14', text: 'If my people, which are called by my name, shall humble themselves, and pray, and seek my face... then will I hear from heaven.' },
  { ref: 'Jeremiah 1:10', text: 'See, I have this day set thee over the nations and over the kingdoms, to root out, and to pull down, and to destroy, and to throw down, to build, and to plant.' },
  { ref: 'Psalm 127:1', text: 'Except the LORD build the house, they labour in vain that build it: except the LORD keep the city, the watchman waketh but in vain.' },
  { ref: 'Matthew 16:18', text: 'Upon this rock I will build my church; and the gates of hell shall not prevail against it.' },
  { ref: 'Ezekiel 22:30', text: 'And I sought for a man among them, that should make up the hedge, and stand in the gap before me for the land.' },
];

const questions = [
  { q: 'According to Isaiah 19:19, where shall there be an altar to the LORD?', options: ['In the midst of the land of Egypt', 'On Mount Sinai only', 'In the wilderness'], answer: 0 },
  { q: 'What does Psalm 24:7 command the gates to do?', options: ['Be closed forever', 'Lift up your heads', 'Be hidden'], answer: 1 },
  { q: 'In 2 Chronicles 7:14, what must God\'s people do first?', options: ['Build a wall', 'Humble themselves and pray', 'Travel far'], answer: 1 },
  { q: 'Who sought for someone to stand in the gap in Ezekiel 22:30?', options: ['The king', 'The LORD', 'The people'], answer: 1 },
  { q: 'According to Matthew 16:18, what shall not prevail against the church?', options: ['The gates of hell', 'The rivers', 'The mountains'], answer: 0 },
  { q: 'Psalm 127:1 says the watchman waketh but in vain unless who keeps the city?', options: ['The army', 'The LORD', 'The king'], answer: 1 },
  { q: 'Jeremiah 1:10 includes which assignment?', options: ['To build and to plant', 'To sleep and rest', 'To hide and flee'], answer: 0 },
  { q: 'An altar in Scripture is primarily a place of what?', options: ['Entertainment', 'Worship and covenant', 'Trade'], answer: 1 },
];

export default function MemberDashboard() {
  const { user } = useAuth();
  const [now, setNow] = useState(Date.now());
  const [selected, setSelected] = useState<number | null>(null);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 60000); return () => clearInterval(t); }, []);

  const dayIndex = Math.floor(now / 86400000) % verses.length;
  const verse = verses[dayIndex];
  const blockIndex = Math.floor(now / (3 * 60 * 60 * 1000));
  const question = useMemo(() => questions[blockIndex % questions.length], [blockIndex]);
  useEffect(() => { setSelected(null); }, [blockIndex]);

  const nextChangeMs = (blockIndex + 1) * 3 * 60 * 60 * 1000 - now;
  const hrs = Math.max(0, Math.floor(nextChangeMs / 3600000));
  const mins = Math.max(0, Math.floor((nextChangeMs % 3600000) / 60000));

  const cards = [
    { to:'/daily-word', icon:BookOpen, label:'Daily Word', desc:'Read today\'s devotional and scripture.' },
    { to:'/events', icon:Calendar, label:'Events', desc:'View upcoming conferences and gatherings.' },
    { to:'/give', icon:Heart, label:'My Giving', desc:'Give securely and track your partnership.' },
    { to:'/contact', icon:MessageSquare, label:'Prayer Requests', desc:'Send a prayer request to the ministry team.' },
    { to:'/portal', icon:Bell, label:'Notifications', desc:'Your ministry updates and announcements.' },
    { to:'/portal/profile', icon:User, label:'My Profile', desc:'Manage your account, photo and password.' },
  ];

  return (
    <div>
      <div className="mb-8">
        <p className="section-kicker mb-2">Member Portal</p>
        <h2 className="font-display text-3xl text-midnight">Welcome, {user?.name?.split(' ')[0] || 'Member'}</h2>
        <p className="text-midnight/65 mt-2">Your personal space for devotionals, events, giving, and ministry updates.</p>
      </div>

      <div className="grid xl:grid-cols-2 gap-6 mb-8">
        <div className="bg-midnight text-ivory p-8 rounded-sm relative overflow-hidden">
          <div className="absolute inset-0 pattern-lines opacity-10" />
          <div className="relative">
            <p className="font-accent text-gold text-xs tracking-[0.25em] uppercase mb-3">Daily Bible Verse</p>
            <h3 className="font-display text-2xl mb-4 leading-relaxed">"{verse.text}"</h3>
            <p className="text-gold font-accent text-sm tracking-wider mb-5"> -  {verse.ref}</p>
            <Link to="/daily-word" className="btn-gold">Read Daily Word</Link>
          </div>
        </div>

        <div className="bg-white border border-gold/15 p-8 rounded-sm shadow-card">
          <div className="flex items-center justify-between gap-4 mb-4">
            <p className="font-accent text-gold-dark text-xs tracking-[0.25em] uppercase">Bible Question</p>
            <span className="inline-flex items-center gap-2 text-xs text-midnight/55"><Clock size={14} className="text-gold" />New question in {hrs}h {mins}m</span>
          </div>
          <h3 className="font-display text-xl text-midnight mb-5">{question.q}</h3>
          <div className="space-y-3">
            {question.options.map((opt, i) => {
              const picked = selected === i;
              const correct = i === question.answer;
              const show = selected !== null;
              let cls = 'border-gold/15 hover:border-gold/40 bg-ivory/40';
              if (show && correct) cls = 'border-green-500/40 bg-green-50';
              if (show && picked && !correct) cls = 'border-red-400/40 bg-red-50';
              return (
                <button key={i} onClick={() => setSelected(i)} disabled={selected !== null} className={`w-full text-left px-4 py-3 rounded-sm border transition text-sm ${cls}`}>
                  <span className="flex items-center justify-between gap-3">
                    <span>{opt}</span>
                    {show && correct && <CheckCircle2 size={16} className="text-green-600 flex-shrink-0" />}
                    {show && picked && !correct && <XCircle size={16} className="text-red-500 flex-shrink-0" />}
                  </span>
                </button>
              );
            })}
          </div>
          {selected !== null && (
            <p className={`mt-4 text-sm ${selected === question.answer ? 'text-green-700' : 'text-midnight/70'}`}>
              {selected === question.answer ? 'Correct. Keep growing in the Word.' : `Correct answer: ${question.options[question.answer]}.`}
            </p>
          )}
          <p className="mt-5 text-[11px] text-midnight/45">A new Bible question appears automatically every 3 hours.</p>
        </div>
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
    </div>
  );
}
