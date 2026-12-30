import PageHero from '@/components/common/PageHero';
import { Reveal, SectionHeading } from '@/components/common/Reveal';
import MediaPlaceholder from '@/components/common/MediaPlaceholder';
import TiltCard from '@/components/common/TiltCard';
import { AlertCircle, RefreshCw, Users } from 'lucide-react';
import { useApi } from '@/hooks/useApi';
import { normalizeLeader, type RawLeader } from '@/utilities/content';

const img = (name: string) => `${import.meta.env.BASE_URL}imgs/${name}`;

const committees = [
  { name: 'Prayer & Intercession Committee', title: 'Committee', bio: 'Coordinates prayer movements, altar assignments, and intercessory teams.', image: img('prayer-room.jpeg') },
  { name: 'Missions & Outreach Committee', title: 'Committee', bio: 'Plans territorial missions, evangelism outreaches, and gate assignments.', image: img('two-members-holding-banner-arise-uganda-arise-africa-this-is-the-time.jpeg') },
  { name: 'Worship & Events Committee', title: 'Committee', bio: 'Supports conferences, gatherings, and ministry event coordination.', image: img('vision-bearer-preaching-to-prayer-wariors.jpeg') },
  { name: 'Media & Communications Committee', title: 'Committee', bio: 'Manages communications, media, testimonies, and public ministry updates.', image: img('vision-bearer-teaching.jpeg') },
];

function PersonCard({ name, title, bio, delay = 0, aspect = 'aspect-[4/5]', image }: { name: string; title: string; bio: string; delay?: number; aspect?: string; image?: string }) {
  return (
    <Reveal delay={delay}>
      <TiltCard className="h-full">
        <div className="card-premium overflow-hidden h-full bg-white/95 backdrop-blur">
          <div className="relative">
            <MediaPlaceholder src={image} label={`${name}, official portrait`} aspect={aspect} />
            <div className="absolute inset-0 bg-gradient-to-t from-midnight/60 via-transparent to-transparent pointer-events-none" />
            {title && (
              <div className="absolute bottom-3 left-3 right-3">
                <span className="inline-block px-3 py-1 bg-midnight/55 border border-gold/25 text-gold text-[10px] font-accent tracking-[0.2em] uppercase backdrop-blur-sm">{title}</span>
              </div>
            )}
          </div>
          <div className="p-6">
            <h3 className="font-display text-2xl text-midnight mb-3">{name}</h3>
            {bio && <p className="text-midnight/68 leading-relaxed text-sm">{bio}</p>}
          </div>
        </div>
      </TiltCard>
    </Reveal>
  );
}

export default function LeadershipPage() {
  const { data, loading, error, reload } = useApi<RawLeader[]>('/leadership', []);
  const seen = new Set<string>();
  const leaders = (data || []).map(normalizeLeader).filter(l => {
    const key = `${l.name.trim().toLowerCase()}|${l.title.trim().toLowerCase()}|${l.role_category}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const executive = leaders.filter(l => l.role_category === 'executive');
  const board = leaders.filter(l => l.role_category === 'board');
  const national = leaders.filter(l => l.role_category === 'national_gate');
  const international = leaders.filter(l => l.role_category === 'international_gate');
  const other = leaders.filter(l => !['executive', 'board', 'national_gate', 'international_gate'].includes(l.role_category));

  return (
    <>
      <PageHero image={img('all-members-and-directors-group-images.jpeg')} kicker="Leadership" title="Servants Stewarding the Mandate" subtitle="Executive leadership, board of directors, committees, and members serving with humility, integrity, and prayer." />
      <section className="py-20 sm:py-28 bg-pearl">
        <div className="container-shell">
          <Reveal><SectionHeading kicker="Executive Leadership" title="Called to Lead. Anointed to Serve." text="Our leaders carry the ministry vision across Uganda and the nations." /></Reveal>

          {error && (
            <div role="alert" className="mb-8 max-w-2xl mx-auto p-4 bg-red-50 border border-red-200 text-red-700 rounded-sm flex flex-col sm:flex-row sm:items-center gap-3">
              <span className="flex items-start gap-2 flex-1"><AlertCircle size={18} className="mt-0.5 shrink-0" /><span>{error}</span></span>
              <button type="button" onClick={reload} className="btn-outline-gold !py-2 !px-4 !min-h-0 text-sm inline-flex items-center gap-2 self-start sm:self-auto"><RefreshCw size={14} /> Retry</button>
            </div>
          )}

          {loading && leaders.length === 0 ? (
            <div className="text-center py-16 bg-white border border-gold/10 rounded-sm"><p className="text-midnight/60">Loading leadership profiles…</p></div>
          ) : leaders.length === 0 && !error ? (
            <div className="text-center py-16 bg-white border border-gold/10 rounded-sm">
              <Users className="mx-auto text-gold/40 mb-4" size={40} />
              <h3 className="font-display text-2xl text-midnight mb-2">Leadership Profiles Coming Soon</h3>
              <p className="text-midnight/60">Leadership profiles will appear here once published by the ministry team.</p>
            </div>
          ) : (
            <>
              {executive.length > 0 && (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {executive.map((l, i) => <PersonCard key={l.id} name={l.name} title={l.title} bio={l.bio} image={l.photo_url} delay={i * 0.05} />)}
                </div>
              )}
              {board.length > 0 && (
                <div className="mt-20">
                  <Reveal><SectionHeading kicker="Board of Directors" title="Oversight with Integrity" text="Board members provide spiritual oversight, accountability, and strategic direction for the ministry mandate." /></Reveal>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {board.map((l, i) => <PersonCard key={l.id} name={l.name} title={l.title} bio={l.bio} image={l.photo_url} delay={i * 0.05} />)}
                  </div>
                </div>
              )}
              {(national.length > 0 || international.length > 0 || other.length > 0) && (
                <div className="mt-20">
                  <Reveal><SectionHeading kicker="Gate Leadership" title="Leaders at the Gates" text="Coordinator profiles and official portraits are managed by authorized administrators." /></Reveal>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {[...national, ...international, ...other].map((l, i) => <PersonCard key={l.id} name={l.name} title={l.title} bio={l.bio} image={l.photo_url} delay={i * 0.05} />)}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>
      <section className="py-20 sm:py-28 bg-ivory">
        <div className="container-shell">
          <Reveal><SectionHeading kicker="Ministry Committees" title="Teams that Serve the Vision" text="Committees support prayer, missions, events, and communications." /></Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {committees.map((c, i) => (
              <Reveal key={c.name} delay={i * 0.05}>
                <TiltCard className="h-full">
                  <div className="card-premium p-7 h-full">
                    <MediaPlaceholder src={c.image} label={`${c.name} cover / members photo`} aspect="aspect-[4/3]" className="mb-5 rounded-sm" />
                    <p className="text-gold-dark font-accent text-[11px] tracking-[0.2em] uppercase mb-2">{c.title}</p>
                    <h3 className="font-display text-xl text-midnight mb-2">{c.name}</h3>
                    <p className="text-midnight/68 text-sm leading-relaxed">{c.bio}</p>
                  </div>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
