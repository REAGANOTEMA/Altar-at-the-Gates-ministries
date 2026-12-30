import { Link } from 'react-router-dom';
import PageHero from '@/components/common/PageHero';
import { Reveal, SectionHeading } from '@/components/common/Reveal';
import MediaPlaceholder from '@/components/common/MediaPlaceholder';
import { ArrowRight, AlertCircle, RefreshCw, MapPin } from 'lucide-react';
import { useApi } from '@/hooks/useApi';
import { normalizeGate, type RawGate } from '@/utilities/content';

const img = (name: string) => `${import.meta.env.BASE_URL}imgs/${name}`;

export const otherAssignments = [
  { name: 'West Nile Gate  -  Pakwach', image: img('west-nile-gate-pakwach.jpg') },
  { name: 'Sheema/Kitagata  -  Western Region', image: img('Sheema-Kitagata.jpg') },
  { name: 'Mbarara and Kiruhura  -  Southwestern Uganda', image: img('Kanyaryeru_Kiruhura_District.jpg') },
  { name: 'Akokoro  -  Lake Kyoga Region', image: img('Akokoro.jpg') },
];

export default function NationalGatesPage() {
  const { data, loading, error, reload } = useApi<RawGate[]>('/gates/national', []);
  const nationalGates = (data || []).map(g => normalizeGate(g, 'national'));
  return (
    <>
      <PageHero image={img('source-of-the-River-Nile.jpg')} kicker="National Gates" title="The Four Major Gates of Uganda" subtitle="Strategic territorial gates where the ministry stands in prayer to redeem land and establish godly altars." />
      <section className="py-20 sm:py-28 bg-pearl">
        <div className="container-shell">
          <Reveal><SectionHeading kicker="Uganda's Spiritual Gates" title="Standing at the Entry Points of the Nation" text="Each gate carries prophetic significance and a mandate for intercession, altar restoration, and spiritual transformation." /></Reveal>

          {error && (
            <div role="alert" className="mb-8 max-w-2xl mx-auto p-4 bg-red-50 border border-red-200 text-red-700 rounded-sm flex flex-col sm:flex-row sm:items-center gap-3">
              <span className="flex items-start gap-2 flex-1"><AlertCircle size={18} className="mt-0.5 shrink-0" /><span>{error}</span></span>
              <button type="button" onClick={reload} className="btn-outline-gold !py-2 !px-4 !min-h-0 text-sm inline-flex items-center gap-2 self-start sm:self-auto"><RefreshCw size={14} /> Retry</button>
            </div>
          )}

          {loading && nationalGates.length === 0 ? (
            <div className="text-center py-16 bg-white border border-gold/10 rounded-sm"><p className="text-midnight/60">Loading gates…</p></div>
          ) : nationalGates.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-8">
              {nationalGates.map((g, i) => (
                <Reveal key={g.slug} delay={i * 0.05}>
                  <Link to={`/gates/national/${g.slug}`} className="card-premium group block overflow-hidden h-full">
                    <MediaPlaceholder src={g.image_url} label={`${g.name}  -  official photo`} aspect="aspect-[16/9]" className="group-hover:scale-[1.02] transition-transform duration-700" />
                    <div className="p-7">
                      <p className="text-gold-dark font-accent text-[11px] tracking-[0.2em] uppercase mb-2">{g.location}</p>
                      <h3 className="font-display text-2xl text-midnight mb-3 group-hover:text-burgundy transition">{g.name}</h3>
                      <p className="text-midnight/70 leading-relaxed mb-4">{g.spiritual_significance || g.description}</p>
                      {g.scripture_text && <p className="font-display italic text-midnight/80 mb-4">"{g.scripture_text}" {g.scripture_ref && <span className="text-gold-dark not-italic text-sm"> -  {g.scripture_ref}</span>}</p>}
                      <span className="inline-flex items-center gap-2 text-gold-dark font-semibold text-sm">View Gate Details <ArrowRight size={14} /></span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          ) : !error ? (
            <div className="text-center py-16 bg-white border border-gold/10 rounded-sm">
              <MapPin className="mx-auto text-gold/40 mb-4" size={40} />
              <h3 className="font-display text-2xl text-midnight mb-2">No National Gates Published Yet</h3>
              <p className="text-midnight/60">Gate details will appear here once published by the ministry team.</p>
            </div>
          ) : null}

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
