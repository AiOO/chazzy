import { memo, ReactElement } from 'react';

function AddChatPaneIcon(): ReactElement {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="-3.83 0 31.66 24">
      <rect x="2" y="4" width="20" height="16" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M12 4v16" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M17 9.5v5M14.5 12h5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default memo(AddChatPaneIcon);
