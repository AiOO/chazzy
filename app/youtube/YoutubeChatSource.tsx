import { memo, ReactElement, useCallback, useEffect } from 'react';
import { barDividerClassName } from '@/app/components/classNames';
import Status from '@/app/components/Status';
import { useRegisterChatSource, useReportChatSourceInfo } from '@/app/chat/ChatSourceRegistry';
import { ChatSource } from '@/app/chat/types';
import useChatList from './useChatList';
import useVideoInfo from './useVideoInfo';

interface Props {
  chatSource: ChatSource;
  onRemove: (chatSourceUid: string) => void;
}

function YoutubeChatSource({ chatSource, onRemove }: Props): ReactElement | null {
  const { uid, channelId: videoId } = chatSource;
  const handleRemove = useCallback(() => onRemove(uid), [onRemove, uid]);

  const { videoInfo, isUnavailable } = useVideoInfo(videoId);

  useEffect(() => {
    if (isUnavailable) {
      onRemove(uid);
    }
  }, [isUnavailable, onRemove, uid]);

  const { pendingChatListRef, pendingPaidChatListRef, viewerCount } = useChatList(uid, videoId);
  useRegisterChatSource(uid, pendingChatListRef, pendingPaidChatListRef);
  useReportChatSourceInfo(uid, 'youtube', videoInfo?.channelName, videoInfo?.thumbnailUrl);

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
        onRemove={handleRemove}
        isLive={videoInfo.isLive}
      />
      <div className={barDividerClassName} />
    </>
  );
}

export default memo(YoutubeChatSource);
