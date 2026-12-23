import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Calendar, Clock, Flame, Shield, BookOpen, Heart, Users, Globe, ChevronRight, Quote, Mail, Youtube, Play } from 'lucide-react';
import HeroSlider from '@/components/cinematic/HeroSlider';
import { Reveal, SectionHeading } from '@/components/common/Reveal';
import MediaPlaceholder from '@/components/common/MediaPlaceholder';
import CountUp from '@/components/common/CountUp';
import { useApi } from '@/hooks/useApi';
import { api } from '@/services/api';
import type { HeroSlide } from '@/types';

const img = (name: string) => `${import.meta.env.BASE_URL}imgs/${name}`;

const mandates = [
  { icon: MapPin, title: 'Deal with Gates', text: 'National and international spiritual gates.' },
  { icon: Flame, title: 'Destroy Evil Altars', text: 'Dismantle spiritual strongholds.' },
  { icon: Shield, title: 'Establish Godly Altars', text: 'Build according to Isaiah 19:19.' },
  { icon: Users, title: 'Train Intercessors', text: 'Raise prayer warriors for transformation.' },
];

const gates = [
  { name: 'Eastern Gate', place: 'Source of the River Nile', slug: 'eastern-gate-source-of-the-nile', text: 'The birthplace of the ministry and headquarters altar. A strategic entry point for East Africa.', image: img('source-of-the-River-Nile.jpg') },
  { name: 'Southern Gate', place: 'Equator Zero Point', slug: 'southern-gate-equator-zero-point', text: 'A strategic spiritual gate representing balance and global connectivity.', image: img('Uganda_Equator_at_Kikorongo_equator_line_in_Kasese_District_02.jpg') },
  { name: 'Western Gate', place: 'Rwenzori Mountains', slug: 'western-gate-rwenzori-mountains', text: 'The Mountains of the Moon, an ancient high place and territorial stronghold requiring intercession.', image: img('rwenzori-high-mountain.jpg') },
  { name: 'Northern Gate', place: 'Agoro Hills', slug: 'northern-gate-agoro-hills', text: 'A border gate with South Sudan and a critical entry point for regional intercession.', image: img('agoro-mountain.jpg') },
];

const missions = [
  { title: 'Mt. Elgon Mission', place: 'Wagagai Peak', slug: 'mt-elgon-mission', image: img('rwenzori-high-mountain.jpg') },
  { title: 'Migingo Island', place: 'Lake Victoria', slug: 'migingo-island', image: img('Source-of-the-Nile-in-Uganda.jpg') },
  { title: 'Kaiso-Hoima Oil Region', place: 'Western Uganda', slug: 'kaiso-hoima-oil-region', image: img('west-nile-gate-pakwach.jpg') },
  { title: 'Agoro Hills', place: 'Lamwo District', slug: 'agoro-rock-hills-lamwo', image: img('agoro-mountain.jpg') },
  { title: 'Mt. Rwenzori', place: 'Mountains of the Moon', slug: 'mt-rwenzori', image: img('rwenzori-high-mountain.jpg') },
  { title: 'Equator Zero Point', place: 'Kayabwe, Uganda', slug: 'equator-zero-point', image: img('Uganda_Equator_at_Kikorongo_equator_line_in_Kasese_District_02.jpg') },
];

const movements = [
  { title: 'Wailing Faithful Women Army', text: 'Women intercessors standing in the gap for families, churches, and nations through fervent prayer.', image: img('altar-members-prayer-watchers.jpeg') },
  { title: "Youth DSM-A on Eagle's Wings", text: 'Raising a generation of young intercessors to soar in prayer, purpose, and spiritual authority.', image: img('two-members-holding-banner-arise-uganda-arise-africa-this-is-the-time.jpeg') },
  { title: "Men's Intercessory Teams", text: 'Men called to stand at the gates as priests, protectors, and prayer warriors.', image: img('watchers-altar-prayer-team-members.jpeg') },
  { title: 'Regional Prayer Networks', text: 'Connected prayer communities carrying the altar mandate across regions and nations.', image: img('prayer-room.jpeg') },
];

export default function HomePage() {
  const { data: slides } = useApi<HeroSlide[]>('/hero-slides', []);
  const [email, setEmail] = useState('');
  const [subMsg, setSubMsg] = useState('');
  const [subLoading, setSubLoading] = useState(false);

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubLoading(true); setSubMsg('');
    try { const r = await api.post<any>('/newsletter', { email }); setSubMsg(r?.message || 'Thank you for subscribing.'); setEmail(''); }
    catch (err:any) { setSubMsg(err.message || 'Subscription failed. Please try again.'); }
    finally { setSubLoading(false); }
  };

  return (
    <>
      <HeroSlider slides={slides && slides.length ? slides : undefined} />

      <section className="py-20 sm:py-28 bg-pearl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-1/3 h-full bg-ivory hidden lg:block" />
        <div className="container-shell relative">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <Reveal>
              <div className="relative">
                <div className="arch-frame inline-block w-full">
                  <MediaPlaceholder src={img('all-members-and-directors-group-images.jpeg')} label="Altar at the Gates Ministries members and directors" aspect="aspect-[4/5]" className="rounded-t-[999px] rounded-b-sm" />
                </div>
                <div className="absolute -bottom-6 -right-2 sm:-right-6 bg-midnight text-ivory p-6 shadow-premium max-w-[260px] hidden sm:block">
                  <p className="font-accent text-gold text-xs tracking-[0.25em] uppercase mb-2">Since 2016</p>
                  <p className="font-display text-2xl leading-snug">A prophetic mandate at the gates of nations.</p>
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.15}>
              <p className="section-kicker mb-4">Who We Are</p>
              <h2 className="section-title mb-5">A Ministry Raised to Restore Godly Altars</h2>
              <div className="gold-rule mb-7" />
              <p className="text-midnight/75 text-lg leading-relaxed mb-5">Founded in 2016 and officially launched in 2017 at the Source of the River Nile, Altar at the Gates Ministries is a prophetic, intercessory ministry mandated to stand at territorial gates, dismantle evil altars, raise godly altars and equip believers for end-time prayer.</p>
              <p className="text-midnight/75 leading-relaxed mb-8">The ministry carries out national and international assignments, intercessory conferences and spiritual warfare missions led by Evangelist Catherine Miriam Atiang Tagoboleka.</p>
              <div className="flex flex-wrap gap-4">
                <Link to="/about" className="btn-gold">Learn More <ArrowRight size={16} /></Link>
                <Link to="/about/founder" className="btn-outline-gold">Meet the Founder</Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-28 bg-midnight text-ivory relative overflow-hidden scene-3d">
        <div className="orb-3d w-40 h-40 top-10 right-[8%] opacity-60" />
        <div className="orb-3d w-24 h-24 bottom-16 left-[10%] opacity-40" style={{animationDelay:'1.5s'}} />
        <div className="absolute inset-0 pattern-lines opacity-30" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-gold/5 rounded-full blur-3xl" />
        <div className="container-shell relative">
          <Reveal><SectionHeading light kicker="Our Mandate" title="Called to Stand at the Gates" text="A divine assignment to confront spiritual strongholds, restore godly altars, and raise a generation of intercessors for national and global transformation." /></Reveal>
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-6">
            {mandates.map((m, i) => (
              <Reveal key={m.title} delay={i * 0.08}>
                <div className="group h-full p-8 border border-gold/15 bg-white/[0.02] hover:bg-white/[0.05] hover:border-gold/35 transition-all duration-500 rounded-sm">
                  <div className="w-14 h-14 rounded-sm border border-gold/30 flex items-center justify-center text-gold mb-6 group-hover:bg-gold group-hover:text-midnight transition-all duration-300"><m.icon size={24} /></div>
                  <h3 className="font-display text-2xl text-ivory mb-3">{m.title}</h3>
                  <p className="text-ivory/65 leading-relaxed">{m.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={0.2}><div className="mt-14 text-center"><p className="font-display text-2xl sm:text-3xl text-gold/90 italic">"I have called you to deal with spiritual gates and evil altars."</p><p className="text-ivory/50 mt-3 font-accent tracking-[0.2em] text-sm"> — The Lord, 2015</p></div></Reveal>
        </div>
      </section>

      <section className="py-20 sm:py-28 bg-ivory">
        <div className="container-shell">
          <Reveal><SectionHeading kicker="The Four Major Gates of Uganda" title="Strategic Gates. Prophetic Assignments." text="God has positioned this ministry at the territorial gates of Uganda to raise altars of prayer, worship, and intercession." /></Reveal>
          <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-6">
            {gates.map((g, i) => (
              <Reveal key={g.slug} delay={i * 0.08}>
                <Link to={`/gates/national/${g.slug}`} className="card-premium card-3d group block h-full overflow-hidden">
                  <div className="relative overflow-hidden">
                    <MediaPlaceholder src={g.image} label={`${g.name} — ${g.place}`} aspect="aspect-[4/3]" className="group-hover:scale-[1.03] transition-transform duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-midnight/70 via-transparent to-transparent" />
                    <div className="absolute bottom-4 left-4"><span className="font-accent text-gold text-[10px] tracking-[0.25em] uppercase bg-midnight/50 backdrop-blur-sm px-3 py-1.5 border border-gold/20">{g.name}</span></div>
                  </div>
                  <div className="p-6">
                    <h3 className="font-display text-xl text-midnight mb-2 group-hover:text-burgundy transition">{g.place}</h3>
                    <p className="text-midnight/65 text-sm leading-relaxed mb-4">{g.text}</p>
                    <span className="inline-flex items-center gap-2 text-gold-dark font-semibold text-sm">Explore Gate <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" /></span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-28 bg-pearl">
        <div className="container-shell">
          <div className="grid lg:grid-cols-2 gap-10">
            <Reveal>
              <div className="h-full bg-white border border-gold/10 shadow-card p-8 sm:p-10 rounded-sm">
                <p className="section-kicker mb-3">Daily Word</p>
                <h2 className="font-display text-3xl sm:text-4xl text-midnight mb-4">A Word for Today</h2>
                <div className="gold-rule mb-6" />
                <p className="text-midnight/50 text-sm mb-4 font-medium">Isaiah 19:19</p>
                <p className="font-display text-2xl text-midnight/90 leading-relaxed italic mb-5">"In that day shall there be an altar to the LORD in the midst of the land of Egypt, and a pillar at the border thereof to the LORD."</p>
                <p className="text-midnight/70 leading-relaxed mb-6">God is restoring altars at the gates of nations. As you stand in prayer today, remember that every territory surrendered to God becomes a place where His presence dwells and His purposes prevail.</p>
                <div className="flex flex-wrap items-center gap-4">
                  <Link to="/daily-word" className="btn-gold">Read Today's Word <ArrowRight size={16} /></Link>
                  <span className="text-midnight/45 text-sm">Published by ministry directors</span>
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="h-full bg-midnight text-ivory p-8 sm:p-10 rounded-sm relative overflow-hidden">
                <div className="absolute inset-0 pattern-lines opacity-20" />
                <div className="relative">
                  <p className="section-kicker mb-3">Upcoming Event</p>
                  <h2 className="font-display text-3xl sm:text-4xl text-ivory mb-4">Gather at the Altar</h2>
                  <div className="gold-rule mb-6" />
                  <div className="space-y-5 mb-8">
                    <div className="flex gap-4 items-start"><div className="w-14 h-14 bg-gold/10 border border-gold/30 flex items-center justify-center text-gold flex-shrink-0"><Calendar size={22} /></div><div><p className="font-display text-xl">Prophetic Prayer Conference</p><p className="text-ivory/60 text-sm mt-1">Annual gathering — May (date to be announced)</p></div></div>
                    <div className="flex gap-4 items-start"><div className="w-14 h-14 bg-gold/10 border border-gold/30 flex items-center justify-center text-gold flex-shrink-0"><MapPin size={22} /></div><div><p className="font-display text-xl">Source of the River Nile</p><p className="text-ivory/60 text-sm mt-1">Jinja, Uganda — Headquarters Altar</p></div></div>
                    <div className="flex gap-4 items-start"><div className="w-14 h-14 bg-gold/10 border border-gold/30 flex items-center justify-center text-gold flex-shrink-0"><Clock size={22} /></div><div><p className="font-display text-xl">Prayer • Worship • Intercession</p><p className="text-ivory/60 text-sm mt-1">Watch for official schedule from ministry directors</p></div></div>
                  </div>
                  <Link to="/events" className="btn-gold">View All Events <ArrowRight size={16} /></Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-28 bg-teal text-ivory relative overflow-hidden">
        <div className="absolute inset-0 opacity-20" style={{backgroundImage:'radial-gradient(circle at 20% 50%, rgba(201,163,78,0.4), transparent 30%), radial-gradient(circle at 75% 30%, rgba(245,240,230,0.15), transparent 25%)'}} />
        <div className="container-shell relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <Reveal>
              <p className="section-kicker mb-4">Global Reach</p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-ivory leading-tight mb-5">From Uganda to the Nations</h2>
              <div className="gold-rule mb-7" />
              <p className="text-ivory/75 text-lg leading-relaxed mb-8">The altar mandate is global. Altar at the Gates Ministries is establishing altar centers across East and Central Africa, raising intercessors and restoring godly altars at strategic territorial gates.</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
                {['South Sudan', 'Tanzania', 'Kenya', 'Ethiopia', 'DR Congo', 'More Nations'].map((c) => (<div key={c} className="flex items-center gap-2 text-sm text-ivory/85"><span className="w-1.5 h-1.5 bg-gold rounded-full" />{c}</div>))}
              </div>
              <Link to="/gates/international" className="btn-gold">Explore International Gates <ArrowRight size={16} /></Link>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="relative p-8 sm:p-10 border border-gold/20 bg-midnight/20 rounded-sm overflow-hidden">
                <img src={img('DR Congo.jpg')} alt="International ministry reach" className="absolute inset-0 w-full h-full object-cover opacity-25" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-midnight/80 via-midnight/40 to-midnight/20" />
                <div className="relative">
                  <p className="font-accent text-gold text-xs tracking-[0.25em] uppercase mb-6">International Gates</p>
                  <div className="space-y-4">
                    {[['South Sudan — Nile Gate', 'Pr. Jok'],['Tanzania — Dar es Salaam Gate', 'Prophetess Pamela'],['Kenya — Malindi Gate', 'Pr. Dan Nganga'],['Ethiopia — Asosa Gate', 'Pr. Sozi'],['DR Congo — Congo Gate', 'Pastor Bahat']].map(([gate, leader]) => (
                      <div key={gate} className="flex items-start justify-between gap-4 py-3 border-b border-ivory/10 last:border-0">
                        <div><p className="text-ivory font-medium">{gate}</p><p className="text-ivory/50 text-sm">{leader}</p></div>
                        <ChevronRight size={16} className="text-gold mt-1 flex-shrink-0" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-28 bg-pearl">
        <div className="container-shell">
          <Reveal><SectionHeading kicker="Latest Missions" title="Territorial Assignments Across the Land" text="From mountains to islands, border gates to oil regions — carrying the altar mandate to strategic territories." /></Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {missions.map((m, i) => (
              <Reveal key={m.slug} delay={i * 0.05}>
                <Link to={`/ministry/missions/${m.slug}`} className="card-premium card-3d group block overflow-hidden">
                  <MediaPlaceholder src={m.image} label={`${m.title} — official mission photo`} aspect="aspect-[4/3]" className="group-hover:scale-[1.03] transition-transform duration-700" />
                  <div className="p-6">
                    <p className="text-gold-dark text-xs font-semibold tracking-wider uppercase mb-2">{m.place}</p>
                    <h3 className="font-display text-xl text-midnight group-hover:text-burgundy transition">{m.title}</h3>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
          <Reveal className="text-center mt-10"><Link to="/ministry/missions" className="btn-outline-gold">View All Missions <ArrowRight size={16} /></Link></Reveal>
        </div>
      </section>

      <section className="py-20 sm:py-28 bg-ivory">
        <div className="container-shell">
          <Reveal><SectionHeading kicker="Prayer Movements" title="An Army Raised on Its Knees" text="Join a growing family of intercessors committed to standing in the gap for families, territories, and nations." /></Reveal>
          <div className="grid md:grid-cols-2 gap-6">
            {movements.map((m, i) => (
              <Reveal key={m.title} delay={i * 0.07}>
                <div className="card-premium overflow-hidden h-full">
                  <div className="grid sm:grid-cols-[180px_1fr] h-full">
                    <MediaPlaceholder src={m.image} label={m.title} aspect="aspect-[4/3] sm:aspect-auto sm:h-full" className="min-h-[180px]" />
                    <div className="p-7">
                      <div className="w-11 h-11 rounded-full bg-gold/10 border border-gold/25 flex items-center justify-center text-gold mb-4"><Flame size={18} /></div>
                      <h3 className="font-display text-2xl text-midnight mb-2">{m.title}</h3>
                      <p className="text-midnight/68 leading-relaxed">{m.text}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-midnight text-ivory relative overflow-hidden">
        <div className="absolute inset-0 pattern-lines opacity-20" />
        <div className="container-shell relative">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            {[{ end: 30, suffix: '+', label: 'National Missions' }, { end: 20, suffix: '+', label: 'Conferences' }, { end: 5, suffix: '', label: 'International Gates' }, { end: 4, suffix: '', label: 'Major National Gates' }].map((s) => (
              <Reveal key={s.label}><div className="p-4"><div className="font-display text-5xl sm:text-6xl text-gold mb-2"><CountUp end={s.end} suffix={s.suffix} /></div><div className="text-ivory/65 font-accent tracking-[0.15em] text-xs uppercase">{s.label}</div></div></Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-28 bg-burgundy text-ivory relative overflow-hidden">
        <div className="absolute inset-0" style={{background:'radial-gradient(ellipse at 20% 0%, rgba(201,163,78,0.18), transparent 45%), radial-gradient(ellipse at 80% 100%, rgba(16,23,43,0.5), transparent 50%)'}} />
        <div className="container-shell relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <Reveal>
              <p className="section-kicker mb-4">Partner With Us</p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl leading-tight mb-6">Your Partnership Advances the Kingdom</h2>
              <div className="gold-rule mb-7" />
              <p className="text-ivory/75 text-lg leading-relaxed mb-8">Stand with Altar at the Gates Ministries as we restore godly altars, train intercessors, fund missions, and expand the prayer movement across nations.</p>
              <div className="flex flex-wrap gap-4">
                <Link to="/give" className="btn-gold">Give Now <Heart size={16} /></Link>
                <Link to="/partner" className="btn-outline-light">Become a Partner</Link>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="grid sm:grid-cols-2 gap-4">
                {[['Give Now', 'Support the ministry mandate today.', '/give'],['Monthly Partner', 'Commit to sustained kingdom impact.', '/partner'],['Support a Mission', 'Fund territorial prayer assignments.', '/give'],['Train Intercessors', 'Equip prayer warriors for the nations.', '/give']].map(([t, d, l]) => (
                  <Link key={t} to={l} className="block p-6 border border-gold/20 bg-white/[0.03] hover:bg-white/[0.07] hover:border-gold/40 transition group">
                    <h3 className="font-display text-xl text-ivory mb-2 group-hover:text-gold transition">{t}</h3>
                    <p className="text-ivory/60 text-sm leading-relaxed">{d}</p>
                  </Link>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-28 bg-pearl">
        <div className="container-shell">
          <Reveal><SectionHeading kicker="Testimonies" title="God at Work Through the Altar" text="Stories of transformation, answered prayer, and divine encounters from missions and prayer gatherings." /></Reveal>
          <div className="grid md:grid-cols-3 gap-6">
            {[{ name: 'Ministry Partner', loc: 'Uganda', text: 'Through the prayer missions at the gates, we witnessed restoration in families and a renewed hunger for intercession in our community.' },{ name: 'Conference Attendee', loc: 'Jinja', text: 'The teaching on altars and gates opened my eyes. I returned home committed to establishing a prayer altar in my family.' },{ name: 'Intercessor', loc: 'East Africa', text: 'Being part of this movement has deepened my prayer life and given me understanding of territorial intercession.' }].map((t, i) => (
              <Reveal key={i} delay={i * 0.08}>
                <div className="card-premium p-8 h-full">
                  <Quote className="text-gold/40 mb-4" size={28} />
                  <p className="text-midnight/75 leading-relaxed mb-6 italic">"{t.text}"</p>
                  <div className="gold-rule mb-4" />
                  <p className="font-semibold text-midnight">{t.name}</p>
                  <p className="text-midnight/50 text-sm">{t.loc}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal className="text-center mt-10"><Link to="/ministry/testimonies" className="btn-outline-gold">Read More Testimonies <ArrowRight size={16} /></Link></Reveal>
        </div>
      </section>

      <section className="py-20 sm:py-24 bg-midnight text-ivory relative overflow-hidden">
        <div className="absolute inset-0"><img src={img('vision-bearer-preaching-to-prayer-wariors.jpeg')} alt="" className="w-full h-full object-cover opacity-20" loading="lazy" /></div>
        <div className="absolute inset-0 bg-gradient-to-r from-midnight via-midnight/90 to-midnight/70" />
        <div className="container-shell relative">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <Reveal>
              <p className="section-kicker mb-4">Watch & Connect</p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl leading-tight mb-5">Follow the Ministry on YouTube</h2>
              <div className="gold-rule mb-7" />
              <p className="text-ivory/75 text-lg leading-relaxed mb-8">Watch sermons, prayer moments, mission highlights, and ministry teachings from Altar at the Gates Ministries.</p>
              <a href="https://www.youtube.com/@AltarAttheGatesMinistries" target="_blank" rel="noreferrer" className="btn-gold"><Youtube size={18} /> Visit YouTube Channel</a>
            </Reveal>
            <Reveal delay={0.1}>
              <a href="https://www.youtube.com/@AltarAttheGatesMinistries" target="_blank" rel="noreferrer" className="block group relative rounded-sm overflow-hidden border border-gold/20 shadow-premium">
                <MediaPlaceholder src={img('vision-bearer-teaching.jpeg')} label="Altar at the Gates Ministries on YouTube" aspect="aspect-video" className="group-hover:scale-[1.02] transition-transform duration-700" />
                <div className="absolute inset-0 bg-midnight/30 group-hover:bg-midnight/20 transition" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-20 h-20 rounded-full bg-[#C9A34E] text-midnight flex items-center justify-center shadow-glow group-hover:scale-105 transition-transform"><Play size={30} fill="currentColor" className="ml-1" /></div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-midnight/90 to-transparent">
                  <p className="font-display text-xl">Altar at the Gates Ministries</p>
                  <p className="text-ivory/60 text-sm">@AltarAttheGatesMinistries</p>
                </div>
              </a>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="py-16 bg-ivory border-y border-gold/10">
        <div className="container-shell">
          <div className="max-w-4xl mx-auto flex flex-col lg:flex-row items-center gap-8">
            <div className="flex-1 text-center lg:text-left">
              <p className="section-kicker mb-2">Stay Connected</p>
              <h2 className="font-display text-3xl text-midnight mb-2">Receive Prayer Updates & Daily Words</h2>
              <p className="text-midnight/65">Subscribe for daily words, conference announcements, mission reports, and ministry news.</p>
            </div>
            <form className="w-full lg:w-auto" onSubmit={subscribe}>
              <div className="flex flex-col sm:flex-row gap-3">
                <label className="sr-only" htmlFor="newsletter-email">Email address</label>
                <input id="newsletter-email" type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="Enter your email address" className="input-premium sm:w-72" />
                <button type="submit" disabled={subLoading} className="btn-gold justify-center disabled:opacity-60"><Mail size={16} /> {subLoading ? 'Subscribing...' : 'Subscribe'}</button>
              </div>
              {subMsg && <p className="text-sm text-midnight/65 mt-3">{subMsg}</p>}
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
