import { isSameChatPaneSettings, parseChatPaneSettings } from './chatPaneSettings';
import { ChatPane, ChatSource, isPlatform } from './types';

export type ProfileChatPane = Pick<ChatPane, 'chatSources' | 'settings'>;

export interface Profile {
  uid: string;
  name: string;
  chatPanes: ProfileChatPane[];
}

interface StoredProfiles {
  version: 2;
  profiles: Profile[];
}

const STORAGE_KEY = 'chazzy.profiles';

function isChatSource(value: unknown): value is ChatSource {
  if (typeof value !== 'object' || value == null) return false;
  const { uid, platform, channelId } = value as Record<string, unknown>;
  return typeof uid === 'string' && typeof channelId === 'string' && channelId !== '' && isPlatform(platform);
}

function parseChatPane(value: unknown): ProfileChatPane | null {
  if (typeof value !== 'object' || value == null) return null;
  const { chatSources, settings } = value as Record<string, unknown>;
  if (!Array.isArray(chatSources)) return null;
  return { chatSources: chatSources.filter(isChatSource), settings: parseChatPaneSettings(settings) };
}

function parseProfile(value: unknown): Profile | null {
  if (typeof value !== 'object' || value == null) return null;
  const { uid, name, chatPanes } = value as Record<string, unknown>;
  if (typeof uid !== 'string' || typeof name !== 'string') return null;
  if (!Array.isArray(chatPanes)) return null;
  const parsedChatPanes = chatPanes
    .map(parseChatPane)
    .filter((chatPane): chatPane is ProfileChatPane => chatPane != null);
  if (parsedChatPanes.length === 0) return null;
  return { uid, name, chatPanes: parsedChatPanes };
}

export function loadProfiles(): Profile[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw == null) return [];
    const stored = JSON.parse(raw) as { version?: unknown; profiles?: unknown } | null;
    if (stored?.version !== 2 || !Array.isArray(stored.profiles)) return [];
    return stored.profiles.map(parseProfile).filter((profile): profile is Profile => profile != null);
  } catch {
    return [];
  }
}

function writeProfiles(profiles: Profile[]): void {
  const stored: StoredProfiles = { version: 2, profiles };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
}

export function saveProfile(profile: Profile): Profile[] {
  const profiles = loadProfiles();
  const index = profiles.findIndex(({ uid }) => uid === profile.uid);
  const next = index === -1 ? [...profiles, profile] : profiles.map((p, i) => (i === index ? profile : p));
  writeProfiles(next);
  return next;
}

export function deleteProfile(profileUid: string): Profile[] {
  const next = loadProfiles().filter(({ uid }) => uid !== profileUid);
  writeProfiles(next);
  return next;
}

function isSameChatSourceList(a: ChatSource[], b: ChatSource[]): boolean {
  return (
    a.length === b.length &&
    a.every(
      (chatSource, i) =>
        chatSource.uid === b[i].uid && chatSource.platform === b[i].platform && chatSource.channelId === b[i].channelId,
    )
  );
}

export function isSameChatPaneList(a: ProfileChatPane[], b: ProfileChatPane[]): boolean {
  return (
    a.length === b.length &&
    a.every(
      (chatPane, i) =>
        isSameChatSourceList(chatPane.chatSources, b[i].chatSources) &&
        isSameChatPaneSettings(chatPane.settings, b[i].settings),
    )
  );
}

export function getProfileUrl(profileUid: string | null): string {
  return profileUid == null ? '/' : `/?profile=${encodeURIComponent(profileUid)}`;
}
