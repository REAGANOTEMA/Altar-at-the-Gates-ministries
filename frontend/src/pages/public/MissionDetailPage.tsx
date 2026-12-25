import { useParams, Link } from 'react-router-dom';
import PageHero from '@/components/common/PageHero';
import { Reveal } from '@/components/common/Reveal';
import MediaPlaceholder from '@/components/common/MediaPlaceholder';
import { MapPin, Calendar, User, Flame, ArrowRight } from 'lucide-react';
import { missions } from './MissionsPage';

const img = (name: string) => `${import.meta.env.BASE_URL}imgs/${name}`;
const missionImages: Record<string, string> = {
  'agoro-rock-hills-lamwo': img('agoro-mountain.jpg'),
  'mt-rwenzori': img('rwenzori-high-mountain.jpg'),
  'mt-elgon-mission': img('Mountain-Elgon.jpg'),
  'migingo-island': img('Migingo-Island.webp'),
  'nkonse-ssese-island': img('Ssese-Islands.jpg'),
  'equator-zero-point': img('Uganda_Equator_at_Kikorongo_equator_line_in_Kasese_District_02.jpg'),
  'kaiso-hoima-oil-region': img('Kaiso-Hoima Oil Region.jpg'),
  'moroto-napak': img('Mt. moroto and napak.jpeg'),
  'south-sudan-altar-parliament': img('South Sudan - Nile Gate.jpeg'),
};

export default function MissionDetailPage() {
  const { slug } = useParams();
  const mission = missions.find(m => m.slug === slug);
  if (!mission) {
    return <div className="min-h-[60vh] flex items-center justify-center bg-pearl"><div className="text-center"><h1 className="font-display text-4xl text-midnight mb-4">Mission Not Found</h1><Link to="/ministry/missions" className="btn-gold">Back to Missions</Link></div></div>;
  }
  const image = (slug && missionImages[slug]) || mission.image || img('all-members-and-directors-group-images.jpeg');
  return (
    <>
      <PageHero image={image} kicker="Mission" title={mission.title} subtitle={mission.description} />
      <section className="py-20 sm:py-24 bg-pearl">
        <div className="container-shell grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-8">
            <Reveal><MediaPlaceholder src={image} label={mission.slug === 'moroto-napak' ? 'Moroto and Napak mission in Karamoja, Uganda' : mission.slug === 'migingo-island' ? 'Migingo Island on Lake Victoria' : `${mission.title}, official mission photo`} aspect="aspect-[16/9]" className="rounded-sm" /></Reveal>
            <Reveal>
              <div className="bg-white border border-gold/10 p-8 rounded-sm shadow-card">
                <p className="section-kicker mb-3">Mission Overview</p>
                <h2 className="font-display text-3xl text-midnight mb-4">The Assignment</h2>
                <div className="gold-rule mb-6" />
                <p className="text-midnight/75 leading-relaxed text-lg">{mission.description}</p>
              </div>
            </Reveal>
            <Reveal>
              <div className="bg-white border border-gold/10 p-8 rounded-sm shadow-card">
                <h3 className="font-display text-2xl text-midnight mb-4 flex items-center gap-3"><Flame className="text-gold" size={22} /> Mission Highlights</h3>
                <ul className="space-y-3">{mission.highlights.map(h => <li key={h} className="flex gap-3 text-midnight/75"><span className="w-1.5 h-1.5 bg-gold rounded-full mt-2 flex-shrink-0" />{h}</li>)}</ul>
              </div>
            </Reveal>
            <Reveal>
              <div className="grid sm:grid-cols-2 gap-4">
                <MediaPlaceholder src={img('prayer-room.jpeg')} label="Prayer and intercession" aspect="aspect-[4/3]" className="rounded-sm" />
                <MediaPlaceholder src={img('altar-members-prayer-watchers.jpeg')} label="Ministry prayer team" aspect="aspect-[4/3]" className="rounded-sm" />
              </div>
            </Reveal>
          </div>
          <div className="lg:col-span-5 space-y-6">
            <Reveal delay={0.1}>
              <div className="bg-midnight text-ivory p-8 rounded-sm">
                <h3 className="font-display text-2xl mb-5">Mission Details</h3>
                <div className="space-y-4 text-sm">
                  <div className="flex gap-3"><MapPin size={16} className="text-gold mt-0.5" /><div><p className="text-ivory/50 uppercase tracking-wider text-[11px]">Location</p><p>{mission.location}</p></div></div>
                  <div className="flex gap-3"><Flame size={16} className="text-gold mt-0.5" /><div><p className="text-ivory/50 uppercase tracking-wider text-[11px]">Gate / Region</p><p>{mission.gate}</p></div></div>
                  <div className="flex gap-3"><Calendar size={16} className="text-gold mt-0.5" /><div><p className="text-ivory/50 uppercase tracking-wider text-[11px]">Date</p><p>{mission.date}</p></div></div>
                  <div className="flex gap-3"><User size={16} className="text-gold mt-0.5" /><div><p className="text-ivory/50 uppercase tracking-wider text-[11px]">Lead Minister</p><p>{mission.lead}</p></div></div>
                </div>
                <div className="mt-8 flex flex-col gap-3">
                  <Link to="/give" className="btn-gold justify-center">Support This Mission</Link>
                  <Link to="/contact" className="btn-outline-light justify-center">Join a Mission</Link>
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.15}>
              <div className="bg-white border border-gold/10 p-6 rounded-sm shadow-card">
                <h3 className="font-display text-xl text-midnight mb-4">More Missions</h3>
                <div className="space-y-2">{missions.filter(m=>m.slug!==mission.slug).slice(0,5).map(m => (
                  <Link key={m.slug} to={`/ministry/missions/${m.slug}`} className="flex items-center justify-between gap-3 py-2 border-b border-midnight/5 last:border-0 text-sm text-midnight/75 hover:text-gold-dark"><span>{m.title}</span><ArrowRight size={14} className="text-gold flex-shrink-0" /></Link>
                ))}</div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
