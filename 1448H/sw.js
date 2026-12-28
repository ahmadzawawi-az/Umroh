/* Letakkan satu folder dengan file HTML dashboard. Menyimpan halaman agar terbuka tanpa internet. */
const NAMA = 'umroh-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  // Hanya halaman dashboard sendiri. Data dari Google dan halaman lain tidak disentuh.
  if (e.request.method !== 'GET' || e.request.mode !== 'navigate') return;
  const kunci = e.request.url.split(/[?#]/)[0];
  e.respondWith((async () => {
    const cache = await caches.open(NAMA);
    const batal = new AbortController();
    const simpanan = await cache.match(kunci);
    // Sinyal lemah: setelah 5 detik pakai salinan tersimpan.
    const timer = simpanan && setTimeout(() => batal.abort(), 5000);
    try {
      const res = await fetch(e.request.url, { signal: batal.signal, cache: 'no-cache' });
      const teks = res.clone();
      if (res.ok && (await teks.text()).includes('id="layarJamaah"')) await cache.put(kunci, res.clone());
      return res;
    } catch (err) {
      if (simpanan) return simpanan;
      throw err;
    } finally {
      clearTimeout(timer);
    }
  })());
});
