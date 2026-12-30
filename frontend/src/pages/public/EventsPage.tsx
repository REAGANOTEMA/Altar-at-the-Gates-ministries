import { Link } from 'react-router-dom';
import PageHero from '@/components/common/PageHero';
import { Reveal, SectionHeading } from '@/components/common/Reveal';
import MediaPlaceholder from '@/components/common/MediaPlaceholder';
import { Calendar, MapPin, Clock, ArrowRight, AlertCircle, RefreshCw } from 'lucide-react';
import { useApi } from '@/hooks/useApi';
import { formatDate } from '@/utilities/format';
import type { EventItem } from '@/types';

export default function EventsPage() {
  const { data, loading, error, reload } = useApi<EventItem[]>('/events', []);
  const events = (data || []).filter(e => e.is_published !== false);
  return (
    <>
      <PageHero image={`${import.meta.env.BASE_URL}imgs/all-members-and-directors-group-images.jpeg`} kicker="Events" title="Gather at the Altar" subtitle="Conferences, prayer gatherings, and ministry events across Uganda and the nations." />
      <section className="py-20 sm:py-28 bg-pearl">
        <div className="container-shell">
          <Reveal><SectionHeading kicker="Ministry Calendar" title="Upcoming & Annual Events" text="Join us in prayer, worship, and intercession. Administrators confirm actual dates before publishing scheduled events." /></Reveal>

          {error && (
            <div role="alert" className="mb-8 max-w-2xl mx-auto p-4 bg-red-50 border border-red-200 text-red-700 rounded-sm flex flex-col sm:flex-row sm:items-center gap-3">
              <span className="flex items-start gap-2 flex-1"><AlertCircle size={18} className="mt-0.5 shrink-0" /><span>{error}</span></span>
              <button type="button" onClick={reload} className="btn-outline-gold !py-2 !px-4 !min-h-0 text-sm inline-flex items-center gap-2 self-start sm:self-auto"><RefreshCw size={14} /> Retry</button>
            </div>
          )}

          {loading && events.length === 0 ? (
            <div className="text-center py-16 bg-white border border-gold/10 rounded-sm"><p className="text-midnight/60">Loading events…</p></div>
          ) : (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8">
              {events.map((e, i) => (
                <Reveal key={e.id || e.slug} delay={i * 0.04}>
                  <Link to={`/events/${e.slug}`} className="card-premium group block overflow-hidden h-full">
                    <MediaPlaceholder label={`${e.title} banner`} aspect="aspect-[16/10]" src={e.banner_url} className="group-hover:scale-[1.02] transition-transform duration-700" />
                    <div className="p-6">
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-midnight/55 mb-3">
                        {e.is_featured && <span className="inline-flex items-center px-2 py-1 bg-gold/15 text-gold-dark uppercase tracking-wider text-[10px] font-bold">Featured · Upcoming</span>}
                        <span className="inline-flex items-center gap-1.5"><Calendar size={13} className="text-gold" />{formatDate(e.start_date)}{e.end_date ? ` – ${formatDate(e.end_date)}` : ''}</span>
                        {e.start_time && <span className="inline-flex items-center gap-1.5"><Clock size={13} className="text-gold" />{e.start_time}</span>}
                      </div>
                      <h3 className="font-display text-2xl text-midnight mb-2 group-hover:text-burgundy transition">{e.title}</h3>
                      <p className="text-midnight/65 text-sm leading-relaxed mb-4 line-clamp-3">{e.description}</p>
                      <p className="text-sm text-midnight/60 flex items-center gap-2 mb-4"><MapPin size={14} className="text-gold flex-shrink-0" />{e.location}</p>
                      <span className="inline-flex items-center gap-2 text-gold-dark font-semibold text-sm">Event Details <ArrowRight size={14} /></span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}

          {!loading && !error && events.length === 0 && (
            <div className="text-center py-16 bg-white border border-gold/10 rounded-sm">
              <Calendar className="mx-auto text-gold/40 mb-4" size={40} />
              <h3 className="font-display text-2xl text-midnight mb-2">No Upcoming Events Yet</h3>
              <p className="text-midnight/60">Please check back soon for upcoming conferences and gatherings.</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
