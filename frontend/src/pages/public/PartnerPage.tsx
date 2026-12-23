import PageHero from '@/components/common/PageHero';
import { Reveal, SectionHeading } from '@/components/common/Reveal';
import { Heart, Users, Globe, Flame, BookOpen, HandHeart } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PartnerPage() {
  const reasons = [
    { icon: Flame, title: 'Establish Godly Altars', text: 'Support the building and maintenance of prayer altars at strategic gates.' },
    { icon: Users, title: 'Train Intercessors', text: 'Equip believers with spiritual understanding and prayer discipline.' },
    { icon: Globe, title: 'Fund Missions', text: 'Send teams to territorial assignments across Uganda and the nations.' },
    { icon: HandHeart, title: 'Support Evangelism', text: 'Take the gospel to communities through outreach and discipleship.' },
    { icon: Heart, title: 'Strengthen Prayer Movements', text: 'Sustain men, women, and youth prayer armies.' },
    { icon: BookOpen, title: 'Expand Globally', text: 'Advance the altar mandate into new nations and regions.' },
  ];
  return (
    <>
      <PageHero image={`${import.meta.env.BASE_URL}imgs/all-members-and-directors-group-images.jpeg`} kicker="Partner With Us" title="Stand With the Mandate" subtitle="Your partnership helps restore godly altars, raise intercessors, and carry the gospel to the gates of nations." />
      <section className="py-20 sm:py-28 bg-pearl">
        <div className="container-shell">
          <Reveal><SectionHeading kicker="Why Partner" title="Together We Advance the Kingdom" text="Partnership is more than giving  -  it is standing together in faith, prayer, and mission." /></Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {reasons.map((r, i) => (
              <Reveal key={r.title} delay={i*0.05}>
                <div className="card-premium p-7 h-full">
                  <div className="w-12 h-12 rounded-sm bg-gold/10 border border-gold/25 flex items-center justify-center text-gold-dark mb-5"><r.icon size={22} /></div>
                  <h3 className="font-display text-xl text-midnight mb-2">{r.title}</h3>
                  <p className="text-midnight/68 text-sm leading-relaxed">{r.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <section className="py-20 bg-midnight text-ivory">
        <div className="container-shell grid lg:grid-cols-2 gap-12 items-start">
          <Reveal>
            <p className="section-kicker mb-4">Partnership Benefits</p>
            <h2 className="section-title !text-ivory mb-5">Walk With Us in the Mission</h2>
            <div className="gold-rule mb-7" />
            <ul className="space-y-4 text-ivory/75">
              {['Regular mission updates.','Prayer points.','Spiritual covering and prayer.','Annual partner reports.','Invitations to special partner gatherings.','Early conference announcements.'].map(b => <li key={b} className="flex gap-3"><span className="w-1.5 h-1.5 bg-gold rounded-full mt-2" />{b}</li>)}
            </ul>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="bg-white/[0.03] border border-gold/20 p-8 rounded-sm">
              <h3 className="font-display text-2xl mb-4">Become a Partner</h3>
              <p className="text-ivory/70 leading-relaxed mb-6">Give once, partner monthly, give your tithe/offering, or support a specific mission. Every seed is received with prayer and stewardship.</p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/give" className="btn-gold justify-center">Give Now</Link>
                <Link to="/contact" className="btn-outline-light justify-center">Talk to Us</Link>
              </div>
              <div className="mt-8 pt-6 border-t border-white/10 text-sm text-ivory/65 space-y-2">
                <p><span className="text-ivory">Mobile Money:</span> +256 787 427 243 / +256 752 205 423</p>
                <p><span className="text-ivory">Account name:</span> Catherine Tagoboleka</p>
                <p><span className="text-ivory">Email:</span> altaratthegatesministries@gmail.com</p>
                <p className="text-gold/90 pt-2">We pray over every tithe, offering, and partnership seed.</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}



