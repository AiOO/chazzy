import { Fragment, memo, ReactElement, useCallback, useEffect, useRef, useState } from 'react';
import {
  arrow,
  autoUpdate,
  FloatingArrow,
  FloatingPortal,
  offset,
  shift,
  useClick,
  useDismiss,
  useFloating,
  useInteractions,
  useMergeRefs,
} from '@floating-ui/react';
import clsx from 'clsx';
import { ChatPaneSettings } from '@/app/chat/types';
import copyText from '@/app/utils/copyText';
import AddChatPaneIcon from './AddChatPaneIcon';
import ClearChatIcon from './ClearChatIcon';
import ChatPaneSettingsIcon from './ChatPaneSettingsIcon';
import CheckIcon from './CheckIcon';
import {
  barDividerClassName,
  barIconButtonClassName,
  dividerClassName,
  menuGroupLabelClassName,
  menuItemClassName,
  popoverClassName,
} from './classNames';
import CloseIcon from './CloseIcon';
import DiscordIcon from './DiscordIcon';
import HelpIcon from './HelpIcon';
import MoreIcon from './MoreIcon';
import ProfileMenu, { ProfileMenuProps } from './ProfileMenu';
import ShareIcon from './ShareIcon';
import StarIcon from './StarIcon';

const iconItemClassName =
  'flex flex-1 items-center justify-center p-2 text-white hover:bg-white/[.125] [&>svg]:inline [&>svg]:h-[1em] [&>svg]:w-auto';

interface Props {
  canClose: boolean;
  profileMenuProps: ProfileMenuProps;
  shareUrl: string;
  showMenuHint: boolean;
  onDismissMenuHint: () => void;
  onAddChatPaneRight: () => void;
  onClose: () => void;
  onClearChats: () => void;
  settings: ChatPaneSettings;
  onChangeSettings: (settings: ChatPaneSettings) => void;
}

type Submenu = 'profile' | 'settings';

const settingSections: { title: string; items: { key: keyof ChatPaneSettings; label: string }[] }[] = [
  {
    title: '채팅에 표시',
    items: [
      { key: 'showSourcePlatform', label: '플랫폼 구분선' },
      { key: 'showSourceImage', label: '채널 이미지' },
      { key: 'showTimestamp', label: '작성 시각' },
      { key: 'showBadges', label: '배지 이미지' },
      { key: 'showDeletedChats', label: '가려진 채팅 내용' },
    ],
  },
  {
    title: '후원 채팅',
    items: [{ key: 'mergePaidChats', label: '채팅과 같이 보기' }],
  },
];

function ChatPaneMenu(props: Props): ReactElement {
  const {
    canClose,
    profileMenuProps,
    shareUrl,
    showMenuHint,
    onDismissMenuHint,
    settings,
    onAddChatPaneRight,
    onClose,
    onClearChats,
    onChangeSettings,
  } = props;
  const { currentProfile, isProfileChanged } = profileMenuProps;

  const [isOpened, setOpened] = useState<boolean>(false);
  const [openedSubmenu, setOpenedSubmenu] = useState<Submenu | null>(null);
  const isProfileMenuOpened = openedSubmenu === 'profile';
  const isSettingsMenuOpened = openedSubmenu === 'settings';
  const [isUrlCopied, setUrlCopied] = useState<boolean>(false);

  useEffect(() => {
    if (!isUrlCopied) return;
    const timeout = setTimeout(() => setUrlCopied(false), 1500);
    return () => clearTimeout(timeout);
  }, [isUrlCopied]);

  const handleCopyUrl = useCallback(() => {
    void copyText(new URL(shareUrl, window.location.origin).href).then(setUrlCopied);
  }, [shareUrl]);

  const handleOpenChange = useCallback(
    (open: boolean) => {
      setOpened(open);
      if (open) {
        onDismissMenuHint();
      } else {
        setOpenedSubmenu(null);
      }
    },
    [onDismissMenuHint],
  );

  const toggleSubmenu = useCallback((submenu: Submenu) => {
    setOpenedSubmenu((prev) => (prev === submenu ? null : submenu));
  }, []);

  const { refs, floatingStyles, context } = useFloating({
    placement: 'top-end',
    open: isOpened,
    onOpenChange: handleOpenChange,
    whileElementsMounted: autoUpdate,
    middleware: [offset(16), shift({ padding: 8 })],
    transform: false,
  });
  const menuHintArrowRef = useRef<SVGSVGElement>(null);
  const isMenuHintOpened = showMenuHint && !isOpened;
  const {
    refs: menuHintRefs,
    floatingStyles: menuHintStyles,
    context: menuHintContext,
  } = useFloating({
    placement: 'top-end',
    open: isMenuHintOpened,
    whileElementsMounted: autoUpdate,
    middleware: [offset(12), shift({ padding: 8 }), arrow({ element: menuHintArrowRef })],
  });
  const setMenuButtonRef = useMergeRefs([refs.setReference, menuHintRefs.setReference]);

  const click = useClick(context);
  const dismiss = useDismiss(context);
  const { getReferenceProps, getFloatingProps } = useInteractions([click, dismiss]);

  const { refs: profileMenuRefs, floatingStyles: profileMenuStyles } = useFloating({
    placement: 'left-start',
    open: isProfileMenuOpened,
    whileElementsMounted: autoUpdate,
    middleware: [offset(8), shift({ padding: 8 })],
    strategy: 'fixed',
  });

  const { refs: settingsMenuRefs, floatingStyles: settingsMenuStyles } = useFloating({
    placement: 'left-end',
    open: isSettingsMenuOpened,
    whileElementsMounted: autoUpdate,
    middleware: [offset(8), shift({ padding: 8 })],
    strategy: 'fixed',
  });

  const isSaved = currentProfile != null && !isProfileChanged;

  return (
    <div className="h-10">
      <button
        type="button"
        ref={setMenuButtonRef}
        className={clsx(barIconButtonClassName, isOpened && 'bg-white/[.125]')}
        aria-label="채팅창 메뉴"
        {...getReferenceProps()}
      >
        <MoreIcon />
      </button>
      {isMenuHintOpened && (
        <FloatingPortal>
          <div
            ref={menuHintRefs.setFloating}
            style={menuHintStyles}
            className="cursor-pointer whitespace-nowrap rounded-lg bg-white px-3 py-2 text-[14px] font-bold text-black shadow-popover"
            role="tooltip"
            onClick={onDismissMenuHint}
          >
            채팅창 구성을 변경하고 저장할 수 있어요.
            <FloatingArrow ref={menuHintArrowRef} context={menuHintContext} className="fill-white" />
          </div>
        </FloatingPortal>
      )}
      {isOpened && (
        <FloatingPortal>
          <div
            ref={refs.setFloating}
            style={floatingStyles}
            className={clsx(popoverClassName, 'flex flex-col gap-1 p-2 text-[14px]')}
            {...getFloatingProps()}
          >
            <div className="flex items-center gap-1">
              <button
                type="button"
                className={iconItemClassName}
                aria-label={isUrlCopied ? '현재 구성 URL 복사됨' : '현재 구성 URL 복사'}
                title={isUrlCopied ? '현재 구성 URL 복사됨' : '현재 구성 URL 복사'}
                onClick={handleCopyUrl}
              >
                {isUrlCopied ? <CheckIcon /> : <ShareIcon />}
              </button>
              <div className={barDividerClassName} />
              <a
                className={iconItemClassName}
                href="https://blog.aioo.ooo/chazzy/"
                target="_blank"
                aria-label="Chazzy 도움말"
                title="Chazzy 도움말"
              >
                <HelpIcon />
              </a>
              <div className={barDividerClassName} />
              <a
                className={iconItemClassName}
                href="https://discord.gg/ExYacWuCyP"
                target="_blank"
                aria-label="Chazzy 문의 채널"
                title="Chazzy 문의 채널"
              >
                <DiscordIcon />
              </a>
            </div>
            <button
              type="button"
              ref={profileMenuRefs.setReference}
              className={clsx(menuItemClassName, 'flex items-center', isProfileMenuOpened && 'bg-white/[.125]')}
              onClick={() => toggleSubmenu('profile')}
            >
              <StarIcon filled={isSaved} />
              <span className="flex-1">{isSaved ? '구성 변경' : '구성 저장'}</span>
              <span className="pl-2 text-white/60">›</span>
            </button>
            {isProfileMenuOpened && (
              <div
                ref={profileMenuRefs.setFloating}
                style={profileMenuStyles}
                className={clsx(popoverClassName, 'box-border w-[260px] max-w-[calc(100vw-32px)] p-2 text-[14px]')}
              >
                <ProfileMenu {...profileMenuProps} />
              </div>
            )}
            <button
              type="button"
              className={menuItemClassName}
              onClick={() => {
                onAddChatPaneRight();
                handleOpenChange(false);
              }}
            >
              <AddChatPaneIcon />새 채팅창 추가
            </button>
            <div className={dividerClassName} />
            <div className={menuGroupLabelClassName}>이 채팅창 조작</div>
            <button
              type="button"
              className={menuItemClassName}
              onClick={() => {
                onClearChats();
                handleOpenChange(false);
              }}
            >
              <ClearChatIcon />
              채팅 내용 지우기
            </button>
            {canClose && (
              <button
                type="button"
                className={menuItemClassName}
                onClick={() => {
                  onClose();
                  handleOpenChange(false);
                }}
              >
                <CloseIcon />
                채팅창 닫기
              </button>
            )}
            <button
              type="button"
              ref={settingsMenuRefs.setReference}
              className={clsx(menuItemClassName, 'flex items-center', isSettingsMenuOpened && 'bg-white/[.125]')}
              onClick={() => toggleSubmenu('settings')}
            >
              <ChatPaneSettingsIcon />
              <span className="flex-1">채팅창 설정</span>
              <span className="pl-2 text-white/60">›</span>
            </button>
            {isSettingsMenuOpened && (
              <div
                ref={settingsMenuRefs.setFloating}
                style={settingsMenuStyles}
                className={clsx(popoverClassName, 'flex w-48 flex-col gap-1 p-2 text-[14px]')}
              >
                {settingSections.map(({ title, items }, i) => (
                  <Fragment key={title}>
                    {i > 0 && <div className={dividerClassName} />}
                    <div className={menuGroupLabelClassName}>{title}</div>
                    {items.map(({ key, label }) => (
                      <label key={key} className={clsx(menuItemClassName, 'flex cursor-pointer items-center gap-2')}>
                        <input
                          type="checkbox"
                          className="size-4 cursor-pointer accent-white"
                          checked={settings[key]}
                          onChange={(e) => onChangeSettings({ ...settings, [key]: e.target.checked })}
                        />
                        {label}
                      </label>
                    ))}
                  </Fragment>
                ))}
              </div>
            )}
          </div>
        </FloatingPortal>
      )}
    </div>
  );
}

export default memo(ChatPaneMenu);
