import { createContext, Dispatch, MutableRefObject, SetStateAction, useContext, useEffect } from 'react';
import { Chat, ChatSourceInfo, PaidChat, Platform } from './types';

export interface ChatSourceListRefs {
  pendingChatListRef: MutableRefObject<Chat[]>;
  pendingPaidChatListRef?: MutableRefObject<PaidChat[]>;
}

export interface ChatSourceRegistry {
  register: (chatSourceUid: string, listRefs: ChatSourceListRefs) => void;
  unregister: (chatSourceUid: string) => void;
  setChatList: Dispatch<SetStateAction<Chat[]>>;
  setChatSourceInfo: (chatSourceUid: string, info: ChatSourceInfo) => void;
}

export const ChatSourceRegistryContext = createContext<ChatSourceRegistry | null>(null);

export function useChatSourceRegistry(): ChatSourceRegistry {
  const registry = useContext(ChatSourceRegistryContext);
  if (registry == null) {
    throw new Error('useChatSourceRegistry must be used within ChatSourceRegistryContext');
  }
  return registry;
}

export function useRegisterChatSource(
  chatSourceUid: string,
  pendingChatListRef: MutableRefObject<Chat[]>,
  pendingPaidChatListRef?: MutableRefObject<PaidChat[]>,
): void {
  const { register, unregister } = useChatSourceRegistry();

  useEffect(() => {
    register(chatSourceUid, { pendingChatListRef, pendingPaidChatListRef });
    return () => unregister(chatSourceUid);
  }, [register, unregister, chatSourceUid, pendingChatListRef, pendingPaidChatListRef]);
}

export function useReportChatSourceInfo(
  chatSourceUid: string,
  platform: Platform,
  name: string | undefined,
  imageUrl: string | undefined,
): void {
  const { setChatSourceInfo } = useChatSourceRegistry();

  useEffect(() => {
    setChatSourceInfo(chatSourceUid, { platform, name, imageUrl });
  }, [setChatSourceInfo, chatSourceUid, platform, name, imageUrl]);
}
