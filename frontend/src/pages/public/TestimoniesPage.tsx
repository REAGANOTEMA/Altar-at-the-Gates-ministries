import PageHero from '@/components/common/PageHero';
import { Reveal, SectionHeading } from '@/components/common/Reveal';
import { Quote } from 'lucide-react';
import { useApi } from '@/hooks/useApi';
import type { Testimony } from '@/types';

const fallback: Testimony[] = [
  { id:1, name:'Ministry Partner', location:'Uganda', content:'Through the prayer missions at the gates, we witnessed restoration in families and a renewed hunger for intercession in our community.', is_featured:true, status:'approved', created_at:new Date().toISOString() },
  { id:2, name:'Conference Attendee', location:'Jinja', content:'The teaching on altars and gates opened my eyes. I returned home committed to establishing a prayer altar in my family.', is_featured:true, status:'approved', created_at:new Date().toISOString() },
  { id:3, name:'Intercessor', location:'East Africa', content:'Being part of this movement has deepened my prayer life and given me understanding of territorial intercession.', is_featured:false, status:'approved', created_at:new Date().toISOString() },
];

export default function TestimoniesPage() {
  const { data } = useApi<Testimony[]>('/testimonies', fallback);
  const items = (data && data.length ? data : fallback).filter(t => t.status === 'approved');
  return (
    <>
      <PageHero image={`${import.meta.env.BASE_URL}imgs/altar-members-prayer-watchers.jpeg`} kicker="Testimonies" title="God at Work Through the Altar" subtitle="Stories of transformation, answered prayer, and divine encounters." />
      <section className="py-20 sm:py-28 bg-pearl">
        <div className="container-shell">
          <Reveal><SectionHeading kicker="Witnesses of Grace" title="Testimonies of Transformation" text="These testimonies glorify God and encourage faith. Members can submit testimonies for review by ministry administrators." /></Reveal>
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
            {items.map((t, i) => (
              <Reveal key={t.id} delay={i*0.05}>
                <div className="card-premium p-8 h-full">
                  <Quote className="text-gold/40 mb-4" size={28} />
                  <p className="text-midnight/75 leading-relaxed mb-6 italic">"{t.content}"</p>
                  <div className="gold-rule mb-4" />
                  <p className="font-semibold text-midnight">{t.name}</p>
                  <p className="text-midnight/50 text-sm">{t.location || 'Altar at the Gates Ministries'}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

