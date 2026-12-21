import { useEffect, useState } from 'react';
import Innertube from 'youtubei.js';

// 모든 유튜브 출처가 Innertube 클라이언트 하나를 같이 쓴다. 처음 필요할 때 만든다.
let innertubePromise: Promise<Innertube> | null = null;

function getInnertube(): Promise<Innertube> {
  if (innertubePromise == null) {
    innertubePromise = Innertube.create({ fetch: fetchFn }).catch((e: unknown) => {
      // 실패하면 다음 호출에서 다시 만들 수 있게 한다.
      innertubePromise = null;
      throw e;
    });
  }
  return innertubePromise;
}

function useInnertube() {
  const [innertube, setInnertube] = useState<Innertube | undefined>();

  useEffect(() => {
    let isCancelled = false;
    void getInnertube().then((innertube) => {
      if (!isCancelled) {
        setInnertube(innertube);
      }
    });
    return () => {
      isCancelled = true;
    };
  }, []);

  return { innertube };
}

async function fetchFn(input: string | Request | RequestInfo | URL, init?: RequestInit) {
  const url = typeof input === 'string' ? new URL(input) : input instanceof URL ? input : new URL(input.url);
  url.host = 'innertube.proxy2.aioo.ooo';
  return await fetch(new Request(url, input instanceof Request ? input : undefined), init);
}

export default useInnertube;
