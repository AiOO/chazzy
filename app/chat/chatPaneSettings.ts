import { ChatPaneSettings, ChatRowSettings } from './types';

type ChatPaneSettingKey = keyof ChatPaneSettings;

export const DEFAULT_CHAT_PANE_SETTINGS: ChatPaneSettings = {
  showSourcePlatform: true,
  showSourceImage: true,
  showTimestamp: true,
  showBadges: true,
  mergePaidChats: false,
  showDeletedChats: false,
};

const settingKeys: ChatPaneSettingKey[] = [
  'showSourcePlatform',
  'showSourceImage',
  'showTimestamp',
  'showBadges',
  'mergePaidChats',
  'showDeletedChats',
];

const hiddenQueryNames: Record<keyof ChatRowSettings, string> = {
  showSourcePlatform: 'platform',
  showSourceImage: 'image',
  showTimestamp: 'time',
  showBadges: 'badge',
};

const hideableKeys = Object.keys(hiddenQueryNames) as (keyof ChatRowSettings)[];

const HIDDEN_QUERY_PREFIX = 'hide=';
const MERGED_PAID_CHATS_QUERY = 'paid=inline';
const SHOWN_DELETED_CHATS_QUERY = 'show=deleted';

export function parseChatPaneSettings(value: unknown): ChatPaneSettings {
  if (typeof value !== 'object' || value == null) return DEFAULT_CHAT_PANE_SETTINGS;
  const record = value as Record<string, unknown>;
  return settingKeys.reduce<ChatPaneSettings>(
    (settings, key) => (typeof record[key] === 'boolean' ? { ...settings, [key]: record[key] } : settings),
    DEFAULT_CHAT_PANE_SETTINGS,
  );
}

export function isSameChatPaneSettings(a: ChatPaneSettings, b: ChatPaneSettings): boolean {
  return settingKeys.every((key) => a[key] === b[key]);
}

export function isDefaultChatPaneSettings(settings: ChatPaneSettings): boolean {
  return isSameChatPaneSettings(settings, DEFAULT_CHAT_PANE_SETTINGS);
}

export function parseChatPaneSettingsQuery(options: string[]): ChatPaneSettings {
  const hidden = options
    .filter((option) => option.startsWith(HIDDEN_QUERY_PREFIX))
    .flatMap((option) => option.slice(HIDDEN_QUERY_PREFIX.length).split(','));
  return hideableKeys.reduce<ChatPaneSettings>(
    (settings, key) => (hidden.includes(hiddenQueryNames[key]) ? { ...settings, [key]: false } : settings),
    {
      ...DEFAULT_CHAT_PANE_SETTINGS,
      mergePaidChats: options.includes(MERGED_PAID_CHATS_QUERY),
      showDeletedChats: options.includes(SHOWN_DELETED_CHATS_QUERY),
    },
  );
}

export function getChatPaneSettingsQuery(settings: ChatPaneSettings): string[] {
  const hidden = hideableKeys.filter((key) => !settings[key]).map((key) => hiddenQueryNames[key]);
  return [
    ...(hidden.length > 0 ? [`${HIDDEN_QUERY_PREFIX}${hidden.join(',')}`] : []),
    ...(settings.mergePaidChats ? [MERGED_PAID_CHATS_QUERY] : []),
    ...(settings.showDeletedChats ? [SHOWN_DELETED_CHATS_QUERY] : []),
  ];
}
