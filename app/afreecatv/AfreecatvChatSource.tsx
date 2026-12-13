import { memo, ReactElement } from 'react';
import Status from '@/app/components/Status';
import { useRegisterChatSource } from '@/app/chat/ChatSourceRegistry';
import { ChatSource } from '@/app/chat/types';
import useChannel from './useChannel';
import useChatList from './useChatList';
import useStation from './useStation';

function AfreecatvChatSource({ chatSource }: { chatSource: ChatSource }): ReactElement | null {
  const { uid, channelId } = chatSource;

  const { station } = useStation(channelId);
  const { channel } = useChannel(channelId, station?.broad != null ? `${station?.broad.broad_no}` : undefined);

  const { pendingChatListRef } = useChatList(uid, channel);
  useRegisterChatSource(uid, pendingChatListRef);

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
        isLive={station.broad != null}
      />
      <div className="divider" />
    </>
  );
}

export default memo(AfreecatvChatSource);
