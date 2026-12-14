import { memo, ReactElement } from 'react';

function HelpIcon(): ReactElement {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="-3.83 0 31.66 24">
      <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
      <path
        d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="17" r="1.25" fill="currentColor" />
    </svg>
  );
}

export default memo(HelpIcon);
