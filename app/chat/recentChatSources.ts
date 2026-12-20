import { appendChatSource, isSameChatSource } from './chatSources';
import { ChatSource, isPlatform } from './types';

type ChatSourceIdentity = Pick<ChatSource, 'platform' | 'channelId'>;

export interface RecentChatSource extends ChatSourceIdentity {
  name: string;
  imageUrl?: string;
}

interface StoredRecentChatSources {
  version: 1;
  items: RecentChatSource[];
}

const STORAGE_KEY = 'chazzy.recentChatSources';
const MAX_LENGTH = 50;

function parseRecentChatSource(value: unknown): RecentChatSource | null {
  if (typeof value !== 'object' || value == null) return null;
  const { platform, channelId, name, imageUrl } = value as Record<string, unknown>;
  if (!isPlatform(platform) || typeof channelId !== 'string' || channelId === '' || typeof name !== 'string') {
    return null;
  }
  return {
    platform,
    channelId,
    name,
    imageUrl: typeof imageUrl === 'string' ? imageUrl : undefined,
  };
}

export function loadRecentChatSources(): RecentChatSource[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw == null) return [];
    const stored = JSON.parse(raw) as Partial<StoredRecentChatSources> | null;
    if (stored?.version !== 1 || !Array.isArray(stored.items)) return [];
    return stored.items
      .map(parseRecentChatSource)
      .filter((item): item is RecentChatSource => item != null)
      .reduce<RecentChatSource[]>(appendChatSource, [])
      .slice(0, MAX_LENGTH);
  } catch {
    return [];
  }
}

function writeRecentChatSources(items: RecentChatSource[]): void {
  const stored: StoredRecentChatSources = { version: 1, items };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
}

export function addRecentChatSource(item: RecentChatSource): RecentChatSource[] {
  const next = [item, ...loadRecentChatSources().filter((existing) => !isSameChatSource(existing, item))].slice(
    0,
    MAX_LENGTH,
  );
  writeRecentChatSources(next);
  return next;
}

export function removeRecentChatSource(chatSource: ChatSourceIdentity): RecentChatSource[] {
  const next = loadRecentChatSources().filter((existing) => !isSameChatSource(existing, chatSource));
  writeRecentChatSources(next);
  return next;
}
