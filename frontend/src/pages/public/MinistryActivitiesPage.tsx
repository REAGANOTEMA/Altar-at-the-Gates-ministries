import PageHero from '@/components/common/PageHero';
import { Reveal, SectionHeading } from '@/components/common/Reveal';
import MediaPlaceholder from '@/components/common/MediaPlaceholder';
import { Mountain, Calendar, Globe, GraduationCap, Megaphone, Flame } from 'lucide-react';

const activities = [
  { icon: Mountain, title: 'Territorial Prayer Missions', text: 'Mountain prayer expeditions, border assignments, island missions, and historical site intercession.', items: ['Mountain prayer expeditions','Border assignments','Island missions','Historical site intercession'] },
  { icon: Calendar, title: 'National Prayer Conferences', text: 'Gatherings that unite believers for worship, teaching, and corporate intercession.', items: ['May Conference','November Conference','Teaching sessions','Corporate intercession'] },
  { icon: Globe, title: 'International Gate Conferences', text: 'Cross-border altar activations and partnerships with ministries across nations.', items: ['Regional altar activations','Cross-border prayer initiatives','Partnerships with local ministries','Training regional intercessors'] },
  { icon: GraduationCap, title: 'Intercessory Training & Discipleship', text: 'Equipping believers to stand in prayer with understanding, authority, and spiritual maturity.', items: ['Prayer schools','Spiritual warfare training','Altar restoration workshops','Mentorship programs'] },
  { icon: Megaphone, title: 'Evangelism Outreach', text: 'Taking the gospel to streets, villages, and communities with compassion and power.', items: ['Street evangelism','Village outreaches','Youth ministry','New believer discipleship'] },
  { icon: Flame, title: 'Prayer Movements', text: 'Mobilizing men, women, youth, and regions into sustained prayer and intercession.', items: ['Wailing Faithful Women Army','Youth DSM-A on Eagle\'s Wings',"Men's intercessory teams",'Regional prayer networks'] },
];

export default function MinistryActivitiesPage() {
  return (
    <>
      <PageHero image={`${import.meta.env.BASE_URL}imgs/watchers-altar-prayer-team-members.jpeg`} kicker="Ministry Activities" title="Serving at the Altars of Nations" subtitle="From territorial missions to prayer conferences and discipleship, every activity advances the mandate to restore godly altars." />
      <section className="py-20 sm:py-28 bg-pearl">
        <div className="container-shell">
          <Reveal><SectionHeading kicker="What We Do" title="A Ministry in Motion" text="Our activities are prayer-led, mission-driven, and anchored in obedience to God's calling." /></Reveal>
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8">
            {activities.map((a, i) => (
              <Reveal key={a.title} delay={i*0.05}>
                <div id={a.title.includes('Prayer Movements') ? 'prayer-movements' : undefined} className="card-premium p-8 h-full">
                  <div className="w-14 h-14 rounded-sm bg-gold/10 border border-gold/25 flex items-center justify-center text-gold-dark mb-6"><a.icon size={24} /></div>
                  <h3 className="font-display text-2xl text-midnight mb-3">{a.title}</h3>
                  <p className="text-midnight/70 leading-relaxed mb-5">{a.text}</p>
                  <ul className="space-y-2">{a.items.map(it => <li key={it} className="flex gap-3 text-sm text-midnight/70"><span className="w-1.5 h-1.5 bg-gold rounded-full mt-1.5 flex-shrink-0" />{it}</li>)}</ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
