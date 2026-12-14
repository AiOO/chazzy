import { appendChatSource } from './chatSources';
import { isValidChannelId, normalizeChannelId } from './parseChatSourceInput';
import { ChatSource, isPlatform } from './types';

type ChatSourceIdentity = Pick<ChatSource, 'platform' | 'channelId'>;

export const CHAT_SOURCE_QUERY_KEY = 's';

export function parseChatSourceQuery(values: string | string[] | undefined): ChatSourceIdentity[] {
  const list = values == null ? [] : Array.isArray(values) ? values : [values];
  return list.reduce<ChatSourceIdentity[]>((chatSources, value) => {
    const separatorIndex = value.indexOf(':');
    if (separatorIndex === -1) return chatSources;
    const platform = value.slice(0, separatorIndex);
    if (!isPlatform(platform)) return chatSources;
    const channelId = normalizeChannelId(platform, value.slice(separatorIndex + 1));
    if (!isValidChannelId(platform, channelId)) return chatSources;
    return appendChatSource(chatSources, { platform, channelId });
  }, []);
}

export function getChatSourcesUrl(chatSources: ChatSourceIdentity[]): string {
  if (chatSources.length === 0) return '/';
  const query = chatSources
    .map(({ platform, channelId }) => `${CHAT_SOURCE_QUERY_KEY}=${platform}:${encodeURIComponent(channelId)}`)
    .join('&');
  return `/?${query}`;
}
