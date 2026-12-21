'use client';

import { ReactElement, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_CHAT_PANE_SETTINGS } from '../chat/chatPaneSettings';
import { ChatPaneQuery, getChatPanesUrl } from '../chat/chatSourceQuery';
import { appendChatSource, isSameChatSource } from '../chat/chatSources';
import {
  deleteProfile,
  getProfileUrl,
  isSameChatPaneList,
  loadProfiles,
  Profile,
  ProfileChatPane,
  saveProfile,
} from '../chat/profiles';
import {
  addRecentChatSource,
  loadRecentChatSources,
  RecentChatSource,
  removeRecentChatSource,
} from '../chat/recentChatSources';
import { dismissMenuHint, isMenuHintDismissed } from '../chat/menuHint';
import { ChatPane, ChatPaneSettings, ChatSource, ChatSourceInfo } from '../chat/types';
import createUid from '../utils/createUid';
import ChatPaneView from './ChatPaneView';
import { ProfileMenuProps } from './ProfileMenu';

export interface ChazzyProps {
  initialChatPanes: ChatPaneQuery[];
  profileUid?: string;
}

function toChatPanes(chatPanes: ProfileChatPane[]): ChatPane[] {
  const nonEmpty = chatPanes.length > 0 ? chatPanes : [{ chatSources: [], settings: DEFAULT_CHAT_PANE_SETTINGS }];
  return nonEmpty.map(({ chatSources, settings }) => ({ uid: createUid(), chatSources, settings }));
}

function toProfileChatPanes(chatPanes: ChatPane[]): ProfileChatPane[] {
  return chatPanes.map(({ chatSources, settings }) => ({ chatSources, settings }));
}

function replaceUrl(url: string): void {
  window.history.replaceState(window.history.state, '', url);
}

export default function Chazzy(props: ChazzyProps): ReactElement {
  const { initialChatPanes, profileUid } = props;

  const [chatPanes, setChatPanes] = useState<ChatPane[]>(() =>
    toChatPanes(
      initialChatPanes.map(({ chatSources, settings }) => ({
        settings,
        chatSources: chatSources
          .reduce<Omit<ChatSource, 'uid'>[]>(appendChatSource, [])
          .map((chatSource) => ({ ...chatSource, uid: createUid() })),
      })),
    ),
  );

  const chatSources = useMemo(
    () => chatPanes.reduce<ChatSource[]>((all, chatPane) => all.concat(chatPane.chatSources), []),
    [chatPanes],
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
    setChatPanes(toChatPanes(profile.chatPanes));
  }, []);

  const shareUrl = useMemo(() => getChatPanesUrl(chatPanes), [chatPanes]);

  useEffect(() => {
    if (!isProfileLoaded || currentProfileUid != null) return;
    replaceUrl(shareUrl);
  }, [shareUrl, currentProfileUid, isProfileLoaded]);

  const currentProfile = profiles.find(({ uid }) => uid === currentProfileUid) ?? null;
  const isProfileChanged = currentProfile != null && !isSameChatPaneList(currentProfile.chatPanes, chatPanes);

  const handleSaveAsProfile = useCallback(
    (name: string) => {
      const uid = createUid();
      setProfiles(saveProfile({ uid, name, chatPanes: toProfileChatPanes(chatPanes) }));
      setCurrentProfileUid(uid);
      setProfileMissing(false);
      replaceUrl(getProfileUrl(uid));
    },
    [chatPanes],
  );

  const handleSaveProfile = useCallback(
    (name: string) => {
      if (currentProfile == null) return;
      setProfiles(saveProfile({ ...currentProfile, name, chatPanes: toProfileChatPanes(chatPanes) }));
    },
    [chatPanes, currentProfile],
  );

  const handleDeleteProfile = useCallback(
    (uid: string) => {
      setProfiles(deleteProfile(uid));
      if (uid === currentProfileUid) {
        setCurrentProfileUid(null);
      }
    },
    [currentProfileUid],
  );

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

  const handleAddChatSource = useCallback((chatPaneUid: string, chatSource: Omit<ChatSource, 'uid'>) => {
    setChatPanes((prev) => {
      if (prev.some((chatPane) => chatPane.chatSources.some((existing) => isSameChatSource(existing, chatSource)))) {
        return prev;
      }
      const uid = createUid();
      return prev.map((chatPane) =>
        chatPane.uid === chatPaneUid
          ? { ...chatPane, chatSources: [...chatPane.chatSources, { ...chatSource, uid }] }
          : chatPane,
      );
    });
  }, []);

  const handleAddChatPaneRight = useCallback((chatPaneUid: string) => {
    setChatPanes((prev) => {
      const index = prev.findIndex(({ uid }) => uid === chatPaneUid);
      const next = [...prev];
      next.splice(index + 1, 0, { uid: createUid(), chatSources: [], settings: DEFAULT_CHAT_PANE_SETTINGS });
      return next;
    });
  }, []);

  const handleChangeChatPaneSettings = useCallback((chatPaneUid: string, settings: ChatPaneSettings) => {
    setChatPanes((prev) =>
      prev.map((chatPane) => (chatPane.uid === chatPaneUid ? { ...chatPane, settings } : chatPane)),
    );
  }, []);

  const handleCloseChatPane = useCallback((chatPaneUid: string) => {
    setChatPanes((prev) => (prev.length <= 1 ? prev : prev.filter(({ uid }) => uid !== chatPaneUid)));
  }, []);

  const handleRemoveChatSource = useCallback((chatSourceUid: string) => {
    // 이미 표시된 채팅은 남겨두고, 대기 중인 채팅은 출처 등록 해제와 함께 버린다.
    setChatPanes((prev) =>
      prev.map((chatPane) => ({
        ...chatPane,
        chatSources: chatPane.chatSources.filter(({ uid }) => uid !== chatSourceUid),
      })),
    );
  }, []);

  const [recentChatSources, setRecentChatSources] = useState<RecentChatSource[]>([]);
  const recordedChatSourceUidsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    setRecentChatSources(loadRecentChatSources());
  }, []);

  const [isMenuHintVisible, setMenuHintVisible] = useState<boolean>(false);

  useEffect(() => {
    if (!isProfileLoaded) return;
    setMenuHintVisible(chatSources.length === 0 || !isMenuHintDismissed());
  }, [isProfileLoaded]);

  const handleDismissMenuHint = useCallback(() => {
    dismissMenuHint();
    setMenuHintVisible(false);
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

  const profileMenuProps = useMemo<ProfileMenuProps>(
    () => ({
      profiles,
      currentProfile,
      isProfileChanged,
      isProfileMissing,
      onSaveAsProfile: handleSaveAsProfile,
      onSaveProfile: handleSaveProfile,
      onDeleteProfile: handleDeleteProfile,
    }),
    [
      profiles,
      currentProfile,
      isProfileChanged,
      isProfileMissing,
      handleSaveAsProfile,
      handleSaveProfile,
      handleDeleteProfile,
    ],
  );

  return (
    <div className="flex h-screen flex-col supports-[height:100dvh]:h-dvh">
      <div className="flex min-h-0 flex-1 flex-row max-[799px]:flex-col">
        {chatPanes.map((chatPane, i) => (
          <ChatPaneView
            key={chatPane.uid}
            chatPane={chatPane}
            allChatSources={chatSources}
            chatSourceInfos={chatSourceInfos}
            recentChatSources={recentChatSources}
            setChatSourceInfo={setChatSourceInfo}
            onAddChatSource={handleAddChatSource}
            onRemoveChatSource={handleRemoveChatSource}
            onRemoveRecentChatSource={handleRemoveRecentChatSource}
            canClose={chatPanes.length > 1}
            profileMenuProps={profileMenuProps}
            shareUrl={shareUrl}
            showMenuHint={isMenuHintVisible && i === chatPanes.length - 1}
            onDismissMenuHint={handleDismissMenuHint}
            onAddChatPaneRight={handleAddChatPaneRight}
            onClose={handleCloseChatPane}
            onChangeSettings={handleChangeChatPaneSettings}
          />
        ))}
      </div>
    </div>
  );
}
