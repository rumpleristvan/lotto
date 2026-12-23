import { describe as suite, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const ROOT = 'https://example.test/lotto/';
const HTML = '<script type="module" src="/lotto/assets/index-abc.js"></script><link rel="stylesheet" href="/lotto/assets/index-abc.css">';

/** Runs public/sw.js with an in-memory cache storage and a replaceable network. */
function worker(existing: string[] = []) {
  const abs = (r: string | { url: string }) => new URL(typeof r === 'string' ? r : r.url, ROOT).href;
  const store = new Map<string, Map<string, Response>>(existing.map(n => [n, new Map()]));
  const net = { reply: (url: string): Response => new Response(url.endsWith('.html') || url === ROOT ? HTML : 'file') };
  const fetch = async (r: string | { url: string }) => net.reply(abs(r));
  const open = async (name: string) => {
    if (!store.has(name)) store.set(name, new Map());
    const m = store.get(name)!;
    return {
      match: async (r: string | { url: string }, o?: { ignoreVary?: boolean }) => {
        const hit = m.get(abs(r));
        // as in a browser: the page's request has an Origin header, the precached one had none
        return hit?.headers.get('vary') === 'Origin' && !o?.ignoreVary ? undefined : hit?.clone();
      },
      put: async (r: string | { url: string }, res: Response) => { m.set(abs(r), res); },
      addAll: async (rs: { url: string }[]) => { for (const r of rs) m.set(abs(r), await fetch(r)); },
    };
  };
  const handlers: Record<string, (e: unknown) => void> = {};
  const self = {
    addEventListener: (t: string, f: (e: unknown) => void) => { handlers[t] = f; },
    skipWaiting: async () => {}, clients: { claim: async () => {} }, location: new URL('sw.js', ROOT),
  };
  class Req { url: string; constructor(u: string) { this.url = abs(u); } }
  runInNewContext(readFileSync('public/sw.js', 'utf8'), {
    self, fetch, URL, Response, Request: Req,
    caches: { open, keys: async () => [...store.keys()], delete: async (n: string) => store.delete(n) },
  });
  const life = async (type: string) => { let p: unknown; handlers[type]({ waitUntil: (x: unknown) => { p = x; } }); await p; };
  const get = async (path: string, mode = 'navigate') => {
    let p: unknown;
    handlers.fetch({ request: { url: abs(path), method: 'GET', mode }, respondWith: (x: unknown) => { p = x; } });
    return (await p) as Response;
  };
  return { store, net, life, get };
}
const offline = () => { throw new TypeError('offline'); };

suite('service worker', () => {
  it('works offline right after the first visit', async () => {
    const w = worker();
    await w.life('install');
    w.net.reply = offline;
    expect(await (await w.get('./')).text()).toBe(HTML);
    expect(await (await w.get('assets/index-abc.js', 'cors')).text()).toBe('file');
    expect(await (await w.get('assets/index-abc.css', 'cors')).text()).toBe('file');
  });
  it('finds the precached assets when the server sends Vary: Origin', async () => {
    const w = worker();
    w.net.reply = url => new Response(url.endsWith('.html') ? HTML : 'file', { headers: { vary: 'Origin' } });
    await w.life('install');
    w.net.reply = offline;
    expect(await (await w.get('./')).text()).toBe(HTML);
    expect(await (await w.get('assets/index-abc.js', 'cors')).text()).toBe('file');
  });
  it('deletes only its own old caches', async () => {
    const w = worker(['lotto-v3', 'watch-fit-v5', 'swim-fit-merger-v5', 'run-walk-run-v3']);
    await w.life('install');
    await w.life('activate');
    expect([...w.store.keys()].sort()).toEqual(['lotto-v4', 'run-walk-run-v3', 'swim-fit-merger-v5', 'watch-fit-v5']);
  });
  it('shows the cached app on a server error and never stores the error page', async () => {
    const w = worker();
    await w.life('install');
    w.net.reply = () => new Response('error', { status: 503 });
    expect(await (await w.get('./')).text()).toBe(HTML);
    w.net.reply = () => new Response('missing', { status: 404 });
    expect((await w.get('./')).status).toBe(404);
    w.net.reply = offline;
    expect(await (await w.get('./')).text()).toBe(HTML);
  });
});
