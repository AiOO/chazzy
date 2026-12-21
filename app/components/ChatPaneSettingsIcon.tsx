import { memo, ReactElement } from 'react';

function ChatPaneSettingsIcon(): ReactElement {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="-3.83 0 31.66 24">
      <path d="M3 6h18M3 12h18M3 18h18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="15" cy="6" r="2.5" fill="currentColor" />
      <circle cx="8" cy="12" r="2.5" fill="currentColor" />
      <circle cx="16" cy="18" r="2.5" fill="currentColor" />
    </svg>
  );
}

export default memo(ChatPaneSettingsIcon);
