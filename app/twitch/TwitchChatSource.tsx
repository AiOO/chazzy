import { memo, ReactElement, useCallback } from 'react';
import { barDividerClassName } from '@/app/components/classNames';
import Status from '@/app/components/Status';
import { useChatSourceRegistry, useRegisterChatSource, useReportChatSourceInfo } from '@/app/chat/ChatSourceRegistry';
import { Chat, ChatSource, ClearMessage } from '@/app/chat/types';
import useChatList from './useChatList';
import useStream from './useStream';
import useUser from './useUser';

const DELETION_REASON = '매니저에 의해 메시지가 삭제됨';

interface Props {
  chatSource: ChatSource;
  onRemove: (chatSourceUid: string) => void;
}

function TwitchChatSource({ chatSource, onRemove }: Props): ReactElement | null {
  const { uid, channelId } = chatSource;
  const handleRemove = useCallback(() => onRemove(uid), [onRemove, uid]);
  const { setChatList } = useChatSourceRegistry();

  const { user } = useUser(channelId);
  const { stream } = useStream(user?.id);

  const handleClearMessage = useCallback(
    (clearMessage: ClearMessage) => {
      const findFn = ({ chatSourceUid, uid, userId }: Chat) =>
        chatSourceUid === clearMessage.chatSourceUid &&
        (clearMessage.type === 'message'
          ? clearMessage.method.type === 'twitch' && clearMessage.method.uid === uid
          : clearMessage.userId === userId);
      setChatList((prevChatList) => {
        let isChanged = false;
        const newChatList = prevChatList.map((chat): Chat => {
          if (findFn(chat)) {
            isChanged = true;
            return {
              ...chat,
              isItalic: true,
              deletionReason: DELETION_REASON,
            };
          }
          return chat;
        });
        return isChanged ? newChatList : prevChatList;
      });
      pendingChatListRef.current = pendingChatListRef.current.map((chat) =>
        findFn(chat)
          ? {
              ...chat,
              isItalic: true,
              deletionReason: DELETION_REASON,
            }
          : chat,
      );
    },
    [setChatList],
  );

  const { pendingChatListRef } = useChatList(uid, channelId, user?.id, handleClearMessage);
  useRegisterChatSource(uid, pendingChatListRef);
  useReportChatSourceInfo(uid, 'twitch', user?.display_name, user?.profile_image_url);

  if (user == null) {
    return null;
  }

  return (
    <>
      <Status
        provider="twitch"
        channelName={user.display_name}
        channelImageUrl={user.profile_image_url}
        concurrentUserCount={stream?.viewer_count}
        liveCategoryValue={stream?.game_name}
        onRemove={handleRemove}
        isLive={stream != null}
      />
      <div className={barDividerClassName} />
    </>
  );
}

export default memo(TwitchChatSource);
