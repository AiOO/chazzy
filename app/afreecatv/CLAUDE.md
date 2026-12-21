# AfreecaTV / Soop (숲)

- **Protocol**: Binary WebSocket (`arraybuffer`, subprotocol `chat`) with text-based packets
- **Parser**: `app/afreecatv/parser/parseMessage.ts` decodes the buffer and splits fields by `\f`
- **Message Format**: Packets start with `\u001b\t` header followed by a 4-digit command code; fields are separated by `\f` (`\u000c`). `0005` = chat, `0109` = sticker, `0018` / `0087` / `0105` = 별풍선 / 애드벌룬 / 영상풍선 donations (field positions in `donationPackets` in `useChatList.ts`)
- **Handshake**: on open, send the connect packet (`0001`); send the join packet (`0002`, `handshake`) only after the server answers `0001`
- **Flags**: Bitwise flag parsing for message properties (manager, fanclub, etc.)
- **Emoticons**: Default emojis in `constants.ts` + signature emoticons fetched via `useEmoticons.ts`
- **Stickers**: Handled separately by `convertStickerChat` in `useChatList.ts` (command `0109`)
- **Badges**: SVG icons in `public/afreecatv/` (manager, hot, fanclub, gudok tiers)
- **Polling**: Station metadata updates every 30 seconds
