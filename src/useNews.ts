import { useState, useEffect } from 'react';

export const endpoint = 'https://dashboard-laia.vercel.app/api/noticias';
export type StoryData = {
  id: string; revision: string; date: string; title: string; summary: string;
  category: string; byline: string; credit: string; alt: string; source: string; sourceUrl: string;
};

export async function request(query: string) {
  const response = await fetch(endpoint + query, {credentials:'omit', signal:AbortSignal.timeout(9000)});
  if (!response.ok) throw Error('Blog indisponível');
  return response.json();
}

export function useNews() {
  const [feed,setFeed] = useState<StoryData[] | null>(null);
  useEffect(() => {
    let stopped = false, busy = false;
    let version: string | null | undefined;
    async function refresh() {
      if (document.hidden || busy) return;
      busy = true;
      try {
        const latest = await request('?version=1');
        if (stopped || latest === version) return;
        const list = await request(latest ? '?v=' + encodeURIComponent(latest) : '');
        if (stopped || !Array.isArray(list)) return;
        setFeed(list);
        version = latest;
      } catch {
        if (!stopped) setFeed(previous => previous ?? []);
      } finally { busy = false; }
    }
    void refresh();
    const timer = window.setInterval(refresh,15000);
    document.addEventListener('visibilitychange',refresh);
    window.addEventListener('focus',refresh);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange',refresh);
      window.removeEventListener('focus',refresh);
    };
  },[]);
  return feed;
}

