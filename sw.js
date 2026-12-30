/*
 * Works in the background. Shows notifications while māshī is closed, and keeps a
 * copy of the app so it still opens without a signal.
 */
const HOME = new URL('./', self.location.href);
const SHELF = 'mashi-1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

/* Notifications. New iPhones show these by themselves and never get here. */

self.addEventListener('push', (e) => {
  let n = {};
  let waiting = 0;
  try {
    ({ notification: n, app_badge: waiting = 0 } = e.data.json());
  } catch {
    // Show something anyway. A phone stops delivering to apps that stay quiet.
  }
  const options = { body: n.body ?? 'Something is waiting for you.', tag: n.tag, renotify: !!n.tag, icon: new URL('icon-192.png', HOME).href, data: { to: n.navigate ?? HOME.href } };
  // Not every phone puts a number on the icon.
  const badge = waiting ? self.navigator.setAppBadge?.(waiting)?.catch(() => {}) : undefined;
  e.waitUntil(Promise.all([self.registration.showNotification(n.title ?? 'māshī', options), badge]));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const to = e.notification.data?.to ?? HOME.href;
  e.waitUntil(
    (async () => {
      const [open] = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).filter((c) => c.url.startsWith(HOME.href));
      if (!open) return self.clients.openWindow(to);
      open.postMessage({ go: new URL(to).searchParams.get('go') ?? '' });
      return open.focus();
    })(),
  );
});

/* Opening without a signal */

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || !url.href.startsWith(HOME.href)) return;
  if (e.request.mode === 'navigate') e.respondWith(page(e.request));
  // Names with a fingerprint never change what's inside, so the copy is always right.
  else if (/[.-][0-9a-f]{32}\./.test(url.pathname)) e.respondWith(file(e.request));
});

/** The newest version if it answers in time. The last one if it doesn't, or if what answers isn't māshī. */
async function page(request) {
  const shelf = await caches.open(SHELF);
  // Always ask GitHub. Otherwise a phone can keep showing its own copy for ten minutes after an update.
  const fresh = fetch(request.url, { cache: 'no-cache' });
  try {
    const got = await Promise.race([fresh, new Promise((_, no) => setTimeout(no, 4000))]);
    // Links straight to a bet come back as a 404 that is still the app. Anything else is GitHub having a moment.
    if (!(await got.clone().text()).includes('id="root"')) return (await shelf.match(HOME.href)) ?? got;
    if (got.ok) await stock(shelf, got.clone());
    return got;
  } catch {
    return (await shelf.match(HOME.href)) ?? fresh;
  }
}

/** Every page is the same file, so one copy covers them all. Lets go of the version before. */
async function stock(shelf, got) {
  const html = await got.clone().text();
  if (!html.includes('id="root"')) return;
  await shelf.put(HOME.href, got);
  for (const old of await shelf.keys()) {
    const name = old.url.match(/entry-[0-9a-f]+\.js$/)?.[0];
    if (name && !html.includes(name)) await shelf.delete(old);
  }
}

async function file(request) {
  const shelf = await caches.open(SHELF);
  const had = await shelf.match(request);
  if (had) return had;
  const got = await fetch(request);
  if (got.ok) await shelf.put(request, got.clone());
  return got;
}
