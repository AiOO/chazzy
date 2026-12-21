import { useEffect, useState } from 'react';
import { Badge } from './types';

// 글로벌 배지는 채널과 무관하므로 모든 트위치 출처가 한 번 받아온 결과를 같이 쓴다.
let globalBadgesPromise: Promise<Badge[]> | null = null;

function getGlobalBadges(): Promise<Badge[]> {
  if (globalBadgesPromise == null) {
    const twitchClientId = process.env.NEXT_PUBLIC_TWITCH_CLIENT_ID;
    const twitchAccessToken = process.env.NEXT_PUBLIC_TWITCH_ACCESS_TOKEN;

    globalBadgesPromise = fetch('https://api.twitch.tv/helix/chat/badges/global', {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${twitchAccessToken}`,
        'Client-Id': twitchClientId,
      },
    })
      .then((r) => r.json() as Promise<{ data: Badge[] }>)
      .then((data) => data.data ?? [])
      .catch((e: unknown) => {
        // 실패하면 다음 호출에서 다시 받아올 수 있게 한다.
        globalBadgesPromise = null;
        throw e;
      });
  }
  return globalBadgesPromise;
}

export default function useGlobalBadges(enabled: boolean) {
  const [badges, setBadges] = useState<Badge[]>([]);

  useEffect(() => {
    if (!enabled) {
      return;
    }
    let isCancelled = false;
    void getGlobalBadges().then((badges) => {
      if (!isCancelled) {
        setBadges(badges);
      }
    });
    return () => {
      isCancelled = true;
    };
  }, [enabled]);

  return { badges };
}
