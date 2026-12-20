import clsx from 'clsx';
import { Fragment, memo } from 'react';
import urlRegexSafe from 'url-regex-safe';
import { ChatRowSettings, ChatSourceInfo, PaidChat } from '../chat/types';
import ChatSourceIcon from './ChatSourceIcon';
import CheeseIcon from './CheeseIcon';
import {
  cheeseAmountClassName,
  paidChatAmountClassName,
  paidChatCardClassName,
  paidChatDefaultColorClassName,
  paidChatContentClassName,
  paidChatFadeClassName,
  paidChatFooterClassName,
  paidChatHeaderClassName,
} from './classNames';

const numberRegex = /([\d,]+)/;

type Props = PaidChat &
  ChatRowSettings & {
    source?: ChatSourceInfo;
    isInline?: boolean;
    isSourceInCard?: boolean;
  };

function CheeseChatRow(props: Props) {
  const {
    source,
    isInline,
    isSourceInCard,
    showSourcePlatform,
    showSourceImage,
    showTimestamp,
    showBadges,
    profileImageUrl,
    time,
    nickname,
    badges,
    emojis,
    message,
    payAmount,
    payAmountText,
    cardTheme,
    cardColor,
  } = props;
  const timestamp = (() => {
    const date = new Date(time);
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  })();
  const cardColorClassName = (() => {
    if (cardColor != null) {
      return undefined;
    } else if (cardTheme === 'soop') {
      return 'border border-soop-accent/10 bg-soop-card text-white';
    } else if (cardTheme !== 'chzzk') {
      return paidChatDefaultColorClassName;
    } else if (payAmount === 0) {
      return 'bg-tier-0 text-white';
    } else if (payAmount >= 1000000) {
      return 'bg-tier-4 text-white';
    } else if (payAmount >= 100000) {
      return 'bg-tier-3 text-white';
    } else if (payAmount >= 10000) {
      return 'bg-tier-2 text-white';
    } else {
      return 'bg-tier-1 text-white';
    }
  })();

  const hasSourceIcon = isSourceInCard && (showSourcePlatform || showSourceImage) && source != null;
  const hasTimestamp = isSourceInCard && showTimestamp;
  const hasProfileImage = showBadges && profileImageUrl != null;
  const hasBadges = showBadges && badges.length > 0;
  const hasAmount = payAmountText != null ? payAmountText.trim() !== '' : payAmount > 0;
  const isAmountInHeader = cardTheme === 'youtube' && hasAmount;
  const hasHeader = hasSourceIcon || hasTimestamp || hasProfileImage || hasBadges || !!nickname || isAmountInHeader;
  const hasContent = message.some((part) => part.type !== 'text' || (part.text ?? '').trim() !== '');

  const card = (
    <div
      className={clsx(
        paidChatCardClassName,
        cardColorClassName,
        isSourceInCard ? paidChatFadeClassName : 'min-w-0 flex-1',
      )}
      style={cardColor != null ? { backgroundColor: cardColor.background, color: cardColor.text } : undefined}
    >
      {hasHeader && (
        <div className={clsx(paidChatHeaderClassName, cardTheme === 'chzzk' ? 'font-bold' : 'font-normal')}>
          {hasSourceIcon && (
            <ChatSourceIcon
              className="mr-1 mt-[calc(var(--font-size)*0.125)]"
              {...source}
              showPlatform={showSourcePlatform}
              showImage={showSourceImage}
            />
          )}
          {hasTimestamp && <span className="pr-[0.5em] font-extralight">{timestamp}</span>}
          {hasProfileImage && (
            <img
              className="mr-1 mt-[calc(var(--font-size)*0.125)] inline h-font w-font rounded-full object-cover align-top"
              alt=""
              src={profileImageUrl}
            />
          )}
          {hasBadges &&
            badges.map((src, i) => (
              <img
                key={i}
                className="mr-1 mt-[calc(var(--font-size)*0.125)] inline h-font align-top"
                alt=""
                src={src}
              />
            ))}
          <span>{nickname}</span>
          {isAmountInHeader && <span className="ml-[0.5em] font-bold">{payAmountText}</span>}
        </div>
      )}
      {hasContent && (
        <div className={paidChatContentClassName}>
          <span className={cardTheme === 'youtube' ? 'font-normal' : 'font-bold'}>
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
      )}
      {hasAmount && !isAmountInHeader && (
        <div className={clsx(paidChatFooterClassName, payAmountText == null && 'pt-1')}>
          <div
            className={clsx(
              cardTheme === 'chzzk' ? paidChatAmountClassName : 'font-bold',
              payAmountText == null && cheeseAmountClassName,
            )}
          >
            {payAmountText != null && cardTheme === 'soop'
              ? payAmountText.split(numberRegex).map((part, i) =>
                  i % 2 === 1 ? (
                    <span key={i} className="text-soop-accent">
                      {part}
                    </span>
                  ) : (
                    part
                  ),
                )
              : (payAmountText ?? (
                  <>
                    <CheeseIcon />
                    {payAmount.toLocaleString('ko-KR')}
                  </>
                ))}
          </div>
        </div>
      )}
    </div>
  );

  if (isSourceInCard) {
    return card;
  }

  return (
    <div
      className={clsx(
        'flex items-start leading-[calc(var(--font-size)*1.5)] text-white',
        isInline ? 'my-1.5' : paidChatFadeClassName,
      )}
    >
      {(showSourcePlatform || showSourceImage) && source != null && (
        <ChatSourceIcon
          className="mr-[6px] mt-[calc(var(--font-size)*0.25)] flex-none"
          {...source}
          showPlatform={showSourcePlatform}
          showImage={showSourceImage}
        />
      )}
      {showTimestamp && <span className="flex-none pr-[0.5em] font-thin">{timestamp}</span>}
      {card}
    </div>
  );
}

export default memo(CheeseChatRow);
