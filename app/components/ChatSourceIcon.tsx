import clsx from 'clsx';
import { memo, ReactElement, useState } from 'react';
import { ChatSourceInfo, Platform } from '../chat/types';

const platformBorderClassNames: Record<Platform, string> = {
  chzzk: 'border-chzzk/70',
  twitch: 'border-twitch/70',
  afreecatv: 'border-afreecatv/70',
  youtube: 'border-youtube/70',
};

const baseClassName = 'box-border inline-block h-font overflow-hidden align-top text-transparent';

const layoutClassNames = {
  both: 'w-[calc(var(--font-size)+5px)] border-l-[3px] pl-[2px]',
  platform: 'w-[3px] border-l-[3px]',
  image: 'w-font',
};

type Props = ChatSourceInfo & { className?: string; showPlatform?: boolean; showImage?: boolean };

function ChatSourceIcon(props: Props): ReactElement | null {
  const { platform, name, imageUrl, className, showPlatform = true, showImage = true } = props;
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);

  if (!showPlatform && !showImage) {
    return null;
  }

  const layoutClassName = showPlatform
    ? showImage
      ? layoutClassNames.both
      : layoutClassNames.platform
    : layoutClassNames.image;
  const platformClassName = showPlatform ? platformBorderClassNames[platform] : undefined;

  if (!showImage || imageUrl == null || failedImageUrl === imageUrl) {
    return (
      <span
        className={clsx(
          baseClassName,
          layoutClassName,
          platformClassName,
          showImage && 'bg-white/20 bg-clip-content',
          className,
        )}
        title={name}
      />
    );
  }

  return (
    <img
      className={clsx(baseClassName, layoutClassName, platformClassName, 'object-cover', className)}
      alt={name ?? ''}
      title={name}
      src={imageUrl}
      onError={() => setFailedImageUrl(imageUrl)}
    />
  );
}

export default memo(ChatSourceIcon);
