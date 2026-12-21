import { memo, ReactElement, useCallback } from 'react';
import { barDividerClassName } from '@/app/components/classNames';
import Status from '@/app/components/Status';
import { useChatSourceRegistry, useRegisterChatSource, useReportChatSourceInfo } from '@/app/chat/ChatSourceRegistry';
import { Chat, ChatSource, ClearMessage } from '@/app/chat/types';
import useChannel from './useChannel';
import useChatList from './useChatList';
import useLiveStatus from './useLiveStatus';

const DEFAULT_CHANNEL_IMAGE_URL =
  'https://ssl.pstatic.net/cmstatic/nng/img/img_anonymous_square_gray_opacity2x.png?type=f120_120_na';

const DELETION_REASON = '클린봇이 부적절한 표현을 감지했습니다.';

interface Props {
  chatSource: ChatSource;
  onRemove: (chatSourceUid: string) => void;
}

function ChzzkChatSource({ chatSource, onRemove }: Props): ReactElement | null {
  const { uid, channelId } = chatSource;
  const handleRemove = useCallback(() => onRemove(uid), [onRemove, uid]);
  const { setChatList } = useChatSourceRegistry();

  const { channel } = useChannel(channelId);
  const { liveStatus } = useLiveStatus(channelId);
  const channelImageUrl = channel != null ? (channel.channelImageUrl ?? DEFAULT_CHANNEL_IMAGE_URL) : undefined;

  const handleClearMessage = useCallback(
    (clearMessage: ClearMessage) => {
      setChatList((prevChatList) => {
        const findFn = ({ chatSourceUid, userId }: Chat) =>
          chatSourceUid === clearMessage.chatSourceUid &&
          (clearMessage.type === 'message'
            ? clearMessage.method.type === 'chzzk' && clearMessage.method.userId === userId
            : false);
        const lastIndexOnPendingChatList = pendingChatListRef.current.findLastIndex(findFn);
        const lastChatOnPendingChatList = pendingChatListRef.current[lastIndexOnPendingChatList];
        const lastIndexOnChatList = prevChatList.findLastIndex(findFn);
        const lastChatOnChatList = prevChatList[lastIndexOnChatList];
        const newChatList = [...prevChatList];
        if (lastChatOnPendingChatList == null && lastChatOnChatList != null) {
          newChatList.splice(lastIndexOnChatList, 1, {
            ...lastChatOnChatList,
            deletionReason: DELETION_REASON,
          });
          return newChatList;
        } else if (lastChatOnPendingChatList != null && lastChatOnChatList == null) {
          pendingChatListRef.current.splice(lastIndexOnPendingChatList, 1, {
            ...lastChatOnPendingChatList,
            deletionReason: DELETION_REASON,
          });
          return prevChatList;
        } else if (lastChatOnPendingChatList != null && lastChatOnChatList != null) {
          if (lastChatOnChatList.time > lastChatOnPendingChatList.time) {
            newChatList.splice(lastIndexOnChatList, 1, {
              ...lastChatOnChatList,
              deletionReason: DELETION_REASON,
            });
            return newChatList;
          } else {
            pendingChatListRef.current.splice(lastIndexOnPendingChatList, 1, {
              ...lastChatOnPendingChatList,
              deletionReason: DELETION_REASON,
            });
            return prevChatList;
          }
        }
        return prevChatList;
      });
    },
    [setChatList],
  );

  const { pendingChatListRef, pendingPaidChatListRef } = useChatList(
    uid,
    liveStatus?.chatChannelId,
    handleClearMessage,
  );
  useRegisterChatSource(uid, pendingChatListRef, pendingPaidChatListRef);
  useReportChatSourceInfo(uid, 'chzzk', channel?.channelName, channelImageUrl);

  if (channel == null) {
    return null;
  }

  return (
    <>
      <Status
        provider="chzzk"
        channelName={channel.channelName}
        channelImageUrl={channelImageUrl}
        concurrentUserCount={liveStatus?.concurrentUserCount}
        liveCategoryValue={liveStatus?.liveCategoryValue}
        onRemove={handleRemove}
        isLive={liveStatus?.status === 'OPEN'}
      />
      <div className={barDividerClassName} />
    </>
  );
}

export default memo(ChzzkChatSource);
