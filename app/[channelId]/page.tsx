import { ReactElement } from 'react';
import { DEFAULT_CHAT_PANE_SETTINGS } from '../chat/chatPaneSettings';
import { ChatSource, Platform } from '../chat/types';
import Chazzy from '../components/Chazzy';

export const dynamic = 'force-dynamic';

function parseLegacyChannelPath(channelId: string): Omit<ChatSource, 'uid'>[] {
  const [chzzkChannelId, twitchChannelId, afreecatvChannelId, ...youtubeVideoIdPieces] = channelId.split('-');
  const youtubeVideoId = youtubeVideoIdPieces.join('-');

  const ids: [Platform, string | undefined][] = [
    ['chzzk', chzzkChannelId],
    ['twitch', twitchChannelId],
    ['afreecatv', afreecatvChannelId],
    ['youtube', youtubeVideoId],
  ];
  return ids.filter(([, id]) => id).map(([platform, id]) => ({ platform, channelId: id }));
}

export default function ChazzyPage({ params: { channelId } }: { params: { channelId: string } }): ReactElement {
  return (
    <Chazzy
      initialChatPanes={[{ chatSources: parseLegacyChannelPath(channelId), settings: DEFAULT_CHAT_PANE_SETTINGS }]}
    />
  );
}
