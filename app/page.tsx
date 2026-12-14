import { ReactElement } from 'react';
import Chazzy from './components/Chazzy';
import { CHAT_SOURCE_QUERY_KEY, parseChatSourceQuery } from './chat/chatSourceQuery';

export default function Home({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}): ReactElement {
  const { profile } = searchParams;
  const profileUid = Array.isArray(profile) ? profile[0] : profile;
  return (
    <Chazzy initialChatSources={parseChatSourceQuery(searchParams[CHAT_SOURCE_QUERY_KEY])} profileUid={profileUid} />
  );
}
