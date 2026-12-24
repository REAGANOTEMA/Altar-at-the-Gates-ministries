import { Link } from 'react-router-dom';
import PageHero from '@/components/common/PageHero';
import { Reveal, SectionHeading } from '@/components/common/Reveal';
import MediaPlaceholder from '@/components/common/MediaPlaceholder';
import { Calendar, MapPin, Clock, ArrowRight } from 'lucide-react';
import { useApi } from '@/hooks/useApi';
import { formatDate } from '@/utilities/format';
import type { EventItem } from '@/types';

const fallback: EventItem[] = [
  { id:1, title:'Mbarara/Kiruhura Gate Conference', slug:'mbarara-kiruhura-gate-conference', description:'A regional gate conference for prayer, intercession, and altar establishment in Southwestern Uganda.', location:'Mbarara / Kiruhura, Uganda', start_date:'2026-04-01', is_featured:false, is_published:true, registration_enabled:true, is_paid:false, template_key:'april' },
  { id:2, title:'Prophetic Prayer Conference', slug:'prophetic-prayer-conference', description:'Annual prophetic prayer gathering at the Source of the Nile for worship, teaching, and corporate intercession.', location:'Source of the River Nile, Jinja', start_date:'2026-05-01', is_featured:true, is_published:true, registration_enabled:true, is_paid:false, template_key:'may' },
  { id:3, title:'Western Gate Conference', slug:'western-gate-conference', description:'Intercession and altar establishment at the western gate of Uganda.', location:'Western Uganda', start_date:'2026-07-01', is_featured:false, is_published:true, registration_enabled:true, is_paid:false, template_key:'july' },
  { id:4, title:'Northern Gate Conference', slug:'northern-gate-conference', description:'Border intercession and regional prayer mobilization at the northern gate.', location:'Agoro Hills, Lamwo District', start_date:'2026-09-01', is_featured:false, is_published:true, registration_enabled:true, is_paid:false, template_key:'september' },
  { id:5, title:'Wailing Faithful Women Army', slug:'wailing-faithful-women-army', description:'A gathering of women intercessors standing in the gap for families and nations.', location:'Uganda', start_date:'2026-09-15', is_featured:false, is_published:true, registration_enabled:true, is_paid:false, template_key:'september-women' },
  { id:6, title:'Nile Prayer Conference', slug:'nile-prayer-conference', description:'Annual November gathering at the headquarters altar at the Source of the River Nile.', location:'Source of the River Nile, Jinja', start_date:'2026-11-01', is_featured:true, is_published:true, registration_enabled:true, is_paid:false, template_key:'november' },
  { id:7, title:'Youth DSM-A Gathering', slug:'youth-dsma-gathering', description:"Raising young intercessors on eagle's wings through prayer, worship, and discipleship.", location:'Uganda (Year-round)', start_date:'2026-06-01', is_featured:false, is_published:true, registration_enabled:true, is_paid:false, template_key:'year-round' },
  { id:8, title:'May 2027 Prayer Conference', slug:'may-2027-prayer-conference', description:'A featured prayer conference at the Source of the River Nile in Jinja, gathering intercessors for altar establishment and prayer movements from 3rd to 8th May 2027.', location:'Source of River Nile, Jinja', start_date:'2027-05-03', end_date:'2027-05-08', is_featured:true, is_published:true, registration_enabled:true, is_paid:false, template_key:'may-2027' },
];

export default function EventsPage() {
  const { data } = useApi<EventItem[]>('/events', fallback);
  const events = (data && data.length ? data : fallback).filter(e => e.is_published !== false);
  return (
    <>
      <PageHero image={`${import.meta.env.BASE_URL}imgs/all-members-and-directors-group-images.jpeg`} kicker="Events" title="Gather at the Altar" subtitle="Conferences, prayer gatherings, and ministry events across Uganda and the nations." />
      <section className="py-20 sm:py-28 bg-pearl">
        <div className="container-shell">
          <Reveal><SectionHeading kicker="Ministry Calendar" title="Upcoming & Annual Events" text="Join us in prayer, worship, and intercession. Administrators confirm actual dates before publishing scheduled events." /></Reveal>
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8">
            {events.map((e, i) => (
              <Reveal key={e.id || e.slug} delay={i*0.04}>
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
          {events.length === 0 && (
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
