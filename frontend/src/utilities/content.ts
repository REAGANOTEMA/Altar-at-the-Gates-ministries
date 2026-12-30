export function assetUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  const value = String(url).trim();
  if (!value) return undefined;
  if (/^(https?:|data:|blob:)/i.test(value)) return value;
  const base = import.meta.env.BASE_URL || '/';
  if (value.startsWith('./imgs/')) return `${base}imgs/${value.slice(7)}`;
  if (value.startsWith('/imgs/')) return `${base}imgs/${value.slice(6)}`;
  if (value.startsWith('imgs/')) return `${base}${value}`;
  return value;
}

export function parseList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(v => String(v)).filter(Boolean);
  if (typeof value === 'string' && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed.map(v => String(v)).filter(Boolean);
    } catch {
      return value.split('\n').map(s => s.trim()).filter(Boolean);
    }
  }
  return [];
}

export interface RawMission {
  id: number; title: string; slug: string; location?: string; gate?: string; date_label?: string;
  description?: string; highlights_json?: string | string[]; lead_minister?: string;
  cover_image_url?: string; gallery_json?: string | string[]; is_published?: boolean | number; [key: string]: unknown;
}

export function normalizeMission(raw: RawMission) {
  return {
    ...raw,
    location: raw.location || '',
    gate: raw.gate || '',
    date_label: raw.date_label || 'Mission Assignment',
    description: raw.description || '',
    lead_minister: raw.lead_minister || '',
    highlights: parseList(raw.highlights_json),
    gallery: parseList(raw.gallery_json),
    cover_image_url: assetUrl(raw.cover_image_url || (raw.image_url as string | undefined)),
  };
}

export interface RawGate {
  id: number; name: string; slug: string; location?: string; country?: string; leader_name?: string;
  spiritual_significance?: string; scripture_ref?: string; scripture_text?: string; description?: string;
  activities_json?: string | string[]; focus?: string; image_url?: string; sort_order?: number; is_active?: boolean | number; [key: string]: unknown;
}

export function normalizeGate(raw: RawGate, type: 'national' | 'international') {
  return {
    ...raw,
    type,
    location: raw.location || '',
    country: raw.country || '',
    leader_name: raw.leader_name || '',
    focus: raw.focus || '',
    spiritual_significance: raw.spiritual_significance || '',
    scripture_ref: raw.scripture_ref || '',
    scripture_text: raw.scripture_text || '',
    description: raw.description || '',
    activities: parseList(raw.activities_json),
    image_url: assetUrl(raw.image_url),
  };
}

export interface RawLeader {
  id: number; name: string; title?: string; role_category?: string; bio?: string;
  photo_url?: string; sort_order?: number; is_published?: boolean | number; [key: string]: unknown;
}

export function normalizeLeader(raw: RawLeader) {
  return {
    ...raw,
    title: raw.title || '',
    role_category: raw.role_category || 'other',
    bio: raw.bio || '',
    photo_url: assetUrl(raw.photo_url),
  };
}
