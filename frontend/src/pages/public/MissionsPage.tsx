import { Link } from 'react-router-dom';
import PageHero from '@/components/common/PageHero';
import { Reveal, SectionHeading } from '@/components/common/Reveal';
import MediaPlaceholder from '@/components/common/MediaPlaceholder';
import { ArrowRight, MapPin, AlertCircle, RefreshCw, Compass } from 'lucide-react';
import { useApi } from '@/hooks/useApi';
import { normalizeMission, type RawMission } from '@/utilities/content';

export default function MissionsPage() {
  const { data, loading, error, reload } = useApi<RawMission[]>('/missions', []);
  const missions = (data || []).map(normalizeMission);

  return (
    <>
      <PageHero image={`${import.meta.env.BASE_URL}imgs/two-members-holding-banner-arise-uganda-arise-africa-this-is-the-time.jpeg`} kicker="Missions" title="Territorial Missions. Kingdom Impact." subtitle="Carrying the altar mandate to mountains, islands, borders, and nations through prayer and intercession." />
      <section className="py-20 sm:py-28 bg-pearl">
        <div className="container-shell">
          <Reveal><SectionHeading kicker="Mission Portfolio" title="Where We Have Stood in Prayer" text="Every mission is an assignment to reclaim territory for God and establish His altar." /></Reveal>

          {error && (
            <div role="alert" className="mb-8 max-w-2xl mx-auto p-4 bg-red-50 border border-red-200 text-red-700 rounded-sm flex flex-col sm:flex-row sm:items-center gap-3">
              <span className="flex items-start gap-2 flex-1"><AlertCircle size={18} className="mt-0.5 shrink-0" /><span>{error}</span></span>
              <button type="button" onClick={reload} className="btn-outline-gold !py-2 !px-4 !min-h-0 text-sm inline-flex items-center gap-2 self-start sm:self-auto"><RefreshCw size={14} /> Retry</button>
            </div>
          )}

          {loading && missions.length === 0 ? (
            <div className="text-center py-16 bg-white border border-gold/10 rounded-sm"><p className="text-midnight/60">Loading missions…</p></div>
          ) : missions.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {missions.map((m, i) => (
                <Reveal key={m.slug} delay={i * 0.04}>
                  <Link to={`/ministry/missions/${m.slug}`} className="card-premium group block overflow-hidden h-full">
                    <MediaPlaceholder src={m.cover_image_url} label={`${m.title}, official mission photo`} aspect="aspect-[4/3]" className="group-hover:scale-[1.02] transition-transform duration-700" />
                    <div className="p-6">
                      <p className="text-gold-dark text-[11px] font-accent tracking-[0.18em] uppercase mb-2 flex items-center gap-2"><MapPin size={12} />{m.location}</p>
                      <h3 className="font-display text-xl text-midnight mb-2 group-hover:text-burgundy transition">{m.title}</h3>
                      <p className="text-midnight/65 text-sm leading-relaxed mb-4 line-clamp-3">{m.description}</p>
                      <span className="inline-flex items-center gap-2 text-gold-dark font-semibold text-sm">View Mission <ArrowRight size={14} /></span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          ) : !error ? (
            <div className="text-center py-16 bg-white border border-gold/10 rounded-sm">
              <Compass className="mx-auto text-gold/40 mb-4" size={40} />
              <h3 className="font-display text-2xl text-midnight mb-2">No Missions Published Yet</h3>
              <p className="text-midnight/60">Mission assignments will appear here once published by the ministry team.</p>
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}
