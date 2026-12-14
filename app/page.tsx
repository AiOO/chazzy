import { ReactElement } from 'react';
import Chazzy from './components/Chazzy';

export default function Home({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}): ReactElement {
  const { profile } = searchParams;
  const profileUid = Array.isArray(profile) ? profile[0] : profile;
  return <Chazzy initialChatSources={[]} profileUid={profileUid} />;
}
