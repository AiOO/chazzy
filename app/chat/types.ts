export const PLATFORMS = ['chzzk', 'twitch', 'afreecatv', 'youtube'] as const;

export type Platform = (typeof PLATFORMS)[number];

export function isPlatform(value: unknown): value is Platform {
  return (PLATFORMS as readonly unknown[]).includes(value);
}

export interface ChatSource {
  uid: string;
  platform: Platform;
  channelId: string;
}

export interface ChatRowSettings {
  showSourcePlatform: boolean;
  showSourceImage: boolean;
  showTimestamp: boolean;
  showBadges: boolean;
}

export interface ChatPaneSettings extends ChatRowSettings {
  mergePaidChats: boolean;
  showDeletedChats: boolean;
}

export interface ChatPane {
  uid: string;
  chatSources: ChatSource[];
  settings: ChatPaneSettings;
}

export interface ChatSourceInfo {
  platform: Platform;
  name?: string;
  imageUrl?: string;
}

export interface TextMessagePart {
  type: 'text';
  text: string;
}

export interface EmojiMessagePart {
  type: 'emoji';
  emojiKey: string;
}

export interface StickerMessagePart {
  type: 'sticker';
  url: string;
}

export type MessagePart = TextMessagePart | EmojiMessagePart | StickerMessagePart;

export interface Chat {
  uid: string;
  chatSourceUid: string;
  time: number;
  userId: string;
  nickname: string;
  profileImageUrl?: string;
  badges: string[];
  color: string;
  emojis: Record<string, string>;
  message: MessagePart[];
  isItalic?: boolean;
  deletionReason?: string;
}

export interface PaidChat extends Chat {
  payAmount: number;
  payAmountText?: string;
  cardTheme?: 'chzzk' | 'soop' | 'youtube';
  cardColor?: { background: string; text: string };
}

interface ClearByChzzkMessageMethod {
  type: 'chzzk';
  userId: string;
}

interface ClearTwitchMessageMethod {
  type: 'twitch';
  uid: string;
}

interface ClearYoutubeMessageMethod {
  type: 'youtube';
  messageId: string;
}

interface ClearSpecificMessage {
  type: 'message';
  chatSourceUid: string;
  method: ClearByChzzkMessageMethod | ClearTwitchMessageMethod | ClearYoutubeMessageMethod;
}

interface ClearUserMessages {
  type: 'user';
  chatSourceUid: string;
  userId: string;
}

export type ClearMessage = ClearSpecificMessage | ClearUserMessages;
