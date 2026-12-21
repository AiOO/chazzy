import { CSSProperties, ReactElement, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import AfreecatvChatSource from '../afreecatv/AfreecatvChatSource';
import { ChatSourceListRefs, ChatSourceRegistry, ChatSourceRegistryContext } from '../chat/ChatSourceRegistry';
import { RecentChatSource } from '../chat/recentChatSources';
import { Chat, ChatPane, ChatPaneSettings, ChatSource, ChatSourceInfo, PaidChat, Platform } from '../chat/types';
import useMergedList from '../chat/useMergedList';
import ChzzkChatSource from '../chzzk/ChzzkChatSource';
import TwitchChatSource from '../twitch/TwitchChatSource';
import YoutubeChatSource from '../youtube/YoutubeChatSource';
import AddChannelButton from './AddChannelButton';
import ChatPaneMenu from './ChatPaneMenu';
import { ProfileMenuProps } from './ProfileMenu';
import ChatRow from './ChatRow';
import CheeseChatRow from './CheeseChatRow';
import EmptyCheeseChatRow from './EmptyCheeseChatRow';
import { barDividerClassName } from './classNames';

const NARROW_CHAT_PANE_WIDTH = 800;
const PAID_CHAT_PLATFORMS: Platform[] = ['chzzk', 'youtube', 'afreecatv'];

interface Props {
  chatPane: ChatPane;
  allChatSources: ChatSource[];
  chatSourceInfos: Record<string, ChatSourceInfo>;
  recentChatSources: RecentChatSource[];
  setChatSourceInfo: (chatSourceUid: string, info: ChatSourceInfo) => void;
  onAddChatSource: (chatPaneUid: string, chatSource: Omit<ChatSource, 'uid'>) => void;
  onRemoveChatSource: (chatSourceUid: string) => void;
  onRemoveRecentChatSource: (chatSource: Pick<ChatSource, 'platform' | 'channelId'>) => void;
  canClose: boolean;
  profileMenuProps: ProfileMenuProps;
  shareUrl: string;
  showMenuHint: boolean;
  onDismissMenuHint: () => void;
  onAddChatPaneRight: (chatPaneUid: string) => void;
  onClose: (chatPaneUid: string) => void;
  onChangeSettings: (chatPaneUid: string, settings: ChatPaneSettings) => void;
}

const MAX_CHAT_LENGTH = 1000;
const MAX_PAID_CHAT_AREA_LENGTH = 10;

function mergeByTime<A extends { time: number }, B extends { time: number }>(a: A[], b: B[]): (A | B)[] {
  const merged: (A | B)[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (j >= b.length || (i < a.length && a[i].time <= b[j].time)) {
      merged.push(a[i]);
      i += 1;
    } else {
      merged.push(b[j]);
      j += 1;
    }
  }
  return merged;
}

export default function ChatPaneView(props: Props): ReactElement {
  const {
    chatPane,
    allChatSources,
    chatSourceInfos,
    recentChatSources,
    setChatSourceInfo,
    onAddChatSource,
    onRemoveChatSource,
    onRemoveRecentChatSource,
    canClose,
    profileMenuProps,
    shareUrl,
    showMenuHint,
    onDismissMenuHint,
    onAddChatPaneRight,
    onClose,
    onChangeSettings,
  } = props;
  const { uid: chatPaneUid, chatSources, settings } = chatPane;
  const { showSourcePlatform, showSourceImage, showTimestamp, showBadges, mergePaidChats, showDeletedChats } = settings;

  const handleAddChatPaneRight = useCallback(() => onAddChatPaneRight(chatPaneUid), [chatPaneUid, onAddChatPaneRight]);
  const handleClose = useCallback(() => onClose(chatPaneUid), [chatPaneUid, onClose]);
  const handleChangeSettings = useCallback(
    (nextSettings: ChatPaneSettings) => onChangeSettings(chatPaneUid, nextSettings),
    [chatPaneUid, onChangeSettings],
  );

  const chatPaneRef = useRef<HTMLDivElement>(null);
  const [isNarrow, setNarrow] = useState<boolean>(false);

  useEffect(() => {
    const chatPaneElement = chatPaneRef.current;
    if (chatPaneElement == null) return;
    const resizeObserver = new ResizeObserver(([entry]) => {
      setNarrow(entry.contentRect.width < NARROW_CHAT_PANE_WIDTH);
    });
    resizeObserver.observe(chatPaneElement);
    return () => resizeObserver.disconnect();
  }, []);

  const isChatAutoScrollEnabledRef = useRef<boolean>(true);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const endOfChatScrollRef = useRef<HTMLDivElement>(null);
  const paidChatScrollRef = useRef<HTMLDivElement>(null);
  const [paidChatStyle, setPaidChatStyle] = useState<CSSProperties>(undefined);

  const [chatSourceListRefs, setChatSourceListRefs] = useState<Record<string, ChatSourceListRefs>>({});

  const register = useCallback((chatSourceUid: string, listRefs: ChatSourceListRefs) => {
    setChatSourceListRefs((prev) => ({ ...prev, [chatSourceUid]: listRefs }));
  }, []);

  const unregister = useCallback((chatSourceUid: string) => {
    setChatSourceListRefs((prev) => {
      if (!(chatSourceUid in prev)) return prev;
      const next = { ...prev };
      delete next[chatSourceUid];
      return next;
    });
  }, []);

  const pendingChatListRefs = useMemo(
    () => Object.values(chatSourceListRefs).map(({ pendingChatListRef }) => pendingChatListRef),
    [chatSourceListRefs],
  );

  const pendingPaidChatListRefs = useMemo(
    () =>
      Object.values(chatSourceListRefs)
        .map(({ pendingPaidChatListRef }) => pendingPaidChatListRef)
        .filter((pendingPaidChatListRef) => pendingPaidChatListRef != null),
    [chatSourceListRefs],
  );

  const { list: chatList, setList: setChatList } = useMergedList({
    pendingListRefs: pendingChatListRefs,
    maxLength: MAX_CHAT_LENGTH,
  });

  const { list: paidChatList, setList: setPaidChatList } = useMergedList({
    pendingListRefs: pendingPaidChatListRefs,
    maxLength: MAX_CHAT_LENGTH,
  });

  const handleClearChats = useCallback(() => {
    Object.values(chatSourceListRefs).forEach(({ pendingChatListRef, pendingPaidChatListRef }) => {
      pendingChatListRef.current = [];
      if (pendingPaidChatListRef != null) {
        pendingPaidChatListRef.current = [];
      }
    });
    setChatList([]);
    setPaidChatList([]);
  }, [chatSourceListRefs, setChatList, setPaidChatList]);

  const chatSourceRegistry = useMemo<ChatSourceRegistry>(
    () => ({ register, unregister, setChatList, setChatSourceInfo }),
    [register, unregister, setChatList, setChatSourceInfo],
  );

  const handleAddChatSource = useCallback(
    (chatSource: Omit<ChatSource, 'uid'>) => onAddChatSource(chatPaneUid, chatSource),
    [chatPaneUid, onAddChatSource],
  );

  const hasPaidChatSource = chatSources.some(({ platform }) => PAID_CHAT_PLATFORMS.includes(platform));

  useEffect(() => {
    if (isChatAutoScrollEnabledRef.current && endOfChatScrollRef.current != null) {
      endOfChatScrollRef.current.scrollIntoView();
    }
  }, [chatList, paidChatList]);

  const handleChatScroll = useCallback(() => {
    if (chatScrollRef.current == null) return;
    isChatAutoScrollEnabledRef.current =
      chatScrollRef.current.scrollHeight <= chatScrollRef.current.scrollTop + chatScrollRef.current.clientHeight + 120;
  }, []);

  const handlePaidChatScroll = useCallback(() => {
    if (paidChatScrollRef.current == null) return;
    const isTop = paidChatScrollRef.current.scrollTop <= 0;
    const isBottom =
      paidChatScrollRef.current.scrollTop >=
      paidChatScrollRef.current.scrollHeight - paidChatScrollRef.current.clientHeight;
    setPaidChatStyle({
      maskImage: `linear-gradient(to bottom, ${isTop ? 'red' : 'transparent'} 0, red 1em calc(100% - 1em), ${isBottom ? 'red' : 'transparent'} 100%)`,
    });
  }, []);

  useLayoutEffect(() => {
    handlePaidChatScroll();
  }, [paidChatList]);

  const arrangedPaidChatList = useMemo(() => {
    const copied = paidChatList
      .slice(-1 * MAX_PAID_CHAT_AREA_LENGTH)
      .filter((paidChat) => new Date().getTime() - paidChat.time < 60 * 5 * 1000);
    copied.reverse();
    return copied;
  }, [paidChatList]);

  const displayedChatList = useMemo<(Chat | PaidChat)[]>(
    () => (mergePaidChats ? mergeByTime(chatList, paidChatList).slice(-1 * MAX_CHAT_LENGTH) : chatList),
    [mergePaidChats, chatList, paidChatList],
  );

  return (
    <ChatSourceRegistryContext.Provider value={chatSourceRegistry}>
      <div
        ref={chatPaneRef}
        className="flex min-w-0 flex-1 flex-col border-white/10 max-[799px]:min-h-0 [&:not(:first-child)]:border-l-2 max-[799px]:[&:not(:first-child)]:border-l-0 max-[799px]:[&:not(:first-child)]:border-t-2"
      >
        <div className={clsx('flex min-h-0 flex-1 gap-2 p-2', isNarrow ? 'flex-col-reverse' : 'flex-row')}>
          <div
            className="h-full flex-[2] overflow-y-scroll"
            ref={(ref) => {
              if (ref == null) return;
              if (chatScrollRef.current != null) {
                chatScrollRef.current.removeEventListener('wheel', handleChatScroll);
                chatScrollRef.current.removeEventListener('touchmove', handleChatScroll);
              }
              ref.addEventListener('wheel', handleChatScroll);
              ref.addEventListener('touchmove', handleChatScroll);
              chatScrollRef.current = ref;
            }}
          >
            {displayedChatList.map((chat) =>
              chat == null ? null : 'payAmount' in chat ? (
                <CheeseChatRow
                  key={`paid-${chat.chatSourceUid}-${chat.uid}`}
                  {...chat}
                  source={chatSourceInfos[chat.chatSourceUid]}
                  isInline
                  showSourcePlatform={showSourcePlatform}
                  showSourceImage={showSourceImage}
                  showTimestamp={showTimestamp}
                  showBadges={showBadges}
                />
              ) : (
                <ChatRow
                  key={`${chat.chatSourceUid}-${chat.uid}`}
                  {...chat}
                  showDeletedChat={showDeletedChats}
                  source={chatSourceInfos[chat.chatSourceUid]}
                  showSourcePlatform={showSourcePlatform}
                  showSourceImage={showSourceImage}
                  showTimestamp={showTimestamp}
                  showBadges={showBadges}
                />
              ),
            )}
            <div ref={endOfChatScrollRef} />
          </div>
          {hasPaidChatSource && !mergePaidChats && (
            <div
              className={clsx(
                'flex flex-col gap-2 overflow-y-scroll [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
                isNarrow ? 'max-h-[25%]' : 'h-full flex-1',
              )}
              ref={(ref) => {
                if (ref == null) return;
                if (paidChatScrollRef.current != null) {
                  paidChatScrollRef.current.removeEventListener('scroll', handlePaidChatScroll);
                }
                ref.addEventListener('scroll', handlePaidChatScroll);
                paidChatScrollRef.current = ref;
              }}
              style={paidChatStyle}
            >
              {arrangedPaidChatList.length === 0 ? (
                <EmptyCheeseChatRow />
              ) : (
                arrangedPaidChatList.map((paidChat) => (
                  <CheeseChatRow
                    key={`${paidChat.chatSourceUid}-${paidChat.uid}`}
                    {...paidChat}
                    source={chatSourceInfos[paidChat.chatSourceUid]}
                    isSourceInCard={!isNarrow}
                    showSourcePlatform={showSourcePlatform}
                    showSourceImage={showSourceImage}
                    showTimestamp={showTimestamp}
                    showBadges={showBadges}
                  />
                ))
              )}
            </div>
          )}
        </div>
        <div className="flex items-center justify-center gap-2 bg-surface p-2 text-white shadow-bar">
          <div className="flex min-h-10 min-w-0 flex-1 items-center gap-2 overflow-x-auto overflow-y-hidden [scrollbar-width:thin] [&>:first-child]:ml-auto [&>:last-child]:mr-auto">
            {chatSources.map((chatSource) => {
              switch (chatSource.platform) {
                case 'chzzk':
                  return <ChzzkChatSource key={chatSource.uid} chatSource={chatSource} onRemove={onRemoveChatSource} />;
                case 'twitch':
                  return (
                    <TwitchChatSource key={chatSource.uid} chatSource={chatSource} onRemove={onRemoveChatSource} />
                  );
                case 'afreecatv':
                  return (
                    <AfreecatvChatSource key={chatSource.uid} chatSource={chatSource} onRemove={onRemoveChatSource} />
                  );
                case 'youtube':
                  return (
                    <YoutubeChatSource key={chatSource.uid} chatSource={chatSource} onRemove={onRemoveChatSource} />
                  );
              }
            })}
            <AddChannelButton
              chatSources={allChatSources}
              recentChatSources={recentChatSources}
              onAddChatSource={handleAddChatSource}
              onRemoveRecentChatSource={onRemoveRecentChatSource}
              showLabel={chatSources.length === 0}
            />
          </div>
          <div className={barDividerClassName} />
          <ChatPaneMenu
            canClose={canClose}
            profileMenuProps={profileMenuProps}
            shareUrl={shareUrl}
            showMenuHint={showMenuHint}
            onDismissMenuHint={onDismissMenuHint}
            onAddChatPaneRight={handleAddChatPaneRight}
            onClose={handleClose}
            onClearChats={handleClearChats}
            settings={settings}
            onChangeSettings={handleChangeSettings}
          />
        </div>
      </div>
    </ChatSourceRegistryContext.Provider>
  );
}
