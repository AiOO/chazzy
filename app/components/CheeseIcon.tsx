import { memo } from 'react';

function CheeseIcon() {
  return (
    <img
      className="mr-1 inline h-[1.25em] w-[1.25em] align-top"
      alt=""
      aria-hidden="true"
      src="/chzzk/icon_cheese.png"
    />
  );
}

export default memo(CheeseIcon);
