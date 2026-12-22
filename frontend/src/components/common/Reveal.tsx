import { motion } from 'framer-motion';

export function Reveal({ children, className = '', delay = 0, y = 24 }: { children: React.ReactNode; className?: string; delay?: number; y?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeading({ kicker, title, text, light = false, center = true }: { kicker?: string; title: string; text?: string; light?: boolean; center?: boolean }) {
  return (
    <div className={`max-w-3xl ${center ? 'mx-auto text-center' : ''} mb-12 sm:mb-16`}>
      {kicker && <p className="section-kicker mb-4">{kicker}</p>}
      <h2 className={`section-title ${light ? '!text-ivory' : ''}`}>{title}</h2>
      <div className={`gold-rule mt-5 mb-6 ${center ? 'mx-auto' : ''}`} />
      {text && <p className={`text-base sm:text-lg leading-relaxed ${light ? 'text-ivory/75' : 'text-midnight/70'}`}>{text}</p>}
    </div>
  );
}

