import { memo, ReactElement } from 'react';

function StarIcon({ filled }: { filled: boolean }): ReactElement {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="-3.83 0 31.66 24">
      <polygon
        points="12.00,3.86 14.41,9.54 20.56,10.08 15.90,14.13 17.29,20.14 12.00,16.96 6.71,20.14 8.10,14.13 3.44,10.08 9.59,9.54"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default memo(StarIcon);
