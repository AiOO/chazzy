export type Platform = 'chzzk' | 'twitch' | 'afreecatv' | 'youtube';

export interface OpenChannel {
  uid: string;
  platform: Platform;
  channelId: string;
}
