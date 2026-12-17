import { ReactElement } from 'react';
import { CHAT_PANE_QUERY_KEY, parseChatPaneQuery } from './chat/chatSourceQuery';
import Chazzy from './components/Chazzy';

export default function Home({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}): ReactElement {
  const { profile } = searchParams;
  const profileUid = Array.isArray(profile) ? profile[0] : profile;
  return <Chazzy initialChatPanes={parseChatPaneQuery(searchParams[CHAT_PANE_QUERY_KEY])} profileUid={profileUid} />;
}
