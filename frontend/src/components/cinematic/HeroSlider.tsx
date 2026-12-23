import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { HeroSlide } from '@/types';

const img = (name: string) => `${import.meta.env.BASE_URL}imgs/${name}`;

const defaultSlides: HeroSlide[] = [
  { id: 1, title: 'Restoring Godly Altars. Redeeming Gates. Transforming Nations.', subtitle: 'A prayer-driven altar ministry raising intercessors, dismantling evil altars and establishing godly altars across Uganda and the nations.', cta_primary_label: 'Join the Prayer Movement', cta_primary_link: '/contact', cta_secondary_label: 'Partner With Us', cta_secondary_link: '/partner', media_type: 'image', media_url: img('all-members-and-directors-group-images.jpeg'), duration_ms: 7000, sort_order: 1, is_active: true },
  { id: 2, title: 'From the Source of the Nile to the Nations', subtitle: 'Discover the prophetic and intercessory mandate of Altar at the Gates Ministries.', cta_primary_label: 'Explore Our Gates', cta_primary_link: '/gates/national', cta_secondary_label: 'Discover Our Mission', cta_secondary_link: '/about', media_type: 'image', media_url: img('source-of-the-River-Nile.jpg'), duration_ms: 7000, sort_order: 2, is_active: true },
  { id: 3, title: 'Raising a Generation of Intercessors', subtitle: 'Join a global prayer movement committed to spiritual restoration and national transformation.', cta_primary_label: 'Join the Movement', cta_primary_link: '/contact', cta_secondary_label: 'Upcoming Events', cta_secondary_link: '/events', media_type: 'image', media_url: img('vision-bearer-teaching-intercessors-also-use-this-image-because-it-is-the-best-of-her.jpeg'), duration_ms: 7000, sort_order: 3, is_active: true },
  { id: 4, title: 'Your Partnership Advances the Kingdom', subtitle: 'Support territorial missions, altar restoration, intercessory training and global expansion.', cta_primary_label: 'Give Now', cta_primary_link: '/give', cta_secondary_label: 'Become a Partner', cta_secondary_link: '/partner', media_type: 'image', media_url: img('altar-members-prayer-watchers.jpeg'), duration_ms: 7000, sort_order: 4, is_active: true },
  { id: 5, title: 'Watch, Pray, and Stand at the Gates', subtitle: 'Be part of prayer gatherings, teachings, and mission moments that carry the altar mandate.', cta_primary_label: 'Watch on YouTube', cta_primary_link: 'https://www.youtube.com/@AltarAttheGatesMinistries', cta_secondary_label: 'Contact the Ministry', cta_secondary_link: '/contact', media_type: 'image', media_url: img('vision-bearer-preaching-to-prayer-wariors.jpeg'), duration_ms: 7000, sort_order: 5, is_active: true },
];

const bgPalettes = [
  'linear-gradient(120deg, #10172B 0%, #173F48 45%, #421C32 100%)',
  'linear-gradient(120deg, #0f2a30 0%, #10172B 45%, #2d1222 100%)',
  'linear-gradient(120deg, #421C32 0%, #10172B 50%, #173F48 100%)',
  'linear-gradient(120deg, #10172B 0%, #2d1222 45%, #173F48 100%)',
  'linear-gradient(120deg, #173F48 0%, #10172B 50%, #421C32 100%)',
];

export default function HeroSlider({ slides }: { slides?: HeroSlide[] }) {
  const items = (slides && slides.length ? slides : defaultSlides).filter(s => s.is_active !== false);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const next = useCallback(() => setIndex(i => (i + 1) % items.length), [items.length]);
  const prev = useCallback(() => setIndex(i => (i - 1 + items.length) % items.length), [items.length]);

  useEffect(() => {
    if (!playing || items.length < 2) return;
    const t = setTimeout(next, items[index]?.duration_ms || 7000);
    return () => clearTimeout(t);
  }, [index, playing, next, items]);

  const slide = items[index];
  return (
    <section className="relative h-[90vh] min-h-[640px] max-h-[940px] bg-midnight overflow-hidden scene-3d">
      {items.map((s, i) => (
        <div key={s.id || i} className={`absolute inset-0 transition-opacity duration-1000 ${i === index ? 'opacity-100' : 'opacity-0'}`} aria-hidden={i !== index}>
          {s.media_type === 'video' && s.media_url ? (
            <video className={`hero-slide-bg ${i===index?'active':''}`} autoPlay muted loop playsInline poster={s.fallback_image_url || undefined}>
              <source src={s.media_url} />
            </video>
          ) : s.media_url ? (
            <div className={`hero-slide-bg ${i===index?'active':''}`} style={{ backgroundImage: `url(${s.media_url})`, transform: i===index ? 'scale(1.04)' : 'scale(1)' }} />
          ) : (
            <div className={`hero-slide-bg ${i===index?'active':''}`} style={{ background: bgPalettes[i % bgPalettes.length] }}>
              <div className="absolute inset-0 pattern-lines opacity-60" />
            </div>
          )}
          <div className="hero-overlay" />
          <div className="hero-overlay-bottom" />
          <div className="absolute inset-0" style={{background:'radial-gradient(ellipse at 70% 20%, rgba(201,163,78,.20), transparent 35%), radial-gradient(ellipse at 20% 80%, rgba(23,63,72,.35), transparent 35%)'}} />
        </div>
      ))}

      <div className="absolute inset-0 pointer-events-none">
        <div className="orb-3d w-44 h-44 top-24 right-[8%] opacity-60" />
        <div className="orb-3d w-24 h-24 bottom-32 left-[12%] opacity-40" style={{animationDelay:'1.6s'}} />
      </div>

      <div className="relative h-full container-shell flex items-center">
        <div className="max-w-4xl pt-10">
          <AnimatePresence mode="wait">
            <motion.div key={slide.id || index} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}>
              <p className="font-accent text-gold tracking-[0.35em] text-xs sm:text-sm uppercase mb-5 flex items-center gap-4">
                <span className="w-10 h-px bg-gold inline-block" />
                Altar at the Gates Ministries Uganda
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl xl:text-7xl text-ivory leading-[1.04] mb-6 text-balance">
                {slide.title}
              </h1>
              <div className="w-24 h-[2px] bg-gradient-to-r from-gold to-gold/0 mb-7" />
              <p className="text-ivory/85 text-lg sm:text-xl leading-relaxed max-w-2xl mb-10">
                {slide.subtitle}
              </p>
              <div className="flex flex-wrap gap-4">
                {slide.cta_primary_link?.startsWith('http') ? <a href={slide.cta_primary_link} target="_blank" rel="noreferrer" className="btn-gold">{slide.cta_primary_label || 'Learn More'}</a> : <Link to={slide.cta_primary_link || '/contact'} className="btn-gold">{slide.cta_primary_label || 'Learn More'}</Link>}
                {slide.cta_secondary_link?.startsWith('http') ? <a href={slide.cta_secondary_link} target="_blank" rel="noreferrer" className="btn-outline-light">{slide.cta_secondary_label || 'Explore'}</a> : <Link to={slide.cta_secondary_link || '/about'} className="btn-outline-light">{slide.cta_secondary_label || 'Explore'}</Link>}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 z-10">
        <div className="container-shell pb-8 flex items-end justify-between gap-4">
          <div className="flex items-center gap-3">
            {items.map((_, i) => (
              <button key={i} aria-label={`Go to slide ${i+1}`} onClick={() => setIndex(i)} className={`h-[3px] rounded-full transition-all duration-300 ${i===index ? 'w-10 bg-gold' : 'w-5 bg-ivory/35 hover:bg-ivory/70'}`} />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button aria-label={playing ? 'Pause slider' : 'Play slider'} onClick={() => setPlaying(p=>!p)} className="w-10 h-10 border border-ivory/25 text-ivory/80 hover:text-gold hover:border-gold/60 flex items-center justify-center transition rounded-sm backdrop-blur-sm">
              {playing ? <Pause size={16} /> : <Play size={16} />}
            </button>
            <button aria-label="Previous slide" onClick={prev} className="w-10 h-10 border border-ivory/25 text-ivory/80 hover:text-gold hover:border-gold/60 flex items-center justify-center transition rounded-sm backdrop-blur-sm"><ChevronLeft size={18} /></button>
            <button aria-label="Next slide" onClick={next} className="w-10 h-10 border border-ivory/25 text-ivory/80 hover:text-gold hover:border-gold/60 flex items-center justify-center transition rounded-sm backdrop-blur-sm"><ChevronRight size={18} /></button>
          </div>
        </div>
      </div>
      <div className="absolute right-6 top-1/2 -translate-y-1/2 hidden xl:flex flex-col items-center gap-4 text-ivory/40">
        <span className="font-accent text-[10px] tracking-[0.4em] [writing-mode:vertical-lr] rotate-180">SCROLL</span>
        <span className="w-px h-16 bg-gradient-to-b from-gold/70 to-transparent" />
      </div>
    </section>
  );
}
