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
import ChatSourceIcon from './ChatSourceIcon';
import CloseIcon from './CloseIcon';
import PlusIcon from './PlusIcon';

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
}

function AddChannelButton(props: Props): ReactElement {
  const { chatSources, recentChatSources, onAddChatSource, onRemoveRecentChatSource } = props;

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
    <div className="add-channel-button">
      <button
        type="button"
        ref={refs.setReference}
        className={isOpened ? 'active' : ''}
        aria-label="채널 추가"
        {...getReferenceProps()}
      >
        <PlusIcon />
      </button>
      {isOpened && (
        <FloatingPortal>
          <div id="add-channel-container" ref={refs.setFloating} style={floatingStyles} {...getFloatingProps()}>
            <form onSubmit={handleSubmit}>
              <div className="platform-list">
                {PLATFORMS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={p === platform ? `platform ${p} active` : `platform ${p}`}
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
                value={input}
                placeholder={placeholders[platform]}
                autoFocus
                onChange={(e) => {
                  setInput(e.target.value);
                  setError(null);
                }}
              />
              {error != null && <div className="error">{error}</div>}
              <button type="submit" className="submit">
                추가
              </button>
            </form>
            {recentChatSources.length > 0 && (
              <div className="recent-list">
                <div className="title">최근 추가한 채널</div>
                {recentChatSources.map((recent) => {
                  const isAdded = chatSources.some((chatSource) => isSameChatSource(chatSource, recent));
                  return (
                    <div key={`${recent.platform}-${recent.channelId}`} className="recent-item">
                      <button
                        type="button"
                        className="add"
                        disabled={isAdded}
                        title={isAdded ? '이미 추가된 채널입니다.' : undefined}
                        onClick={() => {
                          onAddChatSource({ platform: recent.platform, channelId: recent.channelId });
                          handleOpenChange(false);
                        }}
                      >
                        <ChatSourceIcon platform={recent.platform} name={recent.name} imageUrl={recent.imageUrl} />
                        <span className="name">{recent.name}</span>
                        <span className="platform">{platformNames[recent.platform]}</span>
                      </button>
                      <button
                        type="button"
                        className="remove"
                        aria-label={`${recent.name} 최근 목록에서 제거`}
                        onClick={() => onRemoveRecentChatSource(recent)}
                      >
                        <CloseIcon />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </FloatingPortal>
      )}
    </div>
  );
}

export default memo(AddChannelButton);
