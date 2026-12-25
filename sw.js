// 오프라인용 서비스 워커 (자동 생성) — 인터넷이 되면 새 버전을 받고, 안 되면 저장본으로 실행
const CACHE = "srm-cbt-2a1767b93cf4";
const FILES = ["./", "index.html", "data.z.enc", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const cached = () => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("index.html"));
  const net = fetch(e.request, { cache: "no-cache" }).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  });
  // 신호가 약하면 4초 뒤 저장본으로 먼저 열기 (새 버전은 뒤에서 계속 받아 다음 실행에 반영)
  const slow = new Promise(res => setTimeout(() => caches.match(e.request, { ignoreSearch: true }).then(r => r && res(r)), 4000));
  e.respondWith(Promise.race([net.catch(cached), slow]));
});
