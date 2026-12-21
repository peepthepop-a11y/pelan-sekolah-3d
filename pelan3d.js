// =====================================================================
//  PELAN SEKOLAH 3D — SK TAMAN SRI PULAI
//  Semua data sekolah ada di bahagian DATA di bawah. Cikgu boleh tukar
//  nama bilik terus di sini (simpan fail, kemudian muat semula laman).
//  Kedudukan diukur dalam PIKSEL pada gambar pelan lantai (1283 x 713).
//  x = kiri ke kanan, y = atas ke bawah. Atas pelan = hadapan (jalan, utara).
// =====================================================================

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ------------------------- TETAPAN UMUM ------------------------------
const NAMA_SEKOLAH = 'SK Taman Sri Pulai';
const SKALA = 0.1;            // 1 piksel pelan = 0.1 unit 3D (lebih kurang 1 unit = 1 meter)
const PUSAT = [640, 360];     // titik tengah pelan (piksel) = titik tengah model 3D
const TINGGI_ARAS = 3.4;      // tinggi satu aras (unit 3D)
const LEBAR_KORIDOR = 25;     // lebar koridor (piksel pelan)
// Pandangan awal kamera: condong (darjah dari tanah), arah pilihan (darjah;
// 0 = dari jalan/hadapan, negatif = dari kiri pelan), pusinMaks = had carian sudut
const PANDANGAN = { condong: 50, arah: 55, pusinMaks: 70 };

// ------------------------- BLOK BERTINGKAT ---------------------------
// nama     : nama blok (dipapar pada papan nama)
// y        : [atas, bawah] jalur bilik dalam pelan (piksel)
// koridor  : -1 = koridor di sebelah atas pelan (utara), 1 = sebelah bawah
// tanda    : warna papan nama blok
// warna    : warna sebenar bangunan dari foto (dinding, tiang, bumbung,
//            tembok koridor ikut aras [aras1, aras2, aras3])
// sepanduk : tulisan pada tembok koridor (ikut aras), setiap cebisan [teks, warna]
// aras     : senarai bilik setiap aras, dari Aras 1 (bawah) ke atas.
//            Setiap bilik: [nama, x kiri, x kanan]
//            Pilihan: [nama, x0, x1, d0, d1] — d0..d1 = bahagian kedalaman
//            bilik (0 = tepi koridor, 1 = tepi belakang), untuk bilik yang
//            dibahagi dua (contoh pejabat).
//  • Bilik bernama "Tangga" dikira sebagai tangga, "Tandas" sebagai tandas.
//  • Bilik bernama "Laluan" ialah laluan lalu-lalang (tiada dinding).
//  • Kelas dua sesi ditulis "4 ADIL / 2 ADIL" (satu bilik, dua kelas).
const BLOK = [
  {
    nama: 'Blok A', y: [150, 230], koridor: -1, tanda: '#1565C0',
    warna: { dinding: '#F4B860', tiang: '#D9776A', bumbung: '#6FA0C4',
             tembok: ['#F4B860', '#C9D1DB', '#F2A43A'] },
    sepanduk: {
      2: [['MURID CERIA ', '#D32F2F'], ['GURU BAHAGIA ', '#1A237E'], ['SEKOLAH BITARA ', '#1A237E'], ['NEGARA SEJAHTERA', '#4FA3E0']],
      3: [['SK TAMAN SRI PULAI    19 ★ 84', '#1A237E']],
    },
    aras: [
      [ // Aras 1
        ['Tandas', 428, 462], ['Tangga', 462, 497],
        ['Bilik Rawatan / Bilik Isolasi', 497, 600], ['Bilik SPBT', 600, 704],
        ['GPK 1', 704, 733, 0, .5], ['Pejabat', 733, 880, 0, .5], ['PKP', 880, 909, 0, .5],
        ['Bilik GB', 704, 765, .5, 1], ['Bilik HEM', 765, 805, .5, 1], ['Bilik KK', 805, 845, .5, 1], ['Bilik Cetak', 845, 909, .5, 1],
        ['Laluan', 909, 940], ['Stor', 940, 975],
      ],
      [ // Aras 2
        ['Tandas', 428, 462], ['Tangga', 462, 497],
        ['Bilik Diskusi Hj Azmi Sujak', 497, 600], ['Bilik Guru', 600, 807], ['6 ADAB / 1 ADAB', 807, 909],
        ['Laluan', 909, 940], ['Bilik Seni', 940, 975],
      ],
      [ // Aras 3
        ['Tandas', 428, 462], ['Tangga', 462, 497],
        ['4 ADIL / 2 ADIL', 497, 600], ['4 AFDAL / 2 AFDAL', 600, 704], ['4 AKRAB / 2 AKRAB', 704, 807], ['4 AKTIF / 2 AKTIF', 807, 909],
        ['Laluan', 909, 940], ['Bilik BBM', 940, 975],
      ],
    ],
  },
  {
    nama: 'Blok B', y: [305, 385], koridor: -1, tanda: '#EF6C00',
    // Tangga di luar jalur bilik (bersambung ke koridor), ada di setiap aras:
    // [nama, x0, y0, x1, y1] — tangga kedua di hujung dekat kantin (disahkan guru)
    tanggaLuar: [['Tangga 2 (hujung kantin)', 1146, 254, 1180, 280]],
    warna: { dinding: '#F5C76A', tiang: '#E08C7A', bumbung: '#7AAAD0',
             tembok: ['#F5C76A', '#F5C76A', '#F5C76A'] },
    aras: [
      [ // Aras 1
        ['Tandas', 600, 635], ['Tangga', 635, 668],
        ['Kedai Buku', 668, 705], ['Kelas Pendidikan Khas', 705, 875], ['Bilik Fail', 875, 909],
        ['Laluan', 909, 940],
        ['Dewan Dr Hassanan', 940, 1035], ['4 AMAN / 2 AMAN', 1035, 1120], ['6 AMAN / 1 AMAN', 1120, 1205],
      ],
      [ // Aras 2
        ['Tandas', 600, 635], ['Tangga', 635, 668],
        ['Bilik Pemulihan', 668, 775], ['Bilik T6', 775, 806], ['6 ADIL / 1 ADIL', 806, 909],
        ['Laluan', 909, 940],
        ['6 AFDAL / 1 AFDAL', 940, 1035], ['6 AKRAB / 1 AKRAB', 1035, 1120], ['6 AKTIF / 1 AKTIF', 1120, 1205],
      ],
      [ // Aras 3
        ['Tandas', 600, 635], ['Tangga', 635, 668],
        ['Musalla At-Taqwa', 668, 806], ['5 AFDAL / 3 AFDAL', 806, 909],
        ['Laluan', 909, 940],
        ['Bilik Peperiksaan', 940, 1035], ['5 ADIL / 3 ADIL', 1035, 1120], ['5 ADAB / 3 ADAB', 1120, 1205],
      ],
    ],
  },
  {
    nama: 'Blok C', y: [460, 540], koridor: -1, tanda: '#2E7D32',
    tanggaLuar: [['Tangga 2 (dekat Laluan)', 875, 402, 907, 435]], // petak oren di antara Blok B dan C (disahkan guru)
    warna: { dinding: '#F6C9B6', tiang: '#E58F86', bumbung: '#6FA0C4',
             tembok: ['#F6C9B6', '#F2AE9E', '#F2AE9E'] },
    aras: [
      [ // Aras 1
        ['Tandas', 395, 428], ['Tangga', 428, 462],
        ['Bengkel Kemahiran Hidup', 462, 633], ['Prasekolah A', 633, 807], ['Kelas P. Khas', 807, 875], ['Bilik Kaunseling', 875, 978],
      ],
      [ // Aras 2
        ['Tandas', 395, 428], ['Tangga', 428, 462],
        ['Bilik TVPSS', 462, 565], ['Stor', 565, 600], ['Perpustakaan Citra Ilmu', 600, 875], ['4 ADAB / 2 ADAB', 875, 978],
      ],
      [ // Aras 3
        ['Tandas', 395, 428], ['Tangga', 428, 462],
        ['Stor', 462, 497], ['Stor', 497, 532], ['Makmal Sains', 532, 668],
        ['5 AMAN / 3 AMAN', 668, 772], ['5 AKTIF / 3 AKTIF', 772, 875], ['5 AKRAB / 3 AKRAB', 875, 978],
      ],
    ],
  },
  {
    // Blok K: blok menegak (bilik tersusun dari atas ke bawah pelan).
    // Untuk blok menegak: x = [kiri, kanan] jalur bilik; bilik ditulis [nama, y atas, y bawah];
    // koridor -1 = sebelah kiri (barat), 1 = sebelah kanan (timur).
    nama: 'Blok K', menegak: true, x: [290, 337], koridor: 1, tanda: '#6A1B9A',
    warna: { dinding: '#F5C76A', tiang: '#E08C7A', bumbung: '#6FA0C4', tembok: ['#F5C76A'] },
    aras: [
      [ // Aras 1 (satu tingkat — 3 bilik darjah; nama kelas belum diberi)
        ['Bilik Darjah K1', 228, 290], ['Bilik Darjah K2', 290, 353], ['Bilik Darjah K3', 353, 415],
      ],
    ],
  },
];

// ------------------------- JEJANTAS ----------------------------------
// Jambatan/laluan antara blok: x0, x1, y0, y1 (piksel), aras yang ada sambungan.
const JEJANTAS = [
  { nama: 'Laluan Blok A – Blok B', x0: 909, x1: 940, y0: 230, y1: 280, aras: [1, 2, 3] },
  { nama: 'Laluan Blok B – Blok C', x0: 909, x1: 940, y0: 385, y1: 435, aras: [1, 2, 3] },
];

// ------------------------- BANGUNAN & KAWASAN LAIN ---------------------
// [nama, x0, y0, x1, y1, tinggi, warna dinding, warna bumbung, jenis, blok]
// jenis: 'bangunan' (bumbung pelana), 'dewan' (bumbung limas), 'pondok'
//        (tiang + bumbung, tanpa dinding), 'laluan' (laluan berbumbung),
//        'pentas' (pentas + tiang bendera), 'kawasan' (lantai sahaja),
//        'padang' (rumput), 'hitam' (blok yang tiada maklumat dalam pelan)
const LAIN = [
  ['Padang Serbaguna',            15, 110, 280, 430, 0, '#6DB35A', null, 'padang'],
  ['Tempat Letak Kereta',        432,  42, 935, 118, 0, '#70767C', null, 'kawasan'],
  ['Ruang Menunggu A',           600, 232, 905, 268, 2.8, '#cccccc', '#4F86BF', 'laluan'],
  ['Ruang Menunggu B',           945, 232, 1143, 285, 2.8, '#cccccc', '#4F86BF', 'laluan'],
  ['Pondok Jaga',                323,  42, 395,  72, 3.0, '#F3E3C3', '#C0504D', 'bangunan', 'F'],
  ['Stesen Bacaan Suhu',         293,  80, 388, 112, 2.6, '#8E5DB8', '#5B3B8C', 'pondok', 'F'],
  ['Astaka',                      15,  42, 120,  72, 3.5, '#E8E0D0', '#4F86BF', 'pondok'],
  ['Laluan Berbumbung ke Astaka', 120,  52, 323,  64, 2.6, '#cccccc', '#4F86BF', 'laluan'],
  ['Laluan Berbumbung Tepi Jalan', 445, 32, 1255,  40, 2.6, '#cccccc', '#B8473F', 'laluan'],
  ['Pentas & Tiang Bendera',     770, 106, 830, 120, 0.8, '#2E9E4F', '#ffffff', 'pentas'],
  ['Bilik Guru (L)',             945,  42, 1035,  72, 3.2, '#F5C76A', '#6FA0C4', 'bangunan', 'D'],
  ['Ruang Penyediaan Kantin',   1060,  42, 1203, 133, 3.5, '#F6E7C8', '#7FAED0', 'dewan', 'D'],
  ['Kantin',                    1033, 135, 1203, 230, 4.5, '#F6E7C8', '#7FAED0', 'dewan', 'D'],
  ['Ruang Rehat Guru',          1205, 165, 1262, 230, 3.2, '#F6E7C8', '#7FAED0', 'bangunan', 'D'],
  ['Galeri Sejarah',             985, 135, 1030, 182, 3.0, '#FFFFFF', '#4F86BF', 'bangunan'],
  ['Hub PAK21',                  985, 182, 1030, 230, 3.0, '#FFFFFF', '#4F86BF', 'bangunan'],
  ['Bilik Pam Bomba',           1033, 445, 1105, 522, 3.0, '#E8E0D0', '#C0504D', 'bangunan', 'E'],
  ['Prasekolah B',                15, 445, 120, 522, 3.5, '#F7D88A', '#C0504D', 'bangunan', 'J'],
  ['Makmal Multimedia Dr. Ismail Bakar', 155, 445, 358, 522, 4.0, '#F5C76A', '#6FA0C4', 'bangunan', 'G'],
];

// ------------------------- PAGAR, PINTU PAGAR, POKOK -------------------
const PAGAR = {
  titik: [[8, 28], [1278, 28], [1278, 250], [1180, 706], [8, 706]], // sempadan sekolah
  pintu: [398, 442],              // pintu pagar utama (x pada sempadan atas)
  papanTanda: [300, 22],          // papan tanda sekolah (di luar pagar, tepi jalan)
};
const POKOK = [
  [30, 100], [60, 95], [250, 100], [20, 200], [22, 300], [22, 400], [275, 430], [150, 432],
  [20, 560], [60, 620], [140, 680], [260, 690], [700, 690], [820, 650], [950, 600], [1050, 600],
  [1130, 560], [1250, 270], [1240, 100], [1150, 300], [680, 600], [300, 560], [1010, 300], [1080, 400],
];

// ------------------------- TEMPAT BERKUMPUL --------------------------
const TEMPAT_BERKUMPUL = { nama: 'Padang Serbaguna', x: 140, y: 300, r: 55 };

// ------------------------- LALUAN KECEMASAN --------------------------
// Setiap laluan: blok, aras yang menggunakannya, dan titik [x, y, aras].
// Aras 'A' bermaksud "aras permulaan" (diganti dengan setiap aras dalam senarai).
// Titik pertama hingga kedua ialah koridor; laluan bilik bermula dari pintu
// bilik di koridor itu. Kemudian turun ikut tangga ke Aras 1 dan ke padang.
const LALUAN = [
  { blok: 'Blok A', aras: [1],    pts: [[975,137,1],[415,137,1],[380,170,1],[275,190,1],[150,290,1]] },
  { blok: 'Blok A', aras: [2, 3], pts: [[975,137,'A'],[480,137,'A'],[480,158,'A'],[480,222,1],[480,140,1],[415,137,1],[380,170,1],[275,190,1],[150,290,1]] },
  // Blok B dibahagi dua ikut x (pilihan 'x': [dari, hingga]): bilik di sebelah kiri guna
  // tangga di hujung kiri; bilik di sebelah kantin guna Tangga 2 (hujung kantin).
  { blok: 'Blok B', aras: [1],    x: [0, 925],    pts: [[925,292,1],[605,292,1],[580,262,1],[420,250,1],[380,200,1],[275,190,1],[150,295,1]] },
  { blok: 'Blok B', aras: [1],    x: [925, 9999], pts: [[1205,292,1],[1000,292,1],[985,245,1],[580,255,1],[420,250,1],[380,200,1],[275,190,1],[150,295,1]] },
  { blok: 'Blok B', aras: [2, 3], x: [0, 925],    pts: [[925,292,'A'],[651,292,'A'],[651,312,'A'],[651,378,1],[651,295,1],[605,292,1],[580,262,1],[420,250,1],[380,200,1],[275,190,1],[150,295,1]] },
  { blok: 'Blok B', aras: [2, 3], x: [925, 9999], pts: [[925,292,'A'],[1163,292,'A'],[1163,278,'A'],[1163,257,1],[1163,245,1],[985,245,1],[580,255,1],[420,250,1],[380,200,1],[275,190,1],[150,295,1]] },
  { blok: 'Blok K', aras: [1],    pts: [[349,415,1],[349,222,1],[275,200,1],[150,290,1]] },
  { blok: 'Blok C', aras: [1],    pts: [[978,447,1],[400,447,1],[385,440,1],[300,425,1],[150,310,1]] },
  // Blok C dibahagi dua ikut x: bilik di sebelah kanan guna Tangga 2 (dekat Laluan).
  { blok: 'Blok C', aras: [2, 3], x: [668, 9999], pts: [[668,447,'A'],[891,447,'A'],[891,432,'A'],[891,404,1],[891,395,1],[700,408,1],[400,425,1],[300,425,1],[150,310,1]] },
  { blok: 'Blok C', aras: [2, 3], x: [0, 668], pts: [[668,447,'A'],[445,447,'A'],[445,465,'A'],[445,532,1],[445,450,1],[400,447,1],[385,440,1],[300,425,1],[150,310,1]] },
];

// ------------------------- GURU / PENYELARAS (PILIHAN) ---------------
// Isi jika mahu: nama bilik tepat seperti di atas → teks yang dipapar.
// Contoh: '4 ADIL / 2 ADIL': 'Guru kelas: Pn. Aminah (4 Adil), En. Rahman (2 Adil)',
const GURU = {
};

// ------------------------- WARNA KATEGORI ----------------------------
const KATEGORI = {
  tahun1: { warna: '#E53935', jenis: 'Kelas Tahun 1' },
  tahun2: { warna: '#FB8C00', jenis: 'Kelas Tahun 2' },
  tahun3: { warna: '#FDD835', jenis: 'Kelas Tahun 3' },
  tahun4: { warna: '#43A047', jenis: 'Kelas Tahun 4' },
  tahun5: { warna: '#1E88E5', jenis: 'Kelas Tahun 5' },
  tahun6: { warna: '#8E24AA', jenis: 'Kelas Tahun 6' },
  kelas: { warna: '#5C6BC0', jenis: 'Kelas (bilik darjah)' },
  tandas: { warna: '#00ACC1', jenis: 'Tandas' },
  stor: { warna: '#9E9E9E', jenis: 'Stor' },
  tangga: { warna: '#37474F', jenis: 'Tangga' },
  prasekolah: { warna: '#F06292', jenis: 'Prasekolah' },
  pentadbiran: { warna: '#3949AB', jenis: 'Pentadbiran' },
  makmal: { warna: '#00897B', jenis: 'Makmal / STEM' },
  kantin: { warna: '#FFB300', jenis: 'Kantin' },
  khas: { warna: '#795548', jenis: 'Bilik Khas' },
  laluan: { warna: '#B0BEC5', jenis: 'Laluan' },
  kawasan: { warna: '#90A4AE', jenis: 'Kawasan' },
};

// Kenal pasti kategori daripada nama bilik. Tambah kata kunci di sini jika perlu.
function kenalKategori(nama) {
  const n = nama.toLowerCase();
  const tahun = [...nama.matchAll(/(?:^|\/)\s*([1-6])\s+[A-Z]/g)].map(m => +m[1]);
  if (tahun.length) return { kat: 'tahun' + tahun[0], tahun };
  const uji = [
    ['kelas', /bilik darjah/], ['tandas', /tandas/], ['tangga', /tangga/], ['stor', /^stor/], ['prasekolah', /prasekolah/],
    ['kantin', /kantin/], ['makmal', /makmal|sains|multimedia|tvpss|bengkel|pak21/],
    ['pentadbiran', /pejabat|gpk|pkp|\bgb\b|hem|\bkk\b|cetak|bilik guru|fail|spbt|diskusi|rehat guru|pondok jaga|suhu/],
    ['laluan', /laluan|ruang menunggu/], ['kawasan', /padang|letak kereta|astaka|pentas/],
  ];
  for (const [k, re] of uji) if (re.test(n)) return { kat: k, tahun: [] };
  return { kat: 'khas', tahun: [] };
}

// =====================================================================
//  KOD — tidak perlu disunting untuk menukar data sekolah
// =====================================================================

const S = SKALA, H = TINGGI_ARAS;
const X = px => (px - PUSAT[0]) * S;
const Z = py => (py - PUSAT[1]) * S;
const ARAS_MAKS = Math.max(...BLOK.map(b => b.aras.length));

const kanvas = document.getElementById('kanvas');
const pentas = document.getElementById('pentas');
const renderer = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
const MAX_ANISO = Math.min(4, renderer.capabilities.getMaxAnisotropy());

const scene = new THREE.Scene();
scene.background = new THREE.Color('#d6e9f6');
scene.fog = new THREE.Fog('#d6e9f6', 260, 650);
const camera = new THREE.PerspectiveCamera(45, 1, 0.5, 2000);
scene.add(new THREE.HemisphereLight('#ffffff', '#6d8f5a', 1.6));
const matahari = new THREE.DirectionalLight('#fff6e5', 1.6);
matahari.position.set(-60, 120, -80);
scene.add(matahari);

const controls = new OrbitControls(camera, kanvas);
controls.enableDamping = true;
controls.dampingFactor = 0.12;
controls.maxPolarAngle = 1.48;
controls.minDistance = 6;
controls.maxDistance = 420;
controls.screenSpacePanning = true;

// Kumpulan objek ikut aras (untuk sorok aras), bumbung, dan lain-lain
const kumpAras = [];
for (let a = 1; a <= ARAS_MAKS; a++) { const g = new THREE.Group(); g.name = 'aras' + a; kumpAras[a] = g; scene.add(g); }
const kumpBumbung = new THREE.Group(); scene.add(kumpBumbung);
const kumpKecemasan = new THREE.Group(); kumpKecemasan.visible = false; scene.add(kumpKecemasan);
const kumpSorot = new THREE.Group(); scene.add(kumpSorot);
const bolehTekan = [];   // mesh bilik yang boleh ditekan
const semuaTempat = [];  // maklumat setiap bilik/tempat (untuk carian)
const papanBlok = [];

// ------------------------- PEMBANTU LUKISAN ---------------------------
function buatKanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tekstur(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MAX_ANISO; return t; }
function balut(ctx, teks, maxW) {
  const kata = teks.split(' '); const baris = []; let kini = '';
  for (const k of kata) { const t = kini ? kini + ' ' + k : k; if (ctx.measureText(t).width > maxW && kini) { baris.push(kini); kini = k; } else kini = t; }
  if (kini) baris.push(kini); return baris;
}
function tulisMuat(ctx, teks, cx, cy, maxW, maxH, saizMaks, warna) {
  let saiz = saizMaks, baris;
  for (; saiz > 9; saiz -= 2) {
    ctx.font = `700 ${saiz}px system-ui, -apple-system, Roboto, sans-serif`;
    baris = balut(ctx, teks, maxW);
    if (baris.length * saiz * 1.15 <= maxH && baris.every(b => ctx.measureText(b).width <= maxW)) break;
  }
  ctx.fillStyle = warna; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  baris.forEach((b, i) => ctx.fillText(b, cx, cy + (i - (baris.length - 1) / 2) * saiz * 1.15));
}
function bulatSegi(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function campur(a, b, t) { return '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString(); }

const PX = 40; // piksel tekstur per unit 3D
function teksturDinding(nama, lebar, tinggi, dinding, warnaKat, adaPintu) {
  const w = THREE.MathUtils.clamp(Math.round(lebar * PX), 64, 1024), h = Math.round(tinggi * PX);
  const [c, ctx] = buatKanvas(w, h);
  ctx.fillStyle = dinding; ctx.fillRect(0, 0, w, h);
  // tingkap & pintu (ringkas)
  const lebarTk = 0.11 * h;
  if (adaPintu && lebar > 2.2) { ctx.fillStyle = '#6D4C41'; ctx.fillRect(w * 0.06, h * 0.38, Math.min(0.9 * PX, w * 0.2), h * 0.6); }
  ctx.fillStyle = '#8FA9BA';
  for (let x = w * 0.32; x < w - lebarTk * 2; x += lebarTk * 2.2) ctx.fillRect(x, h * 0.52, lebarTk * 1.6, h * 0.3);
  // jalur warna kategori
  const jh = Math.round(h * 0.12);
  warnaKat.forEach((wk, i) => { ctx.fillStyle = wk; ctx.fillRect(i * w / warnaKat.length, 0, w / warnaKat.length + 1, jh); });
  // papan nama
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; bulatSegi(ctx, w * 0.04, jh + 4, w * 0.92, h * 0.3, 6); ctx.fill();
  tulisMuat(ctx, nama, w / 2, jh + 4 + h * 0.15, w * 0.88, h * 0.28, 30, '#1d2a33');
  return tekstur(c);
}
function teksturAtas(nama, lebar, dalam, warnaKat) {
  const w = THREE.MathUtils.clamp(Math.round(lebar * 32), 64, 1024), h = THREE.MathUtils.clamp(Math.round(dalam * 32), 32, 512);
  const [c, ctx] = buatKanvas(w, h);
  ctx.fillStyle = campur(warnaKat[0], '#ffffff', 0.55); ctx.fillRect(0, 0, w, h);
  if (warnaKat[1]) { ctx.fillStyle = campur(warnaKat[1], '#ffffff', 0.55); ctx.fillRect(w / 2, 0, w / 2, h); }
  ctx.strokeStyle = warnaKat[0]; ctx.lineWidth = 8; ctx.strokeRect(4, 4, w - 8, h - 8);
  tulisMuat(ctx, nama, w / 2, h / 2, w * 0.9, h * 0.85, 64, '#14212b');
  const t = tekstur(c); t.center.set(0.5, 0.5); t.rotation = Math.PI; // boleh dibaca dari arah hadapan (utara)
  return t;
}
function sprite(teks, latar, warnaTeks, lebar, ataskan = false) {
  const [c, ctx] = buatKanvas(512, 140);
  ctx.fillStyle = latar; bulatSegi(ctx, 4, 4, 504, 132, 24); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.stroke();
  tulisMuat(ctx, teks, 256, 70, 470, 120, 70, warnaTeks);
  const m = new THREE.SpriteMaterial({ map: tekstur(c), depthTest: !ataskan, transparent: true });
  const s = new THREE.Sprite(m); s.scale.set(lebar, lebar * 140 / 512, 1);
  if (ataskan) s.renderOrder = 30;
  return s;
}
const bahanCache = {};
function bahan(warna) { return bahanCache[warna] ||= new THREE.MeshLambertMaterial({ color: warna }); }
function kotak(w, h, d, mat, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); return m;
}

// Bumbung pelana (hip=false) atau limas (hip=true). Rabung ikut sisi panjang.
function geomBumbung(w, d, tinggi, hip) {
  const ikutX = w >= d; const L = ikutX ? w : d, D = ikutX ? d : w;
  const r = hip ? Math.max((L - D) / 2, 0.01) : L / 2;
  const a = [-L / 2, 0, -D / 2], b = [L / 2, 0, -D / 2], c = [L / 2, 0, D / 2], e = [-L / 2, 0, D / 2];
  const p = [-r, tinggi, 0], q = [r, tinggi, 0];
  const tri = [a, p, b, b, p, q, c, q, e, e, q, p, a, e, p, b, q, c].flat();
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(tri, 3));
  g.computeVertexNormals();
  if (!ikutX) g.rotateY(Math.PI / 2);
  return g;
}
function bumbung(w, d, tinggi, hip, warna, x, y, z) {
  const m = new THREE.Mesh(geomBumbung(w, d, tinggi, hip), new THREE.MeshLambertMaterial({ color: warna, side: THREE.DoubleSide }));
  m.position.set(x, y, z); return m;
}

// ------------------------- TANAH, JALAN, LANGIT ---------------------------
function binaTanah() {
  const rumput = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), bahan('#7DB86A'));
  rumput.rotation.x = -Math.PI / 2; rumput.position.y = -0.05; scene.add(rumput);
  const bentuk = new THREE.Shape(PAGAR.titik.map(([x, y]) => new THREE.Vector2(X(x), -Z(y))));
  const kawasan = new THREE.Mesh(new THREE.ShapeGeometry(bentuk), bahan('#D5D9DC'));
  kawasan.rotation.x = -Math.PI / 2; kawasan.position.y = 0.0; scene.add(kawasan);
  // Jalan di hadapan sekolah dengan petak BAS / VAN SEKOLAH
  const [c, ctx] = buatKanvas(2048, 128);
  ctx.fillStyle = '#5E6266'; ctx.fillRect(0, 0, 2048, 128);
  ctx.strokeStyle = '#F4C430'; ctx.lineWidth = 4;
  for (let x = 700; x < 2000; x += 46) { ctx.beginPath(); ctx.moveTo(x + 10, 4); ctx.lineTo(x, 58); ctx.stroke(); }
  ctx.fillStyle = '#fff'; ctx.font = '700 22px sans-serif';
  ['BAS SEKOLAH', 'VAN SEKOLAH', 'VAN SEKOLAH'].forEach((t, i) => ctx.fillText(t, 760 + i * 330, 44));
  ctx.setLineDash([30, 30]); ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.moveTo(0, 100); ctx.lineTo(2048, 100); ctx.stroke();
  const tJalan = tekstur(c); tJalan.center.set(0.5, 0.5); tJalan.rotation = Math.PI; // dibaca dari arah jalan
  const jalan = new THREE.Mesh(new THREE.PlaneGeometry(X(1400) - X(-120), 8), new THREE.MeshLambertMaterial({ map: tJalan }));
  jalan.rotation.x = -Math.PI / 2; jalan.position.set((X(1400) + X(-120)) / 2, 0.01, Z(28) - 4.2); scene.add(jalan);
  // Deretan kedai di seberang jalan (ringkas)
  for (let i = 0; i < 9; i++) {
    const x = X(-60 + i * 160);
    scene.add(kotak(14, 3.5, 7, bahan(i % 2 ? '#C9C2B5' : '#D9D2C2'), x, 1.75, Z(28) - 14));
    scene.add(bumbung(14.6, 7.6, 1.2, false, i % 3 ? '#8A8F96' : '#A8473F', x, 3.5, Z(28) - 14));
  }
}

// ------------------------- BLOK BERTINGKAT ---------------------------
// Blok menegak (bilik tersusun atas-bawah dalam pelan) dibina sebagai blok mendatar
// "maya" (x' = 1000 - y, y' = x) kemudian diputar 90° ke kedudukan sebenar.
const K_MAYA = 1000;
function binaBlok(asal) {
  const blok = !asal.menegak ? asal : {
    ...asal, y: asal.x,
    aras: asal.aras.map(s => s.map(([n, y0, y1, ...r]) => [n, K_MAYA - y1, K_MAYA - y0, ...r])),
  };
  const balut = new Map();
  const ke = grp => {
    if (!asal.menegak) return grp;
    if (!balut.has(grp)) {
      const w = new THREE.Group(); w.rotation.y = Math.PI / 2;
      w.position.set((PUSAT[1] - PUSAT[0]) * S, 0, (K_MAYA - PUSAT[0] - PUSAT[1]) * S);
      grp.add(w); balut.set(grp, w);
    }
    return balut.get(grp);
  };
  const kumpAras_ = kumpAras.map(g => g && ke(g)), kumpBumbung_ = ke(kumpBumbung), scene_ = ke(scene);
  const mulaTempat = semuaTempat.length;
  binaBlokMendatar(blok, kumpAras_, kumpBumbung_, scene_);
  if (asal.menegak) for (const info of semuaTempat.slice(mulaTempat)) info.pintu = [info.pintu[1], K_MAYA - info.pintu[0]];
}
function binaBlokMendatar(blok, kumpAras, kumpBumbung, scene) {
  const [by0, by1] = blok.y;
  const kor = blok.koridor;
  const ky0 = kor < 0 ? by0 - LEBAR_KORIDOR : by1, ky1 = kor < 0 ? by0 : by1 + LEBAR_KORIDOR;
  const korZ = Z((ky0 + ky1) / 2), korTepi = kor < 0 ? Z(ky0) : Z(ky1); // tepi luar koridor
  const semuaX = blok.aras.flat().flatMap(b => [b[1], b[2]]);
  const xMin = Math.min(...semuaX), xMax = Math.max(...semuaX);
  const nAras = blok.aras.length;
  const matDinding = bahan(blok.warna.dinding), matTiang = bahan(blok.warna.tiang);

  // Bukaan tembok koridor di sambungan jejantas
  const bukaan = JEJANTAS.filter(j => j.x1 > xMin && j.x0 < xMax &&
    ((kor < 0 && Math.abs(j.y1 - ky0) < 3) || (kor > 0 && Math.abs(j.y0 - ky1) < 3)));
  for (const [, x0, , x1] of blok.tanggaLuar || []) bukaan.push({ x0, x1 });

  blok.aras.forEach((senarai, i) => {
    const a = i + 1, g = kumpAras[a], y0 = i * H;
    // Bilik
    for (const [nama, x0, x1, d0 = 0, d1 = 1] of senarai) {
      const { kat, tahun } = kenalKategori(nama);
      const warnaKat = tahun.length ? tahun.map(t => KATEGORI['tahun' + t].warna) : [KATEGORI[kat].warna];
      const jenis = tahun.length ? 'Kelas Tahun ' + tahun.join(' & Tahun ') + (tahun.length > 1 ? ' (dua sesi)' : '') : KATEGORI[kat].jenis;
      // kedalaman: 0 = tepi koridor
      const yA = kor < 0 ? by0 + (by1 - by0) * d0 : by1 - (by1 - by0) * d1;
      const yB = kor < 0 ? by0 + (by1 - by0) * d1 : by1 - (by1 - by0) * d0;
      const w = (x1 - x0) * S - 0.08, d = (yB - yA) * S - 0.08;
      const cx = X((x0 + x1) / 2), cz = Z((yA + yB) / 2);
      let mesh;
      if (kat === 'laluan') {
        mesh = kotak(w, 0.25, d, new THREE.MeshLambertMaterial({ map: teksturAtas(nama, w, d, warnaKat) }), cx, y0 + 0.12, cz);
        const mats = [bahan('#B0BEC5'), bahan('#B0BEC5'), mesh.material, bahan('#B0BEC5'), bahan('#B0BEC5'), bahan('#B0BEC5')];
        mesh.material = mats;
      } else {
        const tinggi = H - 0.06;
        const tDinding = teksturDinding(nama, w, tinggi, blok.warna.dinding, warnaKat, kat !== 'tangga');
        const mDin = new THREE.MeshLambertMaterial({ map: tDinding });
        const mAtas = new THREE.MeshLambertMaterial({ map: teksturAtas(nama, w, d, warnaKat) });
        // urutan muka kotak: +x, -x, +y(atas), -y, +z(selatan), -z(utara)
        mesh = kotak(w, tinggi, d, [matDinding, matDinding, mAtas, matDinding, mDin, mDin], cx, y0 + tinggi / 2, cz);
        if (kat === 'tangga') tambahAnakTangga(g, cx, y0, cz, w, d);
      }
      g.add(mesh);
      const info = {
        nama, blok: blok.nama, aras: a, jenis, kat, warnaKat, mesh,
        pintu: [(x0 + x1) / 2, (ky0 + ky1) / 2], cari: (nama + ' ' + jenis).toLowerCase(),
      };
      mesh.userData.info = info; bolehTekan.push(mesh); semuaTempat.push(info);
    }
    // Tangga di luar jalur bilik
    for (const [nama, tx0, ty0, tx1, ty1] of blok.tanggaLuar || []) {
      const w = (tx1 - tx0) * S - 0.08, d = (ty1 - ty0) * S - 0.08, cx = X((tx0 + tx1) / 2), cz = Z((ty0 + ty1) / 2);
      const wk = [KATEGORI.tangga.warna], tinggi = H - 0.06;
      const mDin = new THREE.MeshLambertMaterial({ map: teksturDinding(nama, w, tinggi, blok.warna.dinding, wk, false) });
      const mesh = kotak(w, tinggi, d, [mDin, mDin, new THREE.MeshLambertMaterial({ map: teksturAtas(nama, w, d, wk) }), matDinding, mDin, mDin], cx, y0 + tinggi / 2, cz);
      g.add(mesh);
      const info = { nama, blok: blok.nama, aras: a, jenis: 'Tangga', kat: 'tangga', warnaKat: wk, mesh,
        pintu: [(tx0 + tx1) / 2, (ky0 + ky1) / 2], cari: (nama + ' tangga').toLowerCase() };
      mesh.userData.info = info; bolehTekan.push(mesh); semuaTempat.push(info);
      if (a === nAras) kumpBumbung.add(bumbung(w + 0.8, d + 0.8, 1.4, true, '#3D5A99', cx, nAras * H, cz));
    }
    // Lantai koridor
    const kx0 = X(xMin), kx1 = X(xMax), kw = kx1 - kx0;
    g.add(kotak(kw, 0.25, LEBAR_KORIDOR * S, bahan('#C8C3BB'), (kx0 + kx1) / 2, y0 + 0.12, korZ));
    // Tembok koridor (bukaan di jejantas), atau bendul di aras 1
    const tinggiTembok = a === 1 ? 0.25 : 1.05;
    const potong = [[xMin, xMax]];
    for (const j of bukaan) {
      for (let k = potong.length - 1; k >= 0; k--) {
        const [p0, p1] = potong[k];
        if (j.x1 <= p0 || j.x0 >= p1) continue;
        potong.splice(k, 1, ...[[p0, j.x0], [j.x1, p1]].filter(([u, v]) => v - u > 1));
      }
    }
    const warnaTembok = blok.warna.tembok?.[i] || blok.warna.dinding;
    for (const [p0, p1] of potong) {
      const lw = (p1 - p0) * S;
      let mat = bahan(warnaTembok);
      const sp = blok.sepanduk?.[a];
      if (sp && a > 1 && lw > 20) {
        const [c, ctx] = buatKanvas(2048, 64);
        ctx.fillStyle = warnaTembok; ctx.fillRect(0, 0, 2048, 64);
        ctx.font = '800 46px system-ui, sans-serif'; ctx.textBaseline = 'middle';
        const jumlah = sp.reduce((s, [t]) => s + ctx.measureText(t).width, 0);
        let x = (2048 - jumlah) / 2;
        for (const [t, wr] of sp) { ctx.fillStyle = wr; ctx.fillText(t, x, 34); x += ctx.measureText(t).width; }
        const tm = new THREE.MeshLambertMaterial({ map: tekstur(c) });
        mat = [mat, mat, mat, mat, kor > 0 ? tm : mat, kor < 0 ? tm : mat];
      }
      g.add(kotak(lw, tinggiTembok, 0.2, mat, X((p0 + p1) / 2), y0 + 0.25 + tinggiTembok / 2, korTepi - kor * 0.1));
    }
    // Tiang koridor di setiap sempadan bilik
    const tx = [...new Set(senarai.flatMap(b => [b[1], b[2]]))].sort((p, q) => p - q);
    const tiang = new THREE.InstancedMesh(new THREE.BoxGeometry(0.35, H, 0.35), matTiang, tx.length);
    const m4 = new THREE.Matrix4();
    tx.forEach((x, k) => { tiang.setMatrixAt(k, m4.makeTranslation(X(x), y0 + H / 2, korTepi - kor * 0.18)); });
    g.add(tiang);
    // Siling koridor aras teratas
    if (a === nAras) g.add(kotak(kw, 0.2, LEBAR_KORIDOR * S, bahan('#E6E2DA'), (kx0 + kx1) / 2, a * H - 0.05, korZ));
  });

  // Bumbung pelana atas seluruh blok
  const bz0 = Z(Math.min(by0, ky0)), bz1 = Z(Math.max(by1, ky1));
  const bw = (xMax - xMin) * S + 1.4, bd = bz1 - bz0 + 1.4;
  kumpBumbung.add(bumbung(bw, bd, 2.6, false, blok.warna.bumbung, X((xMin + xMax) / 2), nAras * H, (bz0 + bz1) / 2));
  // Papan nama blok (sentiasa menghadap kamera)
  const sp = sprite(blok.nama.toUpperCase(), blok.tanda, '#ffffff', 11);
  sp.position.set(X(xMin) + 6, nAras * H + 5, (bz0 + bz1) / 2);
  sp.userData = { nAras }; papanBlok.push(sp); scene.add(sp);
}

function tambahAnakTangga(g, cx, y0, cz, w, d) {
  // Anak tangga ringkas di dalam ruang tangga (dua larian)
  const n = 9, mat = bahan('#B9B4AA');
  for (let k = 0; k < n; k++) {
    const t = (k + 1) * (H / 2) / n;
    g.add(kotak(w * 0.42, 0.12, d / (n + 2), mat, cx - w * 0.25, y0 + t, cz + d / 2 - (k + 1) * d / (n + 2)));
    g.add(kotak(w * 0.42, 0.12, d / (n + 2), mat, cx + w * 0.25, y0 + H / 2 + t, cz - d / 2 + (k + 1) * d / (n + 2)));
  }
}

function binaJejantas(j) {
  const nAras = Math.max(...j.aras);
  const w = (j.x1 - j.x0) * S, d = (j.y1 - j.y0) * S, cx = X((j.x0 + j.x1) / 2), cz = Z((j.y0 + j.y1) / 2);
  for (const a of j.aras) {
    const g = kumpAras[a], y0 = (a - 1) * H;
    g.add(kotak(w, 0.25, d, bahan('#C8C3BB'), cx, y0 + 0.12, cz));
    if (a > 1) {
      // tembok di kedua-dua tepi jejantas
      g.add(kotak(0.2, 1.05, d, bahan('#F5C76A'), cx - w / 2 + 0.1, y0 + 0.75, cz));
      g.add(kotak(0.2, 1.05, d, bahan('#F5C76A'), cx + w / 2 - 0.1, y0 + 0.75, cz));
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1])
      g.add(kotak(0.3, H, 0.3, bahan('#E08C7A'), cx + sx * (w / 2 - 0.15), y0 + H / 2, cz + sz * (d / 2 - 0.15)));
  }
  kumpBumbung.add(bumbung(w + 0.8, d, 1.2, false, '#7AAAD0', cx, nAras * H, cz));
}

// ------------------------- BANGUNAN LAIN ------------------------------
function binaLain([nama, x0, y0, x1, y1, tinggi, dinding, warnaBumbung, jenis, blok]) {
  const w = (x1 - x0) * S, d = (y1 - y0) * S, cx = X((x0 + x1) / 2), cz = Z((y0 + y1) / 2);
  const g = kumpAras[1];
  const { kat } = kenalKategori(nama);
  const warnaKat = [KATEGORI[kat].warna];
  let mesh;
  if (jenis === 'padang' || jenis === 'kawasan') {
    const [c, ctx] = buatKanvas(Math.min(1024, Math.round(w * 16)), Math.min(1024, Math.round(d * 16)));
    ctx.fillStyle = dinding; ctx.fillRect(0, 0, c.width, c.height);
    if (jenis === 'kawasan') { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; for (let x = 8; x < c.width; x += 40) { ctx.strokeRect(x, 6, 40, c.height * 0.3); ctx.strokeRect(x, c.height * 0.7 - 6, 40, c.height * 0.3); } }
    else { ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 4; ctx.strokeRect(20, 20, c.width - 40, c.height - 40); }
    tulisMuat(ctx, nama.toUpperCase(), c.width / 2, c.height / 2, c.width * 0.8, c.height * 0.2, 40, 'rgba(255,255,255,.9)');
    const tLantai = tekstur(c); tLantai.center.set(0.5, 0.5); tLantai.rotation = Math.PI;
    mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshLambertMaterial({ map: tLantai }));
    mesh.rotation.x = -Math.PI / 2; mesh.position.set(cx, 0.03, cz);
    g.add(mesh);
  } else if (jenis === 'pondok' || jenis === 'laluan') {
    const tiangMat = bahan('#E0DDD6');
    const lantai = kotak(w, 0.15, d, bahan(jenis === 'pondok' ? dinding : '#C8C3BB'), cx, 0.08, cz);
    g.add(lantai); mesh = lantai;
    const langkah = 4, nx = Math.max(1, Math.round(w / langkah)), nz = Math.max(1, Math.round(d / langkah));
    const tit = [];
    for (let i = 0; i <= nx; i++) for (const sz of [-1, 1]) tit.push([cx - w / 2 + 0.2 + i * (w - 0.4) / nx, cz + sz * (d / 2 - 0.2)]);
    for (let i = 1; i < nz; i++) for (const sx of [-1, 1]) tit.push([cx + sx * (w / 2 - 0.2), cz - d / 2 + i * d / nz]);
    const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.12, tinggi, 6), tiangMat, tit.length);
    const m4 = new THREE.Matrix4();
    tit.forEach(([x, z], k) => im.setMatrixAt(k, m4.makeTranslation(x, tinggi / 2, z)));
    g.add(im);
    kumpBumbung.add(bumbung(w + 0.6, d + 0.6, jenis === 'pondok' ? 1.6 : 0.6, jenis === 'pondok', warnaBumbung, cx, tinggi, cz));
  } else if (jenis === 'pentas') {
    mesh = kotak(w, tinggi, d, [bahan('#2E9E4F'), bahan('#2E9E4F'), bahan('#F2F2F2'), bahan('#2E9E4F'), bahan('#2E9E4F'), bahan('#2E9E4F')], cx, tinggi / 2, cz);
    g.add(mesh);
    ['#C62828', '#1565C0', '#F9A825'].forEach((wb, k) => {
      const x = cx - 1.5 + k * 1.5;
      g.add(kotak(0.12, 8, 0.12, bahan('#DDDDDD'), x, 4 + tinggi, cz + d / 2 - 0.3));
      g.add(kotak(1.4, 0.8, 0.05, bahan(wb), x + 0.75, 7.4 + tinggi, cz + d / 2 - 0.3));
    });
  } else {
    // bangunan / dewan / hitam
    const tD = teksturDinding(nama, w, tinggi, dinding, warnaKat, true);
    const tDs = teksturDinding(nama, d, tinggi, dinding, warnaKat, true);
    const mD = new THREE.MeshLambertMaterial({ map: tD }), mDs = new THREE.MeshLambertMaterial({ map: tDs });
    const mAtas = new THREE.MeshLambertMaterial({ map: teksturAtas(nama, w, d, warnaKat) });
    mesh = kotak(w, tinggi, d, [mDs, mDs, mAtas, bahan(dinding), mD, mD], cx, tinggi / 2, cz);
    g.add(mesh);
    if (jenis === 'hitam') kumpBumbung.add(kotak(w + 0.4, 0.4, d + 0.4, bahan(warnaBumbung), cx, tinggi + 0.2, cz));
    else kumpBumbung.add(bumbung(w + 1, d + 1, jenis === 'dewan' ? 2.6 : 1.8, jenis === 'dewan', warnaBumbung, cx, tinggi, cz));
  }
  {
    const info = {
      nama, blok: blok ? 'Blok ' + blok : '', aras: 1, jenis: KATEGORI[kat].jenis, kat, warnaKat, mesh,
      pintu: [(x0 + x1) / 2, (y0 + y1) / 2], cari: (nama + ' ' + KATEGORI[kat].jenis).toLowerCase(), lain: true,
    };
    mesh.userData.info = info; bolehTekan.push(mesh); semuaTempat.push(info);
  }
}

// ------------------------- PAGAR & PINTU PAGAR -------------------------
function binaPagar() {
  const t = PAGAR.titik, mat = bahan('#3E5B3A'), dasar = bahan('#E9DCC0');
  const tiangPos = [];
  const pagarGroup = kumpAras[1];
  for (let i = 0; i < t.length; i++) {
    const [ax, ay] = t[i], [bx, by] = t[(i + 1) % t.length];
    let bah = [[0, 1]];
    if (i === 0) { const u0 = (PAGAR.pintu[0] - ax) / (bx - ax), u1 = (PAGAR.pintu[1] - ax) / (bx - ax); bah = [[0, u0], [u1, 1]]; }
    for (const [u0, u1] of bah) {
      const p0 = new THREE.Vector3(X(ax + (bx - ax) * u0), 0, Z(ay + (by - ay) * u0));
      const p1 = new THREE.Vector3(X(ax + (bx - ax) * u1), 0, Z(ay + (by - ay) * u1));
      const pj = p0.distanceTo(p1), sud = Math.atan2(-(p1.z - p0.z), p1.x - p0.x);
      const tengah = p0.clone().add(p1).multiplyScalar(0.5);
      for (const [h, y, m] of [[0.6, 0.3, dasar], [0.1, 1.9, mat], [0.08, 1.2, mat]]) {
        const k = kotak(pj, h, 0.15, m, tengah.x, y, tengah.z); k.rotation.y = sud; pagarGroup.add(k);
      }
      for (let s = 0; s <= pj; s += 2.5) tiangPos.push(p0.clone().lerp(p1, s / pj));
    }
  }
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.18, 2.0, 0.18), mat, tiangPos.length);
  const m4 = new THREE.Matrix4();
  tiangPos.forEach((p, k) => im.setMatrixAt(k, m4.makeTranslation(p.x, 1.0, p.z)));
  pagarGroup.add(im);
  // Pintu pagar utama: dua tiang bata + pintu besi gelangsar (separuh terbuka)
  const [g0, g1] = PAGAR.pintu, zg = Z(t[0][1]);
  for (const gx of [g0, g1]) pagarGroup.add(kotak(0.8, 2.8, 0.8, bahan('#8B3A2E'), X(gx), 1.4, zg));
  pagarGroup.add(kotak((g1 - g0) * S * 0.45, 1.7, 0.1, bahan('#2B2B2B'), X(g0) + (g1 - g0) * S * 0.25, 0.95, zg - 0.3));
  // Papan tanda sekolah
  const [c, ctx] = buatKanvas(1024, 256);
  ctx.fillStyle = '#12355B'; ctx.fillRect(0, 0, 1024, 256);
  ctx.strokeStyle = '#FFD54F'; ctx.lineWidth = 12; ctx.strokeRect(10, 10, 1004, 236);
  tulisMuat(ctx, 'SEKOLAH KEBANGSAAN', 512, 80, 940, 70, 64, '#FFD54F');
  tulisMuat(ctx, 'TAMAN SRI PULAI', 512, 170, 940, 90, 90, '#FFFFFF');
  const mPapan = new THREE.MeshLambertMaterial({ map: tekstur(c) }), mBelakang = bahan('#12355B');
  const [px, py] = PAGAR.papanTanda;
  const papan = kotak(8, 2, 0.2, [mBelakang, mBelakang, mBelakang, mBelakang, mBelakang, mPapan], X(px), 2.4, Z(py));
  pagarGroup.add(papan);
  for (const sx of [-3.6, 3.6]) pagarGroup.add(kotak(0.25, 1.6, 0.25, bahan('#777777'), X(px) + sx, 0.8, Z(py)));
}

function binaPokok() {
  const batang = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.25, 0.35, 3, 6), bahan('#6D4C41'), POKOK.length);
  const daun = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.4, 0), bahan('#3F8F3A'), POKOK.length);
  const m4 = new THREE.Matrix4();
  POKOK.forEach(([x, y], k) => {
    const s = 0.8 + ((k * 37) % 10) / 20;
    batang.setMatrixAt(k, m4.makeTranslation(X(x), 1.5, Z(y)));
    daun.setMatrixAt(k, m4.makeScale(s, s * 1.1, s).setPosition(X(x), 3 + 2 * s, Z(y)));
  });
  scene.add(batang, daun);
}

// ------------------------- TEMPAT BERKUMPUL & LALUAN -------------------
function binaTempatBerkumpul() {
  const t = TEMPAT_BERKUMPUL, r = t.r * S;
  const cincin = new THREE.Mesh(new THREE.RingGeometry(r - 0.8, r, 48), new THREE.MeshBasicMaterial({ color: '#00C853', side: THREE.DoubleSide }));
  cincin.rotation.x = -Math.PI / 2; cincin.position.set(X(t.x), 0.08, Z(t.y)); scene.add(cincin);
  const isi = new THREE.Mesh(new THREE.CircleGeometry(r - 0.8, 48), new THREE.MeshBasicMaterial({ color: '#00C853', transparent: true, opacity: 0.25, depthWrite: false }));
  isi.rotation.x = -Math.PI / 2; isi.position.set(X(t.x), 0.07, Z(t.y)); scene.add(isi);
  scene.add(kotak(0.2, 5, 0.2, bahan('#ffffff'), X(t.x), 2.5, Z(t.y)));
  const papan = sprite('TEMPAT BERKUMPUL', '#00A844', '#ffffff', 14, true);
  papan.position.set(X(t.x), 7, Z(t.y)); scene.add(papan);
}

const ke3D = ([x, y, a]) => new THREE.Vector3(X(x), (a - 1) * H + 0.6, Z(y));
const geomKon = new THREE.ConeGeometry(0.9, 2.2, 10);
const matKon = new THREE.MeshBasicMaterial({ color: '#FF1744', depthTest: false, transparent: true });
const laluanAktif = []; // {jalur, kon, panjang, seg}

function buatLaluan(titik, simpanDalam) {
  const pts = titik.map(ke3D);
  const kumpulan = new THREE.Group();
  const lengkung = new THREE.CurvePath();
  for (let i = 0; i < pts.length - 1; i++) lengkung.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
  const garis = new THREE.Mesh(new THREE.TubeGeometry(lengkung, pts.length * 12, 0.22, 6, false),
    new THREE.MeshBasicMaterial({ color: '#FF1744', depthTest: false, transparent: true, opacity: 0.55 }));
  garis.renderOrder = 20; kumpulan.add(garis);
  const seg = []; let panjang = 0;
  for (let i = 0; i < pts.length - 1; i++) { const l = pts[i].distanceTo(pts[i + 1]); seg.push({ a: pts[i], b: pts[i + 1], mula: panjang, l }); panjang += l; }
  const jarak = 4.5, n = Math.max(2, Math.ceil(panjang / jarak));
  const kon = new THREE.InstancedMesh(geomKon, matKon, n);
  kon.renderOrder = 21; kon.frustumCulled = false; kumpulan.add(kon);
  const d = { kumpulan, kon, seg, panjang, jarak, n };
  laluanAktif.push(d);
  simpanDalam.add(kumpulan);
  return d;
}
const naik = new THREE.Vector3(0, 1, 0), tmpV = new THREE.Vector3(), tmpQ = new THREE.Quaternion(), tmpM = new THREE.Matrix4(), satu = new THREE.Vector3(1, 1, 1);
function gerakLaluan(masa) {
  for (const d of laluanAktif) {
    if (!d.kumpulan.visible || !d.kumpulan.parent?.visible) continue;
    const offset = (masa * 3.5) % d.jarak;
    for (let k = 0; k < d.n; k++) {
      let s = offset + k * d.jarak;
      if (s > d.panjang) s = d.panjang;
      const sg = d.seg.find(q => s <= q.mula + q.l) || d.seg[d.seg.length - 1];
      tmpV.copy(sg.a).lerp(sg.b, sg.l ? (s - sg.mula) / sg.l : 0);
      tmpQ.setFromUnitVectors(naik, sg.b.clone().sub(sg.a).normalize());
      d.kon.setMatrixAt(k, tmpM.compose(tmpV, tmpQ, satu));
    }
    d.kon.instanceMatrix.needsUpdate = true;
  }
}

const laluanUmum = []; // { blok, aras, d }
function binaLaluanKecemasan() {
  for (const L of LALUAN) for (const a of L.aras) {
    const titik = L.pts.map(([x, y, ar]) => [x, y, ar === 'A' ? a : ar]);
    const d = buatLaluan(titik, kumpKecemasan);
    laluanUmum.push({ blok: L.blok, aras: a, x: L.x || [-1e9, 1e9], d, titik });
  }
}
let laluanBilik = null;
function laluanUntuk(info) {
  const t = TEMPAT_BERKUMPUL;
  const px = info.pintu[0];
  const L = laluanUmum.find(l => l.blok === info.blok && l.aras === info.aras && px >= l.x[0] && px < l.x[1]);
  if (!L) return [[...info.pintu, 1], [t.x + 10, t.y, 1]]; // bangunan lain: terus ke padang
  // pintu bilik (di tengah koridor) → titik kedua laluan dan seterusnya
  return [[...info.pintu, info.aras], ...L.titik.slice(1)];
}

// ------------------------- SOROTAN (GARIS BERCAHAYA) -------------------
function buatSorot(info, warna) {
  const box = new THREE.Box3().setFromObject(info.mesh).expandByScalar(0.15);
  const saiz = box.getSize(new THREE.Vector3()), pusat = box.getCenter(new THREE.Vector3());
  if (saiz.y < 1) { saiz.y = 1; }
  const geo = new THREE.BoxGeometry(saiz.x, saiz.y, saiz.z);
  const g = new THREE.Group(); g.position.copy(pusat);
  const garis = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: warna, depthTest: false, transparent: true }));
  const kulit = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: warna, transparent: true, opacity: 0.25, depthTest: false, depthWrite: false }));
  garis.renderOrder = 25; kulit.renderOrder = 24;
  g.add(kulit, garis); g.userData = { garis, kulit, info };
  kumpSorot.add(g); return g;
}
function kosongSorot(jenis) {
  for (const c of [...kumpSorot.children]) if (!jenis || c.userData.jenis === jenis) { kumpSorot.remove(c); c.children.forEach(o => { o.geometry.dispose(); o.material.dispose(); }); }
}

// ------------------------- BINA SEMUA ----------------------------------
binaTanah();
BLOK.forEach(binaBlok);
JEJANTAS.forEach(binaJejantas);
LAIN.forEach(binaLain);
binaPagar();
binaPokok();
binaTempatBerkumpul();
binaLaluanKecemasan();

// ------------------------- KAMERA: PAPARAN PENUH ----------------------
const kotakSekolah = (() => {
  const xs = PAGAR.titik.map(p => X(p[0])), zs = PAGAR.titik.map(p => Z(p[1]));
  return new THREE.Box3(new THREE.Vector3(Math.min(...xs), 0, Math.min(...zs)), new THREE.Vector3(Math.max(...xs), ARAS_MAKS * H + 2, Math.max(...zs)));
})();
function bucuKotak(b) {
  const r = [];
  for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) r.push(new THREE.Vector3(x, y, z));
  return r;
}
function jarakMuat(arah, pusat, bucu) {
  const cam = camera.clone(); let lo = 5, hi = 1500;
  for (let i = 0; i < 28; i++) {
    const mid = (lo + hi) / 2;
    cam.position.copy(pusat).addScaledVector(arah, mid); cam.lookAt(pusat); cam.updateMatrixWorld();
    const muat = bucu.every(v => { const p = v.clone().project(cam); return Math.abs(p.x) < 0.94 && Math.abs(p.y) < 0.9 && p.z < 1; });
    if (muat) hi = mid; else lo = mid;
  }
  return hi;
}
function kiraPaparanPenuh() {
  const pusat = kotakSekolah.getCenter(new THREE.Vector3()); pusat.y = 0;
  const bucu = bucuKotak(kotakSekolah);
  let terbaik = null;
  const el = THREE.MathUtils.degToRad(PANDANGAN.condong);
  for (let az = -PANDANGAN.pusinMaks; az <= PANDANGAN.pusinMaks; az += 5) {
    const r = THREE.MathUtils.degToRad(az);
    const arah = new THREE.Vector3(Math.sin(r) * Math.cos(el), Math.sin(el), -Math.cos(r) * Math.cos(el)).normalize();
    const j = jarakMuat(arah, pusat, bucu);
    // utamakan pandangan dari hadapan (utara) jika saiznya hampir sama
    const skor = j * (1 + Math.abs(az + PANDANGAN.arah) / 150);
    if (!terbaik || skor < terbaik.skor) terbaik = { skor, pos: pusat.clone().addScaledVector(arah, j), pusat };
  }
  return terbaik;
}
let animKamera = null;
function terbangKe(pos, sasaran, masa = 0.9) {
  animKamera = { dari: camera.position.clone(), ke: pos.clone(), sDari: controls.target.clone(), sKe: sasaran.clone(), t0: performance.now(), masa: masa * 1000 };
  perluRender = true;
}
function paparanPenuh(segera = false) {
  const p = kiraPaparanPenuh();
  if (segera) { camera.position.copy(p.pos); controls.target.copy(p.pusat); controls.update(); }
  else terbangKe(p.pos, p.pusat);
}
function terbangKeBilik(info) {
  const box = new THREE.Box3().setFromObject(info.mesh), pusat = box.getCenter(new THREE.Vector3());
  const arah = camera.position.clone().sub(controls.target).normalize();
  if (arah.y < 0.5) { arah.y = 0.75; arah.normalize(); }
  terbangKe(pusat.clone().addScaledVector(arah, info.lain ? 45 : 55), pusat);
}

// ------------------------- KEADAAN & UI --------------------------------
let arasPilih = 0, dipilih = null, kecemasan = false, hasilCari = [], perluRender = true;
const elAras = document.getElementById('aras'), elPanel = document.getElementById('panel'), elIsi = document.getElementById('isi');
const elCari = document.getElementById('cari'), elKec = document.getElementById('kecemasan');

const butangAras = [];
for (let a = 0; a <= ARAS_MAKS; a++) {
  const b = document.createElement('button');
  b.textContent = a === 0 ? 'Semua' : 'Aras ' + a;
  b.onclick = () => setAras(a);
  elAras.appendChild(b); butangAras.push(b);
}
function setAras(a) {
  arasPilih = a;
  butangAras.forEach((b, i) => b.classList.toggle('aktif', i === a));
  for (let k = 1; k <= ARAS_MAKS; k++) kumpAras[k].visible = a === 0 || k <= a;
  kumpBumbung.visible = a === 0;
  for (const s of papanBlok) s.position.y = (a === 0 ? s.userData.nAras : Math.min(a, s.userData.nAras)) * H + (a === 0 ? 5 : 3);
  kemasKecemasan(); perluRender = true;
}

const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function papar(html) { elIsi.innerHTML = html; elPanel.hidden = false; }
function tutupPanel() {
  elPanel.hidden = true; dipilih = null; kosongSorot('pilih'); kemasKecemasan(); perluRender = true;
}
document.getElementById('tutup').onclick = () => { tutupPanel(); if (hasilCari.length) { elCari.value = ''; cari(''); } };

function teksLaluan(info) {
  const t = TEMPAT_BERKUMPUL.nama;
  const lokasi = [info.blok, 'Aras ' + info.aras].filter(Boolean).join(', ');
  const langkah = info.aras > 1
    ? `ikut anak panah merah di sepanjang koridor ke tangga, turun ke Aras 1, kemudian terus ke Tempat Berkumpul (${t}).`
    : `ikut anak panah merah keluar ke Tempat Berkumpul (${t}).`;
  return `Dari <b>${esc(info.nama)}</b> (${esc(lokasi)}): ${langkah}`;
}
function paparBilik(info) {
  const jalur = info.warnaKat.map(w => `<span class="jalur" style="background:${w}"></span>`).join('');
  const guru = GURU[info.nama];
  papar(`<h2>${esc(info.nama)}</h2>
    <p>${jalur}${esc(info.jenis)}</p>
    <p class="kecil">${info.blok ? esc(info.blok) + ' · ' : ''}Aras ${info.aras}</p>
    ${guru ? `<p>${esc(guru)}</p>` : ''}
    ${kecemasan ? `<p class="laluan">${teksLaluan(info)}</p>` : ''}
    <div class="tindak"><button class="merah" id="btnLaluanBilik">${kecemasan ? 'Sorok laluan kecemasan' : 'Laluan kecemasan dari sini'}</button></div>`);
  document.getElementById('btnLaluanBilik').onclick = () => setKecemasan(!kecemasan);
}
function pilih(info, { terbang = false } = {}) {
  dipilih = info;
  kosongSorot('pilih');
  const s = buatSorot(info, '#FFEB3B'); s.userData.jenis = 'pilih';
  if (arasPilih && info.aras > arasPilih) setAras(info.aras);
  if (terbang) { if (arasPilih !== info.aras && !info.lain) setAras(info.aras); if (kecemasan) paparanPenuh(); else terbangKeBilik(info); }
  paparBilik(info); kemasKecemasan(); perluRender = true;
}

// Carian: padankan nama ATAU jenis
function cari(q) {
  q = q.trim().toLowerCase();
  kosongSorot('cari'); hasilCari = [];
  if (!q) { if (!dipilih) elPanel.hidden = true; perluRender = true; return; }
  hasilCari = semuaTempat.filter(t => t.cari.includes(q));
  for (const t of hasilCari) { const s = buatSorot(t, '#FFFFFF'); s.userData.jenis = 'cari'; }
  if (hasilCari.length === 1) { pilih(hasilCari[0], { terbang: true }); }
  else if (hasilCari.length === 0) { kosongSorot('pilih'); dipilih = null; papar(`<h2>Tiada padanan</h2><p>Tiada tempat ditemui untuk "<b>${esc(q)}</b>". Cuba "kelas", "makmal", "tangga" atau "4 ADIL".</p>`); }
  else {
    kosongSorot('pilih'); dipilih = null; setAras(0); paparanPenuh();
    papar(`<h2>${hasilCari.length} tempat ditemui</h2><p class="kecil">Tekan nama untuk pergi ke tempat itu.</p>
      <ul>${hasilCari.map((t, i) => `<li><button data-i="${i}">${esc(t.nama)}${hasilCari.filter(u => u.nama === t.nama).length > 1 ? ` <span class="kecil">· ${esc(t.blok ? t.blok.replace('Blok ', '') + ', ' : '')}Aras ${t.aras}</span>` : ''}</button></li>`).join('')}</ul>`);
    elIsi.querySelectorAll('li button').forEach(b => b.onclick = () => pilih(hasilCari[+b.dataset.i], { terbang: true }));
  }
  kemasKecemasan(); perluRender = true;
}
let tCari = 0;
elCari.addEventListener('input', () => { clearTimeout(tCari); tCari = setTimeout(() => cari(elCari.value), 350); });
elCari.addEventListener('keydown', e => { if (e.key === 'Enter') { clearTimeout(tCari); cari(elCari.value); elCari.blur(); } });

// Laluan kecemasan
function setKecemasan(on) {
  kecemasan = on; elKec.classList.toggle('aktif', on);
  elKec.textContent = on ? 'Tutup Laluan' : 'Laluan Kecemasan';
  kemasKecemasan();
  if (on && dipilih) paparanPenuh();
  if (dipilih) paparBilik(dipilih);
  else if (on) papar(`<h2>Laluan Kecemasan</h2><p class="laluan">Ikut anak panah merah ke tangga, turun ke Aras 1 dan terus ke <b>Tempat Berkumpul (${esc(TEMPAT_BERKUMPUL.nama)})</b> yang ditanda bulatan hijau.</p><p class="kecil">Tekan mana-mana bilik untuk melihat laluan dari bilik itu sahaja.</p>`);
  else if (!hasilCari.length) elPanel.hidden = true;
  perluRender = true;
}
function kemasKecemasan() {
  kumpKecemasan.visible = kecemasan;
  if (laluanBilik) { kumpKecemasan.remove(laluanBilik.kumpulan); laluanAktif.splice(laluanAktif.indexOf(laluanBilik), 1); laluanBilik.kon.dispose(); laluanBilik.kumpulan.children[0].geometry.dispose(); laluanBilik = null; }
  for (const l of laluanUmum) l.d.kumpulan.visible = !dipilih && (arasPilih === 0 || l.aras === arasPilih);
  if (kecemasan && dipilih) laluanBilik = buatLaluan(laluanUntuk(dipilih), kumpKecemasan);
}
elKec.onclick = () => setKecemasan(!kecemasan);
document.getElementById('penuh').onclick = () => { setAras(0); paparanPenuh(); };

// Tekan vs seret (kurang 6 piksel = tekan)
const raycaster = new THREE.Raycaster(), tetikus = new THREE.Vector2();
let mula = null, bilJari = 0;
kanvas.addEventListener('pointerdown', e => { bilJari++; mula = bilJari === 1 ? [e.clientX, e.clientY] : null; sembunyiPetua(); });
kanvas.addEventListener('pointerup', e => {
  bilJari = Math.max(0, bilJari - 1);
  if (!mula) return;
  const gerak = Math.hypot(e.clientX - mula[0], e.clientY - mula[1]); mula = null;
  if (gerak >= 6) return;
  const r = kanvas.getBoundingClientRect();
  tetikus.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  raycaster.setFromCamera(tetikus, camera);
  const nampak = bolehTekan.filter(m => { let o = m; while (o) { if (!o.visible) return false; o = o.parent; } return true; });
  const kena = raycaster.intersectObjects(nampak, false);
  if (kena.length) pilih(kena[0].object.userData.info);
});
kanvas.addEventListener('pointercancel', () => { bilJari = Math.max(0, bilJari - 1); mula = null; });
function sembunyiPetua() { const p = document.getElementById('petua'); if (p) { p.style.opacity = 0; setTimeout(() => p.remove(), 900); } }
setTimeout(sembunyiPetua, 7000);

// ------------------------- SAIZ & GELUNG RENDER -----------------------
function ubahSaiz() {
  const w = pentas.clientWidth, h = pentas.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); perluRender = true;
}
new ResizeObserver(ubahSaiz).observe(pentas);
controls.addEventListener('change', () => { perluRender = true; });

let berjalan = true;
function gelung(t) {
  if (!berjalan) return;
  requestAnimationFrame(gelung);
  const masa = t / 1000;
  if (animKamera) {
    let u = Math.min(1, (t - animKamera.t0) / animKamera.masa); const e = u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
    camera.position.lerpVectors(animKamera.dari, animKamera.ke, e); controls.target.lerpVectors(animKamera.sDari, animKamera.sKe, e);
    if (u >= 1) animKamera = null; perluRender = true;
  }
  controls.update();
  const ada = kumpSorot.children.length > 0;
  if (ada) {
    const denyut = 0.5 + 0.5 * Math.sin(masa * 5);
    for (const s of kumpSorot.children) { s.userData.kulit.material.opacity = 0.12 + 0.28 * denyut; s.userData.garis.material.opacity = 0.55 + 0.45 * denyut; }
  }
  if (kecemasan) gerakLaluan(masa);
  if (perluRender || ada || kecemasan) { renderer.render(scene, camera); perluRender = false; }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) berjalan = false;
  else if (!berjalan) { berjalan = true; perluRender = true; requestAnimationFrame(gelung); }
});

ubahSaiz();
setAras(0);
paparanPenuh(true);
document.getElementById('muat').remove();
requestAnimationFrame(gelung);

// Untuk ujian automatik (tidak menjejaskan pengguna)
window.__pelan = { semuaTempat, cari, setAras, setKecemasan, pilih, laluanUmum, camera, controls, kumpKecemasan };
