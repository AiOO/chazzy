import { memo, ReactElement, useMemo } from 'react';
import { Platform } from '@/app/chat/types';
import CloseIcon from './CloseIcon';

interface Props {
  provider: Platform;
  channelName: string;
  channelImageUrl: string;
  liveCategoryValue?: string;
  concurrentUserCount?: number;
  isLive?: boolean;
  onRemove?: () => void;
}

function Status(props: Props): ReactElement {
  const { provider, channelName, channelImageUrl, liveCategoryValue, concurrentUserCount, isLive, onRemove } = props;

  const ringColor = useMemo(() => {
    switch (provider) {
      case 'chzzk':
        return '#00ffa3,#027f80';
      case 'twitch':
        return '#bf94ff,#772ce8';
      case 'afreecatv':
        return '#6694ff,#2266ff';
      case 'youtube':
        return '#ff0000,#cc0000';
    }
  }, [provider]);

  return (
    <div className="group box-content flex min-w-0 max-w-[240px] flex-[1_0_100px] items-center py-1 pl-[5px] pr-2">
      <div
        className="box-border size-8 flex-none overflow-hidden rounded-full border border-transparent [background-clip:content-box,border-box] [background-origin:border-box]"
        style={{
          ...(isLive
            ? {
                backgroundImage: `linear-gradient(#141517,#141517),linear-gradient(180deg,${ringColor})`,
              }
            : {
                filter: 'grayscale(100%) contrast(85%)',
                opacity: 0.8,
              }),
        }}
      >
        <img
          className="m-0.5 block size-[26px] overflow-hidden rounded-full object-cover text-[10px]"
          alt={channelName}
          src={channelImageUrl}
          width="26"
          height="26"
        />
      </div>
      <div className="ml-2 flex min-w-0 flex-1 flex-col">
        <div className="flex items-center">
          <div className="min-w-0 flex-1 truncate text-[13px] font-black leading-4">{channelName}</div>
          {onRemove != null && (
            <button
              type="button"
              className="-my-1 ml-1 hidden size-6 flex-none items-center justify-center rounded-full text-white hover:bg-white/[.125] group-hover:flex"
              aria-label={`${channelName} 채널 제거`}
              onClick={onRemove}
            >
              <CloseIcon />
            </button>
          )}
        </div>
        {isLive && (liveCategoryValue != null || concurrentUserCount != null) && (
          <div className="mt-[3px] flex items-center">
            {liveCategoryValue != null && (
              <div className="mr-2 min-w-0 flex-1 truncate text-[11px] leading-[13px]">{liveCategoryValue}</div>
            )}
            {concurrentUserCount != null && (
              <div className="relative flex-none pl-2 text-[12px] font-semibold leading-[14px] text-danger">
                <div className="absolute left-0 top-1/2 size-1 -translate-y-1/2 rounded-full bg-current" />
                {concurrentUserCount.toLocaleString('ko-KR')}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default memo(Status);
