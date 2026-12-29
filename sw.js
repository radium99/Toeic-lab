/* ============ TOEIC LAB — service worker (오프라인 앱 셸) ============
   · https 또는 localhost 에서만 등록됩니다. (file:// 로 열면 등록하지 않음)
   · 앱 셸(HTML·CSS·JS·아이콘)은 설치 시 미리 캐시하고, 데이터 파일(data-*.js)은
     처음 불러올 때 캐시에 담아 두었다가 오프라인에서도 그대로 씁니다.
   · 새 버전을 배포할 때는 index.html·앱 파일과 함께 아래 CACHE_VERSION(=APP_VERSION)을 올리세요.
     이전 버전 캐시는 새 서비스 워커가 활성화될 때 자동으로 지워집니다. */
'use strict';

const CACHE_VERSION = '3.2';
const CACHE_PREFIX = 'toeic-lab-';
const CACHE_NAME = CACHE_PREFIX + 'v' + CACHE_VERSION;
const CORE_ASSETS = [
  './index.html',
  './styles.css',
  './data-loader.js',
  './app-core.js',
  './ui-home.js',
  './ui-quiz.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png',
  // 기본 내장 데이터 (없으면 설치는 실패하므로 반드시 포함)
  './data-words.js',
  './data-words2.js',
  './data-words3.js',
  './data-words4.js',
  './data-words5.js',
  './data-part5.js'
];
/* data-loader.js와 같은 범위의 추가 데이터 파일 후보. 없는 파일은 조용히 건너뜁니다.
   (처음 설치할 때 실제로 있는 파일만 골라 캐시에 담아 두므로 첫 방문 직후에도 오프라인이 됩니다.) */
const OPTIONAL_DATA_ASSETS = [];
for (let n = 6; n <= 99; n++) OPTIONAL_DATA_ASSETS.push('./data-words' + n + '.js');
for (let n = 1; n <= 30; n++) OPTIONAL_DATA_ASSETS.push('./data-part5-' + n + '.js');

function cacheOptionalData(cache) {
  return Promise.all(OPTIONAL_DATA_ASSETS.map((url) =>
    fetch(new Request(url, { cache: 'reload' }))
      .then((response) => (response && response.ok ? cache.put(url, response) : null))
      .catch(() => null)
  ));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.all([
        cache.addAll(CORE_ASSETS.map((url) => new Request(url, { cache: 'reload' }))),
        cacheOptionalData(cache)
      ]))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.indexOf(CACHE_PREFIX) === 0 && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

function cacheResponse(request, response) {
  if (!response) return;
  const cacheable = response.ok || response.type === 'opaque';
  if (!cacheable) return;
  const copy = response.clone();
  caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // 외부 글꼴 CDN 등: 한 번 받아 둔 파일은 오프라인에서도 재사용하고, 없으면 네트워크로 받습니다.
  if (url.origin !== self.location.origin) {
    event.respondWith(
      caches.match(request).then((hit) => {
        if (hit) return hit;
        return fetch(request).then((response) => {
          cacheResponse(request, response);
          return response;
        });
      })
    );
    return;
  }

  // 페이지 이동: 온라인일 때는 최신 index.html을 먼저 받고, 오프라인일 때는 캐시로 엽니다.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy)).catch(() => {});
          }
          return response;
        })
        .catch(() => caches.match('./index.html').then((hit) => hit || caches.match('./')))
    );
    return;
  }

  // 같은 주소의 앱 파일·데이터 파일: 캐시 우선, 없으면 네트워크에서 받아 캐시에 저장.
  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(request).then((response) => {
        cacheResponse(request, response);
        return response;
      });
    })
  );
});
