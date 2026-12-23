import { Reveal } from './Reveal';

interface Props {
  kicker?: string;
  title: string;
  subtitle?: string;
  image?: string;
  compact?: boolean;
  position?: string;
}
export default function PageHero({ kicker, title, subtitle, image, compact, position = 'center 35%' }: Props) {
  return (
    <section className={`relative overflow-hidden bg-midnight text-ivory ${compact ? 'py-20 sm:py-24' : 'py-24 sm:py-32'}`}>
      <div className="absolute inset-0" style={{ background: image ? `url(${image}) ${position}/cover no-repeat` : 'linear-gradient(120deg, #10172B 0%, #173F48 45%, #421C32 100%)' }} />
      <div className={`absolute inset-0 ${image ? 'bg-midnight/65' : 'bg-midnight/35'}`} />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, rgba(16,23,43,.82) 0%, rgba(16,23,43,.55) 45%, rgba(16,23,43,.25) 100%)' }} />
      <div className="absolute inset-0 pattern-lines opacity-25" />
      <div className="absolute -right-20 top-10 w-72 h-72 rounded-full border border-gold/10" />
      <div className="container-shell relative">
        <Reveal>
          {kicker && <p className="section-kicker mb-4 flex items-center gap-4"><span className="w-10 h-px bg-gold inline-block" />{kicker}</p>}
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl leading-tight max-w-4xl">{title}</h1>
          <div className="gold-rule mt-6 mb-6" />
          {subtitle && <p className="text-ivory/82 text-lg sm:text-xl max-w-3xl leading-relaxed">{subtitle}</p>}
        </Reveal>
      </div>
    </section>
  );
}

