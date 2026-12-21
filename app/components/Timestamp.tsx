import { memo, ReactElement } from 'react';
import clsx from 'clsx';

function Timestamp({ time, className }: { time: number; className?: string }): ReactElement {
  const date = new Date(time);
  return (
    <span className={clsx('pr-[0.5em] font-mono text-[0.875em]', className)}>
      {String(date.getHours()).padStart(2, '0')}
      <span className="-ml-[0.15em] -mr-[0.1em]">:</span>
      {String(date.getMinutes()).padStart(2, '0')}
    </span>
  );
}

export default memo(Timestamp);
