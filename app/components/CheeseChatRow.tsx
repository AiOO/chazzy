import clsx from 'clsx';
import { Fragment, memo } from 'react';
import urlRegexSafe from 'url-regex-safe';
import { ChatRowSettings, ChatSourceInfo, PaidChat } from '../chat/types';
import ChatSourceIcon from './ChatSourceIcon';
import CheeseIcon from './CheeseIcon';
import {
  paidChatAmountClassName,
  paidChatCardClassName,
  paidChatContentClassName,
  paidChatFadeClassName,
  paidChatFooterClassName,
} from './classNames';

type Props = PaidChat & ChatRowSettings & { source?: ChatSourceInfo; isInline?: boolean };

function CheeseChatRow(props: Props) {
  const {
    source,
    isInline,
    showSourcePlatform,
    showSourceImage,
    showTimestamp,
    showBadges,
    time,
    nickname,
    badges,
    emojis,
    message,
    payAmount,
  } = props;
  const timestamp = (() => {
    const date = new Date(time);
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  })();
  const tierClassName = (() => {
    if (payAmount === 0) {
      return 'bg-tier-0';
    } else if (payAmount >= 1000000) {
      return 'bg-tier-4';
    } else if (payAmount >= 100000) {
      return 'bg-tier-3';
    } else if (payAmount >= 10000) {
      return 'bg-tier-2';
    } else {
      return 'bg-tier-1';
    }
  })();

  return (
    <div
      className={clsx(
        paidChatCardClassName,
        'bg-cheese-gloss',
        tierClassName,
        isInline ? 'my-1.5' : paidChatFadeClassName,
      )}
    >
      <div className={paidChatContentClassName}>
        <span className="font-bold">
          {message.map((part, i) => (
            <Fragment key={i}>
              {part.type === 'text' ? (
                (urlRegexSafe as (options: { exact: boolean }) => RegExp)({ exact: true }).test(part.text) ? (
                  <a
                    className="hover:underline"
                    href={part.text.startsWith('http') ? part.text : `https://${part.text}`}
                    target="_blank"
                  >
                    {part.text}
                  </a>
                ) : (
                  <>{part.text}</>
                )
              ) : part.type === 'emoji' ? (
                <img className="mr-px inline h-[1.25em] align-top" alt={part.emojiKey} src={emojis[part.emojiKey]} />
              ) : null}
            </Fragment>
          ))}
        </span>
      </div>
      <div className={paidChatFooterClassName}>
        <div className="flex-1 font-bold">
          {(showSourcePlatform || showSourceImage) && source != null && (
            <ChatSourceIcon
              className="mr-1 mt-[calc(var(--font-size)*0.125)]"
              {...source}
              showPlatform={showSourcePlatform}
              showImage={showSourceImage}
            />
          )}
          {showTimestamp && <span className="pr-[0.5em] font-extralight">{timestamp}</span>}
          {showBadges &&
            badges.length > 0 &&
            badges.map((src, i) => (
              <img
                key={i}
                className="mr-1 mt-[calc(var(--font-size)*0.125)] inline h-font align-top"
                alt=""
                src={src}
              />
            ))}
          <span>{nickname}</span>
        </div>
        <div className={paidChatAmountClassName}>
          <CheeseIcon />
          {payAmount.toLocaleString('ko-KR')}
        </div>
      </div>
    </div>
  );
}

export default memo(CheeseChatRow);
