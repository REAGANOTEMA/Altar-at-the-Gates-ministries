import { useEffect, useState } from 'react';
import { ImageIcon, Play } from 'lucide-react';

interface Props {
  label: string;
  aspect?: string;
  className?: string;
  icon?: 'image' | 'video';
  src?: string;
  position?: string;
}
export default function MediaPlaceholder({ label, aspect = 'aspect-[4/3]', className = '', icon = 'image', src, position = 'object-center' }: Props) {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [src]);
  if (src && !failed) {
    return <div className={`${aspect} ${className} overflow-hidden bg-midnight/5`}><img src={src} alt={label} className={`w-full h-full object-cover ${position}`} loading="lazy" onError={() => setFailed(true)} /></div>;
  }
  const Icon = icon === 'video' ? Play : ImageIcon;
  return (
    <div className={`media-placeholder ${aspect} ${className} flex items-center justify-center`}>
      <div className="relative z-10 text-center px-6">
        <div className="mx-auto w-14 h-14 rounded-full border border-gold/35 flex items-center justify-center text-gold mb-4 bg-midnight/30">
          <Icon size={22} />
        </div>
        <p className="font-accent text-gold/90 text-[11px] tracking-[0.25em] uppercase mb-2">Official Media Placeholder</p>
        <p className="text-ivory/70 text-sm max-w-xs mx-auto leading-relaxed">{label}</p>
      </div>
      <div className="absolute bottom-4 right-4 text-gold/20 font-accent text-[10px] tracking-[0.35em]">ALTAR AT THE GATES</div>
    </div>
  );
}

