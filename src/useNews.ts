import { useState, useEffect } from 'react';

export const endpoint = 'https://dashboard-laia.vercel.app/api/noticias';
export type StoryData = {
  id: string; revision: string; date: string; title: string; summary: string;
  category: string; byline: string; credit: string; alt: string; source: string; sourceUrl: string;
};

// Keep the client schema limited to the public news contract.
export function publicStory(value: unknown): StoryData | null {
  if (!value || typeof value !== 'object') return null;
  const story = value as Record<string, unknown>;
  const fields = ['id','revision','date','title','summary','category','byline','credit','alt','source','sourceUrl'] as const;
  const safe = {} as StoryData;
  for (const field of fields) {
    const text = story[field];
    if (typeof text !== 'string' || text.length > 600) return null;
    safe[field] = text;
  }
  if (!/^[0-9a-f-]{36}$/i.test(safe.id) || !/^[a-z0-9-]{1,64}$/i.test(safe.revision)) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(safe.date) || !Number.isFinite(Date.parse(safe.date))) return null;
  if (safe.sourceUrl) {
    try {
      const url = new URL(safe.sourceUrl);
      safe.sourceUrl = url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
    } catch { safe.sourceUrl = ''; }
  }
  return safe;
}

export async function request(query: string) {
  const response = await fetch(endpoint + query, {credentials:'omit', redirect:'error', referrerPolicy:'no-referrer', signal:AbortSignal.timeout(9000)});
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
        setFeed(list.map(publicStory).filter((item): item is StoryData => item !== null));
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

