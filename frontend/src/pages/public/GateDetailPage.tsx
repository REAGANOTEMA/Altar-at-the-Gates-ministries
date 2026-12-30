import { useParams, Link } from 'react-router-dom';
import PageHero from '@/components/common/PageHero';
import { Reveal } from '@/components/common/Reveal';
import MediaPlaceholder from '@/components/common/MediaPlaceholder';
import { MapPin, BookOpen, Flame, ArrowRight, AlertCircle, RefreshCw } from 'lucide-react';
import { useApi } from '@/hooks/useApi';
import { normalizeGate, type RawGate } from '@/utilities/content';

export default function GateDetailPage({ type }: { type: 'national' | 'international' }) {
  const { slug } = useParams();
  const { data, loading, error, reload } = useApi<RawGate | null>(`/gates/${type}/${slug}`, null);
  const { data: listData } = useApi<RawGate[]>(`/gates/${type}`, []);
  const gate = data ? normalizeGate(data, type) : null;
  const list = (listData || []).map(g => normalizeGate(g, type));
  const backTo = type === 'international' ? '/gates/international' : '/gates/national';

  if (loading && !gate) {
    return <div className="min-h-[60vh] flex items-center justify-center bg-pearl"><p className="text-midnight/60">Loading gate details…</p></div>;
  }

  if (error || !gate) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-pearl">
        <div className="text-center px-4">
          <h1 className="font-display text-4xl text-midnight mb-4">Gate Not Found</h1>
          <p className="text-midnight/65 mb-6">{error || 'The gate you are looking for could not be found or is not currently active.'}</p>
          <div className="flex flex-wrap gap-3 justify-center">
            {error && <button type="button" onClick={reload} className="btn-outline-gold inline-flex items-center gap-2"><RefreshCw size={15} /> Retry</button>}
            <Link to={backTo} className="btn-gold">Back to Gates</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHero image={gate.image_url} kicker={type === 'international' ? 'International Gate' : 'National Gate'} title={gate.name} subtitle={gate.spiritual_significance || gate.description} />
      <section className="py-20 sm:py-24 bg-pearl">
        <div className="container-shell grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-8">
            <Reveal>
              <MediaPlaceholder src={gate.image_url} label={`${gate.name}  -  official photo`} aspect="aspect-[16/9]" className="rounded-sm" />
            </Reveal>
            <Reveal>
              <div className="bg-white border border-gold/10 p-8 rounded-sm shadow-card">
                <p className="section-kicker mb-3">Spiritual Significance</p>
                <h2 className="font-display text-3xl text-midnight mb-4">Why This Gate Matters</h2>
                <div className="gold-rule mb-6" />
                <p className="text-midnight/75 leading-relaxed text-lg mb-6 whitespace-pre-line">{gate.spiritual_significance || gate.description || 'Gate information will be shared soon.'}</p>
                {gate.description && gate.spiritual_significance && <p className="text-midnight/70 leading-relaxed mb-6 whitespace-pre-line">{gate.description}</p>}
                {(gate.scripture_text || gate.scripture_ref) && (
                  <div className="bg-ivory p-6 border-l-4 border-gold">
                    {gate.scripture_text && <p className="font-display text-xl italic text-midnight">"{gate.scripture_text}"</p>}
                    {gate.scripture_ref && <p className="text-gold-dark mt-2 font-accent text-sm tracking-wider"> -  {gate.scripture_ref}</p>}
                  </div>
                )}
              </div>
            </Reveal>
            {gate.activities.length > 0 && (
              <Reveal>
                <div className="bg-white border border-gold/10 p-8 rounded-sm shadow-card">
                  <h3 className="font-display text-2xl text-midnight mb-4 flex items-center gap-3"><Flame className="text-gold" size={22} /> Ministry Activities</h3>
                  <ul className="space-y-3">
                    {gate.activities.map((a: string) => <li key={a} className="flex gap-3 text-midnight/75"><span className="w-1.5 h-1.5 bg-gold rounded-full mt-2 flex-shrink-0" />{a}</li>)}
                  </ul>
                  {gate.focus && <p className="mt-6 text-midnight/75"><span className="font-semibold text-midnight">Focus:</span> {gate.focus}</p>}
                </div>
              </Reveal>
            )}
          </div>
          <div className="lg:col-span-5 space-y-6">
            <Reveal delay={0.1}>
              <div className="bg-midnight text-ivory p-8 rounded-sm">
                <h3 className="font-display text-2xl mb-5">Gate Information</h3>
                <div className="space-y-4 text-sm">
                  <div className="flex gap-3"><MapPin size={16} className="text-gold mt-0.5" /><div><p className="text-ivory/50 uppercase tracking-wider text-[11px]">Location</p><p className="text-ivory/90">{gate.location}{gate.country && gate.country !== gate.location ? `, ${gate.country}` : ''}</p></div></div>
                  {gate.scripture_ref && <div className="flex gap-3"><BookOpen size={16} className="text-gold mt-0.5" /><div><p className="text-ivory/50 uppercase tracking-wider text-[11px]">Scripture</p><p className="text-ivory/90">{gate.scripture_ref}</p></div></div>}
                  {gate.leader_name && <div className="flex gap-3"><Flame size={16} className="text-gold mt-0.5" /><div><p className="text-ivory/50 uppercase tracking-wider text-[11px]">Gate Leader</p><p className="text-ivory/90">{gate.leader_name}</p></div></div>}
                </div>
                <div className="mt-8 flex flex-col gap-3">
                  <Link to="/give" className="btn-gold justify-center">Support This Gate</Link>
                  <Link to="/contact" className="btn-outline-light justify-center">Send Prayer Request</Link>
                </div>
              </div>
            </Reveal>
            {list.filter(g => g.slug !== gate.slug).length > 0 && (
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
            )}
          </div>
        </div>
      </section>
    </>
  );
}
