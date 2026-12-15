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
import AddChatPaneIcon from './AddChatPaneIcon';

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
      <div id="menu-container" ref={refs.setFloating} style={floatingStyles} {...getFloatingProps()}>
        <div className="menu-list">
          <button
            type="button"
            className="menu-item"
            onClick={() => {
              onAddChatPane();
              setMenuOpened(false);
            }}
          >
            <AddChatPaneIcon />
            채팅창 추가
          </button>
          <div className="divider" />
          <a className="menu-item" href="https://blog.aioo.ooo/chazzy/" target="_blank">
            <HelpIcon />
            Chazzy 도움말
          </a>
          <a className="menu-item" href="https://discord.gg/ExYacWuCyP" target="_blank">
            <DiscordIcon />
            Chazzy 문의 채널
          </a>
        </div>
      </div>
    ),
    [refs, floatingStyles, getFloatingProps, onAddChatPane],
  );

  return (
    <div id="menu-button">
      <button type="button" ref={refs.setReference} className={isMenuOpened ? 'active' : ''} {...getReferenceProps()}>
        <MoreIcon />
      </button>
      {isMenuOpened && <FloatingPortal>{menu}</FloatingPortal>}
    </div>
  );
}

export default memo(ChazzyMenu);
