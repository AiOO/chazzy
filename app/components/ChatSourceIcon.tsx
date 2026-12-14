import { memo, ReactElement, useState } from 'react';
import { ChatSourceInfo } from '../chat/types';

function ChatSourceIcon({ platform, name, imageUrl }: ChatSourceInfo): ReactElement {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);

  if (imageUrl == null || failedImageUrl === imageUrl) {
    return <span className={`source-icon fallback ${platform}`} title={name} />;
  }

  return (
    <img
      className={`source-icon ${platform}`}
      alt={name ?? ''}
      title={name}
      src={imageUrl}
      onError={() => setFailedImageUrl(imageUrl)}
    />
  );
}

export default memo(ChatSourceIcon);
