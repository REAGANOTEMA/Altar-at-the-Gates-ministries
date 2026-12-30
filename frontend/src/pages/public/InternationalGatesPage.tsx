import { Link } from 'react-router-dom';
import PageHero from '@/components/common/PageHero';
import { Reveal, SectionHeading } from '@/components/common/Reveal';
import MediaPlaceholder from '@/components/common/MediaPlaceholder';
import { ArrowRight, AlertCircle, RefreshCw, Globe } from 'lucide-react';
import { useApi } from '@/hooks/useApi';
import { normalizeGate, type RawGate } from '@/utilities/content';

const img = (name: string) => `${import.meta.env.BASE_URL}imgs/${name}`;

export default function InternationalGatesPage() {
  const { data, loading, error, reload } = useApi<RawGate[]>('/gates/international', []);
  const gates = (data || []).map(g => normalizeGate(g, 'international'));
  return (
    <>
      <PageHero image={img('Future Gates.jpg')} kicker="International Gates" title="The Altar Mandate Is Global" subtitle="Establishing altar centers across East and Central Africa through prayer, partnership, and territorial intercession." />
      <section className="py-20 sm:py-28 bg-pearl">
        <div className="container-shell">
          <Reveal><SectionHeading kicker="East & Central Africa" title="Gates Across the Nations" text="From the Nile corridor to coastal cities and ancient high places, the ministry is raising altars across nations." /></Reveal>

          {error && (
            <div role="alert" className="mb-8 max-w-2xl mx-auto p-4 bg-red-50 border border-red-200 text-red-700 rounded-sm flex flex-col sm:flex-row sm:items-center gap-3">
              <span className="flex items-start gap-2 flex-1"><AlertCircle size={18} className="mt-0.5 shrink-0" /><span>{error}</span></span>
              <button type="button" onClick={reload} className="btn-outline-gold !py-2 !px-4 !min-h-0 text-sm inline-flex items-center gap-2 self-start sm:self-auto"><RefreshCw size={14} /> Retry</button>
            </div>
          )}

          {loading && gates.length === 0 ? (
            <div className="text-center py-16 bg-white border border-gold/10 rounded-sm"><p className="text-midnight/60">Loading gates…</p></div>
          ) : (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8">
              {gates.map((g, i) => (
                <Reveal key={g.slug} delay={i * 0.05}>
                  <Link to={`/gates/international/${g.slug}`} className="card-premium group block overflow-hidden h-full">
                    <MediaPlaceholder src={g.image_url} label={`${g.name}  -  official mission photo`} aspect="aspect-[16/10]" className="group-hover:scale-[1.02] transition-transform duration-700" />
                    <div className="p-7">
                      {g.leader_name && <p className="text-gold-dark font-accent text-[11px] tracking-[0.2em] uppercase mb-2">{g.leader_name}</p>}
                      <h3 className="font-display text-2xl text-midnight mb-3 group-hover:text-burgundy transition">{g.name}</h3>
                      <p className="text-midnight/70 leading-relaxed mb-3">{g.description || g.spiritual_significance}</p>
                      {g.focus && <p className="text-sm text-midnight/60 mb-4"><span className="font-semibold text-midnight/80">Focus:</span> {g.focus}</p>}
                      <span className="inline-flex items-center gap-2 text-gold-dark font-semibold text-sm">Explore Gate <ArrowRight size={14} /></span>
                    </div>
                  </Link>
                </Reveal>
              ))}
              <Reveal delay={0.25}>
                <div className="h-full border border-dashed border-gold/35 bg-white/50 p-0 flex flex-col justify-end rounded-sm overflow-hidden relative min-h-[320px]">
                  <img src={img('Future Gates.jpg')} alt="Future gates" className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
                  <div className="absolute inset-0 bg-midnight/55" />
                  <div className="relative p-8 text-ivory">
                    <p className="section-kicker mb-3">Future Gates</p>
                    <h3 className="font-display text-2xl text-ivory mb-3">The Mandate Continues to Expand</h3>
                    <p className="text-ivory/75 leading-relaxed mb-4">Rwanda, Burundi, Somalia, and other nations as the ministry expands.</p>
                    <Link to="/partner" className="text-gold font-semibold inline-flex items-center gap-2">Partner for expansion <ArrowRight size={14} /></Link>
                  </div>
                </div>
              </Reveal>
            </div>
          )}

          {!loading && !error && gates.length === 0 && (
            <div className="text-center py-16 bg-white border border-gold/10 rounded-sm mt-8">
              <Globe className="mx-auto text-gold/40 mb-4" size={40} />
              <h3 className="font-display text-2xl text-midnight mb-2">No International Gates Published Yet</h3>
              <p className="text-midnight/60">International gate details will appear here once published by the ministry team.</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
