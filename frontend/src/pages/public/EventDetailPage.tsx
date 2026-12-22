import { useParams, Link } from 'react-router-dom';
import PageHero from '@/components/common/PageHero';
import { Reveal } from '@/components/common/Reveal';
import MediaPlaceholder from '@/components/common/MediaPlaceholder';
import { Calendar, MapPin, Clock, ArrowRight } from 'lucide-react';
import { useApi } from '@/hooks/useApi';
import { formatDate } from '@/utilities/format';
import type { EventItem } from '@/types';

export default function EventDetailPage() {
  const { slug } = useParams();
  const { data } = useApi<EventItem | null>(`/events/${slug}`, null);
  const e = data;
  if (!e) return <div className="min-h-[60vh] flex items-center justify-center bg-pearl"><div className="text-center px-4"><h1 className="font-display text-4xl text-midnight mb-3">Event</h1><p className="text-midnight/65 mb-6">Event details will appear here once published by administrators.</p><Link to="/events" className="btn-gold">Back to Events</Link></div></div>;
  return (
    <>
      <PageHero kicker="Event" title={e.title} subtitle={e.description} />
      <section className="py-20 bg-pearl">
        <div className="container-shell grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-8">
            <Reveal><MediaPlaceholder label={`${e.title} banner`} aspect="aspect-[16/9]" src={e.banner_url} className="rounded-sm" /></Reveal>
            <Reveal><div className="bg-white border border-gold/10 p-8 rounded-sm shadow-card"><h2 className="font-display text-3xl text-midnight mb-4">About This Event</h2><div className="gold-rule mb-6" /><p className="text-midnight/75 leading-relaxed whitespace-pre-line">{e.description}</p></div></Reveal>
          </div>
          <div className="lg:col-span-5">
            <Reveal delay={0.1}><div className="bg-midnight text-ivory p-8 rounded-sm">
              <h3 className="font-display text-2xl mb-5">Event Details</h3>
              <div className="space-y-4 text-sm">
                <div className="flex gap-3"><Calendar size={16} className="text-gold mt-0.5" /><div><p className="text-ivory/50 uppercase tracking-wider text-[11px]">Date</p><p>{formatDate(e.start_date)}{e.end_date ? ` - ${formatDate(e.end_date)}` : ''}</p></div></div>
                {(e.start_time || e.end_time) && <div className="flex gap-3"><Clock size={16} className="text-gold mt-0.5" /><div><p className="text-ivory/50 uppercase tracking-wider text-[11px]">Time</p><p>{e.start_time || ''}{e.end_time ? ` - ${e.end_time}` : ''}</p></div></div>}
                <div className="flex gap-3"><MapPin size={16} className="text-gold mt-0.5" /><div><p className="text-ivory/50 uppercase tracking-wider text-[11px]">Location</p><p>{e.location}</p></div></div>
              </div>
              <div className="mt-8 flex flex-col gap-3">
                <Link to="/contact" className="btn-gold justify-center">Register / Inquire</Link>
                <Link to="/events" className="btn-outline-light justify-center">All Events <ArrowRight size={15} /></Link>
              </div>
            </div></Reveal>
          </div>
        </div>
      </section>
    </>
  );
}

