import { memo, ReactElement } from 'react';
import Status from '@/app/components/Status';
import { useRegisterChatSource } from '@/app/chat/ChatSourceRegistry';
import { ChatSource } from '@/app/chat/types';
import useChatList from './useChatList';
import useVideoInfo from './useVideoInfo';

function YoutubeChatSource({ chatSource }: { chatSource: ChatSource }): ReactElement | null {
  const { uid, channelId: videoId } = chatSource;

  const { videoInfo } = useVideoInfo(videoId);

  const { pendingChatListRef, pendingPaidChatListRef, viewerCount } = useChatList(uid, videoId);
  useRegisterChatSource(uid, pendingChatListRef, pendingPaidChatListRef);

  if (videoInfo == null) {
    return null;
  }

  return (
    <>
      <Status
        provider="youtube"
        channelName={videoInfo.channelName}
        channelImageUrl={videoInfo.thumbnailUrl}
        concurrentUserCount={viewerCount ?? videoInfo.viewerCount}
        liveCategoryValue={videoInfo.title}
        isLive={videoInfo.isLive}
      />
      <div className="divider" />
    </>
  );
}

export default memo(YoutubeChatSource);
