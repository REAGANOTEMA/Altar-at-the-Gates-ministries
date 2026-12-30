import { useParams, Link } from 'react-router-dom';
import PageHero from '@/components/common/PageHero';
import { Reveal } from '@/components/common/Reveal';
import MediaPlaceholder from '@/components/common/MediaPlaceholder';
import { MapPin, Calendar, User, Flame, ArrowRight, AlertCircle, RefreshCw } from 'lucide-react';
import { useApi } from '@/hooks/useApi';
import { assetUrl, normalizeMission, type RawMission } from '@/utilities/content';

const img = (name: string) => `${import.meta.env.BASE_URL}imgs/${name}`;

export default function MissionDetailPage() {
  const { slug } = useParams();
  const { data, loading, error, reload } = useApi<RawMission | null>(`/missions/${slug}`, null);
  const { data: allData } = useApi<RawMission[]>('/missions', []);
  const mission = data ? normalizeMission(data) : null;
  const others = (allData || []).map(normalizeMission).filter(m => m.slug !== slug).slice(0, 5);

  if (loading && !mission) {
    return <div className="min-h-[60vh] flex items-center justify-center bg-pearl"><p className="text-midnight/60">Loading mission…</p></div>;
  }
  if (error || !mission) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-pearl">
        <div className="text-center px-4">
          <h1 className="font-display text-4xl text-midnight mb-4">Mission Not Found</h1>
          <p className="text-midnight/65 mb-6">{error || 'The mission you are looking for could not be found or is not published.'}</p>
          <div className="flex flex-wrap gap-3 justify-center">
            {error && <button type="button" onClick={reload} className="btn-outline-gold inline-flex items-center gap-2"><RefreshCw size={15} /> Retry</button>}
            <Link to="/ministry/missions" className="btn-gold">Back to Missions</Link>
          </div>
        </div>
      </div>
    );
  }

  const image = mission.cover_image_url || img('all-members-and-directors-group-images.jpeg');
  return (
    <>
      <PageHero image={image} kicker="Mission" title={mission.title} subtitle={mission.description} />
      <section className="py-20 sm:py-24 bg-pearl">
        <div className="container-shell grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-8">
            <Reveal><MediaPlaceholder src={image} label={`${mission.title}, official mission photo`} aspect="aspect-[16/9]" className="rounded-sm" /></Reveal>
            <Reveal>
              <div className="bg-white border border-gold/10 p-8 rounded-sm shadow-card">
                <p className="section-kicker mb-3">Mission Overview</p>
                <h2 className="font-display text-3xl text-midnight mb-4">The Assignment</h2>
                <div className="gold-rule mb-6" />
                <p className="text-midnight/75 leading-relaxed text-lg whitespace-pre-line">{mission.description || 'Mission details will be shared soon.'}</p>
              </div>
            </Reveal>
            {mission.highlights.length > 0 && (
              <Reveal>
                <div className="bg-white border border-gold/10 p-8 rounded-sm shadow-card">
                  <h3 className="font-display text-2xl text-midnight mb-4 flex items-center gap-3"><Flame className="text-gold" size={22} /> Mission Highlights</h3>
                  <ul className="space-y-3">{mission.highlights.map(h => <li key={h} className="flex gap-3 text-midnight/75"><span className="w-1.5 h-1.5 bg-gold rounded-full mt-2 flex-shrink-0" />{h}</li>)}</ul>
                </div>
              </Reveal>
            )}
            <Reveal>
              {mission.gallery.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  {mission.gallery.map(g => <MediaPlaceholder key={g} src={assetUrl(g)} label={`${mission.title} mission photo`} aspect="aspect-[4/3]" className="rounded-sm" />)}
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  <MediaPlaceholder src={img('prayer-room.jpeg')} label="Prayer and intercession" aspect="aspect-[4/3]" className="rounded-sm" />
                  <MediaPlaceholder src={img('altar-members-prayer-watchers.jpeg')} label="Ministry prayer team" aspect="aspect-[4/3]" className="rounded-sm" />
                </div>
              )}
            </Reveal>
          </div>
          <div className="lg:col-span-5 space-y-6">
            <Reveal delay={0.1}>
              <div className="bg-midnight text-ivory p-8 rounded-sm">
                <h3 className="font-display text-2xl mb-5">Mission Details</h3>
                <div className="space-y-4 text-sm">
                  <div className="flex gap-3"><MapPin size={16} className="text-gold mt-0.5" /><div><p className="text-ivory/50 uppercase tracking-wider text-[11px]">Location</p><p>{mission.location || 'Uganda'}</p></div></div>
                  {mission.gate && <div className="flex gap-3"><Flame size={16} className="text-gold mt-0.5" /><div><p className="text-ivory/50 uppercase tracking-wider text-[11px]">Gate / Region</p><p>{mission.gate}</p></div></div>}
                  <div className="flex gap-3"><Calendar size={16} className="text-gold mt-0.5" /><div><p className="text-ivory/50 uppercase tracking-wider text-[11px]">Date</p><p>{mission.date_label}</p></div></div>
                  {mission.lead_minister && <div className="flex gap-3"><User size={16} className="text-gold mt-0.5" /><div><p className="text-ivory/50 uppercase tracking-wider text-[11px]">Lead Minister</p><p>{mission.lead_minister}</p></div></div>}
                </div>
                <div className="mt-8 flex flex-col gap-3">
                  <Link to="/give" className="btn-gold justify-center">Support This Mission</Link>
                  <Link to="/contact" className="btn-outline-light justify-center">Join a Mission</Link>
                </div>
              </div>
            </Reveal>
            {others.length > 0 && (
              <Reveal delay={0.15}>
                <div className="bg-white border border-gold/10 p-6 rounded-sm shadow-card">
                  <h3 className="font-display text-xl text-midnight mb-4">More Missions</h3>
                  <div className="space-y-2">{others.map(m => (
                    <Link key={m.slug} to={`/ministry/missions/${m.slug}`} className="flex items-center justify-between gap-3 py-2 border-b border-midnight/5 last:border-0 text-sm text-midnight/75 hover:text-gold-dark"><span>{m.title}</span><ArrowRight size={14} className="text-gold flex-shrink-0" /></Link>
                  ))}</div>
                </div>
              </Reveal>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
