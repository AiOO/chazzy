# Chazzy

Multi-platform streaming chat overlay that aggregates real-time chat from Chzzk (치지직), Twitch, AfreecaTV/Soop (숲), and YouTube.

## Features

- **Multi-Platform Support**: Display chat from 4 streaming platforms simultaneously, with any number of channels per platform
- **Chat Panes**: Split channels into side-by-side chat panes, each with its own chat, paid chat area and status bar
- **Profiles**: Save the pane layout as a named profile in the browser and reopen it by URL; unsaved layouts are kept in the URL
- **Recent Channels**: Re-add recently opened channels from the add channel popover
- **Real-Time Updates**: Low-latency chat with WebSocket/SSE and smart batching
- **Paid Chat Highlighting**: Special display for donations (Chzzk Cheese, YouTube Super Chat/Stickers, SOOP 별풍선)
- **Platform Badges**: Shows subscription tiers, moderator status, and achievements
- **Real-Time Viewer Count**: Live viewer count updates for all platforms
- **Responsive Design**: Optimized for OBS Browser Source and mobile viewing
- **Auto-Reconnect**: Handles connection drops with exponential backoff

## Supported Platforms

| Platform | Protocol | Features |
|----------|----------|----------|
| **Chzzk** (치지직) | JSON over WebSocket | Cheese donations, subscription badges, emoji parsing |
| **Twitch** | IRC over WebSocket | Bits, global/broadcaster badges, emote positioning |
| **AfreecaTV/Soop** (숲) | Binary WebSocket | 별풍선 donations, stickers, fan club badges, manager status |
| **YouTube** | InnerTube API (SSE) | Super Chat/Stickers, membership badges, real-time viewer count |

## Quick Start

### Development

```bash
# Install dependencies
pnpm install

# Run development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to see an empty overlay.

### Using the Overlay

Add channels with the `+` button in the status bar by pasting a channel URL or ID. The `⋮` menu at the end of each pane's status bar adds a pane to the right, closes the pane, and opens profiles, help and the contact channel.

**URL Format**: one `p` parameter per pane, with `<platform>:<id>` entries separated by commas

```
# One pane with a Chzzk and a Twitch channel
http://localhost:3000/?p=chzzk:chzzkChannelId,twitch:twitchUsername

# Two panes: SOOP on the left, YouTube on the right
http://localhost:3000/?p=afreecatv:afreecatvId&p=youtube:youtubeVideoId

# A saved profile
http://localhost:3000/?profile=profileUid
```

Platforms are `chzzk`, `twitch`, `afreecatv` and `youtube`. The address updates as you add or remove channels, so you can copy it at any time.

**Note**: YouTube requires a **video ID** (from the live stream URL), not a channel ID.

**Legacy links**: `/{chzzkId}-{twitchId}-{afreecatvId}-{youtubeVideoId}` (e.g. `/-twitchUsername--`) still opens as a single pane and switches to the new address.

### Environment Variables

For Twitch integration, create `.env.local`:

```env
NEXT_PUBLIC_TWITCH_CLIENT_ID=your_client_id
NEXT_PUBLIC_TWITCH_ACCESS_TOKEN=your_access_token
```

## OBS Setup

1. Add **Browser Source** in OBS
2. Set URL to an overlay address, e.g. `https://your-deployment-url.com/?p=chzzk:chzzkChannelId`. Profiles are stored per browser, so a `?profile=` URL only works in the browser where the profile was saved (OBS browser sources have their own storage)
3. Recommended dimensions: 1920x1080
4. Enable "Shutdown source when not visible" for better performance
5. Check "Refresh browser when scene becomes active"

## Project Structure

```
app/
├── page.tsx                  # Main route (?p=, ?profile=)
├── [channelId]/              # Legacy channel link route
├── components/               # UI components
│   ├── Chazzy.tsx            # App state: panes, profiles, URL sync
│   ├── ChatPaneView.tsx      # One chat pane with its status bar
│   ├── ChatPaneMenu.tsx      # Per-pane ⋮ menu
│   ├── ChatRow.tsx           # Regular chat display
│   ├── CheeseChatRow.tsx     # Paid chat display
│   └── classNames.ts         # Shared Tailwind class groups
├── chat/                     # Unified chat abstraction
│   ├── types.ts              # ChatSource, ChatPane, Chat, PaidChat
│   ├── ChatSourceRegistry.tsx # Per-pane source registration
│   ├── useMergedList.ts      # Multi-source chat merger
│   ├── chatSourceQuery.ts    # URL parsing and writing
│   ├── profiles.ts           # Saved profiles (localStorage)
│   └── recentChatSources.ts  # Recent channels (localStorage)
├── chzzk/                    # Chzzk platform integration
├── twitch/               # Twitch platform integration
├── afreecatv/            # AfreecaTV/Soop integration
└── youtube/              # YouTube platform integration
```

## Development

### Build Commands

```bash
# Development server
pnpm dev

# Production build
pnpm build

# Start production server
pnpm start

# Lint code
pnpm lint
```

### Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Runtime**: React 18 with Hooks
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS v3 (v4 needs a newer Chromium than older OBS browser sources)
- **Real-Time**: WebSocket connections per platform
- **UI**: @floating-ui/react for menu positioning
- **Monitoring**: Sentry error tracking

## Architecture

### Message Processing Pipeline

```
Platform WebSocket → Parser → Unified Chat Type (one component per channel)
    ↓
Pending List (useRef) → registered with the pane → Smart Batching (useMergedList per pane)
    ↓
React State → Memoized Components → UI
```

### Smart Batching

The `useMergedList` hook optimizes performance:
- **Fast messages**: Exponential batching (2→4→8→16 per cycle)
- **Slow messages**: Release all pending messages at once (>1s gap)
- **Sorting**: Maintains chronological order across platforms
- **Capping**: Max 1000 regular chats, 10 paid chats per pane

### Performance Optimizations

- Component memoization with `React.memo()`
- Web Worker for WebSocket ping timers
- Document hidden detection (pauses when tab inactive)
- Ref-based pending lists (avoids re-renders during accumulation)
- `reactStrictMode: false` to prevent double WebSocket connections

## Platform Details

### Chzzk (치지직)
- WebSocket: `wss://kr-ss1.chat.naver.com/chat`
- Requires access token from Chzzk API
- Cheese tiers: 0 (gray), 1 (purple), 2 (teal), 3 (gold), 4 (red)
- Live status polling every 30 seconds

### Twitch
- WebSocket: `wss://irc-ws.chat.twitch.tv`
- IRC protocol with tags parsing
- Badge fetching from Twitch API
- Requires Client ID and Access Token

### AfreecaTV/Soop
- Custom binary protocol with `%SF` start and `%EC` end delimiters
- Bitwise flag parsing for message properties
- Station metadata polling every 30 seconds
- SVG badge icons in `public/afreecatv/`

### YouTube
- Client-side InnerTube API connection via `youtubei.js` library
- No API key required (bypasses official YouTube Data API quota)
- Custom proxy at `innertube.proxy2.aioo.ooo` to bypass CORS
- Event-driven architecture with `chat-update` and `metadata-update` listeners
- Real-time viewer count via `metadata-update` events
- Video metadata polling every 30 seconds

## API Proxying

Uses `aioo.ooo` proxy to bypass CORS:
- Chzzk: `https://api.chzzk.naver.com.proxy2.aioo.ooo`
- AfreecaTV: `https://live.sooplive.com.proxy2.aioo.ooo`
- YouTube InnerTube: `https://innertube.proxy2.aioo.ooo`

## Contributing

See [CLAUDE.md](./CLAUDE.md) for detailed architecture documentation and development patterns.

## Deployment

Remember to set environment variables for Twitch integration in your deployment settings:
- `NEXT_PUBLIC_TWITCH_CLIENT_ID`
- `NEXT_PUBLIC_TWITCH_ACCESS_TOKEN`
