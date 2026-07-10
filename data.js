/**
 * data.js
 * Sumber data astronomi (nilai riil) + konstanta skala visualisasi.
 * Skala TIDAK 1:1 (jika 1:1, Matahari akan menelan seluruh layar dan
 * Neptunus akan berjarak puluhan ribu unit) — ini praktik standar
 * pada semua visualisasi tata surya interaktif (termasuk NASA Eyes).
 */

export const SCALE = {
  RADIUS: 1 / 2600,      // km -> unit scene, dipakai untuk planet
  DISTANCE: 0.24,        // juta km -> unit scene (jarak orbit)
  MOON_DISTANCE: 1.0,    // faktor jarak bulan dari planet induk
  TIME_UNIT_DAYS: 1,     // pada speed x1 : 1 detik nyata = 1 hari simulasi
};

export const SUN = {
  id: 'sun',
  isSun: true,
  name: 'Matahari',
  nameEn: 'Sun',
  radiusKm: 696000,
  visualRadius: 22, // dikompres agar tak menabrak orbit Merkurius
  rotationDays: 27,
  temp: '5.505 °C (permukaan)',
  type: 'Bintang deret utama tipe-G',
  massEarth: 333000,
  info: 'Bintang deret utama tipe-G di pusat Tata Surya, sumber cahaya dan gravitasi bagi seluruh planet. Menyumbang 99,8% massa total Tata Surya.',
  facts: [
    'Cahayanya butuh sekitar 8 menit 20 detik untuk sampai ke Bumi.',
    'Suhu inti mencapai sekitar 15 juta °C.',
    'Sekitar 1,3 juta planet seukuran Bumi bisa muat di dalam Matahari.',
  ],
};

export const PLANETS = [
  {
    id: 'mercury',
    name: 'Merkurius', nameEn: 'Mercury',
    color: 0x9c9287, texClass: 'rocky-cratered',
    diameterKm: 4879, radiusKm: 2439.7,
    massEarth: 0.055, gravity: 3.7, volumeEarth: 0.056,
    distanceMkm: 57.9, distanceAU: 0.39,
    rotationHours: 1407.6, orbitalDays: 88.0, orbitalVelocityKms: 47.4,
    moons: 0, type: 'Planet Kebumian (terestrial)',
    tempAvg: '167 °C (siang -173 s/d 427°C)',
    atmosphere: 'Nyaris tidak ada (eksosfer tipis: O, Na, H, He)',
    composition: 'Inti besi besar, mantel & kerak silikat',
    discoverer: 'Dikenal sejak zaman kuno',
    axialTilt: 0.03,
    facts: [
      'Satu hari di Merkurius (matahari terbit ke terbit) = 176 hari Bumi.',
      'Planet terdekat Matahari, tapi bukan yang terpanas (kalah dari Venus).',
      'Permukaannya penuh kawah mirip Bulan.',
    ],
  },
  {
    id: 'venus',
    name: 'Venus', nameEn: 'Venus',
    color: 0xd9b892, texClass: 'cloudy-yellow',
    diameterKm: 12104, radiusKm: 6051.8,
    massEarth: 0.815, gravity: 8.87, volumeEarth: 0.857,
    distanceMkm: 108.2, distanceAU: 0.72,
    rotationHours: -5832.5, orbitalDays: 224.7, orbitalVelocityKms: 35.0,
    moons: 0, type: 'Planet Kebumian (terestrial)',
    tempAvg: '464 °C',
    atmosphere: '96,5% CO2, tebal & beracun, efek rumah kaca ekstrem',
    composition: 'Inti besi, mantel & kerak silikat',
    discoverer: 'Dikenal sejak zaman kuno',
    axialTilt: 177.4,
    facts: [
      'Berotasi terbalik (retrograde) — Matahari terbit dari barat.',
      'Planet terpanas di Tata Surya karena efek rumah kaca.',
      'Satu hari di Venus lebih lama dari satu tahunnya.',
    ],
  },
  {
    id: 'earth',
    name: 'Bumi', nameEn: 'Earth',
    color: 0x2b6cff, texClass: 'earth',
    diameterKm: 12742, radiusKm: 6371,
    massEarth: 1, gravity: 9.81, volumeEarth: 1,
    distanceMkm: 149.6, distanceAU: 1.0,
    rotationHours: 23.93, orbitalDays: 365.25, orbitalVelocityKms: 29.8,
    moons: 1, type: 'Planet Kebumian (terestrial)',
    tempAvg: '15 °C',
    atmosphere: '78% N2, 21% O2, 1% lainnya',
    composition: 'Inti besi-nikel, mantel silikat, kerak & samudra',
    discoverer: '—',
    axialTilt: 23.44,
    facts: [
      'Satu-satunya planet yang diketahui memiliki kehidupan.',
      '71% permukaannya tertutup air.',
      'Memiliki medan magnet pelindung dari radiasi Matahari.',
    ],
  },
  {
    id: 'mars',
    name: 'Mars', nameEn: 'Mars',
    color: 0xc1440e, texClass: 'rocky-red',
    diameterKm: 6779, radiusKm: 3389.5,
    massEarth: 0.107, gravity: 3.71, volumeEarth: 0.151,
    distanceMkm: 227.9, distanceAU: 1.52,
    rotationHours: 24.62, orbitalDays: 687.0, orbitalVelocityKms: 24.1,
    moons: 2, type: 'Planet Kebumian (terestrial)',
    tempAvg: '-65 °C',
    atmosphere: '95% CO2, tipis (0,6% tekanan Bumi)',
    composition: 'Inti besi-sulfur, kaya besi oksida (karat)',
    discoverer: 'Dikenal sejak zaman kuno',
    axialTilt: 25.19,
    facts: [
      'Dijuluki "Planet Merah" karena oksida besi di permukaannya.',
      'Memiliki gunung tertinggi di Tata Surya, Olympus Mons.',
      'Punya 2 bulan kecil tak beraturan: Phobos & Deimos.',
    ],
  },
  {
    id: 'jupiter',
    name: 'Jupiter', nameEn: 'Jupiter',
    color: 0xd8a47a, texClass: 'gas-bands',
    diameterKm: 139820, radiusKm: 69911,
    massEarth: 317.8, gravity: 24.79, volumeEarth: 1321,
    distanceMkm: 778.5, distanceAU: 5.2,
    rotationHours: 9.93, orbitalDays: 4331, orbitalVelocityKms: 13.1,
    moons: 95, type: 'Raksasa Gas',
    tempAvg: '-110 °C',
    atmosphere: '90% H2, 10% He, jejak metana & amonia',
    composition: 'Inti kecil padat, selubung hidrogen metalik & gas',
    discoverer: 'Dikenal sejak zaman kuno',
    axialTilt: 3.13,
    facts: [
      'Planet terbesar di Tata Surya — muat 1.300 Bumi di dalamnya.',
      'Bintik Merah Besar adalah badai raksasa berusia ratusan tahun.',
      'Memiliki cincin tipis yang nyaris tak terlihat.',
    ],
  },
  {
    id: 'saturn',
    name: 'Saturnus', nameEn: 'Saturn',
    color: 0xead6a8, texClass: 'gas-pale',
    diameterKm: 116460, radiusKm: 58232,
    massEarth: 95.2, gravity: 10.44, volumeEarth: 764,
    distanceMkm: 1434, distanceAU: 9.58,
    rotationHours: 10.7, orbitalDays: 10747, orbitalVelocityKms: 9.7,
    moons: 146, type: 'Raksasa Gas',
    tempAvg: '-140 °C',
    atmosphere: '96% H2, 3% He, jejak metana',
    composition: 'Inti batuan-es, selubung hidrogen',
    discoverer: 'Dikenal sejak zaman kuno',
    axialTilt: 26.73,
    hasRing: true,
    facts: [
      'Massa jenisnya lebih rendah dari air — bisa mengapung jika ada kolam raksasa.',
      'Sistem cincinnya tersusun dari miliaran partikel es & batu.',
      'Memiliki bulan Titan dengan atmosfer tebal dan danau metana.',
    ],
  },
  {
    id: 'uranus',
    name: 'Uranus', nameEn: 'Uranus',
    color: 0x9fe3e8, texClass: 'ice-cyan',
    diameterKm: 50724, radiusKm: 25362,
    massEarth: 14.5, gravity: 8.69, volumeEarth: 63.1,
    distanceMkm: 2871, distanceAU: 19.2,
    rotationHours: -17.24, orbitalDays: 30589, orbitalVelocityKms: 6.8,
    moons: 28, type: 'Raksasa Es',
    tempAvg: '-195 °C',
    atmosphere: '83% H2, 15% He, 2% metana (pemberi warna biru-hijau)',
    composition: 'Mantel es air, amonia, metana di sekeliling inti batuan',
    discoverer: 'William Herschel (1781)',
    axialTilt: 97.77,
    hasRing: true,
    facts: [
      'Berputar "menyamping" dengan kemiringan sumbu hampir 98°.',
      'Planet pertama yang ditemukan lewat teleskop, bukan mata telanjang.',
      'Memiliki sistem cincin tipis vertikal karena rotasinya yang unik.',
    ],
  },
  {
    id: 'neptune',
    name: 'Neptunus', nameEn: 'Neptune',
    color: 0x3f5efb, texClass: 'ice-blue',
    diameterKm: 49244, radiusKm: 24622,
    massEarth: 17.1, gravity: 11.15, volumeEarth: 57.7,
    distanceMkm: 4495, distanceAU: 30.05,
    rotationHours: 16.11, orbitalDays: 59800, orbitalVelocityKms: 5.4,
    moons: 16, type: 'Raksasa Es',
    tempAvg: '-200 °C',
    atmosphere: '80% H2, 19% He, 1% metana',
    composition: 'Mantel es air, amonia, metana di sekeliling inti batuan',
    discoverer: 'Johann Galle (1846), diprediksi lewat matematika oleh Le Verrier',
    axialTilt: 28.32,
    facts: [
      'Planet dengan angin terkencang di Tata Surya, hingga 2.100 km/jam.',
      'Ditemukan lewat perhitungan matematis sebelum diamati langsung.',
      'Bulan terbesarnya, Triton, mengorbit terbalik (retrograde).',
    ],
  },
];

export const MOONS = {
  earth: [
    { name: 'Bulan', nameEn: 'Moon', radiusKm: 1737, distanceFactor: 2.4, orbitalDays: 27.3, color: 0xbbbbbb },
  ],
  mars: [
    { name: 'Phobos', radiusKm: 11, distanceFactor: 1.8, orbitalDays: 0.32, color: 0x8a7a6a },
    { name: 'Deimos', radiusKm: 6, distanceFactor: 2.6, orbitalDays: 1.26, color: 0x9a8a7a },
  ],
  jupiter: [
    { name: 'Io', radiusKm: 1821, distanceFactor: 2.2, orbitalDays: 1.77, color: 0xe8d97a },
    { name: 'Europa', radiusKm: 1560, distanceFactor: 2.8, orbitalDays: 3.55, color: 0xd8c8b0 },
    { name: 'Ganymede', radiusKm: 2634, distanceFactor: 3.5, orbitalDays: 7.15, color: 0x9a8f7f },
    { name: 'Callisto', radiusKm: 2410, distanceFactor: 4.3, orbitalDays: 16.7, color: 0x6a5f55 },
  ],
  saturn: [
    { name: 'Titan', radiusKm: 2575, distanceFactor: 3.6, orbitalDays: 15.9, color: 0xe0b878 },
    { name: 'Rhea', radiusKm: 764, distanceFactor: 2.6, orbitalDays: 4.5, color: 0xc8c8c8 },
    { name: 'Enceladus', radiusKm: 252, distanceFactor: 2.1, orbitalDays: 1.4, color: 0xffffff },
  ],
  uranus: [
    { name: 'Titania', radiusKm: 788, distanceFactor: 2.6, orbitalDays: 8.7, color: 0xa8a8b0 },
    { name: 'Oberon', radiusKm: 761, distanceFactor: 3.3, orbitalDays: 13.5, color: 0x9a9aa2 },
  ],
  neptune: [
    { name: 'Triton', radiusKm: 1353, distanceFactor: 2.6, orbitalDays: -5.88, color: 0xb8c8d8 },
  ],
  mercury: [],
  venus: [],
};

export const DISCOVERY_TIMELINE = [
  { year: '~kuno', text: 'Merkurius, Venus, Mars, Jupiter, Saturnus diketahui dengan mata telanjang.' },
  { year: '1610', text: 'Galileo Galilei menemukan 4 bulan terbesar Jupiter lewat teleskop.' },
  { year: '1655', text: 'Christiaan Huygens menemukan Titan, bulan Saturnus.' },
  { year: '1781', text: 'William Herschel menemukan Uranus.' },
  { year: '1846', text: 'Johann Galle menemukan Neptunus berdasar prediksi matematis Le Verrier.' },
];
