import { Link } from 'react-router-dom';
import PageHero from '@/components/common/PageHero';
import { Reveal, SectionHeading } from '@/components/common/Reveal';
import MediaPlaceholder from '@/components/common/MediaPlaceholder';
import { ArrowRight, MapPin } from 'lucide-react';

export const missions = [
  { slug:'agoro-rock-hills-lamwo', title:'Agoro Rock Hills, Lamwo', location:'Lamwo District, Uganda', gate:'Northern Gate', date:'Mission Assignment', description:'Border intercession at a critical northern gate, standing in prayer for Uganda and South Sudan.', highlights:['Border intercession','Mountain prayer expeditions','Regional prayer mobilization'], lead:'Evangelist Catherine Tagoboleka' },
  { slug:'mt-rwenzori', title:'Mt. Rwenzori', location:'Rwenzori Mountains, Uganda', gate:'Western Gate', date:'Mission Assignment', description:'Prayer expedition to the Mountains of the Moon for territorial intercession and altar establishment.', highlights:['Mountain prayer expeditions','Altar establishment','Prophetic declarations'], lead:'Evangelist Catherine Tagoboleka' },
  { slug:'mt-elgon-mission', title:'Mt. Elgon  -  Wagagai Peak', location:'Mt. Elgon, Uganda', gate:'Eastern Region', date:'Mission Assignment', description:'High-place intercession at Wagagai Peak, contending for regional transformation.', highlights:['Mountain prayer expeditions','Territorial intercession','Altar establishment'], lead:'Evangelist Catherine Tagoboleka' },
  { slug:'migingo-island', title:'Migingo Island', location:'Lake Victoria', gate:'Lake Region', date:'Mission Assignment', description:'Island evangelism and intercession addressing territorial and economic spiritual gates.', highlights:['Island evangelism','Economic gate intercession','Prophetic prayer'], lead:'Evangelist Catherine Tagoboleka' },
  { slug:'nkonse-ssese-island', title:'Nkonse Ssese Island', location:'Ssese Islands, Uganda', gate:'Lake Region', date:'Mission Assignment', description:'Prayer mission to the islands, dismantling strongholds and raising worship to God.', highlights:['Island mission','Altar establishment','Intercessor mobilization'], lead:'Evangelist Catherine Tagoboleka' },
  { slug:'equator-zero-point', title:'Equator Zero Point', location:'Kayabwe, Uganda', gate:'Southern Gate', date:'Mission Assignment', description:'Prophetic intercession at the equator line, a symbolic global gate of balance and connection.', highlights:['Prophetic declarations','Spiritual mapping assignments','Gate intercession'], lead:'Evangelist Catherine Tagoboleka' },
  { slug:'kaiso-hoima-oil-region', title:'Hoima Oil Region  -  Kaiso', location:'Kaiso, Hoima, Uganda', gate:'Western Region', date:'Mission Assignment', description:'Economic gate intercession over the oil region, praying for righteousness and godly stewardship.', highlights:['Economic gate intercession','Territorial prayer','Prophetic declarations'], lead:'Evangelist Catherine Tagoboleka' },
  { slug:'moroto-napak', title:'Moroto and Napak', location:'Karamoja, Uganda', gate:'North Eastern Region', date:'Mission Assignment', description:'Mission to Karamoja for intercession, peace, and spiritual restoration.', highlights:['Regional intercession','Peace prayers','Community outreach'], lead:'Evangelist Catherine Tagoboleka' },
  { slug:'south-sudan-altar-parliament', title:'South Sudan Altar Parliament', location:'South Sudan', gate:'International Gate', date:'Mission Assignment', description:'Cross-border altar gathering for peace, reconciliation, and regional spiritual alignment.', highlights:['Cross-border ministry','Peace and reconciliation prayers','Altar establishment'], lead:'Evangelist Catherine Tagoboleka' },
];

export default function MissionsPage() {
  return (
    <>
      <PageHero kicker="Missions" title="Territorial Missions. Kingdom Impact." subtitle="Carrying the altar mandate to mountains, islands, borders, and nations through prayer and intercession." />
      <section className="py-20 sm:py-28 bg-pearl">
        <div className="container-shell">
          <Reveal><SectionHeading kicker="Mission Portfolio" title="Where We Have Stood in Prayer" text="Every mission is an assignment to reclaim territory for God and establish His altar." /></Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {missions.map((m, i) => (
              <Reveal key={m.slug} delay={i*0.04}>
                <Link to={`/ministry/missions/${m.slug}`} className="card-premium group block overflow-hidden h-full">
                  <MediaPlaceholder label={`${m.title}  -  official mission photo`} aspect="aspect-[4/3]" className="group-hover:scale-[1.02] transition-transform duration-700" />
                  <div className="p-6">
                    <p className="text-gold-dark text-[11px] font-accent tracking-[0.18em] uppercase mb-2 flex items-center gap-2"><MapPin size={12} />{m.location}</p>
                    <h3 className="font-display text-xl text-midnight mb-2 group-hover:text-burgundy transition">{m.title}</h3>
                    <p className="text-midnight/65 text-sm leading-relaxed mb-4">{m.description}</p>
                    <span className="inline-flex items-center gap-2 text-gold-dark font-semibold text-sm">View Mission <ArrowRight size={14} /></span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
