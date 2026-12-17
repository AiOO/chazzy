import clsx from 'clsx';
import { memo, ReactElement, useState } from 'react';
import { ChatSourceInfo, Platform } from '../chat/types';

const platformBorderClassNames: Record<Platform, string> = {
  chzzk: 'border-chzzk/70',
  twitch: 'border-twitch/70',
  afreecatv: 'border-afreecatv/70',
  youtube: 'border-youtube/70',
};

// 이미지 폭이 --font-size가 되도록 테두리(2px)와 간격(2px)만큼 더한다.
// --font-size가 em 단위라 font-size를 바꾸면 아이콘 크기도 바뀐다. alt 텍스트는 색으로 숨긴다.
const baseClassName =
  'source-icon box-border inline-block h-font w-[calc(var(--font-size)+4px)] overflow-hidden border-l-2 pl-[2px] align-top text-transparent';

function ChatSourceIcon(props: ChatSourceInfo & { className?: string }): ReactElement {
  const { platform, name, imageUrl, className } = props;
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);

  if (imageUrl == null || failedImageUrl === imageUrl) {
    return (
      <span
        className={clsx(baseClassName, platformBorderClassNames[platform], 'bg-white/20 bg-clip-content', className)}
        title={name}
      />
    );
  }

  return (
    <img
      className={clsx(baseClassName, platformBorderClassNames[platform], 'object-cover', className)}
      alt={name ?? ''}
      title={name}
      src={imageUrl}
      onError={() => setFailedImageUrl(imageUrl)}
    />
  );
}

export default memo(ChatSourceIcon);
