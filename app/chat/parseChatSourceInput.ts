import { ChatSource, Platform } from './types';

type ParsedChatSource = Pick<ChatSource, 'platform' | 'channelId'>;

export type ParseChatSourceInputResult = { ok: true; chatSource: ParsedChatSource } | { ok: false; error: string };

const platformNames: Record<Platform, string> = {
  chzzk: '치지직',
  twitch: '트위치',
  afreecatv: '숲',
  youtube: '유튜브',
};

const channelIdPatterns: Record<Platform, { pattern: RegExp; description: string }> = {
  chzzk: { pattern: /^[0-9a-fA-F]{32}$/, description: '32자리 영문·숫자' },
  twitch: { pattern: /^[a-z0-9_]{1,25}$/, description: '25자 이하의 영문·숫자·밑줄' },
  afreecatv: { pattern: /^[A-Za-z0-9_]+$/, description: '영문·숫자·밑줄' },
  youtube: { pattern: /^[A-Za-z0-9_-]{11}$/, description: '11자리 영상 ID' },
};

function parseUrl(input: string): URL | null {
  if (!/[./]/.test(input)) {
    return null;
  }
  try {
    return new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`);
  } catch {
    return null;
  }
}

function parseChatSourceUrl(url: URL): ParsedChatSource | { platform: Platform; channelId: undefined } | null {
  const host = url.hostname.replace(/^(www|m)\./, '');
  const segments = url.pathname.split('/').filter((segment) => segment !== '');

  switch (host) {
    case 'chzzk.naver.com':
      return { platform: 'chzzk', channelId: segments[0] === 'live' ? segments[1] : segments[0] };
    case 'twitch.tv':
      return { platform: 'twitch', channelId: segments[0] === 'popout' ? segments[1] : segments[0] };
    case 'ch.sooplive.co.kr':
    case 'ch.sooplive.com':
    case 'play.sooplive.co.kr':
    case 'play.sooplive.com':
    case 'bj.afreecatv.com':
    case 'play.afreecatv.com':
      return { platform: 'afreecatv', channelId: segments[0] };
    case 'sooplive.co.kr':
    case 'sooplive.com':
      return { platform: 'afreecatv', channelId: segments[0] === 'station' ? segments[1] : undefined };
    case 'youtube.com':
      return {
        platform: 'youtube',
        channelId: segments[0] === 'watch' ? (url.searchParams.get('v') ?? undefined) : segments[1],
      };
    case 'youtu.be':
      return { platform: 'youtube', channelId: segments[0] };
    default:
      return null;
  }
}

export function normalizeChannelId(platform: Platform, channelId: string): string {
  // 트위치 채널 이름은 대소문자를 구분하지 않는다.
  return platform === 'twitch' ? channelId.toLowerCase() : channelId;
}

export function isValidChannelId(platform: Platform, channelId: string): boolean {
  return channelIdPatterns[platform].pattern.test(channelId);
}

/**
 * 채널 ID 또는 채널/영상 주소를 채팅 출처로 변환한다.
 * 주소를 입력하면 주소에서 플랫폼을 판단하고, ID를 입력하면 선택된 플랫폼을 사용한다.
 */
export default function parseChatSourceInput(input: string, selectedPlatform: Platform): ParseChatSourceInputResult {
  const trimmed = input.trim();
  if (trimmed === '') {
    return { ok: false, error: '채널 ID 또는 주소를 입력해주세요.' };
  }

  let platform = selectedPlatform;
  let channelId: string | undefined = trimmed;

  const url = parseUrl(trimmed);
  if (url != null) {
    const parsed = parseChatSourceUrl(url);
    if (parsed == null) {
      return { ok: false, error: '지원하지 않는 주소입니다.' };
    }
    platform = parsed.platform;
    channelId = parsed.channelId;
    if (channelId == null || channelId === '') {
      return { ok: false, error: `${platformNames[platform]} 주소에서 채널을 찾을 수 없습니다.` };
    }
  }

  channelId = normalizeChannelId(platform, channelId);

  const { pattern, description } = channelIdPatterns[platform];
  if (!pattern.test(channelId)) {
    return { ok: false, error: `${platformNames[platform]} ID 형식이 올바르지 않습니다. (${description})` };
  }

  return { ok: true, chatSource: { platform, channelId } };
}

export { platformNames };
