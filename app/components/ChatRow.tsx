import { Fragment, memo } from 'react';
import urlRegexSafe from 'url-regex-safe';
import { Chat, ChatRowSettings, ChatSourceInfo } from '../chat/types';
import clsx from 'clsx';
import ChatSourceIcon from './ChatSourceIcon';

const newLineRegex = /(\n)/;

type Props = Chat & ChatRowSettings & { source?: ChatSourceInfo; showDeletedChat?: boolean };

function ChatRow(props: Props) {
  const {
    source,
    showSourcePlatform,
    showSourceImage,
    showTimestamp,
    showBadges,
    profileImageUrl,
    showDeletedChat,
    time,
    nickname,
    badges,
    color,
    emojis,
    message,
    isItalic,
    deletionReason,
  } = props;
  const timestamp = (() => {
    const date = new Date(time);
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  })();

  return (
    <div className="flex items-start font-normal leading-[calc(var(--font-size)*1.5)] text-white [&:not(:first-of-type)]:mt-0.5">
      {(showSourcePlatform || showSourceImage) && source != null && (
        <ChatSourceIcon
          className="mr-[6px] mt-[calc(var(--font-size)*0.25)] flex-none"
          {...source}
          showPlatform={showSourcePlatform}
          showImage={showSourceImage}
        />
      )}
      {showTimestamp && <span className="flex-none pr-[0.5em] font-thin">{timestamp}</span>}
      <div className="min-w-0 flex-1 break-words">
        {showBadges && profileImageUrl != null && (
          <img
            className="mr-[6px] mt-[calc(var(--font-size)*0.25)] inline h-font w-font rounded-full object-cover align-top"
            alt=""
            src={profileImageUrl}
          />
        )}
        {showBadges &&
          badges.length > 0 &&
          badges.map((src, i) => (
            <img
              key={i}
              className="mr-[6px] mt-[calc(var(--font-size)*0.25)] inline h-font object-contain align-top"
              alt=""
              src={src}
            />
          ))}
        <span className="pr-2 align-top" style={{ color: color }}>
          {nickname}:
        </span>
        <span className={clsx('align-top', isItalic === true && 'italic', deletionReason != null && 'opacity-30')}>
          {deletionReason != null && !showDeletedChat
            ? deletionReason
            : message.map((part, i) => (
                <Fragment key={i}>
                  {part.type === 'text' ? (
                    part.text.split(newLineRegex).map((line, index) => (
                      <Fragment key={index}>
                        {index % 2 === 0 ? (
                          (urlRegexSafe as (options: { exact: boolean }) => RegExp)({ exact: true }).test(line) ? (
                            <a
                              className="hover:underline"
                              href={line.startsWith('http') ? line : `https://${line}`}
                              target="_blank"
                            >
                              {line}
                            </a>
                          ) : (
                            line
                          )
                        ) : (
                          <br />
                        )}
                      </Fragment>
                    ))
                  ) : part.type === 'emoji' ? (
                    <img
                      className="mr-px inline h-[calc(var(--font-size)*1.5)] align-top"
                      alt={part.emojiKey}
                      src={emojis[part.emojiKey]}
                    />
                  ) : (
                    <img
                      className="mb-[calc(var(--font-size)*-0.375)] inline h-[calc(var(--font-size)*3)] align-baseline"
                      alt="sticker"
                      src={part.url}
                    />
                  )}
                </Fragment>
              ))}
        </span>
      </div>
    </div>
  );
}

export default memo(ChatRow);
