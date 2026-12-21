# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Chazzy is a real-time chat aggregation overlay for multi-platform streamers. It displays unified chat from four Korean and Western streaming platforms simultaneously: Chzzk (Naver), Twitch, AfreecaTV/Soop, and YouTube.

### Testing the Overlay

Open `http://localhost:3000/` for an empty overlay and add channels with the `+` button in the status bar (channel URL or ID). Any number of channels per platform can be open, split across side-by-side chat panes.

URL forms (all handled by `app/page.tsx` unless noted):
- `/?p=chzzk:<id>,twitch:<name>&p=youtube:<videoId>`: one `p` per chat pane, `<platform>:<id>` entries separated by `,`; an empty pane is `p=`. Pane settings follow after `;`, e.g. `p=twitch:<name>;hide=platform,image,time,badge` hides the source platform bar, source channel image, timestamp and badges in that pane, `;paid=inline` shows paid chats inside the chat flow, and `;show=deleted` shows the original text of deleted chats, dimmed (only non-default settings are written). Platforms are `chzzk`, `twitch`, `afreecatv`, `youtube` (YouTube takes a live **video** ID).
- `/?profile=<uid>`: opens a profile saved in localStorage.
- `/{chzzkId}-{twitchId}-{afreecatvId}-{youtubeVideoId}`: legacy order-based link (`app/[channelId]/page.tsx`), use `-` to omit a platform (e.g. `-twitchUsername--`). Opened as a single pane.

While no profile is open, the address is rewritten to the `p=` form after mount and on every change, so legacy links switch to it.

## Architecture Overview

### Platform Abstraction Layer

Each platform module (`app/chzzk/`, `app/twitch/`, `app/afreecatv/`, `app/youtube/`) is self-contained with:
- **types.ts**: Platform-specific message/user types
- **constants.ts**: Nickname colors, badge definitions, Super Chat/Cheese tier colors
- **useChatList.ts**: Real-time connection (WebSocket or SSE) + message parsing
- **useChannel.ts / useUser.ts / useStation.ts / useVideoInfo.ts**: Metadata fetching
- **parser/** (if needed): Protocol parsing logic (Twitch IRC, AfreecaTV binary)
- **{Platform}ChatSource.tsx** (`ChzzkChatSource`, `TwitchChatSource`, `AfreecatvChatSource`, `YoutubeChatSource`): one instance per open channel. Runs that channel's hooks, registers its pending lists with the pane's registry, reports its name/image, handles message deletion, and renders its status chip (`Status`) followed by a divider. Renders nothing until channel metadata loads.

All platforms convert their native message types to the unified `Chat` interface defined in `app/chat/types.ts`. Hooks take the chat source `uid` and stamp it on every chat as `chatSourceUid`.

Clients shared across sources are module-level singletons: the YouTube Innertube client (`app/youtube/useInnertube.ts`) and Twitch global badges (`app/twitch/useGlobalBadges.ts`).

### Data Model (`app/chat/types.ts`)

- **`ChatSource`** `{ uid, platform, channelId }`: one open channel. `uid` comes from `createUid()` (`app/utils/createUid.ts`) and is kept across reloads via profiles. `channelId` is the Chzzk channel ID, Twitch login, SOOP BJ ID, or YouTube video ID.
- **`ChatPane`** `{ uid, chatSources, settings }`: one chat column. `settings` (`ChatPaneSettings`: the `ChatRowSettings` flags `showSourcePlatform`, `showSourceImage`, `showTimestamp`, `showBadges`, plus `mergePaidChats` and `showDeletedChats`) is per pane; defaults, parsing and URL encoding live in `app/chat/chatPaneSettings.ts`. A source belongs to exactly one pane, and the same platform + channel ID cannot be open twice anywhere (`isSameChatSource` / `appendChatSource` in `app/chat/chatSources.ts`).
- **`Chat`** carries `chatSourceUid`; React keys are `${chatSourceUid}-${uid}` because message ids are only unique per source.
- **`PaidChat`** (`Chat` + `payAmount`, optional `payAmountText`): shared by Chzzk Cheese, YouTube Super Chat / Super Sticker and SOOP donations. `payAmount` is in KRW; `cardTheme` (`chzzk`, `soop`, `youtube`) picks the card style, and only `chzzk` cards use the tier colors; `payAmountText`, when set, replaces the cheese icon and amount in the card footer.
- **`ChatSourceInfo`** `{ platform, name, imageUrl }`: reported by each source component and used for the source icon on chat rows. Kept after the source is removed, because its chats stay on screen.
- **`ClearMessage`**: deletion requests scoped by `chatSourceUid`.

### Real-Time Message Processing Pipeline

```
Platform WebSocket → Protocol Parser → Chat Type Converter ({Platform}ChatSource hooks)
    ↓
Pending List (useRef) → registered with the pane's ChatSourceRegistry
    ↓
useMergedList per pane (batching + sorting) → React State → Memoized Components
```

**Registry**: `app/chat/ChatSourceRegistry.tsx`
- `ChatPaneView` provides `ChatSourceRegistryContext` with `register`, `unregister`, `setChatList` and `setChatSourceInfo`.
- `useRegisterChatSource(uid, pendingChatListRef, pendingPaidChatListRef?)` adds a source's refs on mount and removes them on unmount; pending chats of a removed source are dropped, already shown chats stay.
- `useReportChatSourceInfo(uid, platform, name, imageUrl)` reports display info.
- Deletion handlers call `setChatList` to mark chats in the pane's merged list, matching on `chatSourceUid`.

**Key File**: `app/chat/useMergedList.ts`
- Merges the pending lists registered in one pane
- Smart batching: exponential backoff when messages are fast (2→4→8→16 per cycle)
- Releases all pending messages at once when slow (>1s gap)
- Maintains chronological order by timestamp across platforms
- Caps at 1000 regular chats and 1000 paid chats (per pane); the paid chat area shows only the latest 10

### Main Component Orchestration

**`app/components/Chazzy.tsx`** owns app-level state (`initialChatPanes` and optional `profileUid` props come from the route):
1. `chatPanes` state (`ChatPane[]`); `chatSources` is the flattened list of all panes
2. Pane actions: add a source to a pane (ignored if already open in any pane), remove a source, add a pane to the right of another, close a pane together with its sources (not allowed for the last pane), change a pane's settings
3. Profiles: loads them after mount, opens `profileUid`, save / save as / delete, and detects unsaved changes by comparing pane structure and settings (`isSameChatPaneList`)
4. URL sync with `history.replaceState` while no profile is open
5. `chatSourceInfos` for source icons, and recent channel recording
6. Renders one `ChatPaneView` per pane

**`app/components/ChatPaneView.tsx`** renders one pane with its own registry, merged chat and paid chat lists, auto scroll, paid chat area and status bar. The status bar is `[chips…] [+] | [⋮]`, and every pane gets the same layout. A pane with no sources shows a "← 눌러서 채널 추가" label next to `+`.

### Component Structure (`app/components/`)

**Rendering Components** (all memoized for performance):
- `ChatRow.tsx`: Regular chat messages with source icon, timestamp, badges, nickname and message content. The source icon and timestamp form a fixed left column, so wrapped lines start after them. The pane settings come in as `showSourcePlatform` / `showSourceImage` / `showTimestamp` / `showBadges` props (also on `CheeseChatRow`)
- `CheeseChatRow.tsx` / `EmptyCheeseChatRow.tsx`: Paid chat cards with tier-based styling, laid out as a nickname row (with badges), the message, and a footer with the amount, each left out when empty. The source icon and timestamp sit outside the card, top-aligned at the same position as in `ChatRow`, except in a paid chat area beside the chat (`isSourceInCard`, wide panes), where they lead the nickname row
- `Timestamp.tsx`: `HH:MM` chat time in Roboto Mono (`font-mono`) at 0.875em, with the colon narrowed by negative margins. Used by `ChatRow` and `CheeseChatRow`, which pass the weight
- `ChatSourceIcon.tsx`: Square channel image with a platform-colored left border (placeholder when missing). `showPlatform` / `showImage` render only the border bar or only the image; nothing when both are off
- `Status.tsx`: Channel chip with live ring, category/title, viewer count and a hover remove button

**Status bar and menus** (@floating-ui/react popovers, shifted to stay inside the viewport):
- `AddChannelButton.tsx`: `+` popover that parses a channel URL or ID (`app/chat/parseChatSourceInput.ts`) and lists recent channels
- `ChatPaneMenu.tsx`: Per-pane ⋮ menu. Top row has icon-only share (copies the current layout as an absolute `p=` URL, also while a profile is open, and shows a check for 1.5s), help and contact items, directly followed by a profile submenu item (outline star and "구성 저장" when unsaved or changed, filled star and "구성 변경" when saved) and adding a new pane to the right; below a divider, a "이 채팅창 조작" group to clear this pane's chats (shown and pending, regular and paid) and close this pane, followed by a pane settings submenu with checkboxes for the chat row elements (including deleted chats) and for merging paid chats into the chat flow
- Menu hint: the last pane's ⋮ button shows a speech bubble tooltip ("채팅창 구성을 변경하고 저장할 수 있어요.", floating-ui `FloatingArrow`) on load until it has been dismissed once, and on every load that opens with no sources. Opening the menu or clicking the bubble dismisses it for the rest of the page.
- `ProfileMenu.tsx`: Profile submenu content: a name input with a save button (saves a new profile, or the open profile's panes and name, enabled when either changed), load, delete with a second click, and open a new empty profile, rendered inside the ⋮ menu element so clicks in it are not outside clicks

**Layout** (responsive flex):
- Panes sit side by side with a divider, and stack vertically below 800px viewport width
- In a pane: chat area (flex: 2) + paid chat area (flex: 1) side by side
- A pane narrower than 800px (measured per pane with `ResizeObserver`) moves its paid chat area above the chat. Container queries are avoided because older OBS browser sources may not support them
- Full height uses `h-screen` with a `100dvh` override where supported

## Persistence

All storage is client-side and read after mount (localStorage is unavailable during server rendering). Address changes use `window.history.replaceState(window.history.state, '', url)` to keep Next.js router state, so chat connections are not reloaded.

- **URL** (`app/chat/chatSourceQuery.ts`): `parseChatPaneQuery` reads `p`, normalizes and validates IDs, and drops duplicates across panes keeping the first. `getChatPanesUrl` writes the `p=` form; a single empty pane is `/`.
- **Profiles** (`app/chat/profiles.ts`): localStorage `chazzy.profiles` as `{ version: 2, profiles: [{ uid, name, chatPanes: [{ chatSources, settings }] }] }`. Source uids are stored too. `settings` is optional and read with defaults, so it was added without a version bump (a bump would make older deployed code drop every profile); keep new pane fields optional the same way. Saving and deleting reread storage right before writing and change only the target profile, since another tab or OBS source may have written meanwhile. Changes to an open profile are kept only after an explicit save; opening a missing profile or deleting the open one returns to the unsaved state.
- **Menu hint** (`app/chat/menuHint.ts`): localStorage `chazzy.menuHintDismissed` holds the time (`Date.now()`) the hint was last dismissed.
- **Recent channels** (`app/chat/recentChatSources.ts`): localStorage `chazzy.recentChatSources` as `{ version: 1, items }`, newest first, max 50, no duplicates. The `+` popover lists them in a scroll area about 10 rows high. A source is recorded once its channel name loads, so only existing channels are kept.

## Key Technical Patterns

### WebSocket Ping Management
Each platform uses Web Workers to handle ping timers (prevents main thread blocking):
- Chzzk: 20-second ping interval
- Twitch: 20-second ping interval
- AfreecaTV: 60-second ping interval

Auto-reconnection logic with exponential backoff on disconnect.

### API Proxying
Custom proxy endpoints at `aioo.ooo` to bypass CORS restrictions:
- Chzzk API: `https://api.chzzk.naver.com.proxy2.aioo.ooo`
- AfreecaTV API: `https://live.sooplive.com.proxy2.aioo.ooo`
- YouTube InnerTube API: `https://innertube.proxy2.aioo.ooo`

### Performance Optimizations
1. **Component Memoization**: All rendering components use `React.memo()`
2. **Message Capping**: Max 1000 messages per pane (oldest discarded)
3. **Document Hidden Detection**: Pauses updates when tab is hidden
4. **Exponential Batching**: Adapts to message rate dynamically
5. **Ref-Based Pending Lists**: Avoids re-renders during accumulation phase

### Paid Chat System
Chzzk Cheese, YouTube Super Chat / Super Sticker and SOOP donations share the `PaidChat` type and are merged per pane. Platforms queue them only in the paid list, never in the regular chat list.

- Chzzk: `payAmount` is the Cheese amount, shown with the cheese icon.
- YouTube: `payAmountText` is `purchase_amount` as YouTube formats it (e.g. `₩10,000`, `$5.00`). `payAmount` is the number for KRW and 0 otherwise. Cards use YouTube's own colors: `cardColor` holds the Super Chat `header_background_color` / `header_text_color` or the Super Sticker `background_color` / `author_name_text_color`, converted from ARGB numbers to `rgba()` and applied as inline style. `cardTheme: 'youtube'` gives a normal-weight nickname and message, and puts the bold amount right after the nickname instead of in a footer. A Super Sticker's message is the sticker image.
- SOOP: `0018` 별풍선, `0087` 애드벌룬 and `0105` 영상풍선 packets become cards with no message and a `payAmountText` such as `별풍선 10개`. They set `cardTheme: 'soop'`, which draws every SOOP card in `soop-card` (dark navy) with a 1px `soop-accent/10` border and white text regardless of tier, a normal-weight nickname, and the numbers in the amount in `soop-accent`. `payAmount` is the count times 100 KRW (애드벌룬 times 1). The donation's own text arrives as a separate regular chat.

- Default: the paid chat area is rendered when the pane has a Chzzk, YouTube or SOOP source (`PAID_CHAT_PLATFORMS` in `ChatPaneView`), and shows the latest 10 paid chats from the last 5 minutes. Cards there fade with `paidChatFadeClassName`.
- `mergePaidChats`: `ChatPaneView` merges the chat and paid lists by time (`mergeByTime`, capped at 1000) and renders paid chats as inline `CheeseChatRow` cards (`isInline`, no fade), and the paid chat area is hidden. Both lists keep accumulating either way, so toggling the setting loses nothing.

Tier-based styling for Chzzk cards only (`tier.0`–`tier.4` theme colors, used as flat card backgrounds with no gradient, shadow or text shadow). Any card without its own style (e.g. a YouTube card whose colors are missing) uses `paidChatDefaultColorClassName`, the empty card's background:
- **tier0**: Gray (0 KRW)
- **tier1**: Purple (1 ~ 9,999 KRW)
- **tier2**: Teal (10,000+ KRW)
- **tier3**: Gold (100,000+ KRW)
- **tier4**: Red (1,000,000+ KRW)


## Configuration Files

### next.config.cjs
- `reactStrictMode: false` for performance (disabled to prevent double WebSocket connections)
- Sentry integration for error tracking with source map uploads
- Monitoring dashboard at `/monitoring` route

### tsconfig.json
- Loose type checking (`strict: false`) for rapid development flexibility
- Path alias: `@/*` maps to `./*` (root-relative imports)
- Target: ES5 for broad browser compatibility

### Environment Variables
Required for Twitch integration:
```
NEXT_PUBLIC_TWITCH_CLIENT_ID
NEXT_PUBLIC_TWITCH_ACCESS_TOKEN
```

## Styling Approach

- **Tailwind CSS v3** (`tailwind.config.ts`, `postcss.config.cjs`) with Preflight enabled. v4 is avoided because it needs Chrome 111+ (cascade layers, `@property`, `color-mix()`), and older OBS browser sources run an older Chromium. Runtime CSS-in-JS libraries are avoided for performance.
- **Theme tokens**: colors `canvas`, `surface`, `danger`, platform colors (`chzzk`, `twitch`, `afreecatv`, `youtube`) `tier.0`–`tier.4`, `soop-card` and `soop-accent`; spacing `font` (`var(--font-size)`); `bar` / `popover` shadows; `fadeout` animation.
- **Global CSS**: `app/globals.css` holds the Pretendard import, Tailwind layers, `--font-size` (`1em`), `html { line-height: normal }` and the page background. There are no component CSS files.
- **Class rules**:
  - Conditional classes only through `clsx` with static maps. Never build class names by string interpolation (Tailwind cannot see them).
  - Never apply conflicting utilities to the same element (e.g. two `text-*` colors or `h-*` values).
  - Class groups shared across components live in `app/components/classNames.ts` (popover, dividers, bar buttons, menu items, inputs, paid chat card parts).
  - Prettier sorts classes (`prettier-plugin-tailwindcss`, also inside `clsx`). It strips whitespace inside template-literal `className`s, so use `clsx` instead.
- **Preflight adjustments**: inline images/SVGs in text get `inline`; menu icons and chips use `box-content`; status bar icon buttons center SVGs with flex.
- **Font**: Pretendard (Korean + Latin web font)
- **Nickname Colors**: Deterministic hash-based coloring with `accessible-colors` for contrast

## Common Development Patterns

### Modifying Message Rendering

- Regular chat: Edit `app/components/ChatRow.tsx`
- Paid chat: Edit `app/components/CheeseChatRow.tsx`
- Both components are memoized with `React.memo()` - update dependency arrays carefully

### Adding a Platform

Use the `add-platform` skill (`.claude/skills/add-platform/SKILL.md`). A platform needs its `{Platform}ChatSource.tsx` component, a case in `ChatPaneView`'s source switch, and entries in `PLATFORMS` (`app/chat/types.ts`), URL/ID parsing, theme colors and source icon colors. `Platform` and `isPlatform` derive from `PLATFORMS`; do not redeclare platform lists elsewhere.

### Debugging WebSocket Connections

Check browser DevTools → Network → WS tab for WebSocket frames. Each platform has different message formats:
- Chzzk: JSON with numeric `cmd` field (e.g., `93101` CHAT, `0` PING, `100` CONNECT; see `ChatCmd` in `app/chzzk/types.ts`)
- Twitch: IRC text format (e.g., `PRIVMSG #channel :message`)
- AfreecaTV: Binary with `\u001b\t` header + 4-digit command code, fields separated by `\f`

## Important Notes

- **TypeScript**: Uses loose type checking - expect some `any` types
- **Strict Mode**: Disabled intentionally to prevent double WebSocket connections
- **Message Deletion**: Supported via `BLIND` command `userId` (Chzzk) and `target-msg-id` (Twitch) tracking, scoped to the chat source by `chatSourceUid`. Deleted chats keep their message and get `deletionReason`. `ChatRow` dims them and shows the reason, or the original message when the pane's `showDeletedChats` is on, so toggling the setting applies to chats already on screen
- **Emoji/Sticker Rendering**: Platform-specific - Chzzk uses regex, Twitch uses position arrays, AfreecaTV uses emoticon API
- **Badge Priority**: Rendered in order of importance (moderator > subscriber > achievements)
