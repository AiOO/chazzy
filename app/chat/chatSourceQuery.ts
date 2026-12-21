import {
  DEFAULT_CHAT_PANE_SETTINGS,
  getChatPaneSettingsQuery,
  isDefaultChatPaneSettings,
  parseChatPaneSettingsQuery,
} from './chatPaneSettings';
import { isSameChatSource } from './chatSources';
import { isValidChannelId, normalizeChannelId } from './parseChatSourceInput';
import { ChatPaneSettings, ChatSource, isPlatform } from './types';

type ChatSourceIdentity = Pick<ChatSource, 'platform' | 'channelId'>;

export interface ChatPaneQuery {
  chatSources: ChatSourceIdentity[];
  settings: ChatPaneSettings;
}

type QueryValue = string | string[] | undefined;

export const CHAT_PANE_QUERY_KEY = 'p';

const CHAT_PANE_OPTION_SEPARATOR = ';';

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

function parseChatSourceValues(values: string[]): ChatSourceIdentity[] {
  return values.map(parseChatSourceValue).filter((chatSource): chatSource is ChatSourceIdentity => chatSource != null);
}

function parseChatPaneValue(value: string): ChatPaneQuery {
  const [sources, ...options] = value.split(CHAT_PANE_OPTION_SEPARATOR);
  return {
    chatSources: parseChatSourceValues(sources.split(',')),
    settings: parseChatPaneSettingsQuery(options),
  };
}

function dedupeChatPanes(chatPanes: ChatPaneQuery[]): ChatPaneQuery[] {
  const seen: ChatSourceIdentity[] = [];
  return chatPanes.map((chatPane) => ({
    ...chatPane,
    chatSources: chatPane.chatSources.filter((chatSource) => {
      if (seen.some((existing) => isSameChatSource(existing, chatSource))) return false;
      seen.push(chatSource);
      return true;
    }),
  }));
}

export function parseChatPaneQuery(paneValues: QueryValue): ChatPaneQuery[] {
  const panes = toList(paneValues);
  const chatPanes =
    panes.length > 0 ? panes.map(parseChatPaneValue) : [{ chatSources: [], settings: DEFAULT_CHAT_PANE_SETTINGS }];
  return dedupeChatPanes(chatPanes);
}

export function getChatPanesUrl(chatPanes: ChatPaneQuery[]): string {
  if (
    chatPanes.length <= 1 &&
    chatPanes.every(({ chatSources, settings }) => chatSources.length === 0 && isDefaultChatPaneSettings(settings))
  ) {
    return '/';
  }
  const query = chatPanes
    .map(({ chatSources, settings }) => {
      const sources = chatSources
        .map(({ platform, channelId }) => `${platform}:${encodeURIComponent(channelId)}`)
        .join(',');
      return `${CHAT_PANE_QUERY_KEY}=${[sources, ...getChatPaneSettingsQuery(settings)].join(CHAT_PANE_OPTION_SEPARATOR)}`;
    })
    .join('&');
  return `/?${query}`;
}
