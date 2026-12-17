import { isSameChatSource } from './chatSources';
import { isValidChannelId, normalizeChannelId } from './parseChatSourceInput';
import { ChatSource, isPlatform } from './types';

type ChatSourceIdentity = Pick<ChatSource, 'platform' | 'channelId'>;

type QueryValue = string | string[] | undefined;

export const CHAT_PANE_QUERY_KEY = 'p';

function toList(value: QueryValue): string[] {
  return value == null ? [] : Array.isArray(value) ? value : [value];
}

function parseChatSourceValue(value: string): ChatSourceIdentity | null {
  const separatorIndex = value.indexOf(':');
  if (separatorIndex === -1) return null;
  const platform = value.slice(0, separatorIndex);
  if (!isPlatform(platform)) return null;
  const channelId = normalizeChannelId(platform, value.slice(separatorIndex + 1));
  if (!isValidChannelId(platform, channelId)) return null;
  return { platform, channelId };
}

// 한 출처는 한 채팅창에만 속하므로, 앞선 채팅창에 이미 있는 출처는 버린다.
function dedupeChatPanes(chatPanes: ChatSourceIdentity[][]): ChatSourceIdentity[][] {
  const seen: ChatSourceIdentity[] = [];
  return chatPanes.map((chatSources) =>
    chatSources.filter((chatSource) => {
      if (seen.some((existing) => isSameChatSource(existing, chatSource))) return false;
      seen.push(chatSource);
      return true;
    }),
  );
}

/**
 * `p=chzzk:a,twitch:b&p=youtube:c`처럼 `p` 하나를 채팅창 하나로 읽는다.
 * `p`가 없으면 이전 형식인 `s=chzzk:a&s=twitch:b`를 채팅창 하나로 읽는다.
 */
export function parseChatPaneQuery(paneValues: QueryValue): ChatSourceIdentity[][] {
  const panes = toList(paneValues);
  const chatPanes =
    panes.length > 0
      ? panes.map((pane) =>
          pane
            .split(',')
            .map(parseChatSourceValue)
            .filter((chatSource): chatSource is ChatSourceIdentity => chatSource != null),
        )
      : [[]];
  return dedupeChatPanes(chatPanes);
}

export function getChatPanesUrl(chatPanes: ChatSourceIdentity[][]): string {
  if (chatPanes.length <= 1 && chatPanes.every((chatSources) => chatSources.length === 0)) return '/';
  const query = chatPanes
    .map(
      (chatSources) =>
        `${CHAT_PANE_QUERY_KEY}=${chatSources
          .map(({ platform, channelId }) => `${platform}:${encodeURIComponent(channelId)}`)
          .join(',')}`,
    )
    .join('&');
  return `/?${query}`;
}
