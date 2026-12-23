// 홈 화면 설치(PWA)용 서비스 워커.
// 같은 출처의 GET만 다룬다: 늘 네트워크를 먼저 쓰고(새 배포가 바로 보이게), 오프라인이면 마지막으로 받은 사본을 돌려준다.
// 관리 서버 API·글꼴 CDN 같은 다른 출처 요청은 건드리지 않는다.
const CACHE = 'portfolio-v1'

self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone()
          void caches.open(CACHE).then((cache) => cache.put(request, copy))
        }
        return response
      })
      .catch(() =>
        caches
          .match(request)
          .then((hit) => hit ?? (request.mode === 'navigate' ? caches.match('/') : undefined))
          .then((hit) => hit ?? Response.error()),
      ),
  )
})
