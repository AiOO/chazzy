'use client';

import { CSSProperties, ReactElement, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import AfreecatvChatSource from '../afreecatv/AfreecatvChatSource';
import { ChatSourceListRefs, ChatSourceRegistry, ChatSourceRegistryContext } from '../chat/ChatSourceRegistry';
import { getChatSourcesUrl } from '../chat/chatSourceQuery';
import { appendChatSource } from '../chat/chatSources';
import {
  deleteProfile,
  getProfileUrl,
  isSameChatSourceList,
  loadProfiles,
  Profile,
  saveProfile,
} from '../chat/profiles';
import {
  addRecentChatSource,
  loadRecentChatSources,
  RecentChatSource,
  removeRecentChatSource,
} from '../chat/recentChatSources';
import { ChatSource, ChatSourceInfo } from '../chat/types';
import useMergedList from '../chat/useMergedList';
import ChzzkChatSource from '../chzzk/ChzzkChatSource';
import TwitchChatSource from '../twitch/TwitchChatSource';
import createUid from '../utils/createUid';
import YoutubeChatSource from '../youtube/YoutubeChatSource';
import AddChannelButton from './AddChannelButton';
import ChatRow from './ChatRow';
import ChazzyMenu from './ChazzyMenu';
import CheeseChatRow from './CheeseChatRow';
import EmptyCheeseChatRow from './EmptyCheeseChatRow';
import ProfileButton from './ProfileButton';
import './styles.css';

export interface ChazzyProps {
  initialChatSources: Omit<ChatSource, 'uid'>[];
  profileUid?: string;
}

function replaceUrl(url: string): void {
  window.history.replaceState(window.history.state, '', url);
}

export default function Chazzy(props: ChazzyProps): ReactElement {
  const { initialChatSources, profileUid } = props;

  const [chatSources, setChatSources] = useState<ChatSource[]>(() =>
    initialChatSources
      .reduce<Omit<ChatSource, 'uid'>[]>(appendChatSource, [])
      .map((chatSource) => ({ ...chatSource, uid: createUid() })),
  );

  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [currentProfileUid, setCurrentProfileUid] = useState<string | null>(null);
  const [isProfileMissing, setProfileMissing] = useState<boolean>(false);
  const [isProfileLoaded, setProfileLoaded] = useState<boolean>(false);

  useEffect(() => {
    const loadedProfiles = loadProfiles();
    setProfiles(loadedProfiles);
    setProfileLoaded(true);
    if (profileUid == null) return;
    const profile = loadedProfiles.find(({ uid }) => uid === profileUid);
    if (profile == null) {
      setProfileMissing(true);
      return;
    }
    setCurrentProfileUid(profile.uid);
    setChatSources(profile.chatSources);
  }, []);

  useEffect(() => {
    if (!isProfileLoaded || currentProfileUid != null) return;
    replaceUrl(getChatSourcesUrl(chatSources));
  }, [chatSources, currentProfileUid, isProfileLoaded]);

  const currentProfile = profiles.find(({ uid }) => uid === currentProfileUid) ?? null;
  const isProfileChanged = currentProfile != null && !isSameChatSourceList(currentProfile.chatSources, chatSources);

  const handleSaveAsProfile = useCallback(
    (name: string) => {
      const uid = createUid();
      setProfiles(saveProfile({ uid, name, chatSources }));
      setCurrentProfileUid(uid);
      setProfileMissing(false);
      replaceUrl(getProfileUrl(uid));
    },
    [chatSources],
  );

  const handleSaveProfile = useCallback(() => {
    if (currentProfile == null) return;
    setProfiles(saveProfile({ ...currentProfile, chatSources }));
  }, [chatSources, currentProfile]);

  const handleDeleteProfile = useCallback(
    (uid: string) => {
      setProfiles(deleteProfile(uid));
      if (uid === currentProfileUid) {
        setCurrentProfileUid(null);
      }
    },
    [currentProfileUid],
  );

  const isChatAutoScrollEnabledRef = useRef<boolean>(true);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const endOfChatScrollRef = useRef<HTMLDivElement>(null);
  const paidChatScrollRef = useRef<HTMLDivElement>(null);
  const [paidChatStyle, setPaidChatStyle] = useState<CSSProperties>(undefined);

  // 제거된 출처의 채팅도 화면에 남으므로, 출처 표시 정보는 출처를 제거해도 지우지 않는다.
  const [chatSourceInfos, setChatSourceInfos] = useState<Record<string, ChatSourceInfo>>({});

  const setChatSourceInfo = useCallback((chatSourceUid: string, info: ChatSourceInfo) => {
    setChatSourceInfos((prev) => {
      const current = prev[chatSourceUid];
      if (
        current != null &&
        current.platform === info.platform &&
        current.name === info.name &&
        current.imageUrl === info.imageUrl
      ) {
        return prev;
      }
      return { ...prev, [chatSourceUid]: info };
    });
  }, []);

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
    maxLength: 1000,
  });

  const { list: paidChatList } = useMergedList({
    pendingListRefs: pendingPaidChatListRefs,
    maxLength: 10,
  });

  const chatSourceRegistry = useMemo<ChatSourceRegistry>(
    () => ({ register, unregister, setChatList, setChatSourceInfo }),
    [register, unregister, setChatList, setChatSourceInfo],
  );

  const handleAddChatSource = useCallback((chatSource: Omit<ChatSource, 'uid'>) => {
    const uid = createUid();
    setChatSources((prev) => appendChatSource(prev, { ...chatSource, uid }));
  }, []);

  const handleRemoveChatSource = useCallback((chatSourceUid: string) => {
    // 이미 표시된 채팅은 남겨두고, 대기 중인 채팅은 출처 등록 해제와 함께 버린다.
    setChatSources((prev) => prev.filter(({ uid }) => uid !== chatSourceUid));
  }, []);

  const [recentChatSources, setRecentChatSources] = useState<RecentChatSource[]>([]);
  const recordedChatSourceUidsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    setRecentChatSources(loadRecentChatSources());
  }, []);

  useEffect(() => {
    chatSources.forEach(({ uid, platform, channelId }) => {
      const info = chatSourceInfos[uid];
      if (info?.name == null || recordedChatSourceUidsRef.current.has(uid)) return;
      recordedChatSourceUidsRef.current.add(uid);
      setRecentChatSources(addRecentChatSource({ platform, channelId, name: info.name, imageUrl: info.imageUrl }));
    });
  }, [chatSources, chatSourceInfos]);

  const handleRemoveRecentChatSource = useCallback((chatSource: Pick<ChatSource, 'platform' | 'channelId'>) => {
    setRecentChatSources(removeRecentChatSource(chatSource));
  }, []);

  const hasChzzkChatSource = chatSources.some(({ platform }) => platform === 'chzzk');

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
    const copied = paidChatList.filter((paidChat) => new Date().getTime() - paidChat.time < 60 * 5 * 1000);
    copied.reverse();
    return copied;
  }, [paidChatList]);

  return (
    <ChatSourceRegistryContext.Provider value={chatSourceRegistry}>
      <div id="chazzy-container">
        <div id="chat-container">
          <div
            id="chat-list-container"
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
            style={{ flex: 2, height: '100%', overflowY: 'scroll' }}
          >
            {chatList.map(
              (chat) =>
                chat && (
                  <ChatRow
                    key={`${chat.chatSourceUid}-${chat.uid}`}
                    {...chat}
                    source={chatSourceInfos[chat.chatSourceUid]}
                  />
                ),
            )}
            <div ref={endOfChatScrollRef} />
          </div>
          {hasChzzkChatSource && (
            <div
              id="cheese-chat-list-container"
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
                  />
                ))
              )}
            </div>
          )}
        </div>
        <div id="status-container">
          <ProfileButton
            profiles={profiles}
            currentProfile={currentProfile}
            isProfileChanged={isProfileChanged}
            isProfileMissing={isProfileMissing}
            onSaveAsProfile={handleSaveAsProfile}
            onSaveProfile={handleSaveProfile}
            onDeleteProfile={handleDeleteProfile}
          />
          <div className="divider" />
          <div className="status-list">
            {chatSources.map((chatSource) => {
              switch (chatSource.platform) {
                case 'chzzk':
                  return (
                    <ChzzkChatSource key={chatSource.uid} chatSource={chatSource} onRemove={handleRemoveChatSource} />
                  );
                case 'twitch':
                  return (
                    <TwitchChatSource key={chatSource.uid} chatSource={chatSource} onRemove={handleRemoveChatSource} />
                  );
                case 'afreecatv':
                  return (
                    <AfreecatvChatSource
                      key={chatSource.uid}
                      chatSource={chatSource}
                      onRemove={handleRemoveChatSource}
                    />
                  );
                case 'youtube':
                  return (
                    <YoutubeChatSource key={chatSource.uid} chatSource={chatSource} onRemove={handleRemoveChatSource} />
                  );
              }
            })}
            <AddChannelButton
              chatSources={chatSources}
              recentChatSources={recentChatSources}
              onAddChatSource={handleAddChatSource}
              onRemoveRecentChatSource={handleRemoveRecentChatSource}
            />
          </div>
          <div className="divider" />
          <ChazzyMenu />
        </div>
      </div>
    </ChatSourceRegistryContext.Provider>
  );
}
