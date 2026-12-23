import { useEffect, useState } from 'react';
import { BookOpen, X, Check } from 'lucide-react';
import { Link } from 'react-router-dom';

const verses = [
  { ref: 'Isaiah 19:19', text: 'In that day shall there be an altar to the LORD in the midst of the land of Egypt, and a pillar at the border thereof to the LORD.' },
  { ref: 'Psalm 24:7', text: 'Lift up your heads, O ye gates; and be ye lift up, ye everlasting doors; and the King of glory shall come in.' },
  { ref: '2 Chronicles 7:14', text: 'If my people... shall humble themselves, and pray, and seek my face... then will I hear from heaven.' },
  { ref: 'Ezekiel 22:30', text: 'And I sought for a man among them, that should make up the hedge, and stand in the gap before me for the land.' },
  { ref: 'Matthew 16:18', text: 'Upon this rock I will build my church; and the gates of hell shall not prevail against it.' },
  { ref: 'Jeremiah 1:10', text: 'I have set thee over the nations... to root out, and to pull down... to build, and to plant.' },
];
const KEY='altar_dw_read_at';
const THREE_HOURS=3*60*60*1000;

export default function ScriptureReminder() {
  const [show,setShow]=useState(false);
  const [verse,setVerse]=useState(verses[0]);
  useEffect(()=>{
    const pick=()=>{ const idx=Math.floor(Date.now()/THREE_HOURS)%verses.length; setVerse(verses[idx]); };
    const check=()=>{ pick(); const last=Number(localStorage.getItem(KEY)||0); setShow(Date.now()-last >= THREE_HOURS); };
    check();
    const t=setInterval(check, 60000);
    return ()=>clearInterval(t);
  },[]);
  const markRead=()=>{ localStorage.setItem(KEY, String(Date.now())); setShow(false); };
  if(!show) return null;
  return (
    <div className="fixed left-4 right-4 bottom-24 lg:left-auto lg:right-6 lg:bottom-24 z-[65] max-w-md lg:ml-auto">
      <div className="bg-white border border-gold/20 shadow-premium rounded-sm overflow-hidden">
        <div className="bg-midnight text-ivory px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2"><BookOpen size={16} className="text-gold"/><span className="font-accent text-[11px] tracking-[0.2em] uppercase text-gold">Scripture Reminder</span></div>
          <button onClick={()=>setShow(false)} aria-label="Close" className="text-ivory/60 hover:text-gold"><X size={16}/></button>
        </div>
        <div className="p-4">
          <p className="font-display text-lg text-midnight leading-relaxed italic">"{verse.text}"</p>
          <p className="text-gold-dark text-sm mt-2 font-medium">— {verse.ref}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={markRead} className="btn-gold !py-2 !px-3 text-sm"><Check size={14}/> Mark as Read</button>
            <Link to="/daily-word" onClick={markRead} className="btn-outline-gold !py-2 !px-3 text-sm">Read Daily Word</Link>
          </div>
          <p className="text-[11px] text-midnight/45 mt-3">Appears every 3 hours until marked as read.</p>
        </div>
      </div>
    </div>
  );
}
