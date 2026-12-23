import { Link } from 'react-router-dom';
import PageHero from '@/components/common/PageHero';
import { Reveal, SectionHeading } from '@/components/common/Reveal';
import MediaPlaceholder from '@/components/common/MediaPlaceholder';
import { ArrowRight } from 'lucide-react';

const img = (name: string) => `${import.meta.env.BASE_URL}imgs/${name}`;

export const nationalGates = [
  { slug: 'eastern-gate-source-of-the-nile', name: 'Eastern Gate  -  Source of the River Nile', location: 'Jinja, Uganda', scriptureRef: 'Psalm 87:7', scriptureText: '"All my springs are in you."', significance: 'The birthplace of the ministry and headquarters altar. A strategic entry point for East Africa.', activities: ['Biannual prayer conferences in May and November', 'Headquarters altar maintenance', 'Intercessor training center'], image: img('source-of-the-River-Nile.jpg') },
  { slug: 'southern-gate-equator-zero-point', name: 'Southern Gate  -  Equator Zero Point, Kayabwe', location: 'Kayabwe, Uganda', scriptureRef: 'Psalm 24:1', scriptureText: '"The earth is the LORD\'s."', significance: 'A strategic spiritual gate representing balance and global connectivity.', activities: ['Regular prayer missions', 'Prophetic declarations over nations', 'Spiritual mapping assignments'], image: img('Uganda_Equator_at_Kikorongo_equator_line_in_Kasese_District_02.jpg') },
  { slug: 'western-gate-rwenzori-mountains', name: 'Western Gate  -  Rwenzori Mountain Range', location: 'Rwenzori, Uganda', scriptureRef: 'Psalm 121:1', scriptureText: '"I lift up my eyes to the mountains."', significance: 'The Mountains of the Moon, an ancient high place and territorial stronghold requiring intercession.', activities: ['Western Gate Conference', 'Mountain prayer expeditions', 'Altar establishment missions'], image: img('rwenzori-high-mountain.jpg') },
  { slug: 'northern-gate-agoro-hills', name: 'Northern Gate  -  Agoro Hills, Lamwo District', location: 'Lamwo District, Uganda', scriptureRef: 'Isaiah 52:7', scriptureText: '"How beautiful upon the mountains."', significance: 'A border gate with South Sudan and a critical entry point for regional intercession.', activities: ['Northern Gate Conference', 'Border intercession', 'Regional prayer mobilization'], image: img('agoro-mountain.jpg') },
];

export const otherAssignments = [
  { name: 'West Nile Gate  -  Pakwach', image: img('west-nile-gate-pakwach.jpg') },
  { name: 'Sheema/Kitagata  -  Western Region', image: img('Sheema-Kitagata.jpg') },
  { name: 'Mbarara and Kiruhura  -  Southwestern Uganda', image: img('Kanyaryeru_Kiruhura_District.jpg') },
  { name: 'Akokoro  -  Lake Kyoga Region', image: img('Akokoro.jpg') },
];

export default function NationalGatesPage() {
  return (
    <>
      <PageHero image={img('source-of-the-River-Nile.jpg')} kicker="National Gates" title="The Four Major Gates of Uganda" subtitle="Strategic territorial gates where the ministry stands in prayer to redeem land and establish godly altars." />
      <section className="py-20 sm:py-28 bg-pearl">
        <div className="container-shell">
          <Reveal><SectionHeading kicker="Uganda's Spiritual Gates" title="Standing at the Entry Points of the Nation" text="Each gate carries prophetic significance and a mandate for intercession, altar restoration, and spiritual transformation." /></Reveal>
          <div className="grid md:grid-cols-2 gap-8">
            {nationalGates.map((g, i) => (
              <Reveal key={g.slug} delay={i*0.05}>
                <Link to={`/gates/national/${g.slug}`} className="card-premium group block overflow-hidden h-full">
                  <MediaPlaceholder src={g.image} label={`${g.name}  -  official photo`} aspect="aspect-[16/9]" className="group-hover:scale-[1.02] transition-transform duration-700" />
                  <div className="p-7">
                    <p className="text-gold-dark font-accent text-[11px] tracking-[0.2em] uppercase mb-2">{g.location}</p>
                    <h3 className="font-display text-2xl text-midnight mb-3 group-hover:text-burgundy transition">{g.name}</h3>
                    <p className="text-midnight/70 leading-relaxed mb-4">{g.significance}</p>
                    <p className="font-display italic text-midnight/80 mb-4">{g.scriptureText} <span className="text-gold-dark not-italic text-sm"> -  {g.scriptureRef}</span></p>
                    <span className="inline-flex items-center gap-2 text-gold-dark font-semibold text-sm">View Gate Details <ArrowRight size={14} /></span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-14">
            <div className="bg-white border border-gold/10 p-8 rounded-sm shadow-card">
              <h3 className="font-display text-2xl text-midnight mb-4">Other National Gate Assignments</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {otherAssignments.map(a => (
                  <div key={a.name} className="flex items-center gap-4 p-3 border border-gold/10 rounded-sm bg-ivory/50">
                    <img src={a.image} alt={a.name} className="w-16 h-16 object-cover rounded-sm flex-shrink-0" loading="lazy" />
                    <span className="text-midnight/75 text-sm">{a.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
