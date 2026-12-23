import { useParams, Link } from 'react-router-dom';
import PageHero from '@/components/common/PageHero';
import { Reveal } from '@/components/common/Reveal';
import MediaPlaceholder from '@/components/common/MediaPlaceholder';
import { MapPin, BookOpen, Flame, ArrowRight } from 'lucide-react';
import { nationalGates } from './NationalGatesPage';

type Gate = {
  slug: string; name: string; location: string; scriptureRef: string; scriptureText: string;
  significance: string; activities: string[]; focus?: string; leader?: string; image?: string;
};

const img = (name: string) => `${import.meta.env.BASE_URL}imgs/${name}`;

const internationalGates: Gate[] = [
  { slug:'south-sudan-nile-gate', name:'South Sudan  -  Nile Gate', location:'South Sudan', scriptureRef:'Isaiah 52:7', scriptureText:'"How beautiful upon the mountains."', significance:'Strategic gate covering the Nile corridor, with regular prayer meetings and intercession for the nation.', activities:['Nile corridor intercession','Prayer meetings for national peace','Altar establishment initiatives'], focus:'Peace, healing and spiritual restoration.', leader:'Pr. Jok', image: img('South Sudan - Nile Gate.jpeg') },
  { slug:'tanzania-dar-es-salaam-gate', name:'Tanzania  -  Dar es Salaam Gate', location:'Dar es Salaam, Tanzania', scriptureRef:'Psalm 24:1', scriptureText:'"The earth is the LORD\'s."', significance:'A coastal gate for regional intercession and prayer movements in Tanzania.', activities:['Coastal intercession','Regional prayer movements','Leadership partnership'], focus:'Coastal intercession and regional prayer movements.', leader:'Prophetess Pamela', image: img('Tanzania - Dar es Salaam Gate.jpg') },
  { slug:'kenya-malindi-gate', name:'Kenya  -  Malindi Gate', location:'Malindi, Kenya', scriptureRef:'Psalm 107:23-24', scriptureText:'"They that go down to the sea in ships..."', significance:'A maritime gate addressing coastal strongholds through prayer and altar ministry.', activities:['Maritime gate intercession','Prayer gatherings','Regional partnerships'], focus:'Maritime gates and coastal strongholds.', leader:'Pr. Dan Nganga', image: img('Kenya - Malindi.webp') },
  { slug:'ethiopia-asosa-gate', name:'Ethiopia  -  Asosa Gate', location:'Asosa, Ethiopia', scriptureRef:'Isaiah 19:19', scriptureText:'"In that day shall there be an altar to the LORD..."', significance:'An ancient gate region where intercession is raised for spiritual restoration and kingdom establishment.', activities:['Intercession for ancient gates','Prayer missions','Altar establishment'], focus:'Ancient gates and historical spiritual sites.', leader:'Pr. Sozi', image: img('Ethiopia - Asosa.jpg') },
  { slug:'dr-congo-congo-gate', name:'DR Congo  -  Congo Gate', location:'Democratic Republic of Congo', scriptureRef:'Psalm 2:8', scriptureText:'"Ask of me, and I shall give thee the heathen for thine inheritance..."', significance:'A territorial gate for intercession and altar restoration in Central Africa.', activities:['Territorial intercession','Altar restoration','Cross-border prayer coordination'], focus:'Territorial intercession and altar restoration.', leader:'Pastor Bahat', image: img('DR Congo-gate.jpg') },
];

export function getGate(slug?: string, type?: string): Gate | null {
  const list: Gate[] = type === 'international' ? internationalGates : (nationalGates as unknown as Gate[]);
  return list.find(g => g.slug === slug) || null;
}

export default function GateDetailPage({ type }: { type: 'national' | 'international' }) {
  const { slug } = useParams();
  const gate = getGate(slug, type);
  const list = type === 'international' ? internationalGates : (nationalGates as unknown as Gate[]);

  if (!gate) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-pearl">
        <div className="text-center px-4">
          <h1 className="font-display text-4xl text-midnight mb-4">Gate Not Found</h1>
          <p className="text-midnight/65 mb-6">The gate you are looking for could not be found.</p>
          <Link to={type==='international'?'/gates/international':'/gates/national'} className="btn-gold">Back to Gates</Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHero image={gate.image} kicker={type === 'international' ? 'International Gate' : 'National Gate'} title={gate.name} subtitle={gate.significance} />
      <section className="py-20 sm:py-24 bg-pearl">
        <div className="container-shell grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-8">
            <Reveal>
              <MediaPlaceholder src={gate.image} label={`${gate.name}  -  official photo`} aspect="aspect-[16/9]" className="rounded-sm" />
            </Reveal>
            <Reveal>
              <div className="bg-white border border-gold/10 p-8 rounded-sm shadow-card">
                <p className="section-kicker mb-3">Spiritual Significance</p>
                <h2 className="font-display text-3xl text-midnight mb-4">Why This Gate Matters</h2>
                <div className="gold-rule mb-6" />
                <p className="text-midnight/75 leading-relaxed text-lg mb-6">{gate.significance}</p>
                <div className="bg-ivory p-6 border-l-4 border-gold">
                  <p className="font-display text-xl italic text-midnight">{gate.scriptureText}</p>
                  <p className="text-gold-dark mt-2 font-accent text-sm tracking-wider"> -  {gate.scriptureRef}</p>
                </div>
              </div>
            </Reveal>
            <Reveal>
              <div className="bg-white border border-gold/10 p-8 rounded-sm shadow-card">
                <h3 className="font-display text-2xl text-midnight mb-4 flex items-center gap-3"><Flame className="text-gold" size={22} /> Ministry Activities</h3>
                <ul className="space-y-3">
                  {gate.activities.map((a: string) => <li key={a} className="flex gap-3 text-midnight/75"><span className="w-1.5 h-1.5 bg-gold rounded-full mt-2 flex-shrink-0" />{a}</li>)}
                </ul>
                {gate.focus && <p className="mt-6 text-midnight/75"><span className="font-semibold text-midnight">Focus:</span> {gate.focus}</p>}
              </div>
            </Reveal>
          </div>
          <div className="lg:col-span-5 space-y-6">
            <Reveal delay={0.1}>
              <div className="bg-midnight text-ivory p-8 rounded-sm">
                <h3 className="font-display text-2xl mb-5">Gate Information</h3>
                <div className="space-y-4 text-sm">
                  <div className="flex gap-3"><MapPin size={16} className="text-gold mt-0.5" /><div><p className="text-ivory/50 uppercase tracking-wider text-[11px]">Location</p><p className="text-ivory/90">{gate.location}</p></div></div>
                  <div className="flex gap-3"><BookOpen size={16} className="text-gold mt-0.5" /><div><p className="text-ivory/50 uppercase tracking-wider text-[11px]">Scripture</p><p className="text-ivory/90">{gate.scriptureRef}</p></div></div>
                  {gate.leader && <div className="flex gap-3"><Flame size={16} className="text-gold mt-0.5" /><div><p className="text-ivory/50 uppercase tracking-wider text-[11px]">Gate Leader</p><p className="text-ivory/90">{gate.leader}</p></div></div>}
                </div>
                <div className="mt-8 flex flex-col gap-3">
                  <Link to="/give" className="btn-gold justify-center">Support This Gate</Link>
                  <Link to="/contact" className="btn-outline-light justify-center">Send Prayer Request</Link>
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.15}>
              <div className="bg-white border border-gold/10 p-6 rounded-sm shadow-card">
                <h3 className="font-display text-xl text-midnight mb-4">Other {type === 'international' ? 'International' : 'National'} Gates</h3>
                <div className="space-y-2">
                  {list.filter(g => g.slug !== gate.slug).map(g => (
                    <Link key={g.slug} to={`/gates/${type}/${g.slug}`} className="flex items-center justify-between gap-3 py-2 border-b border-midnight/5 last:border-0 text-sm text-midnight/75 hover:text-gold-dark">
                      <span>{g.name}</span><ArrowRight size={14} className="text-gold flex-shrink-0" />
                    </Link>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
