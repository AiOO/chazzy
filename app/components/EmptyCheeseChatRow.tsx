import clsx from 'clsx';
import { memo } from 'react';
import CheeseIcon from './CheeseIcon';
import {
  paidChatAmountClassName,
  paidChatCardClassName,
  paidChatContentClassName,
  paidChatFadeClassName,
  paidChatFooterClassName,
} from './classNames';

function EmptyCheeseChatRow() {
  return (
    <div className={clsx(paidChatCardClassName, paidChatFadeClassName, 'bg-white/[.125]')}>
      <div className={paidChatContentClassName}>
        <span className="font-bold">
          <span>치즈 후원이 발생하면 이 곳에 표시됩니다. 🧀</span>
        </span>
      </div>
      <div className={paidChatFooterClassName}>
        <div className="flex-1 font-bold" />
        <div className={paidChatAmountClassName}>
          <CheeseIcon />0
        </div>
      </div>
    </div>
  );
}

export default memo(EmptyCheeseChatRow);
