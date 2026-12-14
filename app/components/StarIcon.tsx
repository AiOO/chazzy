import { memo, ReactElement } from 'react';

function StarIcon({ filled }: { filled: boolean }): ReactElement {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" height="16" viewBox="0 0 24 24" width="16">
      <polygon
        points="12.00,3.86 14.41,9.54 20.56,10.08 15.90,14.13 17.29,20.14 12.00,16.96 6.71,20.14 8.10,14.13 3.44,10.08 9.59,9.54"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={24 * (80 / 960)}
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default memo(StarIcon);
