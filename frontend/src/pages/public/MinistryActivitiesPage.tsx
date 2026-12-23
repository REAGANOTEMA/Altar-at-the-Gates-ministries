import PageHero from '@/components/common/PageHero';
import { Reveal, SectionHeading } from '@/components/common/Reveal';
import MediaPlaceholder from '@/components/common/MediaPlaceholder';
import { Mountain, Calendar, Globe, GraduationCap, Megaphone, Flame } from 'lucide-react';

const img = (name: string) => `${import.meta.env.BASE_URL}imgs/${name}`;

const activities = [
  { icon: Mountain, title: 'Territorial Prayer Missions', text: 'Mountain prayer expeditions, border assignments, island missions, and historical site intercession.', items: ['Mountain prayer expeditions','Border assignments','Island missions','Historical site intercession'], image: img('agoro-mountain.jpg') },
  { icon: Calendar, title: 'National Prayer Conferences', text: 'Gatherings that unite believers for worship, teaching, and corporate intercession.', items: ['May Conference','November Conference','Teaching sessions','Corporate intercession'], image: img('all-members-and-directors-group-images.jpeg') },
  { icon: Globe, title: 'International Gate Conferences', text: 'Cross-border altar activations and partnerships with ministries across nations.', items: ['Regional altar activations','Cross-border prayer initiatives','Partnerships with local ministries','Training regional intercessors'], image: img('DR Congo.jpg') },
  { icon: GraduationCap, title: 'Intercessory Training & Discipleship', text: 'Equipping believers to stand in prayer with understanding, authority, and spiritual maturity.', items: ['Prayer schools','Spiritual warfare training','Altar restoration workshops','Mentorship programs'], image: img('vision-bearer-teaching.jpeg') },
  { icon: Megaphone, title: 'Evangelism Outreach', text: 'Taking the gospel to streets, villages, and communities with compassion and power.', items: ['Street evangelism','Village outreaches','Youth ministry','New believer discipleship'], image: img('two-members-holding-banner-arise-uganda-arise-africa-this-is-the-time.jpeg') },
  { icon: Flame, title: 'Prayer Movements', text: 'Mobilizing men, women, youth, and regions into sustained prayer and intercession.', items: ['Wailing Faithful Women Army',"Youth DSM-A on Eagle's Wings","Men's intercessory teams",'Regional prayer networks'], image: img('watchers-altar-prayer-team-members.jpeg') },
];

export default function MinistryActivitiesPage() {
  return (
    <>
      <PageHero image={`${import.meta.env.BASE_URL}imgs/watchers-altar-prayer-team-members.jpeg`} kicker="Ministry Activities" title="Serving at the Altars of Nations" subtitle="From territorial missions to prayer conferences and discipleship, every activity advances the mandate to restore godly altars." />
      <section className="py-20 sm:py-28 bg-pearl">
        <div className="container-shell">
          <Reveal><SectionHeading kicker="What We Do" title="A Ministry in Motion" text="Our activities are prayer-led, mission-driven, and anchored in obedience to God's calling." /></Reveal>

          <Reveal>
            <div id="prayer-watch" className="mb-10 bg-midnight text-ivory rounded-sm border border-gold/20 shadow-premium overflow-hidden">
              <div className="p-7 sm:p-10 grid lg:grid-cols-2 gap-8 items-start">
                <div>
                  <p className="section-kicker mb-3">24/7 Prayer Watch</p>
                  <h3 className="font-display text-3xl sm:text-4xl mb-4">We Watch and Pray — Day and Night</h3>
                  <div className="gold-rule mb-6" />
                  <p className="text-ivory/75 leading-relaxed mb-4">The most active ministry at the altar is prayer. We keep a daily prayer watch at <span className="text-gold font-semibold">6:00 AM, 9:00 AM, 12:00 PM, 3:00 PM, 6:00 PM, 9:00 PM, 12:00 AM, and 3:00 AM</span> — every day.</p>
                  <p className="text-ivory/75 leading-relaxed mb-4">People come for <span className="text-gold font-semibold">day shifts</span> and <span className="text-gold font-semibold">night shifts</span>. We pray against evil altars, for families, churches, leaders, Uganda, Africa, and the entire world. We pray over every need, every gate, and every tithe/offering given to God's work.</p>
                  <p className="font-display text-xl text-gold/90 italic">"Watch and pray." — Matthew 26:41</p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {['6:00 AM','9:00 AM','12:00 PM','3:00 PM','6:00 PM','9:00 PM','12:00 AM','3:00 AM'].map((t,i)=> (
                    <div key={t} className={`p-4 rounded-sm border text-center ${i<4?'border-gold/25 bg-white/[0.04]':'border-ivory/10 bg-white/[0.02]'}`}>
                      <p className="text-gold font-accent text-xs tracking-[0.15em]">{i<4?'DAY':'NIGHT'}</p>
                      <p className="font-display text-xl text-ivory mt-1">{t}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>

          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8">
            {activities.map((a, i) => (
              <Reveal key={a.title} delay={i*0.05}>
                <div id={a.title.includes('Prayer Movements') ? 'prayer-movements' : undefined} className="card-premium overflow-hidden h-full">
                  <MediaPlaceholder src={a.image} label={a.title} aspect="aspect-[16/10]" />
                  <div className="p-8">
                    <div className="w-14 h-14 rounded-sm bg-gold/10 border border-gold/25 flex items-center justify-center text-gold-dark mb-6"><a.icon size={24} /></div>
                    <h3 className="font-display text-2xl text-midnight mb-3">{a.title}</h3>
                    <p className="text-midnight/70 leading-relaxed mb-5">{a.text}</p>
                    <ul className="space-y-2">{a.items.map(it => <li key={it} className="flex gap-3 text-sm text-midnight/70"><span className="w-1.5 h-1.5 bg-gold rounded-full mt-1.5 flex-shrink-0" />{it}</li>)}</ul>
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
