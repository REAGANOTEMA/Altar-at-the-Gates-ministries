import { Link } from 'react-router-dom';
import PageHero from '@/components/common/PageHero';
import { Reveal, SectionHeading } from '@/components/common/Reveal';
import MediaPlaceholder from '@/components/common/MediaPlaceholder';
import { ArrowRight, MapPin } from 'lucide-react';

const gates = [
  { slug:'south-sudan-nile-gate', name:'South Sudan  -  Nile Gate', leader:'Pr. Jok', focus:'Peace, healing and spiritual restoration.', desc:'Strategic gate covering the Nile corridor, with regular prayer meetings and intercession for the nation.' },
  { slug:'tanzania-dar-es-salaam-gate', name:'Tanzania  -  Dar es Salaam Gate', leader:'Prophetess Pamela', focus:'Coastal intercession and regional prayer movements.', desc:'A coastal gate for regional intercession and prayer movements in Tanzania.' },
  { slug:'kenya-malindi-gate', name:'Kenya  -  Malindi Gate', leader:'Pr. Dan Nganga', focus:'Maritime gates and coastal strongholds.', desc:'A maritime gate addressing coastal strongholds through prayer and altar ministry.' },
  { slug:'ethiopia-asosa-gate', name:'Ethiopia  -  Asosa Gate', leader:'Pr. Sozi', focus:'Ancient gates and historical spiritual sites.', desc:'An ancient gate region where intercession is raised for spiritual restoration and kingdom establishment.' },
  { slug:'dr-congo-congo-gate', name:'DR Congo  -  Congo Gate', leader:'Pastor Bahat', focus:'Territorial intercession and altar restoration.', desc:'A territorial gate for intercession and altar restoration in Central Africa.' },
];

export default function InternationalGatesPage() {
  return (
    <>
      <PageHero kicker="International Gates" title="The Altar Mandate Is Global" subtitle="Establishing altar centers across East and Central Africa through prayer, partnership, and territorial intercession." />
      <section className="py-20 sm:py-28 bg-pearl">
        <div className="container-shell">
          <Reveal><SectionHeading kicker="East & Central Africa" title="Gates Across the Nations" text="From the Nile corridor to coastal cities and ancient high places, the ministry is raising altars across nations." /></Reveal>
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8">
            {gates.map((g, i) => (
              <Reveal key={g.slug} delay={i*0.05}>
                <Link to={`/gates/international/${g.slug}`} className="card-premium group block overflow-hidden h-full">
                  <MediaPlaceholder label={`${g.name}  -  official mission photo`} aspect="aspect-[16/10]" className="group-hover:scale-[1.02] transition-transform duration-700" />
                  <div className="p-7">
                    <p className="text-gold-dark font-accent text-[11px] tracking-[0.2em] uppercase mb-2">{g.leader}</p>
                    <h3 className="font-display text-2xl text-midnight mb-3 group-hover:text-burgundy transition">{g.name}</h3>
                    <p className="text-midnight/70 leading-relaxed mb-3">{g.desc}</p>
                    <p className="text-sm text-midnight/60 mb-4"><span className="font-semibold text-midnight/80">Focus:</span> {g.focus}</p>
                    <span className="inline-flex items-center gap-2 text-gold-dark font-semibold text-sm">Explore Gate <ArrowRight size={14} /></span>
                  </div>
                </Link>
              </Reveal>
            ))}
            <Reveal delay={0.25}>
              <div className="h-full border border-dashed border-gold/35 bg-white/50 p-8 flex flex-col justify-center rounded-sm">
                <p className="section-kicker mb-3">Future Gates</p>
                <h3 className="font-display text-2xl text-midnight mb-3">The Mandate Continues to Expand</h3>
                <p className="text-midnight/70 leading-relaxed mb-4">Rwanda, Burundi, Somalia, and other nations as the ministry expands.</p>
                <Link to="/partner" className="text-gold-dark font-semibold inline-flex items-center gap-2">Partner for expansion <ArrowRight size={14} /></Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
