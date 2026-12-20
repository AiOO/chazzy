import clsx from 'clsx';
import { memo } from 'react';
import {
  paidChatCardClassName,
  paidChatDefaultColorClassName,
  paidChatContentClassName,
  paidChatFadeClassName,
} from './classNames';

function EmptyCheeseChatRow() {
  return (
    <div className={clsx(paidChatCardClassName, paidChatFadeClassName, paidChatDefaultColorClassName)}>
      <div className={paidChatContentClassName}>
        <span className="font-bold">
          <span>후원이 발생하면 이 곳에 표시됩니다.</span>
        </span>
      </div>
    </div>
  );
}

export default memo(EmptyCheeseChatRow);
