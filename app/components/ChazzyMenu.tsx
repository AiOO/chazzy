import { memo, ReactElement, useMemo, useState } from 'react';
import {
  autoUpdate,
  FloatingPortal,
  offset,
  useClick,
  useDismiss,
  useFloating,
  useInteractions,
} from '@floating-ui/react';
import MoreIcon from '@/app/components/MoreIcon';
import DiscordIcon from '@/app/components/DiscordIcon';
import HelpIcon from '@/app/components/HelpIcon';
import clsx from 'clsx';
import AddChatPaneIcon from './AddChatPaneIcon';
import { barIconButtonClassName, dividerClassName, popoverClassName } from './classNames';

const menuItemClassName =
  'p-2 text-left leading-[1.5em] text-white no-underline hover:bg-white/[.125] [&>svg]:inline [&>svg]:box-content [&>svg]:h-[1em] [&>svg]:py-[0.25em] [&>svg]:pr-[0.5em] [&>svg]:align-top';

interface Props {
  onAddChatPane: () => void;
}

function ChazzyMenu(props: Props): ReactElement {
  const { onAddChatPane } = props;

  const [isMenuOpened, setMenuOpened] = useState<boolean>(false);
  const { refs, floatingStyles, context } = useFloating({
    placement: 'top-end',
    open: isMenuOpened,
    onOpenChange: setMenuOpened,
    whileElementsMounted: autoUpdate,
    middleware: [offset(16)],
  });
  const click = useClick(context);
  const dismiss = useDismiss(context);
  const { getReferenceProps, getFloatingProps } = useInteractions([click, dismiss]);

  const menu = useMemo(
    () => (
      <div
        ref={refs.setFloating}
        style={floatingStyles}
        className={clsx(popoverClassName, 'p-2')}
        {...getFloatingProps()}
      >
        <div className="flex flex-col gap-1 text-[14px]">
          <button
            type="button"
            className={menuItemClassName}
            onClick={() => {
              onAddChatPane();
              setMenuOpened(false);
            }}
          >
            <AddChatPaneIcon />
            채팅창 추가
          </button>
          <div className={dividerClassName} />
          <a className={menuItemClassName} href="https://blog.aioo.ooo/chazzy/" target="_blank">
            <HelpIcon />
            Chazzy 도움말
          </a>
          <a className={menuItemClassName} href="https://discord.gg/ExYacWuCyP" target="_blank">
            <DiscordIcon />
            Chazzy 문의 채널
          </a>
        </div>
      </div>
    ),
    [refs, floatingStyles, getFloatingProps, onAddChatPane],
  );

  return (
    <div className="h-10">
      <button
        type="button"
        ref={refs.setReference}
        className={clsx(barIconButtonClassName, isMenuOpened && 'bg-white/[.125]')}
        {...getReferenceProps()}
      >
        <MoreIcon />
      </button>
      {isMenuOpened && <FloatingPortal>{menu}</FloatingPortal>}
    </div>
  );
}

export default memo(ChazzyMenu);
