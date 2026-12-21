import { ChatSource } from './types';

type ChatSourceIdentity = Pick<ChatSource, 'platform' | 'channelId'>;

export function isSameChatSource(a: ChatSourceIdentity, b: ChatSourceIdentity): boolean {
  return a.platform === b.platform && a.channelId === b.channelId;
}

export function appendChatSource<T extends ChatSourceIdentity>(chatSources: T[], chatSource: T): T[] {
  if (chatSources.some((existing) => isSameChatSource(existing, chatSource))) {
    return chatSources;
  }
  return [...chatSources, chatSource];
}
