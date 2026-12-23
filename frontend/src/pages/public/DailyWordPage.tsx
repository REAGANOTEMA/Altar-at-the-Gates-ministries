import { Link } from 'react-router-dom';
import PageHero from '@/components/common/PageHero';
import { Reveal, SectionHeading } from '@/components/common/Reveal';
import { Calendar, ArrowRight, BookOpen } from 'lucide-react';
import { useApi } from '@/hooks/useApi';
import { formatDate } from '@/utilities/format';
import type { DailyWord } from '@/types';

const fallback: DailyWord[] = [
  { id:1, title:'An Altar to the LORD in the Land', scripture_reference:'Isaiah 19:19', scripture_text:'In that day shall there be an altar to the LORD in the midst of the land of Egypt, and a pillar at the border thereof to the LORD.', content:'God is restoring altars at the gates of nations. When an altar is raised, worship is restored, prayer is established, and God\'s presence is welcomed. Today, yield your life as a living altar and pray for your family, community, and nation.', author:'Evangelist Catherine Tagoboleka', published_at:new Date().toISOString(), status:'published', is_featured:true },
];

export default function DailyWordPage() {
  const { data } = useApi<DailyWord[]>('/daily-words', fallback);
  const words = (data && data.length ? data : fallback);
  const featured = words[0];
  return (
    <>
      <PageHero image={`${import.meta.env.BASE_URL}imgs/prayer-room.jpeg`} kicker="Daily Word" title="A Word for the Day" subtitle="Scripture, devotion, and prayer points to strengthen your walk and fuel your intercession." />
      <section className="py-20 sm:py-28 bg-pearl">
        <div className="container-shell grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7">
            <Reveal>
              <article className="bg-white border border-gold/10 shadow-card p-8 sm:p-10 rounded-sm">
                <p className="section-kicker mb-3">Today's Devotional</p>
                <h2 className="font-display text-3xl sm:text-4xl text-midnight mb-3">{featured.title}</h2>
                <p className="text-gold-dark font-semibold mb-5">{featured.scripture_reference}</p>
                <div className="gold-rule mb-6" />
                <blockquote className="font-display text-2xl text-midnight/90 italic leading-relaxed mb-6">"{featured.scripture_text}"</blockquote>
                <p className="text-midnight/75 leading-relaxed whitespace-pre-line mb-6">{featured.content}</p>
                <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-midnight/55 border-t border-midnight/10 pt-5">
                  <span>By {featured.author}</span>
                  <span>{formatDate(featured.published_at)}</span>
                </div>
              </article>
            </Reveal>
          </div>
          <div className="lg:col-span-5">
            <Reveal delay={0.1}>
              <div className="bg-midnight text-ivory p-8 rounded-sm mb-6">
                <p className="section-kicker mb-3">Previous Words</p>
                <h3 className="font-display text-2xl mb-5">Recent Devotionals</h3>
                <div className="space-y-4">
                  {words.slice(0,6).map(w => (
                    <Link key={w.id} to={`/daily-word/${w.id}`} className="block border-b border-white/10 pb-4 last:border-0 last:pb-0 group">
                      <p className="text-ivory/90 group-hover:text-gold transition font-medium">{w.title}</p>
                      <p className="text-ivory/45 text-xs mt-1">{w.scripture_reference} / {formatDate(w.published_at)}</p>
                    </Link>
                  ))}
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.15}>
              <div className="bg-white border border-gold/10 p-6 rounded-sm shadow-card">
                <div className="flex items-center gap-3 text-midnight mb-3"><BookOpen className="text-gold" size={20} /><h3 className="font-display text-xl">Subscribe for Daily Words</h3></div>
                <p className="text-midnight/65 text-sm mb-4">Get devotionals, prayer updates, and ministry announcements.</p>
                <Link to="/register" className="btn-outline-gold w-full justify-center">Create Account <ArrowRight size={15} /></Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}