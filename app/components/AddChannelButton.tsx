import { FormEvent, memo, ReactElement, useCallback, useState } from 'react';
import {
  autoUpdate,
  FloatingPortal,
  offset,
  shift,
  useClick,
  useDismiss,
  useFloating,
  useInteractions,
} from '@floating-ui/react';
import { isSameChatSource } from '@/app/chat/chatSources';
import parseChatSourceInput, { platformNames } from '@/app/chat/parseChatSourceInput';
import { RecentChatSource } from '@/app/chat/recentChatSources';
import { ChatSource, Platform, PLATFORMS } from '@/app/chat/types';
import clsx from 'clsx';
import ChatSourceIcon from './ChatSourceIcon';
import { circleIconButtonClassName, popoverClassName, primaryButtonClassName, textInputClassName } from './classNames';
import CloseIcon from './CloseIcon';
import PlusIcon from './PlusIcon';

const activePlatformBorderClassNames: Record<Platform, string> = {
  chzzk: 'border-chzzk',
  twitch: 'border-twitch',
  afreecatv: 'border-afreecatv',
  youtube: 'border-youtube',
};

const placeholders: Record<Platform, string> = {
  chzzk: '채널 ID 또는 치지직 채널 주소',
  twitch: '채널 이름 또는 트위치 채널 주소',
  afreecatv: '방송국 ID 또는 숲 방송국 주소',
  youtube: '라이브 영상 ID 또는 유튜브 영상 주소',
};

interface Props {
  chatSources: ChatSource[];
  recentChatSources: RecentChatSource[];
  onAddChatSource: (chatSource: Omit<ChatSource, 'uid'>) => void;
  onRemoveRecentChatSource: (chatSource: Pick<ChatSource, 'platform' | 'channelId'>) => void;
  showLabel?: boolean;
}

function AddChannelButton(props: Props): ReactElement {
  const { chatSources, recentChatSources, onAddChatSource, onRemoveRecentChatSource, showLabel = false } = props;

  const [isOpened, setOpened] = useState<boolean>(false);
  const [platform, setPlatform] = useState<Platform>('chzzk');
  const [input, setInput] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleOpenChange = useCallback((open: boolean) => {
    setOpened(open);
    if (!open) {
      setInput('');
      setError(null);
    }
  }, []);

  const { refs, floatingStyles, context } = useFloating({
    placement: 'top',
    open: isOpened,
    onOpenChange: handleOpenChange,
    whileElementsMounted: autoUpdate,
    middleware: [offset(16), shift({ padding: 8 })],
  });
  const click = useClick(context);
  const dismiss = useDismiss(context);
  const { getReferenceProps, getFloatingProps } = useInteractions([click, dismiss]);

  const handleSubmit = useCallback(
    (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const result = parseChatSourceInput(input, platform);
      if ('error' in result) {
        setError(result.error);
        return;
      }
      if (chatSources.some((chatSource) => isSameChatSource(chatSource, result.chatSource))) {
        setPlatform(result.chatSource.platform);
        setError('이미 추가된 채널입니다.');
        return;
      }
      onAddChatSource(result.chatSource);
      handleOpenChange(false);
    },
    [chatSources, handleOpenChange, input, onAddChatSource, platform],
  );

  return (
    <div className="flex flex-none items-center gap-2">
      <button
        type="button"
        ref={refs.setReference}
        className={clsx(circleIconButtonClassName, 'text-white', isOpened && 'bg-white/[.125]')}
        aria-label="채널 추가"
        {...getReferenceProps()}
      >
        <PlusIcon />
      </button>
      {showLabel && <span className="text-[14px] text-white/60">← 눌러서 채널 추가</span>}
      {isOpened && (
        <FloatingPortal>
          <div
            ref={refs.setFloating}
            style={floatingStyles}
            className={clsx(popoverClassName, 'box-border w-80 max-w-[calc(100vw-32px)] p-3')}
            {...getFloatingProps()}
          >
            <form className="flex flex-col gap-2 text-[14px]" onSubmit={handleSubmit}>
              <div className="flex gap-1">
                {PLATFORMS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={clsx(
                      'flex-1 border py-1.5 hover:bg-white/[.125]',
                      p === platform
                        ? ['font-bold text-white', activePlatformBorderClassNames[p]]
                        : 'border-white/20 text-white/70',
                    )}
                    onClick={() => {
                      setPlatform(p);
                      setError(null);
                    }}
                  >
                    {platformNames[p]}
                  </button>
                ))}
              </div>
              <input
                type="text"
                className={clsx(textInputClassName, 'p-2')}
                value={input}
                placeholder={placeholders[platform]}
                autoFocus
                onChange={(e) => {
                  setInput(e.target.value);
                  setError(null);
                }}
              />
              {error != null && <div className="text-[12px] leading-[1.4] text-danger">{error}</div>}
              <button type="submit" className={clsx(primaryButtonClassName, 'p-2')}>
                추가
              </button>
            </form>
            {recentChatSources.length > 0 && (
              <div className="mt-3 flex flex-col border-t-2 border-white/10 pt-2 text-[14px]">
                <div className="py-1 text-[12px] text-white/60">최근 추가한 채널</div>
                <div className="max-h-[320px] overflow-y-auto">
                  {recentChatSources.map((recent) => {
                    const isAdded = chatSources.some((chatSource) => isSameChatSource(chatSource, recent));
                    return (
                      <div key={`${recent.platform}-${recent.channelId}`} className="flex items-center">
                        <button
                          type="button"
                          className="flex min-w-0 flex-1 items-center gap-2 px-1 py-1.5 text-left text-white hover:bg-white/[.125] disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent"
                          disabled={isAdded}
                          title={isAdded ? '이미 추가된 채널입니다.' : undefined}
                          onClick={() => {
                            onAddChatSource({ platform: recent.platform, channelId: recent.channelId });
                            handleOpenChange(false);
                          }}
                        >
                          <ChatSourceIcon
                            className="flex-none text-[20px]"
                            platform={recent.platform}
                            name={recent.name}
                            imageUrl={recent.imageUrl}
                          />
                          <span className="min-w-0 flex-1 truncate">{recent.name}</span>
                          <span className="flex-none text-[12px] text-white/50">{platformNames[recent.platform]}</span>
                        </button>
                        <button
                          type="button"
                          className={clsx(circleIconButtonClassName, 'ml-1 flex-none text-white/50 hover:text-white')}
                          aria-label={`${recent.name} 최근 목록에서 제거`}
                          onClick={() => onRemoveRecentChatSource(recent)}
                        >
                          <CloseIcon />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </FloatingPortal>
      )}
    </div>
  );
}

export default memo(AddChannelButton);
