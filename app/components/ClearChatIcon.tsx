import { memo, ReactElement } from 'react';

function ClearChatIcon(): ReactElement {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="-3.83 0 31.66 24">
      <path
        d="M4 7h16M9 7V4.5h6V7M6 7l1 13h10l1-13"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default memo(ClearChatIcon);
