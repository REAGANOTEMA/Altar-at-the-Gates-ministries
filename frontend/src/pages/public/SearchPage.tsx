import { useState } from 'react';
import PageHero from '@/components/common/PageHero';
import { Reveal } from '@/components/common/Reveal';
import { Search } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function SearchPage() {
  const [q, setQ] = useState('');
  const [results, setResults] = useState<any[] | null>(null);
  const run = async (e: React.FormEvent) => {
    e.preventDefault();
    // Client-side simple search over known pages; backend search endpoint can augment.
    const pages = [
      { title:'About Us', to:'/about', text:'Who we are vision mission values timeline' },
      { title:'Founder', to:'/about/founder', text:'Evangelist Catherine Miriam Atiang Tagoboleka' },
      { title:'Leadership', to:'/about/leadership', text:'Executive leadership team' },
      { title:'National Gates', to:'/gates/national', text:'Eastern Southern Western Northern gates Uganda' },
      { title:'International Gates', to:'/gates/international', text:'South Sudan Tanzania Kenya Ethiopia DR Congo' },
      { title:'Missions', to:'/ministry/missions', text:'Mt Elgon Migingo Kaiso Hoima Agoro Rwenzori Equator Moroto Napak' },
      { title:'Events', to:'/events', text:'Conferences prayer gatherings calendar' },
      { title:'Daily Word', to:'/daily-word', text:'Devotional scripture prayer' },
      { title:'Give', to:'/give', text:'Donate partnership Pesapal mobile money' },
      { title:'Partner With Us', to:'/partner', text:'Partnership support missions' },
      { title:'Contact', to:'/contact', text:'Prayer request inquiry phone email' },
    ];
    const term = q.toLowerCase().trim();
    setResults(term ? pages.filter(p => (p.title+' '+p.text).toLowerCase().includes(term)) : []);
  };
  return (
    <>
      <PageHero kicker="Search" title="Find What You Need" subtitle="Search pages, ministry content, events, and resources." compact />
      <section className="py-20 bg-pearl">
        <div className="container-shell max-w-4xl">
          <Reveal>
            <form onSubmit={run} className="flex gap-3 mb-10">
              <input className="input-premium flex-1" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search the ministry website..." aria-label="Search" />
              <button className="btn-gold"><Search size={16} /> Search</button>
            </form>
            {results && (
              results.length ? <div className="space-y-4">{results.map(r => (
                <Link key={r.to} to={r.to} className="block card-premium p-6">
                  <h3 className="font-display text-xl text-midnight mb-1">{r.title}</h3>
                  <p className="text-midnight/60 text-sm">{r.to}</p>
                </Link>
              ))}</div> : <div className="text-center py-14 bg-white border border-gold/10 rounded-sm"><p className="font-display text-2xl text-midnight mb-2">No results found</p><p className="text-midnight/60">Try a different search term.</p></div>
            )}
          </Reveal>
        </div>
      </section>
    </>
  );
}

