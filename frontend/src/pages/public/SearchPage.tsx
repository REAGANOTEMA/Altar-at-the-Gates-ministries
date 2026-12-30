import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PageHero from '@/components/common/PageHero';
import { Reveal } from '@/components/common/Reveal';
import { Search, AlertCircle, RefreshCw, FileText } from 'lucide-react';
import { api } from '@/services/api';

type SearchResult = {
  type: string; label: string; title: string; subtitle?: string; excerpt?: string; url: string;
};

const pages = [
  { title: 'About Us', to: '/about', text: 'Who we are vision mission values timeline' },
  { title: 'Founder', to: '/about/founder', text: 'Evangelist Catherine Miriam Atiang Tagoboleka' },
  { title: 'Leadership', to: '/about/leadership', text: 'Executive leadership team board directors' },
  { title: 'National Gates', to: '/gates/national', text: 'Eastern Southern Western Northern gates Uganda' },
  { title: 'International Gates', to: '/gates/international', text: 'South Sudan Tanzania Kenya Ethiopia DR Congo' },
  { title: 'Missions', to: '/ministry/missions', text: 'Mt Elgon Migingo Kaiso Hoima Agoro Rwenzori Equator Moroto Napak' },
  { title: 'Events', to: '/events', text: 'Conferences prayer gatherings calendar' },
  { title: 'Daily Word', to: '/daily-word', text: 'Devotional scripture prayer' },
  { title: 'Testimonies', to: '/ministry/testimonies', text: 'Stories transformation answered prayer' },
  { title: 'Give', to: '/give', text: 'Donate partnership Pesapal mobile money' },
  { title: 'Partner With Us', to: '/partner', text: 'Partnership support missions' },
  { title: 'Contact', to: '/contact', text: 'Prayer request inquiry phone email' },
];

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQ = searchParams.get('q') || '';
  const [q, setQ] = useState(initialQ);
  const [results, setResults] = useState<SearchResult[] | null>(null);
  const [searchedFor, setSearchedFor] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const runSearch = async (rawTerm: string) => {
    const term = rawTerm.trim();
    setError('');
    if (!term) { setResults(null); setSearchedFor(''); return; }
    setLoading(true);
    setSearchedFor(term);
    const lower = term.toLowerCase();
    const pageMatches: SearchResult[] = pages
      .filter(p => (p.title + ' ' + p.text).toLowerCase().includes(lower))
      .map(p => ({ type: 'page', label: 'Page', title: p.title, subtitle: p.to, excerpt: '', url: p.to }));
    try {
      if (term.length < 2) {
        setResults(pageMatches);
        return;
      }
      const res = await api.get<{ query: string; results: SearchResult[]; total: number }>(`/search?q=${encodeURIComponent(term)}`);
      const apiResults = Array.isArray(res?.results) ? res.results : [];
      const seen = new Set(apiResults.map(r => r.url + r.title));
      setResults([...apiResults, ...pageMatches.filter(p => !seen.has(p.url + p.title))]);
    } catch (caught: any) {
      setResults(pageMatches);
      setError(caught.message || 'Search is unavailable right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const term = searchParams.get('q') || '';
    setQ(term);
    if (term.trim()) runSearch(term); else { setResults(null); setSearchedFor(''); setError(''); }
    /* eslint-disable-next-line react-hooks/exhaustive-deps */
  }, [searchParams]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const term = q.trim();
    if (!term) { setSearchParams({}); setResults(null); setSearchedFor(''); return; }
    if (term === (searchParams.get('q') || '')) runSearch(term);
    else setSearchParams({ q: term });
  };

  const clear = () => { setQ(''); setSearchParams({}); setResults(null); setSearchedFor(''); setError(''); };

  return (
    <>
      <PageHero kicker="Search" title="Find What You Need" subtitle="Search ministry pages, events, daily words, missions, gates, and testimonies." compact />
      <section className="py-20 bg-pearl">
        <div className="container-shell max-w-4xl">
          <Reveal>
            <form onSubmit={submit} className="flex flex-col sm:flex-row gap-3 mb-4" role="search">
              <input className="input-premium flex-1" value={q} onChange={e => setQ(e.target.value)} placeholder="Search the ministry website..." aria-label="Search" maxLength={100} />
              <div className="flex gap-3">
                <button type="submit" disabled={loading} className="btn-gold disabled:opacity-60"><Search size={16} /> {loading ? 'Searching…' : 'Search'}</button>
                {(q || results) && <button type="button" onClick={clear} className="btn-outline-gold">Clear</button>}
              </div>
            </form>
            <p className="text-xs text-midnight/45 mb-8">Enter at least two characters to search ministry content.</p>

            {error && (
              <div role="alert" className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-sm flex flex-col sm:flex-row sm:items-center gap-3">
                <span className="flex items-start gap-2 flex-1"><AlertCircle size={18} className="mt-0.5 shrink-0" /><span>{error}</span></span>
                <button type="button" onClick={() => runSearch(q)} className="btn-outline-gold !py-2 !px-4 !min-h-0 text-sm inline-flex items-center gap-2 self-start sm:self-auto"><RefreshCw size={14} /> Retry</button>
              </div>
            )}

            {loading && (
              <div className="text-center py-14 bg-white border border-gold/10 rounded-sm"><p className="text-midnight/60">Searching…</p></div>
            )}

            {!loading && results && (
              results.length ? (
                <div>
                  <p className="text-sm text-midnight/55 mb-4">{results.length} result{results.length === 1 ? '' : 's'} for “{searchedFor}”</p>
                  <div className="space-y-4">
                    {results.map((r, i) => (
                      <Link key={`${r.type}-${r.url}-${i}`} to={r.url} className="block card-premium p-6 hover:border-gold/40 transition">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-gold/15 text-gold-dark uppercase tracking-wider text-[10px] font-bold"><FileText size={11} />{r.label}</span>
                        </div>
                        <h3 className="font-display text-xl text-midnight mb-1">{r.title}</h3>
                        {r.subtitle && <p className="text-midnight/50 text-sm mb-2">{r.subtitle}</p>}
                        {r.excerpt && <p className="text-midnight/65 text-sm leading-relaxed">{r.excerpt}</p>}
                      </Link>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-14 bg-white border border-gold/10 rounded-sm">
                  <p className="font-display text-2xl text-midnight mb-2">No results found</p>
                  <p className="text-midnight/60">Try a different search term.</p>
                </div>
              )
            )}

            {!loading && !results && !error && (
              <div className="text-center py-14 bg-white border border-gold/10 rounded-sm">
                <Search className="mx-auto text-gold/40 mb-4" size={38} />
                <p className="font-display text-2xl text-midnight mb-2">What are you looking for?</p>
                <p className="text-midnight/60">Search events, daily words, missions, gates, testimonies, and ministry pages.</p>
              </div>
            )}
          </Reveal>
        </div>
      </section>
    </>
  );
}
