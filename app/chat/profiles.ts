import { ChatSource, isPlatform } from './types';

export interface Profile {
  uid: string;
  name: string;
  chatSources: ChatSource[];
}

interface StoredProfiles {
  version: 1;
  profiles: Profile[];
}

const STORAGE_KEY = 'chazzy.profiles';

function isChatSource(value: unknown): value is ChatSource {
  if (typeof value !== 'object' || value == null) return false;
  const { uid, platform, channelId } = value as Record<string, unknown>;
  return typeof uid === 'string' && typeof channelId === 'string' && channelId !== '' && isPlatform(platform);
}

function parseProfile(value: unknown): Profile | null {
  if (typeof value !== 'object' || value == null) return null;
  const { uid, name, chatSources } = value as Record<string, unknown>;
  if (typeof uid !== 'string' || typeof name !== 'string' || !Array.isArray(chatSources)) return null;
  return { uid, name, chatSources: chatSources.filter(isChatSource) };
}

export function loadProfiles(): Profile[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw == null) return [];
    const stored = JSON.parse(raw) as Partial<StoredProfiles> | null;
    if (stored?.version !== 1 || !Array.isArray(stored.profiles)) return [];
    return stored.profiles.map(parseProfile).filter((profile): profile is Profile => profile != null);
  } catch {
    return [];
  }
}

function writeProfiles(profiles: Profile[]): void {
  const stored: StoredProfiles = { version: 1, profiles };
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

export function isSameChatSourceList(a: ChatSource[], b: ChatSource[]): boolean {
  return (
    a.length === b.length &&
    a.every(
      (chatSource, i) =>
        chatSource.uid === b[i].uid && chatSource.platform === b[i].platform && chatSource.channelId === b[i].channelId,
    )
  );
}

export function getProfileUrl(profileUid: string | null): string {
  return profileUid == null ? '/' : `/?profile=${encodeURIComponent(profileUid)}`;
}
