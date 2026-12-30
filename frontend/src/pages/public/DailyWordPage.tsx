import { Link } from 'react-router-dom';
import PageHero from '@/components/common/PageHero';
import { Reveal } from '@/components/common/Reveal';
import { ArrowRight, BookOpen, AlertCircle, RefreshCw } from 'lucide-react';
import { useApi } from '@/hooks/useApi';
import { formatDate } from '@/utilities/format';
import type { DailyWord } from '@/types';

export default function DailyWordPage() {
  const { data, loading, error, reload } = useApi<DailyWord[]>('/daily-words', []);
  const words = data || [];
  const featured = words[0];

  return (
    <>
      <PageHero image={`${import.meta.env.BASE_URL}imgs/prayer-room.jpeg`} kicker="Daily Word" title="A Word for the Day" subtitle="Scripture, devotion, and prayer points to strengthen your walk and fuel your intercession." />
      <section className="py-20 sm:py-28 bg-pearl">
        <div className="container-shell grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7">
            {error && (
              <div role="alert" className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-sm flex flex-col sm:flex-row sm:items-center gap-3">
                <span className="flex items-start gap-2 flex-1"><AlertCircle size={18} className="mt-0.5 shrink-0" /><span>{error}</span></span>
                <button type="button" onClick={reload} className="btn-outline-gold !py-2 !px-4 !min-h-0 text-sm inline-flex items-center gap-2 self-start sm:self-auto"><RefreshCw size={14} /> Retry</button>
              </div>
            )}
            <Reveal>
              {loading && !featured ? (
                <div className="bg-white border border-gold/10 shadow-card p-8 sm:p-10 rounded-sm"><p className="text-midnight/60">Loading today's devotional…</p></div>
              ) : featured ? (
                <article className="bg-white border border-gold/10 shadow-card p-8 sm:p-10 rounded-sm">
                  <p className="section-kicker mb-3">Today's Devotional</p>
                  <h2 className="font-display text-3xl sm:text-4xl text-midnight mb-3">{featured.title}</h2>
                  <p className="text-gold-dark font-semibold mb-5">{featured.scripture_reference}</p>
                  <div className="gold-rule mb-6" />
                  <blockquote className="font-display text-2xl text-midnight/90 italic leading-relaxed mb-6">"{featured.scripture_text}"</blockquote>
                  <p className="text-midnight/75 leading-relaxed whitespace-pre-line mb-6">{featured.content}</p>
                  <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-midnight/55 border-t border-midnight/10 pt-5">
                    <span>By {featured.author || 'Altar at the Gates Ministries'}</span>
                    <span>{formatDate(featured.published_at)}</span>
                  </div>
                  <div className="mt-6">
                    <Link to={`/daily-word/${featured.id}`} className="btn-gold !py-2.5 !min-h-0 text-sm inline-flex items-center gap-2">Read & Comment <ArrowRight size={15} /></Link>
                  </div>
                </article>
              ) : !error ? (
                <div className="bg-white border border-gold/10 shadow-card p-8 sm:p-10 rounded-sm text-center">
                  <BookOpen className="mx-auto text-gold/40 mb-4" size={40} />
                  <h2 className="font-display text-2xl text-midnight mb-2">No Devotionals Published Yet</h2>
                  <p className="text-midnight/60">New daily words will appear here once published by the ministry team.</p>
                </div>
              ) : null}
            </Reveal>
          </div>
          <div className="lg:col-span-5">
            <Reveal delay={0.1}>
              <div className="bg-midnight text-ivory p-8 rounded-sm mb-6">
                <p className="section-kicker mb-3">Previous Words</p>
                <h3 className="font-display text-2xl mb-5">Recent Devotionals</h3>
                {words.length > 0 ? (
                  <div className="space-y-4">
                    {words.slice(0, 6).map(w => (
                      <Link key={w.id} to={`/daily-word/${w.id}`} className="block border-b border-white/10 pb-4 last:border-0 last:pb-0 group">
                        <p className="text-ivory/90 group-hover:text-gold transition font-medium">{w.title}</p>
                        <p className="text-ivory/45 text-xs mt-1">{w.scripture_reference} / {formatDate(w.published_at)}</p>
                      </Link>
                    ))}
                  </div>
                ) : <p className="text-ivory/50 text-sm">{loading ? 'Loading…' : 'No devotionals available yet.'}</p>}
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
