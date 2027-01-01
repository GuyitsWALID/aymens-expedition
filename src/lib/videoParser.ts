import type { VideoPlatform } from '../types/atlas';

export interface ParsedVideo {
  platform: VideoPlatform;
  originalUrl: string;
  embedUrl?: string;
  thumbnailUrl?: string;
  videoId?: string;
  isVertical: boolean;
  isDirectVideo: boolean;
  platformLabel: string;
  handleLabel?: string;
}

export function detectVideoPlatform(url: string): VideoPlatform {
  const lower = url.trim().toLowerCase();
  if (!lower) return 'other';
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'youtube';
  if (lower.includes('tiktok.com')) return 'tiktok';
  if (lower.includes('instagram.com') || lower.includes('instagr.am')) return 'instagram';
  if (/\.(mp4|webm|ogg|mov)(\?|$)/i.test(lower)) return 'direct';
  return 'other';
}

export function extractYouTubeId(url: string): { id: string | null; isShort: boolean } {
  try {
    const u = new URL(url.trim());
    const host = u.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const id = u.pathname.split('/').filter(Boolean)[0] || null;
      return { id, isShort: false };
    }
    if (host.includes('youtube.com')) {
      if (u.pathname.startsWith('/shorts/')) {
        const id = u.pathname.split('/shorts/')[1]?.split(/[/?#]/)[0] || null;
        return { id, isShort: true };
      }
      if (u.pathname.startsWith('/embed/')) {
        const id = u.pathname.split('/embed/')[1]?.split(/[/?#]/)[0] || null;
        return { id, isShort: false };
      }
      const v = u.searchParams.get('v');
      if (v) return { id: v, isShort: false };
    }
  } catch {
    // Fallback regex
    const match = url.match(/(?:v=|\/shorts\/|youtu\.be\/|\/embed\/)([A-Za-z0-9_-]{11})/);
    if (match) {
      return { id: match[1], isShort: url.includes('/shorts/') };
    }
  }
  return { id: null, isShort: false };
}

export function extractTikTokInfo(url: string): { videoId: string | null; handle: string | null } {
  const videoMatch = url.match(/\/video\/(\d+)/);
  const handleMatch = url.match(/tiktok\.com\/(@[A-Za-z0-9_.-]+)/i);
  return {
    videoId: videoMatch ? videoMatch[1] : null,
    handle: handleMatch ? handleMatch[1] : null,
  };
}

export function parseVideoUrl(url: string, explicitPlatform?: VideoPlatform): ParsedVideo {
  const cleanUrl = url.trim();
  const platform = explicitPlatform || detectVideoPlatform(cleanUrl);

  if (platform === 'youtube') {
    const { id, isShort } = extractYouTubeId(cleanUrl);
    return {
      platform: 'youtube',
      originalUrl: cleanUrl,
      videoId: id || undefined,
      embedUrl: id
        ? `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`
        : undefined,
      thumbnailUrl: id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : undefined,
      isVertical: isShort || true, // Aymen's YouTube dispatches are vertical Shorts
      isDirectVideo: false,
      platformLabel: isShort ? 'YouTube Short' : 'YouTube Dispatch',
      handleLabel: '@aymensurvival',
    };
  }

  if (platform === 'tiktok') {
    const { videoId, handle } = extractTikTokInfo(cleanUrl);
    return {
      platform: 'tiktok',
      originalUrl: cleanUrl,
      videoId: videoId || undefined,
      embedUrl: videoId ? `https://www.tiktok.com/embed/v2/${videoId}` : undefined,
      isVertical: true,
      isDirectVideo: false,
      platformLabel: 'TikTok Dispatch',
      handleLabel: handle || '@aymen_survival',
    };
  }

  if (platform === 'instagram') {
    const handleMatch = cleanUrl.match(/instagram\.com\/([A-Za-z0-9_.]+)/i);
    const rawHandle = handleMatch?.[1];
    const handle =
      rawHandle && !['reel', 'reels', 'p', 'tv'].includes(rawHandle.toLowerCase())
        ? `@${rawHandle}`
        : '@aymen_survival';
    return {
      platform: 'instagram',
      originalUrl: cleanUrl,
      isVertical: true,
      isDirectVideo: false,
      platformLabel: 'Instagram Reel',
      handleLabel: handle,
    };
  }

  if (platform === 'direct') {
    return {
      platform: 'direct',
      originalUrl: cleanUrl,
      isVertical: false,
      isDirectVideo: true,
      platformLabel: 'Field Video',
    };
  }

  return {
    platform: 'other',
    originalUrl: cleanUrl,
    isVertical: false,
    isDirectVideo: false,
    platformLabel: 'Video Link',
  };
}
