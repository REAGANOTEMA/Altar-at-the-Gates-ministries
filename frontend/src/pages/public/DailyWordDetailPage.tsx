import { useParams, Link } from 'react-router-dom';
import PageHero from '@/components/common/PageHero';
import { Reveal } from '@/components/common/Reveal';
import { useApi } from '@/hooks/useApi';
import { formatDate } from '@/utilities/format';
import type { DailyWord } from '@/types';

export default function DailyWordDetailPage() {
  const { id } = useParams();
  const { data } = useApi<DailyWord | null>(`/daily-words/${id}`, null);
  const w = data;
  return (
    <>
      <PageHero kicker="Daily Word" title={w?.title || 'Daily Word'} subtitle={w?.scripture_reference || 'Scripture, devotion, and prayer for today.'} compact />
      <section className="py-20 bg-pearl">
        <div className="container-shell max-w-4xl">
          <Reveal>
            <article className="bg-white border border-gold/10 shadow-card p-8 sm:p-12 rounded-sm">
              {w ? (
                <>
                  <p className="text-gold-dark font-semibold mb-5">{w.scripture_reference}</p>
                  <blockquote className="font-display text-2xl sm:text-3xl text-midnight/90 italic leading-relaxed mb-8">"{w.scripture_text}"</blockquote>
                  <div className="gold-rule mb-8" />
                  <div className="text-midnight/75 leading-relaxed whitespace-pre-line text-lg">{w.content}</div>
                  {w.prayer_points && <div className="mt-8 bg-ivory p-6 border-l-4 border-gold"><h3 className="font-display text-xl text-midnight mb-2">Prayer Points</h3><p className="text-midnight/75 whitespace-pre-line">{w.prayer_points}</p></div>}
                  <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-midnight/55 border-t border-midnight/10 pt-6 mt-10">
                    <span>By {w.author}</span><span>{formatDate(w.published_at)}</span>
                  </div>
                </>
              ) : (
                <div className="text-center py-10">
                  <p className="text-midnight/65 mb-6">This devotional will appear once published by ministry administrators.</p>
                  <Link to="/daily-word" className="btn-gold">Back to Daily Words</Link>
                </div>
              )}
            </article>
          </Reveal>
        </div>
      </section>
    </>
  );
}

