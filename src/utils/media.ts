import { sanitizeExternalUrl } from './validators';

export type ResolvedVideoSource =
  | { kind: 'embed'; src: string; provider: 'youtube' | 'vimeo' }
  | { kind: 'video'; src: string }
  | { kind: 'invalid' };

/**
 * Resolve e sanitiza uma URL de vídeo para reprodução segura em <video> ou <iframe>.
 * Suporta YouTube (watch, youtu.be, shorts, embed), Vimeo e arquivos MP4/WebM/MOV/Storage.
 */
export function resolveVideoSource(rawUrl: string | undefined | null): ResolvedVideoSource {
  const safeUrl = sanitizeExternalUrl(rawUrl);
  if (!safeUrl) {
    return { kind: 'invalid' };
  }

  try {
    const parsed = new URL(safeUrl, 'https://royalcar.local');
    const host = parsed.hostname.toLowerCase();

    // YouTube
    if (
      host === 'youtube.com' ||
      host === 'www.youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'youtu.be' ||
      host === 'www.youtube-nocookie.com'
    ) {
      let videoId = '';
      if (host === 'youtu.be') {
        videoId = parsed.pathname.replace(/^\/+/, '').split('/')[0] || '';
      } else if (parsed.pathname.startsWith('/shorts/')) {
        videoId = parsed.pathname.split('/')[2] || '';
      } else if (parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.split('/')[2] || '';
      } else {
        videoId = parsed.searchParams.get('v') || '';
      }

      if (/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
        return {
          kind: 'embed',
          provider: 'youtube',
          src: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`,
        };
      }
      return { kind: 'invalid' };
    }

    // Vimeo
    if (host === 'vimeo.com' || host === 'www.vimeo.com' || host === 'player.vimeo.com') {
      const segments = parsed.pathname.split('/').filter(Boolean);
      const id = segments[segments.length - 1] || '';
      if (/^[0-9]{4,15}$/.test(id)) {
        return {
          kind: 'embed',
          provider: 'vimeo',
          src: `https://player.vimeo.com/video/${id}`,
        };
      }
      return { kind: 'invalid' };
    }

    return { kind: 'video', src: safeUrl };
  } catch {
    return { kind: 'invalid' };
  }
}

export function slugifyTabTitle(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export const DEFAULT_THEME_COLORS = {
  accent: '#C9A24A',
  accentLight: '#E5C77D',
  bg: '#080808',
  surface: '#111111',
} as const;

export interface ThemePreset {
  id: string;
  label: string;
  accent: string;
  accentLight: string;
  bg: string;
  surface: string;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'royal-gold',
    label: 'Dourado Royal (Original)',
    accent: '#C9A24A',
    accentLight: '#E5C77D',
    bg: '#080808',
    surface: '#111111',
  },
  {
    id: 'platinum',
    label: 'Platina Executivo',
    accent: '#D4D4D8',
    accentLight: '#F4F4F5',
    bg: '#09090B',
    surface: '#141417',
  },
  {
    id: 'copper',
    label: 'Bronze Imperial',
    accent: '#C87D4B',
    accentLight: '#E6A97D',
    bg: '#0A0807',
    surface: '#14100E',
  },
  {
    id: 'sapphire',
    label: 'Azul Safira',
    accent: '#3B82F6',
    accentLight: '#93C5FD',
    bg: '#070A10',
    surface: '#0F1521',
  },
  {
    id: 'emerald',
    label: 'Verde Esmeralda',
    accent: '#10B981',
    accentLight: '#6EE7B7',
    bg: '#060B09',
    surface: '#0E1714',
  },
];

export function sanitizeHexColor(value: string | undefined | null, fallback: string): string {
  if (!value || typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed.toUpperCase() : fallback;
}
