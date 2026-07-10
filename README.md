# Solaris — Simulasi Tata Surya 3D

## Cara menjalankan
File ini pakai ES Modules, jadi **tidak bisa dibuka langsung** dengan cara klik dua kali `index.html` (browser akan memblokir modul karena kebijakan CORS pada protokol `file://`). Jalankan lewat server lokal, contoh:

```bash
# opsi 1 — Python (biasanya sudah terpasang)
cd solar-system
python3 -m http.server 8080

# opsi 2 — Node
npx serve .
```

Lalu buka `http://localhost:8080` di browser.

## Struktur proyek
```
index.html          struktur halaman + loading screen + panel UI
style.css            tema glassmorphism, responsif
js/
  main.js            entry point, animation loop, interaksi, easter egg
  data.js             data astronomi asli (8 planet + Matahari + bulan)
  scene.js            renderer, starfield, nebula
  lighting.js         tata cahaya
  planets.js          pembuatan Matahari, planet, cincin, atmosfer, orbit
  satellites.js       sistem bulan/satelit
  asteroid.js         sabuk asteroid (InstancedMesh)
  camera.js           OrbitControls + transisi kamera sinematik
  timeline.js         jam simulasi & kontrol kecepatan
  audio.js            musik ambient & SFX (disintesis via Web Audio API)
  settings.js         state pengaturan terpusat
  ui.js               semua panel & HUD
  utils.js            helper + generator tekstur prosedural
```

## Catatan teknis
- **Tekstur planet dibuat prosedural** (canvas → GPU texture), bukan file gambar eksternal — supaya proyek 100% jalan offline tanpa risiko broken image/CORS. Ganti isi `generatePlanetTexture()` di `utils.js` kalau nanti mau pakai foto NASA asli.
- Skala ukuran & jarak planet dikompres (tidak 1:1) supaya nyaman dijelajahi — lihat komentar di `data.js`.
- Easter egg: Konami Code (↑↑↓↓←→←→BA), ketik `NASA`, `BLACKHOLE`, `BRAJA`, atau klik Matahari 10×.
