import { useCallback, useRef, useState } from 'react';
import { Chat, PaidChat } from '../chat/types';
import { Image, LiveChatTextMessage } from './types';
import { nicknameColors } from './constants';
import { YT, YTNodes } from 'youtubei.js';
import useLiveChat from './useLiveChat';

const INTERNAL_MAX_LENGTH = 10000;
const STICKER_EMOJI_KEY = 'sticker';

function argbToRgba(argb: number): string {
  const a = (argb >>> 24) & 0xff;
  const r = (argb >>> 16) & 0xff;
  const g = (argb >>> 8) & 0xff;
  const b = argb & 0xff;
  return `rgba(${r}, ${g}, ${b}, ${Math.round((a / 255) * 1000) / 1000})`;
}

function getProfileImageUrl(thumbnails: Image[] | undefined): string | undefined {
  const thumbnail = [...(thumbnails ?? [])].sort((a, b) => (a.width ?? 0) - (b.width ?? 0))[0];
  if (thumbnail == null) {
    return undefined;
  }
  return thumbnail.url.startsWith('//') ? `https:${thumbnail.url}` : thumbnail.url;
}

function getCardColor(background: number | undefined, text: number | undefined): PaidChat['cardColor'] | undefined {
  if (typeof background !== 'number' || background >>> 24 === 0) {
    return undefined;
  }
  return {
    background: argbToRgba(background),
    text: typeof text === 'number' && text >>> 24 !== 0 ? argbToRgba(text) : 'white',
  };
}

function getKrwAmount(purchaseAmount: string): number {
  if (!purchaseAmount.startsWith('₩')) {
    return 0;
  }
  return Number(purchaseAmount.replace(/[^0-9]/g, '')) || 0;
}

export default function useChatList(chatSourceUid: string, videoId: string | undefined) {
  const pendingChatListRef = useRef<Chat[]>([]);
  const pendingPaidChatListRef = useRef<PaidChat[]>([]);
  const [viewerCount, setViewerCount] = useState<number | undefined>(undefined);

  const handleMetadataUpdate = useCallback((metadata: InstanceType<typeof YT.LiveChat>['metadata']) => {
    setViewerCount(metadata.views?.view_count_node?.original_view_count);
  }, []);

  const convertChat = useCallback(
    (message: LiveChatTextMessage): Chat => {
      const userId = message.author.id;
      const runs = message.message?.runs ?? [];

      const colorIndex =
        userId
          .split('')
          .map((c) => c.charCodeAt(0))
          .reduce((a, b) => a + b, 0) % nicknameColors.length;
      const color = nicknameColors[colorIndex];

      return {
        uid: `${userId}-${message.timestamp}`,
        chatSourceUid,
        time: message.timestamp,
        userId,
        nickname: message.author.name,
        profileImageUrl: getProfileImageUrl(message.author.thumbnails),
        badges: message.author.badges
          .map((badge) => badge.custom_thumbnail?.[0]?.url)
          .filter((url): url is string => url != null),
        color,
        emojis: Object.fromEntries(
          runs.flatMap((run): [string, string][] =>
            run.emoji != null ? [[run.emoji.emoji_id, run.emoji.image[0].url]] : [],
          ),
        ),
        message: runs.map((run) => {
          if (run.emoji) {
            return { type: 'emoji', emojiKey: run.emoji.emoji_id };
          } else {
            return { type: 'text', text: run.text };
          }
        }),
      };
    },
    [chatSourceUid],
  );

  const handleChatUpdate = useCallback(
    (action: YTNodes.AddChatItemAction) => {
      if (!(action instanceof YTNodes.AddChatItemAction)) {
        return;
      }
      const item = action.item;
      if (item instanceof YTNodes.LiveChatTextMessage) {
        const chat = convertChat(item as unknown as LiveChatTextMessage);
        pendingChatListRef.current = [...pendingChatListRef.current, chat].slice(-1 * INTERNAL_MAX_LENGTH);
      } else if (item instanceof YTNodes.LiveChatPaidMessage) {
        const paidChat: PaidChat = {
          ...convertChat(item as unknown as LiveChatTextMessage),
          payAmount: getKrwAmount(item.purchase_amount),
          payAmountText: item.purchase_amount,
          cardTheme: 'youtube',
          cardColor: getCardColor(item.header_background_color, item.header_text_color),
        };
        pendingPaidChatListRef.current = [...pendingPaidChatListRef.current, paidChat].slice(-1 * INTERNAL_MAX_LENGTH);
      } else if (item instanceof YTNodes.LiveChatPaidSticker) {
        const stickerUrl = item.sticker[0]?.url;
        const paidChat: PaidChat = {
          ...convertChat({ ...item, message: undefined } as unknown as LiveChatTextMessage),
          ...(stickerUrl != null && {
            emojis: { [STICKER_EMOJI_KEY]: stickerUrl.startsWith('//') ? `https:${stickerUrl}` : stickerUrl },
            message: [{ type: 'emoji', emojiKey: STICKER_EMOJI_KEY }],
          }),
          payAmount: getKrwAmount(item.purchase_amount),
          payAmountText: item.purchase_amount,
          cardTheme: 'youtube',
          cardColor: getCardColor(item.background_color, item.author_name_text_color),
        };
        pendingPaidChatListRef.current = [...pendingPaidChatListRef.current, paidChat].slice(-1 * INTERNAL_MAX_LENGTH);
      }
    },
    [convertChat],
  );

  useLiveChat(videoId, handleChatUpdate, handleMetadataUpdate);

  return { pendingChatListRef, pendingPaidChatListRef, viewerCount };
}
