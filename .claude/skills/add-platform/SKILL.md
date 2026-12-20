---
name: add-platform
description: Add support for a new chat platform to Chazzy (new app/{platform}/ module, hooks, and unified Chat type conversion). Use when asked to integrate a new streaming platform's chat.
---

1. Create platform directory: `app/{platform}/`
2. Define types in `types.ts` (native message format + metadata)
3. Implement `useChatList.ts` taking the chat source `uid` as its first argument, with the real-time connection (WebSocket, or library events like YouTube). Stamp `chatSourceUid: uid` on every `Chat` and expose `pendingChatListRef` (and `pendingPaidChatListRef` if the platform has paid chats)
4. Create parser in `parser/` if protocol is complex (binary/IRC)
5. Convert native messages to unified `Chat` / `PaidChat` types in `app/chat/types.ts`
6. Add platform-specific hooks for metadata (useChannel, useLiveStatus, etc.). Share clients or global data across sources at module level (see `app/youtube/useInnertube.ts`, `app/twitch/useGlobalBadges.ts`)
7. Create `{Platform}ChatSource.tsx` (copy an existing one, e.g. `app/twitch/TwitchChatSource.tsx`):
   - Props `{ chatSource, onRemove }`; run the hooks with `chatSource.uid` and `chatSource.channelId`
   - `useRegisterChatSource(uid, pendingChatListRef, pendingPaidChatListRef?)`
   - `useReportChatSourceInfo(uid, '{platform}', name, imageUrl)`
   - Handle message deletion through `useChatSourceRegistry().setChatList`, matching `chatSourceUid`
   - Return `null` until metadata loads, then `<Status …/>` followed by `<div className={barDividerClassName} />`
   - Wrap with `memo`
8. Register the platform in shared code:
   - `PLATFORMS` in `app/chat/types.ts` (the `Platform` type and the `isPlatform` guard used by URL, profile and recent channel parsing derive from it, and the add channel popover lists it)
   - `app/chat/parseChatSourceInput.ts`: display name, channel ID pattern, and channel URL hosts
   - `app/components/AddChannelButton.tsx`: platform border class and input hint
   - The source switch in `app/components/ChatPaneView.tsx`
   - `Status.tsx` live ring colors, `ChatSourceIcon.tsx` border class, and the platform color in `tailwind.config.ts` (use static class maps, never interpolated class names)
9. Add color constants and badge rendering logic
10. If the platform has paid chats, check the paid chat area condition in `ChatPaneView.tsx` (`PAID_CHAT_PLATFORMS`, the platforms whose sources show the paid chat area) and set `payAmount` in KRW, with `payAmountText` when the amount is not Cheese
