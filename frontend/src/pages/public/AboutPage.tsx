import PageHero from '@/components/common/PageHero';
import { Reveal, SectionHeading } from '@/components/common/Reveal';
import MediaPlaceholder from '@/components/common/MediaPlaceholder';
import { BookOpen, Heart, Shield, Flame, Users, Scale, HandHeart, Mountain } from 'lucide-react';

const img = (name: string) => `${import.meta.env.BASE_URL}imgs/${name}`;

const values = [
  { icon: BookOpen, title: 'Belief in Scripture', text: 'We stand on the authority of the Word of God as our foundation for faith, prayer, and ministry.' },
  { icon: Flame, title: 'Holiness', text: 'We pursue a life consecrated to God, honoring Him in character, worship, and service.' },
  { icon: Shield, title: 'Integrity', text: 'We walk in truth, accountability, and transparency before God and people.' },
  { icon: Heart, title: 'Love and Unity', text: 'We serve together in Christ-like love, building unity within the body of Christ.' },
  { icon: Mountain, title: 'Resilience', text: 'We persevere in prayer and assignment, standing firm at the gates until Gods purpose is established.' },
  { icon: HandHeart, title: 'Commitment', text: 'We are devoted to the mandate, the people we serve, and the work of intercession.' },
  { icon: Scale, title: 'Righteousness', text: 'We seek to align lives, altars, and territories with the righteousness of God.' },
  { icon: Users, title: 'Intercession', text: 'We raise prayer warriors who stand in the gap for families, nations, and generations.' },
];

const timeline = [
  { year: '2016', title: 'Ministry Founded', text: 'Altar at the Gates Ministries was founded following a divine mandate to deal with spiritual gates and evil altars.' },
  { year: '2017', title: 'Official Launch at the Nile', text: 'The ministry was officially launched at the Source of the River Nile with its first prayer conference.' },
  { year: '2018', title: 'Official Registration', text: 'The ministry was officially registered, establishing a formal structure for national and international assignments.' },
  { year: '2017 - 2025', title: 'Missions & Conferences', text: 'Over 30 national missions and 20 conferences conducted across Uganda and beyond.' },
  { year: 'Today', title: 'Global Expansion', text: 'The mandate continues to expand through international gates, prayer movements, and altar establishment across nations.' },
];

export default function AboutPage() {
  return (
    <>
      <PageHero image={img('altar-members-prayer-watchers.jpeg')} kicker="About Us" title="A Ministry Raised to Restore Godly Altars" subtitle="Called by God to redeem territorial gates and establish godly altars across Uganda and the nations." />

      <section className="py-20 sm:py-28 bg-pearl">
        <div className="container-shell grid lg:grid-cols-2 gap-12 items-center">
          <Reveal>
            <MediaPlaceholder src={img('altar-members-prayer-watchers.jpeg')} label="Altar at the Gates prayer watchers" aspect="aspect-[4/5]" className="rounded-sm" />
          </Reveal>
          <Reveal delay={0.1}>
            <p className="section-kicker mb-4">Who We Are</p>
            <h2 className="section-title mb-5">Restoring Altars. Redeeming Gates.</h2>
            <div className="gold-rule mb-7" />
            <p className="text-midnight/75 text-lg leading-relaxed mb-5">Altar at the Gates Ministries is a prophetic, intercessory, altar-based ministry mandated by God to redeem territorial gates and establish godly altars in Uganda and the nations.</p>
            <p className="text-midnight/75 leading-relaxed mb-5">Founded in 2016 and officially launched in 2017 at the Source of the River Nile, the ministry conducts territorial missions, annual conferences and prayer movements, raising intercessors for national transformation.</p>
            <div className="bg-ivory border-l-4 border-gold p-6 mt-8">
              <p className="font-display text-xl text-midnight italic">"I have called you to deal with spiritual gates and evil altars."</p>
              <p className="text-gold-dark font-accent text-sm tracking-wider mt-3"> -  The Lord, 2015</p>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="vision" className="py-20 sm:py-28 bg-midnight text-ivory relative overflow-hidden">
        <div className="absolute inset-0 pattern-lines opacity-20" />
        <div className="container-shell relative grid md:grid-cols-2 gap-8">
          <Reveal>
            <div className="h-full p-8 sm:p-10 border border-gold/20 bg-white/[0.02] rounded-sm">
              <p className="section-kicker mb-3">Our Vision</p>
              <h2 className="font-display text-3xl sm:text-4xl mb-5">A World Aligned to God's Altar</h2>
              <div className="gold-rule mb-6" />
              <p className="text-ivory/75 leading-relaxed text-lg">To establish and maintain godly spiritual activities at territorial gates and altars while enhancing nationwide and global prayer movements.</p>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="h-full p-8 sm:p-10 border border-gold/20 bg-white/[0.02] rounded-sm">
              <p className="section-kicker mb-3">Our Mission</p>
              <h2 className="font-display text-3xl sm:text-4xl mb-5">Destroy. Dismantle. Establish.</h2>
              <div className="gold-rule mb-6" />
              <p className="text-ivory/75 leading-relaxed text-lg">To destroy evil altars, dismantle evil spiritual works and establish godly altars in fulfillment of Isaiah 19:19.</p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="py-20 sm:py-28 bg-ivory">
        <div className="container-shell">
          <Reveal><SectionHeading kicker="Core Values" title="The Values That Guide Our Mandate" text="Our ministry is anchored in biblical conviction, spiritual discipline, and a commitment to God's calling." /></Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={i * 0.04}>
                <div className="card-premium p-7 h-full">
                  <div className="w-12 h-12 rounded-sm bg-gold/10 border border-gold/25 flex items-center justify-center text-gold-dark mb-5"><v.icon size={22} /></div>
                  <h3 className="font-display text-xl text-midnight mb-2">{v.title}</h3>
                  <p className="text-midnight/68 text-sm leading-relaxed">{v.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-28 bg-pearl">
        <div className="container-shell">
          <Reveal><SectionHeading kicker="Ministry Timeline" title="A Journey of Obedience" text="Key milestones in the growth of Altar at the Gates Ministries." /></Reveal>
          <div className="max-w-4xl mx-auto">
            {timeline.map((t, i) => (
              <Reveal key={t.year} delay={i * 0.05}>
                <div className="flex gap-6 sm:gap-10 pb-10 last:pb-0">
                  <div className="flex flex-col items-center">
                    <div className="w-14 h-14 rounded-full bg-midnight border-2 border-gold flex items-center justify-center text-gold font-accent text-[10px] text-center leading-tight flex-shrink-0 px-1">{t.year}</div>
                    {i < timeline.length - 1 && <div className="w-px flex-1 bg-gold/25 mt-3" />}
                  </div>
                  <div className="pt-2 pb-4">
                    <h3 className="font-display text-2xl text-midnight mb-2">{t.title}</h3>
                    <p className="text-midnight/70 leading-relaxed">{t.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
