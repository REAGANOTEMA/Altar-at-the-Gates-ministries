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
  const activeSlides = (slides && slides.length ? slides : defaultSlides).filter(s => s.is_active !== false);
  const items = activeSlides.length ? activeSlides : defaultSlides;
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const currentIndex = index % items.length;
  const duration = items[currentIndex]?.duration_ms || 7000;
  const next = useCallback(() => setIndex(i => (i + 1) % items.length), [items.length]);
  const prev = useCallback(() => setIndex(i => (i - 1 + items.length) % items.length), [items.length]);

  useEffect(() => {
    if (!playing || items.length < 2) return;
    const t = setTimeout(next, duration);
    return () => clearTimeout(t);
  }, [index, playing, next, duration, items.length]);

  const slide = items[currentIndex];
  return (
    <section className="relative h-[min(90svh,940px)] min-h-[560px] sm:min-h-[640px] bg-midnight overflow-hidden scene-3d">
      {items.map((s, i) => (
        <div key={s.id || i} className={`absolute inset-0 transition-opacity duration-1000 ${i === currentIndex ? 'opacity-100' : 'opacity-0'}`} aria-hidden={i !== currentIndex}>
          {s.media_type === 'video' && s.media_url ? (
            <video className={`hero-slide-bg ${i===currentIndex?'active':''}`} autoPlay muted loop playsInline poster={s.fallback_image_url || undefined}>
              <source src={s.media_url} />
            </video>
          ) : s.media_url ? (
            <div className={`hero-slide-bg ${i===currentIndex?'active':''}`} style={{ backgroundImage: `url(${s.media_url})`, transform: i===currentIndex ? 'scale(1.04)' : 'scale(1)' }} />
          ) : (
            <div className={`hero-slide-bg ${i===currentIndex?'active':''}`} style={{ background: bgPalettes[i % bgPalettes.length] }}>
              <div className="absolute inset-0 pattern-lines opacity-60" />
            </div>
          )}
          <div className="hero-overlay" />
          <div className="hero-overlay-bottom" />
          <div className="absolute inset-0" style={{background:'radial-gradient(ellipse at 70% 20%, rgba(201,163,78,.20), transparent 35%), radial-gradient(ellipse at 20% 80%, rgba(23,63,72,.35), transparent 35%)'}} />
        </div>
      ))}

      <div className="hero-heavenly-layer" aria-hidden="true">
        <span className="hero-heavenly-particle" /><span className="hero-heavenly-particle" /><span className="hero-heavenly-particle" /><span className="hero-heavenly-particle" />
        <svg className="heavenly-dove" viewBox="0 0 360 220" fill="none" xmlns="http://www.w3.org/2000/svg">
          <g className="dove-left-wing" fill="currentColor">
            <path d="M172 112C133 61 89 20 27 16C52 39 68 65 83 88C57 72 32 67 8 76C45 94 73 116 99 139C77 132 55 134 37 147C82 152 119 147 158 133L172 112Z" />
            <path d="M158 122C126 92 94 76 59 75C88 96 109 117 130 141L158 122Z" opacity=".58" />
          </g>
          <g className="dove-right-wing" fill="currentColor">
            <path d="M184 112C223 61 267 20 329 16C304 39 288 65 273 88C299 72 324 67 348 76C311 94 283 116 257 139C279 132 301 134 319 147C274 152 237 147 198 133L184 112Z" />
            <path d="M198 122C230 92 262 76 297 75C268 96 247 117 226 141L198 122Z" opacity=".58" />
          </g>
          <path d="M158 111C166 94 178 87 190 91C206 96 213 111 207 126C200 143 183 151 166 141C156 135 152 123 158 111Z" fill="currentColor" />
          <path d="M194 98L222 91L205 111Z" fill="#D4B36B" />
          <circle cx="195" cy="103" r="2.5" fill="#0B1429" />
          <path d="M169 139L151 174L184 151L205 174L196 139" fill="currentColor" opacity=".9" />
        </svg>
      </div>

      <div className="absolute inset-0 pointer-events-none z-[2]">
        <div className="orb-3d w-44 h-44 top-24 right-[8%] opacity-60" />
        <div className="orb-3d w-24 h-24 bottom-32 left-[12%] opacity-40" style={{animationDelay:'1.6s'}} />
      </div>

      <div className="relative z-[3] h-full container-shell flex items-center">
        <div className="max-w-4xl pt-10">
          <AnimatePresence mode="wait">
            <motion.div key={slide.id || currentIndex} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}>
              <p className="font-accent text-gold tracking-[0.35em] text-xs sm:text-sm uppercase mb-5 flex items-center gap-4">
                <span className="w-10 h-px bg-gold inline-block" />
                Altar at the Gates Ministries Uganda
              </p>
              <h1 className="hero-title font-display text-3xl sm:text-5xl lg:text-6xl xl:text-7xl text-ivory leading-[1.04] mb-6 text-balance">
                {slide.title}
              </h1>
              <div className="w-24 h-[2px] bg-gradient-to-r from-gold to-gold/0 mb-7" />
              <p className="hero-sub text-ivory/85 text-base sm:text-xl leading-relaxed max-w-2xl mb-7 sm:mb-10">
                {slide.subtitle}
              </p>
              <div className="flex flex-wrap gap-3 sm:gap-4">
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
              <button key={i} aria-label={`Go to slide ${i+1}`} onClick={() => setIndex(i)} className={`h-[3px] rounded-full transition-all duration-300 ${i===currentIndex ? 'w-10 bg-gold' : 'w-5 bg-ivory/35 hover:bg-ivory/70'}`} />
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
