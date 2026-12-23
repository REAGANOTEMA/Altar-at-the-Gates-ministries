import PageHero from '@/components/common/PageHero';
import { Reveal, SectionHeading } from '@/components/common/Reveal';
import MediaPlaceholder from '@/components/common/MediaPlaceholder';
import TiltCard from '@/components/common/TiltCard';

const img = (name: string) => `${import.meta.env.BASE_URL}imgs/${name}`;

const leaders = [
  { name: 'Evangelist Catherine Miriam Atiang Tagoboleka', title: 'Founder & Vision Bearer / Executive Director', bio: 'Called by God to restore godly altars and deal with territorial gates across Uganda and the nations.', image: img('vision-bearer-teaching-intercessors-also-use-this-image-because-it-is-the-best-of-her.jpeg') },
  { name: 'Pr. Mulungi Joseph', title: 'Chairman, Board of Directors / Patron, Southern Gate', bio: 'Provides board leadership and spiritual oversight for the ministry mandate and the Southern Gate assignment.', image: img('chairman-board-of-directors-pr-mulungi.jpeg') },
  { name: 'Pr. Andrew Wakabi', title: 'Executive Chairman of Committee / Patron, Northern Gate', bio: 'Leads executive committee operations and supports Northern Gate assignments with prayerful governance.', image: img('executive-chairman-of-committee-pr-wakabi.jpeg') },
  { name: 'Pr. Nyaketcho Grace', title: 'Assistant Chairperson', bio: 'Supports executive committee leadership, coordination, and ministry administration.', image: img('assistant-chairman-committee.jpeg') },
  { name: 'Pr. Mafalda Ongom', title: 'Director of Finance', bio: 'Oversees ministry finance stewardship and accountability with integrity.', image: img('director-finance-pr-mafalda-ongom.jpeg') },
  { name: 'Evangelist Catherine (Apostle Catherine)', title: 'Vision Bearer / Intercessory Leader', bio: 'Leads territorial prayer missions, altar restoration assignments, and intercessory training.', image: img('apostle-catherine.jpeg') },
];

const board = [
  { name: 'Board of Directors', title: 'Spiritual Oversight', bio: 'Provides spiritual oversight, accountability, and strategic direction for the ministry mandate.', image: img('all-members-and-directors-group-images.jpeg') },
  { name: 'Prayer Watchers Team', title: 'Altar Watchers', bio: 'Standing in intercession and watchfulness at the altar.', image: img('watchers-altar-prayer-team-members.jpeg') },
  { name: 'Ministry Members & Directors', title: 'Serving Together', bio: 'United in service, prayer, and the mandate of altar restoration.', image: img('altar-members-prayer-watchers.jpeg') },
];

const committees = [
  { name: 'Prayer & Intercession Committee', title: 'Committee', bio: 'Coordinates prayer movements, altar assignments, and intercessory teams.', image: img('prayer-room.jpeg') },
  { name: 'Missions & Outreach Committee', title: 'Committee', bio: 'Plans territorial missions, evangelism outreaches, and gate assignments.', image: img('two-members-holding-banner-arise-uganda-arise-africa-this-is-the-time.jpeg') },
  { name: 'Worship & Events Committee', title: 'Committee', bio: 'Supports conferences, gatherings, and ministry event coordination.', image: img('vision-bearer-preaching-to-prayer-wariors.jpeg') },
  { name: 'Media & Communications Committee', title: 'Committee', bio: 'Manages communications, media, testimonies, and public ministry updates.', image: img('vision-bearer-teaching.jpeg') },
];

const members = [
  { name: 'Altar Prayer Watchers', title: 'Members', bio: 'Serving in prayer, missions, and ministry support.', image: img('altar-members-prayer-watchers.jpeg') },
  { name: 'Intercession Team', title: 'Members', bio: 'Standing in intercession and community outreach.', image: img('watchers-altar-prayer-team-members.jpeg') },
  { name: 'Women Intercessors', title: 'Members', bio: 'Women standing in the gap for families, churches, and nations.', image: img('woman-intercessors.jpeg') },
  { name: 'Men Intercessors', title: 'Members', bio: 'Men called to stand at the gates as priests and prayer warriors.', image: img('men-intercessors.jpeg') },
];

function PersonCard({ name, title, bio, delay = 0, aspect = 'aspect-[4/5]', image }: { name: string; title: string; bio: string; delay?: number; aspect?: string; image?: string }) {
  return (
    <Reveal delay={delay}>
      <TiltCard className="h-full">
        <div className="card-premium overflow-hidden h-full bg-white/95 backdrop-blur">
          <div className="relative">
            <MediaPlaceholder src={image} label={`${name} — official portrait`} aspect={aspect} />
            <div className="absolute inset-0 bg-gradient-to-t from-midnight/60 via-transparent to-transparent pointer-events-none" />
            <div className="absolute bottom-3 left-3 right-3">
              <span className="inline-block px-3 py-1 bg-midnight/55 border border-gold/25 text-gold text-[10px] font-accent tracking-[0.2em] uppercase backdrop-blur-sm">{title}</span>
            </div>
          </div>
          <div className="p-6">
            <h3 className="font-display text-2xl text-midnight mb-3">{name}</h3>
            <p className="text-midnight/68 leading-relaxed text-sm">{bio}</p>
          </div>
        </div>
      </TiltCard>
    </Reveal>
  );
}

export default function LeadershipPage() {
  return (
    <>
      <PageHero image={img('all-members-and-directors-group-images.jpeg')} kicker="Leadership" title="Servants Stewarding the Mandate" subtitle="Executive leadership, board of directors, committees, and members serving with humility, integrity, and prayer." />
      <section className="py-20 sm:py-28 bg-pearl">
        <div className="container-shell">
          <Reveal><SectionHeading kicker="Executive Leadership" title="Called to Lead. Anointed to Serve." text="Our leaders carry the ministry vision across Uganda and the nations." /></Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {leaders.map((l, i) => <PersonCard key={l.name} {...l} delay={i * 0.05} />)}
          </div>
        </div>
      </section>
      <section className="py-20 sm:py-28 bg-ivory">
        <div className="container-shell">
          <Reveal><SectionHeading kicker="Board of Directors" title="Oversight with Integrity" text="Board profiles and official portraits are managed by authorized administrators. Elegant placeholders display until official photos are uploaded." /></Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {board.map((l, i) => <PersonCard key={l.name + i} {...l} delay={i * 0.05} />)}
          </div>
        </div>
      </section>
      <section className="py-20 sm:py-28 bg-pearl">
        <div className="container-shell">
          <Reveal><SectionHeading kicker="Ministry Committees" title="Teams that Serve the Vision" text="Committees support prayer, missions, events, and communications." /></Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {committees.map((c, i) => (
              <Reveal key={c.name} delay={i*0.05}>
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
      <section className="py-20 sm:py-28 bg-midnight text-ivory relative overflow-hidden">
        <div className="absolute inset-0 pattern-lines opacity-20" />
        <div className="container-shell relative">
          <Reveal><SectionHeading light kicker="Ministry Members" title="A Family Serving at the Altar" text="Member portraits and profiles can be added and updated from the admin dashboard. Each profile keeps a premium image frame until official photos are uploaded." /></Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {members.map((m, i) => (
              <Reveal key={m.name + i} delay={i*0.05}>
                <TiltCard className="h-full">
                  <div className="h-full border border-gold/15 bg-white/[0.03] overflow-hidden rounded-sm">
                    <MediaPlaceholder src={m.image} label={`${m.name} — official portrait`} aspect="aspect-[4/5]" />
                    <div className="p-5">
                      <p className="text-gold font-accent text-[10px] tracking-[0.2em] uppercase mb-2">{m.title}</p>
                      <h3 className="font-display text-xl text-ivory mb-2">{m.name}</h3>
                      <p className="text-ivory/65 text-sm leading-relaxed">{m.bio}</p>
                    </div>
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
