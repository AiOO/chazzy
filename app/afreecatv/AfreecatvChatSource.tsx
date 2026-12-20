import { memo, ReactElement, useCallback } from 'react';
import { barDividerClassName } from '@/app/components/classNames';
import Status from '@/app/components/Status';
import { useRegisterChatSource, useReportChatSourceInfo } from '@/app/chat/ChatSourceRegistry';
import { ChatSource } from '@/app/chat/types';
import useChannel from './useChannel';
import useChatList from './useChatList';
import useStation from './useStation';

interface Props {
  chatSource: ChatSource;
  onRemove: (chatSourceUid: string) => void;
}

function AfreecatvChatSource({ chatSource, onRemove }: Props): ReactElement | null {
  const { uid, channelId } = chatSource;
  const handleRemove = useCallback(() => onRemove(uid), [onRemove, uid]);

  const { station } = useStation(channelId);
  const { channel } = useChannel(channelId, station?.broad != null ? `${station?.broad.broad_no}` : undefined);

  const { pendingChatListRef, pendingPaidChatListRef } = useChatList(uid, channel);
  useRegisterChatSource(uid, pendingChatListRef, pendingPaidChatListRef);
  useReportChatSourceInfo(uid, 'afreecatv', station?.station.user_nick, station?.profile_image);

  if (station == null) {
    return null;
  }

  return (
    <>
      <Status
        provider="afreecatv"
        channelName={station.station.user_nick}
        channelImageUrl={station.profile_image}
        concurrentUserCount={station.broad?.current_sum_viewer}
        liveCategoryValue={station.broad?.broad_title}
        onRemove={handleRemove}
        isLive={station.broad != null}
      />
      <div className={barDividerClassName} />
    </>
  );
}

export default memo(AfreecatvChatSource);
