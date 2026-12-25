// =====================================================================
//  PELAN SEKOLAH 3D — SK TAMAN SRI PULAI (PELAN LANTAI 2027)
//  Semua data sekolah ada di bahagian DATA di bawah. Cikgu boleh tukar
//  nama bilik terus di sini (simpan fail, kemudian muat semula laman).
//  Kedudukan diukur dalam PIKSEL pada gambar pelan lantai asal (1283 x 713).
//  x = kiri ke kanan, y = atas ke bawah. Atas pelan = hadapan (jalan, utara).
// =====================================================================

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// ------------------------- TETAPAN UMUM ------------------------------
const NAMA_SEKOLAH = 'SK Taman Sri Pulai';
const SKALA = 0.1;            // 1 piksel pelan = 0.1 unit 3D (lebih kurang 1 unit = 1 meter)
const PUSAT = [640, 360];     // titik tengah pelan (piksel) = titik tengah model 3D
const TINGGI_ARAS = 3.4;      // tinggi satu aras (unit 3D)
const LEBAR_KORIDOR = 25;     // lebar koridor (piksel pelan)

// ------------------------- BLOK BERTINGKAT ---------------------------
// nama     : nama blok          tanda : warna papan nama blok
// y        : [atas, bawah] jalur bilik dalam pelan (piksel)
// koridor  : -1 = koridor di sebelah atas pelan (utara), 1 = sebelah bawah
// warna    : warna sebenar bangunan dari foto (dinding, tiang, bumbung,
//            tembok koridor ikut aras [aras1, aras2, ...])
// sepanduk : tulisan pada tembok koridor (ikut aras), setiap cebisan [teks, warna]
// tanggaLuar : tangga di luar jalur bilik [nama, x0, y0, x1, y1, pintu]
//            pintu (pilihan): 'timur' / 'barat' = masuk dari sisi itu; tiada = masuk dari koridor
// aras     : senarai bilik setiap aras, dari Aras 1 (bawah) ke atas.
//            Setiap bilik: [nama, x kiri, x kanan]
//            Pilihan: [nama, x0, x1, d0, d1] — d0..d1 = bahagian kedalaman bilik
//            (0 = tepi koridor, 1 = tepi belakang), untuk bilik yang dibahagi dua.
//  • "Tangga", "Tandas" dan "Laluan" dikenali daripada nama.
//  • Kelas dua sesi ditulis "6 AMAN / 2 AMAN" (satu bilik, dua kelas).
//  • Blok menegak (menegak: true): x = [kiri, kanan] jalur bilik, bilik ditulis
//    [nama, y atas, y bawah]; koridor -1 = sebelah barat, 1 = sebelah timur.
const BLOK = [
  {
    nama: 'Blok A', y: [150, 230], koridor: -1, tanda: '#1565C0',
    warna: { dinding: '#F2B35E', tiang: '#D9776A', bumbung: '#6E9FC2', tembok: ['#F2B35E', '#C9D1DB', '#F2A43A'] },
    sepanduk: {
      2: [['MURID CERIA ', '#C62828'], ['GURU BAHAGIA ', '#1A237E'], ['SEKOLAH BITARA ', '#1A237E'], ['NEGARA SEJAHTERA', '#3F8ED0']],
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
        ['Bilik Guru 1', 497, 600], ['Bilik Guru 2', 600, 807], ['4 ADAB / 1 ADAB', 807, 909],
        ['Laluan', 909, 940], ['Stor Am', 940, 975],
      ],
      [ // Aras 3
        ['Tandas', 428, 462], ['Tangga', 462, 497],
        ['2 AKTIF', 497, 600], ['6 AMAN / 2 AMAN', 600, 704], ['6 AFDAL / 2 AFDAL', 704, 807], ['6 AKRAB / 2 AKRAB', 807, 909],
        ['Laluan', 909, 940], ['Stor Am', 940, 975],
      ],
    ],
  },
  {
    nama: 'Blok B', y: [305, 385], koridor: -1, tanda: '#EF6C00',
    tanggaLuar: [['Tangga 2 (hujung kantin)', 1146, 254, 1180, 280]],
    warna: { dinding: '#F5C66A', tiang: '#E08C7A', bumbung: '#78A8CE', tembok: ['#F5C66A', '#F5C66A', '#F5C66A'] },
    aras: [
      [ // Aras 1
        ['Tandas', 600, 635], ['Tangga', 635, 668],
        ['Kedai Buku', 668, 705], ['Bilik Peperiksaan', 705, 875], ['Kedai Buku 2', 875, 909],
        ['Laluan', 909, 940], ['Dewan Tertutup', 940, 1205],
      ],
      [ // Aras 2
        ['Tandas', 600, 635], ['Tangga', 635, 668],
        ['Bilik Pemulihan', 668, 775], ['Stor Am', 775, 806], ['4 AMAN / 1 AMAN', 806, 909],
        ['Laluan', 909, 940],
        ['4 AFDAL / 1 AFDAL', 940, 1035], ['4 AKRAB / 1 AKRAB', 1035, 1120], ['4 AKTIF / 1 AKTIF', 1120, 1205],
      ],
      [ // Aras 3
        ['Tandas', 600, 635], ['Tangga', 635, 668],
        ['Musalla At-Taqwa', 668, 806], ['Bilik Tasmik', 806, 909],
        ['Laluan', 909, 940],
        ['Bilik Seni 1', 940, 1035], ['Bilik Seni 2', 1035, 1120], ['2 ADAB', 1120, 1205],
      ],
    ],
  },
  {
    nama: 'Blok C', y: [460, 540], koridor: -1, tanda: '#2E7D32',
    tanggaLuar: [['Tangga 2 (dekat Laluan)', 875, 402, 907, 435, 'timur']], // pintu masuk dari Laluan (timur)
    warna: { dinding: '#F6C9B6', tiang: '#E58F86', bumbung: '#6E9FC2', tembok: ['#F6C9B6', '#F2AE9E', '#F2AE9E'] },
    aras: [
      [ // Aras 1
        ['Tandas', 395, 428], ['Tangga', 428, 462],
        ['Bengkel RBT', 462, 633], ['Prasekolah A', 633, 807], ['Bilik Moral', 807, 875], ['Bilik Kaunseling', 875, 978],
      ],
      [ // Aras 2
        ['Tandas', 395, 428], ['Tangga', 428, 462],
        ['Studio TVPSS', 462, 565], ['Stor', 565, 600], ['Perpustakaan Pustaka Citra Ilmu', 600, 875], ['Bilik Kosong', 875, 978],
      ],
      [ // Aras 3
        ['Tandas', 395, 428], ['Tangga', 428, 462],
        ['Stor', 462, 497], ['Stor 2', 497, 532], ['Makmal Sains', 532, 668],
        ['6 AKTIF', 668, 772], ['6 ADIL', 772, 875], ['6 ADAB', 875, 978],
      ],
    ],
  },
  {
    // Blok K: satu tingkat, 3 bilik darjah, panjang hingga ke selatan (ikut lakaran cikgu).
    nama: 'Blok K', menegak: true, x: [300, 347], koridor: 1, tanda: '#6A1B9A',
    warna: { dinding: '#F5C66A', tiang: '#E08C7A', bumbung: '#6E9FC2', tembok: ['#F5C66A'] },
    aras: [
      [ ['1 ADIL', 231, 291], ['2 ADIL', 291, 351], ['4 ADIL', 351, 411] ],
    ],
  },
  {
    // Blok M (baharu 2027): 4 tingkat, koridor menghadap timur (ke Blok K).
    // Tangga di kedua-dua hujung; Bilik Suis di utara; tandas di selatan.
    nama: 'Blok M', menegak: true, x: [165, 245], koridor: 1, tanda: '#00838F',
    warna: { dinding: '#F7E3B5', tiang: '#D98B6F', bumbung: '#5D8FB8', tembok: ['#F7E3B5', '#EFC48B', '#EFC48B', '#EFC48B'] },
    aras: [
      [ // Aras 1
        ['Tangga Utara', 137, 152], ['Bilik Suis', 152, 167],
        ['Bilik Sukan', 167, 199], ['Bilik PPKI', 199, 230], ['PK 1', 230, 260], ['PK 2', 260, 292], ['PK 3', 292, 323], ['PK 4', 323, 354],
        ['Tangga Selatan', 354, 370], ['Tandas Lelaki', 370, 385], ['Tandas Perempuan', 385, 401],
      ],
      [ // Aras 2
        ['Tangga Utara', 137, 152], ['Bilik Suis', 152, 167],
        ['Bilik Koko', 167, 230], ['Bilik PJK', 230, 260], ['Bilik Guru M', 260, 292], ['Bilik GPK', 292, 323], ['PK 5', 323, 354],
        ['Tangga Selatan', 354, 370], ['Tandas Lelaki', 370, 385], ['Tandas Perempuan', 385, 401],
      ],
      [ // Aras 3
        ['Tangga Utara', 137, 152], ['Bilik Suis', 152, 167],
        ['Stor Am', 167, 199], ['5 AMAN / 3 AMAN', 199, 230], ['5 AKTIF / 3 AKTIF', 230, 260], ['Bilik Alatan', 260, 292], ['Bilik Muzik', 292, 354],
        ['Tangga Selatan', 354, 370], ['Tandas Lelaki', 370, 385], ['Tandas Perempuan', 385, 401],
      ],
      [ // Aras 4
        ['Tangga Utara', 137, 152], ['Bilik Suis', 152, 167],
        ['5 AKRAB / 3 AKRAB', 167, 214], ['5 AFDAL / 3 AFDAL', 214, 260], ['5 ADIL / 3 ADIL', 260, 307], ['5 ADAB / 3 ADAB', 307, 354],
        ['Tangga Selatan', 354, 370], ['Tandas Lelaki', 370, 385], ['Tandas Perempuan', 385, 401],
      ],
    ],
  },
];

// ------------------------- JEJANTAS ----------------------------------
const JEJANTAS = [
  { nama: 'Laluan Blok A – Blok B', x0: 909, x1: 940, y0: 230, y1: 280, aras: [1, 2, 3] },
  { nama: 'Laluan Blok B – Blok C', x0: 909, x1: 940, y0: 385, y1: 435, aras: [1, 2, 3] },
];

// ------------------------- BANGUNAN & KAWASAN LAIN ---------------------
// [nama, x0, y0, x1, y1, tinggi, warna dinding, warna bumbung, jenis, blok]
// jenis: 'bangunan' (bumbung pelana), 'dewan' (bumbung limas), 'dewan-terbuka' (bumbung tinggi
//        bertiang + pentas; pilihan { pentas: 'barat'|'timur', tulisan }), 'pondok'
//        (tiang + bumbung tanpa dinding), 'laluan' (laluan berbumbung),
//        'pentas' (pentas + tiang bendera), 'kawasan' (lantai), 'padang' (rumput)
const LAIN = [
  ['Padang Serbaguna',             15, 110, 150, 430, 0, '#6DB35A', null, 'padang'],
  ['Tempat Letak Kereta',         432,  42, 935, 118, 0, '#5E6266', null, 'kawasan'],
  ['Dewan Sinergi',               600, 232, 905, 279, 7.5, '#d9d4c8', '#5F8FB8', 'dewan-terbuka', null, { pentas: 'barat', tulisan: 'DEWAN SINERGI' }],
  ['Ruang RMT',                   945, 232, 1143, 285, 3.4, '#d9d4c8', '#5F8FB8', 'pondok'],
  ['Pondok Jaga',                 323,  42, 395,  72, 3.0, '#F3E3C3', '#B8473F', 'bangunan', 'F'],
  ['Astaka',                       15,  42, 120,  72, 3.5, '#E8E0D0', '#4F86BF', 'pondok'],
  ['Laluan Berbumbung ke Astaka', 120,  52, 140,  64, 2.6, '#cccccc', '#4F86BF', 'laluan'],
  ['Laluan Berbumbung ke Pondok Jaga', 185, 52, 323, 64, 2.6, '#cccccc', '#4F86BF', 'laluan'],
  ['Laluan Berbumbung Tepi Jalan', 445, 32, 1255,  40, 2.6, '#cccccc', '#B8473F', 'laluan'],
  ['Pentas & Tiang Bendera',      770, 106, 830, 120, 0.8, '#2E9E4F', '#ffffff', 'pentas'],
  ['Bilik Guru (L)',              945,  42, 1035,  72, 3.2, '#F5C66A', '#6E9FC2', 'bangunan', 'D'],
  ['Ruang Penyediaan Kantin',    1060,  42, 1203, 133, 3.5, '#F6E7C8', '#7FAED0', 'dewan', 'D'],
  ['Kantin',                     1033, 135, 1203, 230, 4.5, '#F6E7C8', '#7FAED0', 'dewan', 'D'],
  ['Ruang Rehat Guru',           1205, 165, 1262, 230, 3.2, '#F6E7C8', '#7FAED0', 'bangunan', 'D'],
  ['Galeri Sejarah',              985, 135, 1030, 182, 3.0, '#FFFFFF', '#4F86BF', 'bangunan'],
  ['Hub PAK21',                   985, 182, 1030, 230, 3.0, '#FFFFFF', '#4F86BF', 'bangunan'],
  ['Bilik Pam Bomba',            1033, 445, 1105, 522, 3.0, '#E8E0D0', '#B8473F', 'bangunan', 'E'],
  ['Prasekolah B & C',             15, 445, 120, 522, 3.5, '#F7D88A', '#B8473F', 'bangunan', 'J'],
  ['Makmal Multimedia',           155, 445, 358, 522, 4.0, '#F5C66A', '#6E9FC2', 'bangunan', 'G'],
];

// ------------------------- JALAN DALAM KAWASAN SEKOLAH -------------------
// [nama, x0, y0, x1, y1, garisan]  garisan: 'tengah' = garis putus-putus di tengah,
// 'petak' = garisan petak letak kenderaan, null = tiada garisan
const JALAN = [
  ['Jalan Pintu Pagar 2',    143, 28, 182,  92, null],     // dari pintu pagar kedua (barat)
  ['Jalan Masuk',            143, 72, 442,  92, null],      // antara dua pintu pagar
  ['Dataran Utara Blok K',   271, 92, 425, 200, 'petak'],   // kawasan berturap di utara Blok K
  ['Jalan Antara Blok M & K', 271, 92, 300, 415, null],     // sebelah barat Blok K
  ['Jalan Timur Blok K',     385, 28, 425, 425, null],      // dari pintu pagar utama ke selatan
];

// ------------------------- PAGAR, POKOK, KERETA -------------------------
const PAGAR = {
  titik: [[8, 28], [1278, 28], [1278, 250], [1180, 706], [8, 706]], // sempadan sekolah
  pintu: [[398, 442], [145, 180]], // pintu pagar: [x kiri, x kanan] pada sempadan atas (utama, kedua)
  papanTanda: [300, 22],          // papan tanda sekolah (di luar pagar, tepi jalan)
};
const POKOK = [ // [x, y, jenis] jenis: 'k' = pokok kelapa/palma, lain = pokok rendang
  [30, 95], [70, 92], [20, 230], [20, 330], [25, 420], [140, 436], [275, 436],
  [20, 560], [60, 625], [140, 680], [260, 690], [700, 690], [820, 650], [950, 600], [1050, 600],
  [1130, 560], [1250, 275], [1240, 100], [1150, 300], [680, 610], [300, 560], [1010, 300], [1090, 410],
  [1180, 140, 'k'], [1210, 300, 'k'], [990, 560, 'k'], [520, 650, 'k'],
];

// ------------------------- WARNA KATEGORI ----------------------------
const KATEGORI = {
  tahun1: { warna: '#E53935', jenis: 'Kelas Tahun 1' },
  tahun2: { warna: '#FB8C00', jenis: 'Kelas Tahun 2' },
  tahun3: { warna: '#FDD835', jenis: 'Kelas Tahun 3' },
  tahun4: { warna: '#43A047', jenis: 'Kelas Tahun 4' },
  tahun5: { warna: '#1E88E5', jenis: 'Kelas Tahun 5' },
  tahun6: { warna: '#8E24AA', jenis: 'Kelas Tahun 6' },
  pk: { warna: '#26A69A', jenis: 'Pendidikan Khas' },
  prasekolah: { warna: '#F06292', jenis: 'Prasekolah' },
  pentadbiran: { warna: '#3949AB', jenis: 'Pentadbiran' },
  makmal: { warna: '#00897B', jenis: 'Makmal / STEM' },
  khas: { warna: '#8D6E63', jenis: 'Bilik Khas' },
  kantin: { warna: '#FFB300', jenis: 'Kantin' },
  tandas: { warna: '#4FC3F7', jenis: 'Tandas' },
  tangga: { warna: '#546E7A', jenis: 'Tangga' },
  stor: { warna: '#9E9E9E', jenis: 'Stor / Utiliti' },
  laluan: { warna: '#B0BEC5', jenis: 'Laluan' },
  kawasan: { warna: '#7CB342', jenis: 'Kawasan' },
};
// Kenal pasti kategori daripada nama bilik. Tambah kata kunci di sini jika perlu.
function kenalKategori(nama) {
  const n = nama.toLowerCase();
  const tahun = [...nama.matchAll(/(?:^|\/)\s*([1-6])\s+[A-Z]/g)].map(m => +m[1]);
  if (tahun.length) return { kat: 'tahun' + tahun[0], tahun };
  const uji = [
    ['tandas', /tandas/], ['tangga', /tangga/], ['stor', /^stor|suis|alatan|kosong/], ['prasekolah', /prasekolah/],
    ['pk', /^pk \d|ppki|pendidikan khas|p\. khas/], ['kantin', /kantin/],
    ['makmal', /makmal|sains|multimedia|tvpss|bengkel|rbt|pak21/],
    ['pentadbiran', /pejabat|gpk|pkp|\bgb\b|hem|\bkk\b|cetak|bilik guru|fail|spbt|rehat guru|pondok jaga/],
    ['laluan', /laluan/], ['kawasan', /padang|letak kereta|astaka|pentas|sinergi|rmt/],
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
const K_MAYA = 1000; // blok menegak dibina sebagai blok mendatar "maya" lalu diputar 90°
const telefon = matchMedia('(pointer: coarse)').matches;

// ------------------------- PETA PERLANGGARAN (mod jalan-jalan) ---------
// Grid 2D setiap aras: lantai (boleh dipijak), halang (dinding/tiang/pagar), tangga.
const PG = { s: 0.2, x0: -68, z0: -46, nx: 680, nz: 420 };
const B_LANTAI = 1, B_HALANG = 2, B_TANGGA = 4;
const petaAras = [];
for (let a = 1; a <= ARAS_MAKS; a++) petaAras[a] = new Uint8Array(PG.nx * PG.nz);
function tandaKotakXZ(a, x0, z0, x1, z1, bit) {
  const p = petaAras[a]; if (!p) return;
  const i0 = Math.max(0, Math.floor((x0 - PG.x0) / PG.s)), i1 = Math.min(PG.nx - 1, Math.ceil((x1 - PG.x0) / PG.s) - 1);
  const k0 = Math.max(0, Math.floor((z0 - PG.z0) / PG.s)), k1 = Math.min(PG.nz - 1, Math.ceil((z1 - PG.z0) / PG.s) - 1);
  for (let k = k0; k <= k1; k++) for (let i = i0; i <= i1; i++) p[k * PG.nx + i] |= bit;
}
function tandaG(a, geom, bit) { geom.computeBoundingBox(); const b = geom.boundingBox; tandaKotakXZ(a, b.min.x, b.min.z, b.max.x, b.max.z, bit); return geom; }
const halangG = (a, g) => tandaG(a, g, B_HALANG), lantaiG = (a, g) => tandaG(a, g, B_LANTAI);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// ------------------------- PENYAMPAI & ADEGAN -------------------------
const kanvas = document.getElementById('kanvas');
const pentas = document.getElementById('pentas');
const renderer = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.95;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
const ANISO = Math.min(8, renderer.capabilities.getMaxAnisotropy());

const labelRenderer = new CSS2DRenderer({ element: document.getElementById('lapisLabel') });

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, 0.5, 4000);
scene.fog = new THREE.Fog('#d4e6f0', 260, 900);

// Langit & matahari
const arahMatahari = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(38), THREE.MathUtils.degToRad(-145));
const sky = new Sky(); sky.scale.setScalar(5000);
Object.assign(sky.material.uniforms, {});
sky.material.uniforms.turbidity.value = 5;
sky.material.uniforms.rayleigh.value = 1.4;
sky.material.uniforms.mieCoefficient.value = 0.004;
sky.material.uniforms.mieDirectionalG.value = 0.85;
sky.material.uniforms.sunPosition.value.copy(arahMatahari);
scene.add(sky);
{
  const pmrem = new THREE.PMREMGenerator(renderer);
  const sScene = new THREE.Scene(); const s2 = new Sky(); s2.scale.setScalar(5000);
  for (const k of ['turbidity', 'rayleigh', 'mieCoefficient', 'mieDirectionalG']) s2.material.uniforms[k].value = sky.material.uniforms[k].value;
  s2.material.uniforms.sunPosition.value.copy(arahMatahari); sScene.add(s2);
  scene.environment = pmrem.fromScene(sScene, 0, 0.1, 6000).texture;
  scene.environmentIntensity = 0.55;
}
const matahari = new THREE.DirectionalLight('#fff1dc', 2.6);
matahari.position.copy(arahMatahari).multiplyScalar(160);
matahari.castShadow = true;
matahari.shadow.mapSize.set(telefon ? 2048 : 4096, telefon ? 2048 : 4096);
Object.assign(matahari.shadow.camera, { left: -95, right: 95, top: 80, bottom: -80, near: 20, far: 420 });
matahari.shadow.bias = -0.0004; matahari.shadow.normalBias = 0.04;
scene.add(matahari, matahari.target);
scene.add(new THREE.HemisphereLight('#dfeefa', '#6f7f5a', 0.7));

const controls = new OrbitControls(camera, kanvas);
controls.enableDamping = true; controls.dampingFactor = 0.1;
controls.maxPolarAngle = 1.45; controls.minDistance = 8; controls.maxDistance = 420;
controls.screenSpacePanning = true; controls.autoRotateSpeed = 0.7;

// Kumpulan objek ikut aras
const kumpAras = [];
for (let a = 1; a <= ARAS_MAKS; a++) { const g = new THREE.Group(); g.userData = { sasaranY: 0, nampak: true }; kumpAras[a] = g; scene.add(g); }
const kumpBumbung = new THREE.Group(); kumpBumbung.userData = { sasaranY: 0, nampak: true }; scene.add(kumpBumbung);
const kumpSorot = new THREE.Group(); scene.add(kumpSorot);
const bilik = [];        // { info, kotak (Box3 asas), a }
const labelBlok = [];

// ------------------------- TEKSTUR (dilukis sendiri) ---------------------
function kanvasBaru(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tekstur(c, ulang = false) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO;
  if (ulang) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
let benih = 12345; const rawak = () => ((benih = (benih * 16807) % 2147483647) / 2147483647);
function bintik(ctx, w, h, n, alfa, saiz = 2) {
  for (let i = 0; i < n; i++) { const v = rawak() < 0.5 ? 0 : 255; ctx.fillStyle = `rgba(${v},${v},${v},${alfa * rawak()})`; ctx.fillRect(rawak() * w, rawak() * h, saiz, saiz); }
}
const MOD_TINGKAP = 3.0; // satu modul tingkap = 3 unit
function teksturFasad(warna) {
  const [c, ctx] = kanvasBaru(256, 290);
  ctx.fillStyle = warna; ctx.fillRect(0, 0, 256, 290); bintik(ctx, 256, 290, 2500, 0.05);
  ctx.fillStyle = 'rgba(0,0,0,.07)'; ctx.fillRect(0, 0, 256, 20);
  ctx.fillStyle = 'rgba(60,40,30,.22)'; ctx.fillRect(0, 272, 256, 18);
  // blok ventilasi (roster) di atas tingkap
  ctx.fillStyle = 'rgba(255,255,255,.35)'; for (let x = 52; x < 204; x += 19) ctx.fillRect(x, 40, 14, 14);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; for (let x = 52; x < 204; x += 19) ctx.fillRect(x + 3, 43, 8, 8);
  const wx = 38, wy = 84, ww = 180, wh = 128;
  ctx.fillStyle = '#dcdad4'; ctx.fillRect(wx - 8, wy + wh + 2, ww + 16, 9);
  ctx.fillStyle = '#5a6168'; ctx.fillRect(wx - 5, wy - 5, ww + 10, wh + 10);
  const g = ctx.createLinearGradient(0, wy, 0, wy + wh);
  g.addColorStop(0, '#d5e4ee'); g.addColorStop(0.45, '#8ea8b8'); g.addColorStop(1, '#3f5463');
  ctx.fillStyle = g; ctx.fillRect(wx, wy, ww, wh);
  ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 2;
  for (let y = wy + 7; y < wy + wh; y += 9) { ctx.beginPath(); ctx.moveTo(wx, y); ctx.lineTo(wx + ww, y); ctx.stroke(); }
  ctx.fillStyle = '#5a6168'; ctx.fillRect(wx + ww / 3 - 3, wy, 6, wh); ctx.fillRect(wx + 2 * ww / 3 - 3, wy, 6, wh);
  ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + 50, wy); ctx.lineTo(wx, wy + 70); ctx.fill();
  return tekstur(c, true);
}
function teksturZink(warna) {
  const [c, ctx] = kanvasBaru(128, 256);
  ctx.fillStyle = warna; ctx.fillRect(0, 0, 128, 256);
  for (let x = 0; x < 128; x += 8) {
    const g = ctx.createLinearGradient(x, 0, x + 8, 0);
    g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(0.5, 'rgba(0,0,0,.12)'); g.addColorStop(1, 'rgba(255,255,255,.18)');
    ctx.fillStyle = g; ctx.fillRect(x, 0, 8, 256);
  }
  for (let i = 0; i < 26; i++) { // kesan cuaca (seperti dalam foto)
    const x = rawak() * 128, w = 1 + rawak() * 4, h = 60 + rawak() * 190;
    ctx.fillStyle = `rgba(40,50,60,${0.05 + rawak() * 0.12})`; ctx.fillRect(x, 0, w, h);
  }
  bintik(ctx, 128, 256, 600, 0.06);
  return tekstur(c, true);
}
function teksturJubin(asas, garis, saiz = 128, petak = 4) {
  const [c, ctx] = kanvasBaru(saiz, saiz);
  ctx.fillStyle = asas; ctx.fillRect(0, 0, saiz, saiz); bintik(ctx, saiz, saiz, 900, 0.06);
  ctx.strokeStyle = garis; ctx.lineWidth = 1.5;
  for (let i = 0; i <= petak; i++) { const p = i * saiz / petak; ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, saiz); ctx.moveTo(0, p); ctx.lineTo(saiz, p); ctx.stroke(); }
  return tekstur(c, true);
}
function teksturRumput(asas = '#6aa84f') {
  const [c, ctx] = kanvasBaru(256, 256);
  ctx.fillStyle = asas; ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5000; i++) { const h = 90 + rawak() * 30, l = 28 + rawak() * 22; ctx.fillStyle = `hsla(${h},45%,${l}%,.35)`; ctx.fillRect(rawak() * 256, rawak() * 256, 2, 3); }
  return tekstur(c, true);
}
function teksturKonkrit(asas = '#c9c6bf') {
  const [c, ctx] = kanvasBaru(256, 256);
  ctx.fillStyle = asas; ctx.fillRect(0, 0, 256, 256); bintik(ctx, 256, 256, 6000, 0.07, 2);
  for (let i = 0; i < 12; i++) { ctx.fillStyle = `rgba(0,0,0,${0.03 * rawak()})`; ctx.beginPath(); ctx.arc(rawak() * 256, rawak() * 256, 20 + rawak() * 50, 0, 7); ctx.fill(); }
  return tekstur(c, true);
}

// ------------------------- BAHAN ---------------------------------------
const MAT = {};
function bahan(kunci, buat) { if (!MAT[kunci]) MAT[kunci] = buat(); return kunci; }
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.88, metalness: 0, ...o });
const kCat = w => bahan('cat:' + w, () => std(w, { side: THREE.DoubleSide }));
const kFasad = w => bahan('fasad:' + w, () => std('#ffffff', { map: teksturFasad(w) }));
const kZink = w => bahan('zink:' + w, () => std('#ffffff', { map: teksturZink(w), metalness: 0.35, roughness: 0.55, side: THREE.DoubleSide }));
bahan('lantai', () => std('#ffffff', { vertexColors: true, roughness: 0.6 }));
bahan('koridor', () => { const t = teksturJubin('#cfc8bc', 'rgba(90,80,70,.35)', 128, 2); t.repeat.set(1, 1); return std('#ffffff', { map: t, roughness: 0.7 }); });
bahan('siling', () => std('#ebe8e1'));
bahan('pintu', () => std('#6d4c35', { roughness: 0.6 }));
bahan('anakTangga', () => std('#c2bcb0'));
bahan('kaki', () => std('#7d8389', { metalness: 0.5, roughness: 0.5 }));

// ------------------------- PENGUMPUL GEOMETRI (digabung) ---------------
const timbunan = new Map();
function simpan(grp, kMat, geom, bayang = true) {
  const g = geom.index ? geom.toNonIndexed() : geom;
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  const k = grp.uuid + '|' + kMat + '|' + bayang;
  if (!timbunan.has(k)) timbunan.set(k, { grp, kMat, bayang, geoms: [] });
  timbunan.get(k).geoms.push(g);
}
function gabungSemua() {
  for (const t of timbunan.values()) {
    const geo = mergeGeometries(t.geoms, false);
    const m = new THREE.Mesh(geo, MAT[t.kMat]);
    m.castShadow = t.bayang; m.receiveShadow = true;
    if (geo.attributes.colorKat) m.userData.warna = { asal: geo.attributes.color, kat: geo.attributes.colorKat };
    t.grp.add(m);
    t.geoms.forEach(g => g.dispose());
  }
  timbunan.clear();
}
function skalaUV(g, w, h, d, m, mv = 0) {
  const uv = g.attributes.uv;
  for (let f = 0; f < 6; f++) {
    const su = f < 2 ? d / m : w / m, sv = (f === 2 || f === 3) ? d / (mv || m) : (mv ? h / mv : 1);
    for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * su, uv.getY(k) * sv); }
  }
}
function kotakG(w, h, d, x, y, z, T = null, uv = 0, uvv = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  if (uv) skalaUV(g, w, h, d, uv, uvv);
  g.translate(x, y, z); if (T) g.applyMatrix4(T); return g;
}
function warnakan(g, wAsal, wKat) {
  const n = g.attributes.position.count, a = new Float32Array(n * 3), b = new Float32Array(n * 3);
  const c1 = new THREE.Color(wAsal), c2 = new THREE.Color(wKat);
  for (let i = 0; i < n; i++) { a.set([c1.r, c1.g, c1.b], i * 3); b.set([c2.r, c2.g, c2.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.setAttribute('colorKat', new THREE.BufferAttribute(b, 3));
  return g;
}
// bumbung pelana (hip=false) atau limas (hip=true) dengan UV untuk tekstur zink
function geomBumbung(w, d, tinggi, hip) {
  const ikutX = w >= d, L = ikutX ? w : d, D = ikutX ? d : w;
  const r = hip ? Math.max((L - D) / 2, 0.01) : L / 2;
  const a = [-L / 2, 0, -D / 2], b = [L / 2, 0, -D / 2], c = [L / 2, 0, D / 2], e = [-L / 2, 0, D / 2];
  const p = [-r, tinggi, 0], q = [r, tinggi, 0];
  const muka = [[a, p, b], [b, p, q], [c, q, e], [e, q, p], [a, e, p], [b, q, c]];
  const pos = [], uv = [];
  muka.forEach((m, i) => m.forEach(v => { pos.push(...v); uv.push(i < 4 ? v[0] / 2 : v[2] / 2, i < 4 ? v[2] / 2 : v[0] / 2); }));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals(); if (!ikutX) g.rotateY(Math.PI / 2); return g;
}

// ------------------------- PERABOT (kotak unit, InstancedMesh) ----------
const PERABOT_BAHAN = {
  meja: '#c9a676', kerusi: '#3c6db0', papan: '#2c5a3a', almari: '#8a6a48', putih: '#e6e6e2',
  petak: '#9fb6c3', pentas: '#7a5230', kotak: '#b08b5a', sofa: '#6b4f9e', hijau: '#3f8f5a',
  lampu: '#ffffff', kipas: '#5d6166', besi: '#8a8f94',
};
const perabot = {}; // kunci `${aras}|${jenis}` → Matrix4[]
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
function letakPerabot(a, jenis, x, y, z, sx, sy, sz, T) {
  _p.set(x, y + sy / 2, z); _s.set(sx, sy, sz);
  const m = new THREE.Matrix4().compose(_p, _q, _s); if (T) m.premultiply(T);
  (perabot[a + '|' + jenis] ||= []).push(m);
}
function isiBilik(a, nama, kat, x0, x1, z0, z1, y0, T) {
  const n = nama.toLowerCase(), w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, f = y0 + 0.1;
  const P = (j, x, z, sx, sy, sz, yy = 0) => letakPerabot(a, j, x, f + yy, z, sx, sy, sz, T);
  const gridMeja = (ruangDepan = 2.2, dx = 1.35, dz = 1.25, besar = 1) => {
    P('papan', x0 + 0.12, cz, 0.06, 1.1, Math.min(3.2, d - 1.6), 0.9);
    P('meja', x0 + 1.1, cz, 0.7, 0.76, 1.3);
    for (let x = x0 + ruangDepan; x < x1 - 0.7; x += dx) for (let z = z0 + 1.0; z < z1 - 0.7; z += dz) {
      P('meja', x, z, 0.55 * besar, 0.72, 0.9 * besar); P('kerusi', x + 0.5, z, 0.38, 0.45, 0.38);
    }
  };
  if (kat.startsWith('tahun') || /peperiksaan|tasmik|pemulihan|moral/.test(n)) gridMeja();
  else if (kat === 'pk' || kat === 'prasekolah') gridMeja(2.0, 1.6, 1.5, 1.3);
  else if (kat === 'tandas') { for (let x = x0 + 0.6; x < x1 - 0.3; x += 1.0) P('petak', x, z1 - 0.7, 0.05, 1.8, 1.3); }
  else if (/perpustakaan|pustaka|kedai/.test(n)) {
    for (let x = x0 + 1; x < x1 - 0.8; x += 1.8) P('almari', x, z1 - 2.2, 0.45, 1.9, Math.min(3.5, d - 3));
    for (let x = x0 + 1.5; x < x1 - 1.5; x += 3.2) { P('meja', x, z0 + 1.6, 1.8, 0.75, 1.0); }
  } else if (/makmal|bengkel|rbt|tvpss|multimedia/.test(n)) {
    for (let x = x0 + 1.6; x < x1 - 1.2; x += 2.4) for (let z = z0 + 1.6; z < z1 - 1.2; z += 2.4) P('putih', x, z, 1.0, 0.9, 1.8);
  } else if (/dewan/.test(n)) { P('pentas', x1 - 2, cz, 3.5, 0.9, d - 1); }
  else if (/musalla/.test(n)) { P('hijau', cx, cz, w - 1, 0.03, d - 1); P('almari', x0 + 0.4, cz, 0.4, 1.2, 1.6); }
  else if (/kaunseling|rehat/.test(n)) { P('sofa', cx, z1 - 0.8, Math.min(3, w - 1), 0.7, 0.8); P('meja', cx, cz, 1.2, 0.45, 0.7); }
  else if (/seni|muzik|koko|pjk/.test(n)) { for (let x = x0 + 1.8; x < x1 - 1.4; x += 3) for (let z = z0 + 1.6; z < z1 - 1.2; z += 2.6) { P('meja', x, z, 1.6, 0.74, 1.1); P('kerusi', x - 1.1, z, 0.4, 0.45, 0.4); P('kerusi', x + 1.1, z, 0.4, 0.45, 0.4); } }
  else if (kat === 'stor') { for (let i = 0; i < Math.min(6, Math.floor(w)); i++) P('kotak', x0 + 0.6 + (i % 3) * 0.8, z1 - 0.6 - Math.floor(i / 3) * 0.8, 0.7, 0.6 + (i % 2) * 0.3, 0.7); }
  else if (kat === 'pentadbiran' || kat === 'khas') {
    for (let x = x0 + 1.4; x < x1 - 1.0; x += 2.4) for (let z = z0 + 1.4; z < z1 - 1.0; z += 2.2) { P('meja', x, z, 1.4, 0.75, 0.7); P('kerusi', x, z + 0.65, 0.45, 0.5, 0.45); }
    P('almari', x1 - 0.35, cz, 0.45, 1.9, Math.min(2, d - 1));
  } else if (kat === 'kantin') { for (let x = x0 + 2; x < x1 - 1.5; x += 3) for (let z = z0 + 2; z < z1 - 1.5; z += 2.2) P('meja', x, z, 2.4, 0.75, 0.8); }
  // lampu kalimantang & kipas siling
  if (!['tandas', 'tangga', 'stor', 'laluan', 'kawasan'].includes(kat) && !/dewan/.test(n)) {
    const nx = Math.max(1, Math.round(w / 3.2)), nz = Math.max(1, Math.round(d / 3.2));
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) P('lampu', x0 + (i + 0.5) * w / nx, z0 + (k + 0.5) * d / nz, 1.2, 0.05, 0.16, H - 0.48);
    if (w > 5 && d > 4) for (const fx of [x0 + w / 3, x0 + 2 * w / 3]) {
      P('besi', fx, cz, 0.04, 0.4, 0.04, H - 0.62); P('kipas', fx, cz, 1.2, 0.03, 0.14, H - 0.66); P('kipas', fx, cz, 0.14, 0.03, 1.2, H - 0.66);
    }
  }
}

// ------------------------- WARNA LANTAI (realistik) ----------------------
function warnaLantai(nama, kat) {
  const n = nama.toLowerCase();
  if (/musalla/.test(n)) return '#3f7f52';
  if (/dewan/.test(n)) return '#b48a5c';
  if (/perpustakaan|pustaka|pejabat|bilik guru|gpk|pkp|\bgb\b|kaunseling/.test(n)) return '#a98260';
  if (kat === 'tandas') return '#9cc3cf';
  if (kat === 'tangga' || kat === 'laluan') return '#bdb7ab';
  if (kat === 'prasekolah') return '#e3c49a';
  if (kat === 'stor') return '#a7a49e';
  if (kat === 'makmal') return '#cfd3d4';
  return '#cdc7ba';
}

// ------------------------- BINA BLOK BERTINGKAT -------------------------
function infoBilik(nama, blok, a, extra = {}) {
  const { kat, tahun } = kenalKategori(nama);
  const warnaKat = tahun.length ? tahun.map(t => KATEGORI['tahun' + t].warna) : [KATEGORI[kat].warna];
  const jenis = tahun.length ? 'Kelas Tahun ' + tahun.join(' & Tahun ') + (tahun.length > 1 ? ' (dua sesi)' : '') : KATEGORI[kat].jenis;
  const kataKunci = { tandas: 'toilet', tangga: 'tangga', pk: 'kelas pendidikan khas ppki', prasekolah: 'kelas', stor: 'stor' }[kat] || '';
  return { nama, blok, aras: a, kat, tahun, warnaKat, jenis, cari: `${nama} ${jenis} ${blok} ${kataKunci} ${tahun.length ? 'kelas' : ''}`.toLowerCase(), ...extra };
}
function daftarBilik(info, kotak, a, grp) {
  info.kotak = kotak; info.a = a;
  bilik.push(info);
  const el = document.createElement('div'); el.className = 'lbl';
  el.innerHTML = `<i style="background:${info.warnaKat[0]}"></i>${esc(info.nama)}`;
  el.addEventListener('pointerdown', e => e.stopPropagation());
  el.addEventListener('click', e => { e.stopPropagation(); pilih(info, { terbang: true }); });
  const lbl = new CSS2DObject(el); const c = kotak.getCenter(new THREE.Vector3());
  lbl.position.set(c.x, kotak.min.y + 1.3, c.z); lbl.visible = false; grp.add(lbl);
  info.label = lbl;
}

function binaBlok(asal) {
  const menegak = !!asal.menegak;
  const blok = !menegak ? asal : { ...asal, y: asal.x, aras: asal.aras.map(s => s.map(([n, y0, y1, ...r]) => [n, K_MAYA - y1, K_MAYA - y0, ...r])) };
  const T = menegak ? new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition((PUSAT[1] - PUSAT[0]) * S, 0, (K_MAYA - PUSAT[0] - PUSAT[1]) * S) : null;
  const keDunia = (b) => T ? b.applyMatrix4(T) : b;
  const [by0, by1] = blok.y, kor = blok.koridor;
  const ky0 = kor < 0 ? by0 - LEBAR_KORIDOR : by1, ky1 = kor < 0 ? by0 : by1 + LEBAR_KORIDOR;
  const korZ = Z((ky0 + ky1) / 2), korTepi = kor < 0 ? Z(ky0) : Z(ky1);
  const semuaX = blok.aras.flat().flatMap(b => [b[1], b[2]]);
  const xMin = Math.min(...semuaX), xMax = Math.max(...semuaX), nAras = blok.aras.length;
  const W = blok.warna, mFasad = kFasad(W.dinding), mCat = kCat(W.dinding), mTiang = kCat(W.tiang);
  const hDin = H - 0.2;

  const bukaan = JEJANTAS.filter(j => !menegak && j.x1 > xMin && j.x0 < xMax &&
    ((kor < 0 && Math.abs(j.y1 - ky0) < 3) || (kor > 0 && Math.abs(j.y0 - ky1) < 3))).map(j => [j.x0, j.x1]);
  for (const [, x0, , x1, , pintu] of blok.tanggaLuar || []) if (!pintu) bukaan.push([x0, x1]);

  blok.aras.forEach((senarai, i) => {
    const a = i + 1, g = kumpAras[a], y0 = i * H;
    for (const [nama, x0, x1, d0 = 0, d1 = 1] of senarai) {
      const info = infoBilik(nama, asal.nama, a);
      const yA = kor < 0 ? by0 + (by1 - by0) * d0 : by1 - (by1 - by0) * d1;
      const yB = kor < 0 ? by0 + (by1 - by0) * d1 : by1 - (by1 - by0) * d0;
      const w = (x1 - x0) * S, d = (yB - yA) * S, cx = X((x0 + x1) / 2), cz = Z((yA + yB) / 2);
      const zDepan = kor < 0 ? Z(yA) : Z(yB), zBelakang = kor < 0 ? Z(yB) : Z(yA);
      // lantai (warna realistik & warna kategori)
      const gl = warnakan(kotakG(w - 0.02, 0.2, d - 0.02, cx, y0, cz, T), warnaLantai(nama, info.kat), info.warnaKat[0]);
      lantaiG(a, gl); if (info.kat === 'tangga') tandaG(a, gl, B_TANGGA);
      simpan(g, 'lantai', gl);
      if (info.kat !== 'laluan') {
        const yc = y0 + 0.1 + hDin / 2, dalam = -kor;
        const depanLuar = d0 === 0, belakangLuar = d1 === 1;
        if (info.kat !== 'tangga') dindingPintu(g, a, depanLuar ? mFasad : mCat, X(x0), X(x1), zDepan + dalam * 0.075, y0 + 0.1, hDin,
          [X(x0) + 0.9, ...(w > 6.5 ? [X(x1) - 0.9] : [])], 1.0, depanLuar ? MOD_TINGKAP : 0, T, dalam, mCat, nama, info.warnaKat[0]);
        if (belakangLuar) simpan(g, mFasad, halangG(a, kotakG(w, hDin, 0.15, cx, yc, zBelakang - dalam * 0.075, T, MOD_TINGKAP)));
        simpan(g, mCat, halangG(a, kotakG(0.12, hDin, d, X(x0) + 0.06, yc, cz, T)));
        simpan(g, mCat, halangG(a, kotakG(0.12, hDin, d, X(x1) - 0.06, yc, cz, T)));
        if (info.kat === 'tangga') anakTangga(g, cx, y0, cz, w, d, T);
        else isiBilik(a, nama, info.kat, X(x0) + 0.15, X(x1) - 0.15, Math.min(zDepan, zBelakang) + 0.15, Math.max(zDepan, zBelakang) - 0.15, y0, T);
      }
      const kotak = keDunia(new THREE.Box3(new THREE.Vector3(X(x0), y0, Math.min(Z(yA), Z(yB))), new THREE.Vector3(X(x1), y0 + H - 0.1, Math.max(Z(yA), Z(yB)))));
      daftarBilik(info, kotak, a, g);
    }
    // tangga luar (bersambung ke koridor)
    if (!menegak) for (const [nama, tx0, ty0, tx1, ty1, pintu] of blok.tanggaLuar || []) {
      const info = infoBilik(nama, asal.nama, a);
      const w = (tx1 - tx0) * S, d = (ty1 - ty0) * S, cx = X((tx0 + tx1) / 2), cz = Z((ty0 + ty1) / 2), yc = y0 + 0.1 + hDin / 2;
      // lantai (dipanjangkan sedikit ke sisi pintu supaya bersambung dengan laluan)
      const lx0 = X(tx0) - (pintu === 'barat' ? 0.3 : 0), lx1 = X(tx1) + (pintu === 'timur' ? 0.3 : 0);
      const gl = warnakan(kotakG(lx1 - lx0, 0.2, d, (lx0 + lx1) / 2, y0, cz), '#bdb7ab', info.warnaKat[0]);
      lantaiG(a, gl); tandaG(a, gl, B_TANGGA); simpan(g, 'lantai', gl);
      if (pintu !== 'barat') simpan(g, mCat, halangG(a, kotakG(0.15, hDin, d, X(tx0) + 0.075, yc, cz)));
      if (pintu !== 'timur') simpan(g, mCat, halangG(a, kotakG(0.15, hDin, d, X(tx1) - 0.075, yc, cz)));
      simpan(g, mFasad, halangG(a, kotakG(w, hDin, 0.15, cx, yc, Z(ty0) + 0.075, null, MOD_TINGKAP)));
      if (pintu) simpan(g, mFasad, halangG(a, kotakG(w, hDin, 0.15, cx, yc, Z(ty1) - 0.075, null, MOD_TINGKAP)));
      if (pintu) { // anak tangga bermula di sisi pintu dan naik menjauhi pintu
        const Tt = new THREE.Matrix4().makeRotationY(pintu === 'timur' ? Math.PI / 2 : -Math.PI / 2).setPosition(cx, 0, cz);
        anakTangga(g, 0, y0, 0, d, w, Tt);
      } else anakTangga(g, cx, y0, cz, w, d, null);
      daftarBilik(info, new THREE.Box3(new THREE.Vector3(X(tx0), y0, Z(ty0)), new THREE.Vector3(X(tx1), y0 + H - 0.1, Z(ty1))), a, g);
      if (a === nAras) {
        simpan(kumpBumbung, 'siling', kotakG(w, 0.2, d, cx, nAras * H, cz));
        const m = new THREE.Mesh(geomBumbung(w + 0.8, d + 0.8, 1.4, true), MAT[kZink('#3D5A99')]);
        m.position.set(cx, nAras * H + 0.1, cz); m.castShadow = true; kumpBumbung.add(m);
      }
    }
    // koridor: lantai, tembok, tiang
    const kw = (xMax - xMin) * S, kcx = X((xMin + xMax) / 2);
    simpan(g, 'koridor', lantaiG(a, kotakG(kw, 0.2, LEBAR_KORIDOR * S, kcx, y0, korZ, T, 2.5, 2.5)));
    const potong = [[xMin, xMax]];
    for (const [j0, j1] of bukaan) for (let k = potong.length - 1; k >= 0; k--) {
      const [p0, p1] = potong[k]; if (j1 <= p0 || j0 >= p1) continue;
      potong.splice(k, 1, ...[[p0, j0], [j1, p1]].filter(([u, v]) => v - u > 1));
    }
    const wTembok = W.tembok?.[i] || W.dinding, tTembok = a === 1 ? 0.25 : 1.05;
    for (const [p0, p1] of potong) {
      const lw = (p1 - p0) * S, zt = korTepi - kor * 0.1;
      const sp = blok.sepanduk?.[a];
      if (sp && a > 1 && lw > 20) {
        const [c, ctx] = kanvasBaru(2048, 64);
        ctx.fillStyle = wTembok; ctx.fillRect(0, 0, 2048, 64);
        ctx.font = '800 44px system-ui, sans-serif'; ctx.textBaseline = 'middle';
        const jum = sp.reduce((s, [t]) => s + ctx.measureText(t).width, 0); let x = (2048 - jum) / 2;
        for (const [t, wr] of sp) { ctx.fillStyle = wr; ctx.fillText(t, x, 34); x += ctx.measureText(t).width; }
        const tm = std('#ffffff', { map: tekstur(c) }), pm = MAT[kCat(wTembok)];
        const m = new THREE.Mesh(new THREE.BoxGeometry(lw, tTembok, 0.2), [pm, pm, pm, pm, kor > 0 ? tm : pm, kor < 0 ? tm : pm]);
        m.position.set(X((p0 + p1) / 2), y0 + 0.1 + tTembok / 2, zt); m.castShadow = m.receiveShadow = true; g.add(m);
        tandaKotakXZ(a, X(p0), zt - 0.1, X(p1), zt + 0.1, B_HALANG);
      } else { const gt = kotakG(lw, tTembok, 0.2, X((p0 + p1) / 2), y0 + 0.1 + tTembok / 2, zt, T); if (a > 1) halangG(a, gt); simpan(g, kCat(wTembok), gt); }
      if (a > 1) simpan(g, kCat('#e8e4dc'), kotakG(lw, 0.08, 0.3, X((p0 + p1) / 2), y0 + 0.1 + tTembok + 0.04, zt, T));
    }
    const tx = [...new Set(senarai.flatMap(b => [b[1], b[2]]))];
    for (const x of tx) simpan(g, mTiang, halangG(a, kotakG(0.35, H, 0.35, X(x), y0 + H / 2, korTepi - kor * 0.18, T)));
  });
  // siling teratas + bumbung pelana
  const z0 = Z(Math.min(by0, ky0)), z1 = Z(Math.max(by1, ky1)), dTot = z1 - z0, zc = (z0 + z1) / 2;
  const base = nAras * H, ov = 0.9, half = dTot / 2 + ov, naik = 2.6, th = Math.atan(naik / half), Lx = (xMax - xMin) * S + 2 * ov, xc = X((xMin + xMax) / 2);
  simpan(kumpBumbung, 'siling', kotakG((xMax - xMin) * S, 0.25, dTot, xc, base, zc, T));
  asal._kotak = keDunia(new THREE.Box3(new THREE.Vector3(X(xMin), 0, z0), new THREE.Vector3(X(xMax), base, z1)));
  for (const s of [-1, 1]) {
    const gg = new THREE.BoxGeometry(Lx, 0.12, half / Math.cos(th)); skalaUV(gg, Lx, 0.12, half / Math.cos(th), 2.2);
    gg.rotateX(s * th); gg.translate(xc, base + 0.15 + naik / 2, zc + s * half / 2); if (T) gg.applyMatrix4(T);
    simpan(kumpBumbung, kZink(W.bumbung), gg);
  }
  simpan(kumpBumbung, kCat('#8fa3b3'), kotakG(Lx, 0.18, 0.35, xc, base + 0.15 + naik, zc, T));
  const tinggiSegi = (dTot / 2) * Math.tan(th);
  for (const ex of [X(xMin) + 0.05, X(xMax) - 0.05]) {
    const sh = new THREE.Shape([new THREE.Vector2(-dTot / 2, 0), new THREE.Vector2(dTot / 2, 0), new THREE.Vector2(0, tinggiSegi)]);
    const sg = new THREE.ShapeGeometry(sh); sg.rotateY(Math.PI / 2); sg.translate(ex, base + 0.12, zc); if (T) sg.applyMatrix4(T);
    simpan(kumpBumbung, mCat, sg);
  }
  // papan nama blok
  const el = document.createElement('div'); el.className = 'lblBlok'; el.style.background = asal.tanda; el.textContent = asal.nama.toUpperCase();
  el.addEventListener('pointerdown', e => e.stopPropagation());
  el.addEventListener('click', e => { e.stopPropagation(); paparBlok(asal.nama); });
  const lbl = new CSS2DObject(el), p = new THREE.Vector3(xc, 0, zc); if (T) p.applyMatrix4(T);
  lbl.position.set(p.x, base + naik + 2.2, p.z); lbl.userData = { nAras, x: p.x, z: p.z, puncak: base + naik + 2.2 };
  scene.add(lbl); labelBlok.push(lbl);
  asal._pusat = p.clone(); asal._nAras = nAras;
}

// Dinding dengan bukaan pintu (daun pintu terbuka ke dalam)
// Papan tanda nama bilik di atas pintu (dikumpul ke dalam satu atlas tekstur)
const papanTanda = [];
function tambahPapan(g, nama, warna, x, y, z, dalam, T) {
  // papan rata di atas pintu
  const rata = new THREE.PlaneGeometry(1.6, 0.4);
  if (dalam > 0) rata.rotateY(Math.PI);
  rata.translate(x, y, z);
  // papan dua muka yang menonjol ke koridor (boleh dibaca dari hujung koridor)
  const geos = [rata];
  for (const s of [1, -1]) {
    const pp = new THREE.PlaneGeometry(1.2, 0.3); pp.rotateY(s * Math.PI / 2);
    pp.translate(x - 0.62 + s * 0.012, y + 0.12, z - dalam * 0.72); geos.push(pp);
  }
  const besi = kotakG(0.03, 0.03, 1.4, x - 0.62, y + 0.29, z - dalam * 0.72, null);
  if (T) { geos.forEach(q => q.applyMatrix4(T)); besi.applyMatrix4(T); }
  simpan(g, 'kaki', besi, false);
  papanTanda.push({ g, nama, warna, geos });
}
function binaPapanTanda() {
  const lajur = 8, cw = 512, ch = 128, baris = Math.ceil(papanTanda.length / lajur);
  const [c, ctx] = kanvasBaru(cw * lajur, Math.min(4096, ch * baris));
  papanTanda.forEach(({ nama, warna }, i) => {
    const x = (i % lajur) * cw, y = Math.floor(i / lajur) * ch;
    ctx.fillStyle = '#12355B'; ctx.fillRect(x, y, cw, ch);
    ctx.fillStyle = warna; ctx.fillRect(x, y, 22, ch);
    ctx.strokeStyle = '#d9b44a'; ctx.lineWidth = 4; ctx.strokeRect(x + 2, y + 2, cw - 4, ch - 4);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const teks = nama.toUpperCase(), lebar = cw - 60;
    let f = 62; ctx.font = `800 ${f}px system-ui, sans-serif`;
    while (ctx.measureText(teks).width > lebar && f > 34) { f -= 2; ctx.font = `800 ${f}px system-ui, sans-serif`; }
    if (ctx.measureText(teks).width <= lebar) ctx.fillText(teks, x + cw / 2 + 10, y + ch / 2 + 2);
    else { // dua baris
      const k = teks.split(' '); let l1 = '', l2 = '';
      for (const w of k) { if (!l2 && ctx.measureText((l1 + ' ' + w).trim()).width < lebar * 1.05) l1 = (l1 + ' ' + w).trim(); else l2 = (l2 + ' ' + w).trim(); }
      f = 46; ctx.font = `800 ${f}px system-ui, sans-serif`;
      while (Math.max(ctx.measureText(l1).width, ctx.measureText(l2).width) > lebar && f > 20) { f -= 2; ctx.font = `800 ${f}px system-ui, sans-serif`; }
      ctx.fillText(l1, x + cw / 2 + 10, y + ch * 0.3 + 2); ctx.fillText(l2, x + cw / 2 + 10, y + ch * 0.72 + 2);
    }
  });
  const t = tekstur(c); t.flipY = true;
  MAT.papan = new THREE.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.35, roughness: 0.6 });
  papanTanda.forEach(({ g, geos }, i) => {
    const u0 = (i % lajur) / lajur, u1 = u0 + 1 / lajur, v1 = 1 - Math.floor(i / lajur) * ch / c.height, v0 = v1 - ch / c.height;
    for (const geo of geos) {
      const uv = geo.attributes.uv; // susunan PlaneGeometry: kiri-atas, kanan-atas, kiri-bawah, kanan-bawah
      uv.setXY(0, u0, v1); uv.setXY(1, u1, v1); uv.setXY(2, u0, v0); uv.setXY(3, u1, v0);
      simpan(g, 'papan', geo, false);
    }
  });
}

function dindingPintu(g, a, mat, xa, xb, z, yb, h, pintuX, lebar, uv, T, dalam, matAtas, nama, warna) {
  const yc = yb + h / 2, tP = 2.15;
  const bukaan = pintuX.map(px => [px - lebar / 2, px + lebar / 2]).sort((p, q) => p[0] - q[0]);
  let u = xa;
  for (const [g0, g1] of [...bukaan, [xb, xb]]) {
    if (g0 - u > 0.02) simpan(g, mat, halangG(a, kotakG(g0 - u, h, 0.15, (u + g0) / 2, yc, z, T, uv)));
    u = g1;
  }
  for (const [g0, g1] of bukaan) {
    simpan(g, matAtas, kotakG(g1 - g0, h - tP, 0.15, (g0 + g1) / 2, yb + tP + (h - tP) / 2, z, T));
    simpan(g, kCat('#4a3a2c'), kotakG(lebar + 0.1, 0.08, 0.2, (g0 + g1) / 2, yb + tP + 0.04, z, T));
    simpan(g, 'pintu', halangG(a, kotakG(0.05, tP, lebar - 0.05, g0 + 0.05, yb + tP / 2, z + dalam * (0.075 + (lebar - 0.05) / 2), T)));
  }
  if (nama && h > tP + 0.45) tambahPapan(g, nama, warna || '#90a4ae', Math.min(Math.max(pintuX[0], xa + 0.9), xb - 0.9), yb + tP + 0.32, z - dalam * 0.1, dalam, T);
}

function anakTangga(g, cx, y0, cz, w, d, T) {
  const n = 9;
  for (let k = 0; k < n; k++) {
    const t = (k + 1) * (H / 2) / n, sd = d / (n + 3);
    simpan(g, 'anakTangga', kotakG(w * 0.44, t, sd, cx - w * 0.25, y0 + t / 2, cz + d / 2 - (k + 1.5) * sd, T));
    simpan(g, 'anakTangga', kotakG(w * 0.44, 0.18, sd, cx + w * 0.25, y0 + H / 2 + t - 0.09, cz - d / 2 + (k + 1.5) * sd, T));
  }
  simpan(g, 'anakTangga', kotakG(w - 0.2, 0.18, d / (n + 3) * 1.5, cx, y0 + H / 2, cz - d / 2 + d / (n + 3) * 0.75, T));
}

function binaJejantas(j) {
  const w = (j.x1 - j.x0) * S, d = (j.y1 - j.y0) * S, cx = X((j.x0 + j.x1) / 2), cz = Z((j.y0 + j.y1) / 2);
  for (const a of j.aras) {
    const g = kumpAras[a], y0 = (a - 1) * H;
    simpan(g, 'koridor', lantaiG(a, kotakG(w, 0.2, d, cx, y0, cz, null, 2.5, 2.5)));
    if (a > 1) for (const sx of [-1, 1]) {
      // potong tembok di tempat tangga luar yang pintunya menghadap jejantas
      const xs = sx < 0 ? j.x0 : j.x1, potong = [[j.y0, j.y1]];
      for (const B of BLOK) for (const [, tx0, ty0, tx1, ty1, pintu] of B.tanggaLuar || []) {
        if (!((sx < 0 && pintu === 'timur' && Math.abs(tx1 - xs) < 4) || (sx > 0 && pintu === 'barat' && Math.abs(tx0 - xs) < 4))) continue;
        for (let k = potong.length - 1; k >= 0; k--) { const [p0, p1] = potong[k]; if (ty1 <= p0 || ty0 >= p1) continue; potong.splice(k, 1, ...[[p0, ty0], [ty1, p1]].filter(([u, v]) => v - u > 1)); }
      }
      for (const [p0, p1] of potong) simpan(g, kCat('#F5C66A'), halangG(a, kotakG(0.2, 1.05, (p1 - p0) * S, cx + sx * (w / 2 - 0.1), y0 + 0.62, Z((p0 + p1) / 2))));
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) simpan(g, kCat('#E08C7A'), halangG(a, kotakG(0.3, H, 0.3, cx + sx * (w / 2 - 0.15), y0 + H / 2, cz + sz * (d / 2 - 0.15))));
  }
  const top = Math.max(...j.aras) * H;
  simpan(kumpBumbung, 'siling', kotakG(w, 0.2, d, cx, top, cz));
  const m = new THREE.Mesh(geomBumbung(w + 0.8, d, 1.2, false), MAT[kZink('#78A8CE')]); m.position.set(cx, top + 0.1, cz); m.castShadow = true; kumpBumbung.add(m);
}

// ------------------------- BANGUNAN LAIN ------------------------------
function binaLain([nama, x0, y0, x1, y1, tinggi, dinding, warnaBumbung, jenis, blok, opsi = {}]) {
  const w = (x1 - x0) * S, d = (y1 - y0) * S, cx = X((x0 + x1) / 2), cz = Z((y0 + y1) / 2), g = kumpAras[1];
  const info = infoBilik(nama, blok ? 'Blok ' + blok : '', 1, { lain: true });
  const kotak = new THREE.Box3(new THREE.Vector3(X(x0), 0, Z(y0)), new THREE.Vector3(X(x1), Math.max(tinggi, 0.3), Z(y1)));
  if (jenis === 'padang' || jenis === 'kawasan') {
    const [c, ctx] = kanvasBaru(Math.min(1024, Math.round(w * 16)), Math.min(1024, Math.round(d * 16)));
    if (jenis === 'padang') {
      const t = teksturRumput('#5f9e45').image; ctx.fillStyle = ctx.createPattern(t, 'repeat'); ctx.fillRect(0, 0, c.width, c.height);
      for (let i = 0; i < c.width; i += 32) { ctx.fillStyle = i % 64 ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.04)'; ctx.fillRect(i, 0, 32, c.height); }
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3; ctx.strokeRect(16, 16, c.width - 32, c.height - 32);
      ctx.beginPath(); ctx.moveTo(16, c.height / 2); ctx.lineTo(c.width - 16, c.height / 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(c.width / 2, c.height / 2, Math.min(c.width, c.height) * 0.15, 0, 7); ctx.stroke();
    } else {
      const t = teksturKonkrit('#5b5f63').image; ctx.fillStyle = ctx.createPattern(t, 'repeat'); ctx.fillRect(0, 0, c.width, c.height);
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2;
      for (let x = 10; x < c.width - 30; x += 40) { ctx.strokeRect(x, 8, 40, c.height * 0.32); ctx.strokeRect(x, c.height * 0.68 - 8, 40, c.height * 0.32); }
    }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), std('#ffffff', { map: tekstur(c) }));
    m.rotation.x = -Math.PI / 2; m.position.set(cx, 0.04, cz); m.receiveShadow = true; g.add(m);
  } else if (jenis === 'pondok' || jenis === 'laluan') {
    simpan(g, kCat(jenis === 'pondok' ? '#bfb8ab' : '#b9b3a7'), lantaiG(1, kotakG(w, 0.15, d, cx, 0.08, cz)));
    const lk = jenis === 'pondok' ? 5 : 4, nx = Math.max(1, Math.round(w / lk)), nz = Math.max(1, Math.round(d / lk));
    for (let i = 0; i <= nx; i++) for (let k = 0; k <= nz; k++) {
      if (jenis === 'laluan' && k > 0 && k < nz) continue;
      const geo = new THREE.CylinderGeometry(0.13, 0.13, tinggi, 8); geo.translate(cx - w / 2 + 0.25 + i * (w - 0.5) / nx, tinggi / 2, cz - d / 2 + 0.25 + k * (d - 0.5) / nz);
      simpan(g, 'kaki', halangG(1, geo));
    }
    const m = new THREE.Mesh(geomBumbung(w + 0.6, d + 0.6, jenis === 'pondok' ? Math.min(2.4, Math.min(w, d) * 0.3) : 0.6, jenis === 'pondok'), MAT[kZink(warnaBumbung)]);
    m.position.set(cx, tinggi, cz); m.castShadow = true; m.receiveShadow = true; kumpBumbung.add(m);
  } else if (jenis === 'dewan-terbuka') {
    // lantai simen licin
    simpan(g, kCat('#c9c4b8'), kotakG(w, 0.12, d, cx, 0.06, cz));
    // tiang keluli & kekuda bumbung
    const nx = Math.max(2, Math.round(w / 6));
    for (let i = 0; i <= nx; i++) {
      const x = X(x0) + 0.3 + i * (w - 0.6) / nx;
      for (const z of [Z(y0) + 0.3, Z(y1) - 0.3]) simpan(g, kCat('#7d8790'), halangG(1, kotakG(0.28, tinggi, 0.28, x, tinggi / 2, z)));
      simpan(kumpBumbung, kCat('#7d8790'), kotakG(0.18, 0.35, d, x, tinggi - 0.18, cz));
    }
    simpan(kumpBumbung, kCat('#7d8790'), kotakG(w, 0.25, 0.2, cx, tinggi - 0.12, Z(y0) + 0.3));
    simpan(kumpBumbung, kCat('#7d8790'), kotakG(w, 0.25, 0.2, cx, tinggi - 0.12, Z(y1) - 0.3));
    const m = new THREE.Mesh(geomBumbung(w + 1.6, d + 1.6, 1.6, false), MAT[kZink(warnaBumbung)]);
    m.position.set(cx, tinggi, cz); m.castShadow = true; m.receiveShadow = true; kumpBumbung.add(m);
    // pentas
    const timur = opsi.pentas === 'timur', pd = 6, tp = 1.0, arah = timur ? -1 : 1;
    const xb = timur ? X(x1) : X(x0), px = xb + arah * pd / 2, pw = d - 0.8;
    simpan(g, kCat('#5a2a22'), halangG(1, kotakG(pd, tp - 0.08, pw, px, (tp - 0.08) / 2, cz)));
    simpan(g, kCat('#9a6b42'), kotakG(pd, 0.08, pw, px, tp - 0.04, cz));
    for (let k = 0; k < 3; k++) simpan(g, kCat('#8d6440'), halangG(1, kotakG(0.35, (k + 1) * tp / 4, 2.4, xb + arah * (pd + 0.175 + (2 - k) * 0.35), (k + 1) * tp / 8, cz)));
    // dinding latar pentas dengan tulisan
    // kanvas ikut nisbah latar (lebar pw x tinggi 3.6); tulisan dalam bahagian tengah (tidak ditutup tirai)
    const cw = Math.round(220 * pw), chh = Math.round(220 * 3.6), [c, ctx] = kanvasBaru(cw, chh);
    ctx.fillStyle = '#123a6b'; ctx.fillRect(0, 0, cw, chh);
    const baris = (opsi.tulisan || nama.toUpperCase()).split(' '), ruang = cw - 2 * 220 * 0.5;
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    let f = 150; ctx.font = `800 ${f}px system-ui, sans-serif`;
    while (Math.max(...baris.map(t => ctx.measureText(t).width)) > ruang * 0.92 && f > 40) { f -= 6; ctx.font = `800 ${f}px system-ui, sans-serif`; }
    baris.forEach((t, i) => ctx.fillText(t, cw / 2, chh * 0.3 + i * f * 1.05));
    const yb = chh * 0.3 + baris.length * f * 1.05 + 10;
    ctx.fillStyle = '#ffc83d'; ctx.fillRect(cw * 0.2, yb, cw * 0.6, 10);
    let f2 = 52; ctx.font = `700 ${f2}px system-ui, sans-serif`;
    while (ctx.measureText(NAMA_SEKOLAH.toUpperCase()).width > ruang * 0.92 && f2 > 20) { f2 -= 2; ctx.font = `700 ${f2}px system-ui, sans-serif`; }
    ctx.fillText(NAMA_SEKOLAH.toUpperCase(), cw / 2, yb + 30 + f2 / 2);
    const tm = std('#ffffff', { map: tekstur(c) }), bm = MAT[kCat('#123a6b')];
    const latar = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.6, pw), [timur ? bm : tm, timur ? tm : bm, bm, bm, bm, bm]);
    latar.position.set(xb + arah * 0.1, tp + 1.8, cz); latar.castShadow = true; g.add(latar);
    // tirai merah di tepi pentas
    for (const sz of [-1, 1]) simpan(g, kCat('#a3242e'), kotakG(0.3, 3.7, 0.45, xb + arah * 0.45, tp + 1.85, cz + sz * (pw / 2 - 0.22)));
    // pembesar suara
    for (const sz of [-1, 1]) simpan(g, kCat('#1b1b1b'), halangG(1, kotakG(0.5, 1.1, 0.5, xb + arah * (pd - 0.4), tp + 0.55, cz + sz * (pw / 2 - 0.4))));
    // rostrum
    simpan(g, kCat('#6b4428'), kotakG(0.6, 1.1, 0.8, xb + arah * (pd - 1.5), tp + 0.55, cz));
  } else if (jenis === 'pentas') {
    simpan(g, kCat('#2E9E4F'), halangG(1, kotakG(w, tinggi, d, cx, tinggi / 2, cz)));
    simpan(g, kCat('#f2f2f2'), kotakG(w - 0.2, 0.06, d - 0.2, cx, tinggi + 0.03, cz));
    ['#C62828', '#1565C0', '#F9A825'].forEach((wb, k) => {
      const x = cx - 1.5 + k * 1.5; simpan(g, 'kaki', kotakG(0.1, 8, 0.1, x, 4 + tinggi, cz + d / 2 - 0.3));
      simpan(g, kCat(wb), kotakG(1.4, 0.8, 0.04, x + 0.75, 7.4 + tinggi, cz + d / 2 - 0.3));
    });
  } else {
    const mF = kFasad(dinding), yc = tinggi / 2 + 0.05;
    simpan(g, 'lantai', lantaiG(1, warnakan(kotakG(w, 0.12, d, cx, 0.06, cz), warnaLantai(nama, info.kat), info.warnaKat[0])));
    dindingPintu(g, 1, mF, X(x0), X(x1), Z(y0) + 0.075, 0.05, tinggi, [cx], 1.5, MOD_TINGKAP, null, 1, kCat(dinding), nama, info.warnaKat[0]);
    dindingPintu(g, 1, mF, X(x0), X(x1), Z(y1) - 0.075, 0.05, tinggi, [cx], 1.5, MOD_TINGKAP, null, -1, kCat(dinding), nama, info.warnaKat[0]);
    simpan(g, mF, halangG(1, kotakG(0.15, tinggi, d, X(x0) + 0.075, yc, cz, null, MOD_TINGKAP)));
    simpan(g, mF, halangG(1, kotakG(0.15, tinggi, d, X(x1) - 0.075, yc, cz, null, MOD_TINGKAP)));
    isiBilik(1, nama, info.kat, X(x0) + 0.2, X(x1) - 0.2, Z(y0) + 0.2, Z(y1) - 0.2, 0, null);
    simpan(kumpBumbung, 'siling', kotakG(w, 0.2, d, cx, tinggi + 0.05, cz));
    const m = new THREE.Mesh(geomBumbung(w + 1.2, d + 1.2, jenis === 'dewan' ? 2.8 : 1.9, jenis === 'dewan'), MAT[kZink(warnaBumbung)]);
    m.position.set(cx, tinggi + 0.15, cz); m.castShadow = true; m.receiveShadow = true; kumpBumbung.add(m);
  }
  daftarBilik(info, kotak, 1, g);
}

// ------------------------- TANAH, JALAN, PAGAR --------------------------
function binaPersekitaran() {
  const tR = teksturRumput(); tR.repeat.set(120, 120);
  const rumput = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), std('#ffffff', { map: tR, roughness: 1 }));
  rumput.rotation.x = -Math.PI / 2; rumput.position.y = -0.05; rumput.receiveShadow = true; scene.add(rumput);
  const bentuk = new THREE.Shape(PAGAR.titik.map(([x, y]) => new THREE.Vector2(X(x), -Z(y))));
  const gk = new THREE.ShapeGeometry(bentuk); const uv = gk.attributes.uv, pos = gk.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 12, pos.getY(i) / 12);
  const tK = teksturKonkrit('#cdcac3');
  const kawasan = new THREE.Mesh(gk, std('#ffffff', { map: tK, roughness: 0.95 }));
  kawasan.rotation.x = -Math.PI / 2; kawasan.position.y = 0.0; kawasan.receiveShadow = true; scene.add(kawasan);
  // Jalan dengan petak BAS / VAN SEKOLAH
  const [c, ctx] = kanvasBaru(4096, 160);
  ctx.fillStyle = ctx.createPattern(teksturKonkrit('#55595d').image, 'repeat'); ctx.fillRect(0, 0, 4096, 160);
  ctx.strokeStyle = '#F2C230'; ctx.lineWidth = 5;
  for (let x = 1400; x < 4000; x += 92) { ctx.beginPath(); ctx.moveTo(x + 20, 6); ctx.lineTo(x, 74); ctx.stroke(); }
  ctx.fillStyle = '#f4f4f4'; ctx.font = '700 30px sans-serif';
  ['BAS SEKOLAH', 'VAN SEKOLAH', 'VAN SEKOLAH'].forEach((t, i) => ctx.fillText(t, 1520 + i * 660, 52));
  ctx.setLineDash([60, 60]); ctx.strokeStyle = '#f4f4f4'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 124); ctx.lineTo(4096, 124); ctx.stroke();
  const tJ = tekstur(c); tJ.center.set(0.5, 0.5); tJ.rotation = Math.PI;
  const jalan = new THREE.Mesh(new THREE.PlaneGeometry(X(1400) - X(-120), 9), std('#ffffff', { map: tJ, roughness: 0.9 }));
  jalan.rotation.x = -Math.PI / 2; jalan.position.set((X(1400) + X(-120)) / 2, 0.02, Z(28) - 4.8); jalan.receiveShadow = true; scene.add(jalan);
  // Pagar
  const t = PAGAR.titik, g = kumpAras[1];
  for (let i = 0; i < t.length; i++) {
    const [ax, ay] = t[i], [bx, by] = t[(i + 1) % t.length];
    let bah = [[0, 1]];
    if (i === 0) { bah = []; let u = 0; for (const [p0, p1] of [...PAGAR.pintu].sort((m, n) => m[0] - n[0])) { bah.push([u, (p0 - ax) / (bx - ax)]); u = (p1 - ax) / (bx - ax); } bah.push([u, 1]); }
    for (const [u0, u1] of bah) {
      const p0 = new THREE.Vector3(X(ax + (bx - ax) * u0), 0, Z(ay + (by - ay) * u0)), p1 = new THREE.Vector3(X(ax + (bx - ax) * u1), 0, Z(ay + (by - ay) * u1));
      const pj = p0.distanceTo(p1), sud = Math.atan2(-(p1.z - p0.z), p1.x - p0.x), tg = p0.clone().add(p1).multiplyScalar(0.5);
      for (const [h, y, wr, tb] of [[0.55, 0.28, '#e3d6bb', 0.25], [0.08, 1.9, '#3E5B3A', 0.1], [0.06, 1.15, '#3E5B3A', 0.08]]) {
        const geo = new THREE.BoxGeometry(pj, h, tb); geo.rotateY(sud); geo.translate(tg.x, y, tg.z); simpan(g, kCat(wr), geo);
      }
      for (let s = 0; s <= pj; s += 0.35) { const p = p0.clone().lerp(p1, s / pj); simpan(g, kCat('#3E5B3A'), kotakG(0.05, 1.4, 0.05, p.x, 1.25, p.z), false); }
      for (let s = 0; s <= pj; s += 0.1) { const p = p0.clone().lerp(p1, s / pj); tandaKotakXZ(1, p.x - 0.13, p.z - 0.13, p.x + 0.13, p.z + 0.13, B_HALANG); }
      for (let s = 0; s <= pj; s += 3) { const p = p0.clone().lerp(p1, s / pj); simpan(g, kCat('#d9c9a8'), kotakG(0.35, 2.1, 0.35, p.x, 1.05, p.z)); }
    }
  }
  const zg = Z(t[0][1]);
  for (const [g0, g1] of PAGAR.pintu) {
    for (const gx of [g0, g1]) simpan(g, kCat('#8B3A2E'), halangG(1, kotakG(0.8, 2.9, 0.8, X(gx), 1.45, zg)));
    tandaKotakXZ(1, X(g0), zg - 0.5, X(g0) + (g1 - g0) * S * 0.45, zg - 0.3, B_HALANG);
    for (let x = X(g0) + 0.5; x < X(g0) + (g1 - g0) * S * 0.45; x += 0.18) simpan(g, kCat('#2b2b2b'), kotakG(0.04, 1.7, 0.04, x, 0.95, zg - 0.4), false);
    simpan(g, kCat('#2b2b2b'), kotakG((g1 - g0) * S * 0.45, 0.08, 0.06, X(g0) + (g1 - g0) * S * 0.25, 1.75, zg - 0.4));
  }
  // Papan tanda sekolah
  const [cp, cx2] = kanvasBaru(1024, 256);
  cx2.fillStyle = '#12355B'; cx2.fillRect(0, 0, 1024, 256); cx2.strokeStyle = '#FFD54F'; cx2.lineWidth = 12; cx2.strokeRect(10, 10, 1004, 236);
  cx2.fillStyle = '#FFD54F'; cx2.font = '800 60px system-ui'; cx2.textAlign = 'center'; cx2.fillText('SEKOLAH KEBANGSAAN', 512, 100);
  cx2.fillStyle = '#fff'; cx2.font = '800 84px system-ui'; cx2.fillText('TAMAN SRI PULAI', 512, 200);
  const mp = std('#ffffff', { map: tekstur(cp) }), mb = std('#12355B');
  const [px, py] = PAGAR.papanTanda;
  const papan = new THREE.Mesh(new THREE.BoxGeometry(8, 2, 0.25), [mb, mb, mb, mb, mb, mp]); papan.position.set(X(px), 2.5, Z(py)); papan.castShadow = true; g.add(papan);
  for (const sx of [-3.6, 3.6]) simpan(g, 'kaki', kotakG(0.25, 1.6, 0.25, X(px) + sx, 0.8, Z(py)));
}

function binaSekitar() {
  // Rumah teres di sekeliling sekolah & rumah kedai di seberang jalan
  const rumah = [];
  for (let y = 60; y < 690; y += 68) rumah.push([-95, y, 0]);
  for (let x = 40; x < 1150; x += 68) rumah.push([x, 800, 1]);
  for (let y = 60; y < 420; y += 68) rumah.push([1370, y, 0]);
  for (let x = -90; x < 1420; x += 92) rumah.push([x, -210, 2]);
  const geoD = new THREE.BoxGeometry(1, 1, 1); geoD.translate(0, 0.5, 0);
  const geoB = geomBumbung(1, 1, 0.45, false);
  const dind = new THREE.InstancedMesh(geoD, std('#ffffff'), rumah.length), bumb = new THREE.InstancedMesh(geoB, std('#ffffff', { roughness: 0.7, side: THREE.DoubleSide }), rumah.length);
  const warnaD = ['#e9e4da', '#e4dccf', '#eeece6', '#dde2e4', '#e8ddd0', '#e6e1d6'], warnaB = ['#9a6a62', '#8a6f66', '#7d848a', '#6f8597', '#a07563', '#868c90'];
  rumah.forEach(([x, y, j], k) => {
    const kedai = j === 2, w = kedai ? 8.5 : 6.4, d = kedai ? 10 : 9, h = kedai ? 6 : 3.0, ar = j === 1 ? Math.PI / 2 : 0;
    const p = new THREE.Vector3(X(x), 0, Z(y)), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), j === 1 ? 0 : Math.PI / 2);
    dind.setMatrixAt(k, new THREE.Matrix4().compose(p, q, new THREE.Vector3(w, h, d)));
    bumb.setMatrixAt(k, new THREE.Matrix4().compose(p.clone().setY(h), q, new THREE.Vector3(w + 0.6, 3, d + 0.6)));
    dind.setColorAt(k, new THREE.Color(warnaD[k % warnaD.length])); bumb.setColorAt(k, new THREE.Color(warnaB[(k * 7) % warnaB.length]));
  });
  for (const m of [dind, bumb]) { m.castShadow = true; m.receiveShadow = true; scene.add(m); }
  // Pokok rendang & pokok kelapa
  const rendang = POKOK.filter(p => p[2] !== 'k'), kelapa = POKOK.filter(p => p[2] === 'k');
  const daunG = new THREE.IcosahedronGeometry(1, 1);
  const batang = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.32, 1, 7), std('#6b4f3a'), rendang.length + kelapa.length);
  const daun = new THREE.InstancedMesh(daunG, std('#ffffff', { roughness: 0.9, flatShading: true }), rendang.length * 3);
  let k2 = 0;
  rendang.forEach(([x, y], k) => {
    const s = 0.9 + ((k * 37) % 10) / 18, p = new THREE.Vector3(X(x), 0, Z(y));
    tandaKotakXZ(1, p.x - 0.3, p.z - 0.3, p.x + 0.3, p.z + 0.3, B_HALANG);
    batang.setMatrixAt(k, new THREE.Matrix4().compose(p.clone().setY(1.6 * s), _q, new THREE.Vector3(1, 3.2 * s, 1)));
    for (let i = 0; i < 3; i++) {
      const o = new THREE.Vector3(Math.cos(i * 2.1 + k) * 1.1 * s, 3.6 * s + i * 0.5 * s, Math.sin(i * 2.1 + k) * 1.1 * s);
      daun.setMatrixAt(k2, new THREE.Matrix4().compose(p.clone().add(o), _q, new THREE.Vector3(2.2 * s, 1.8 * s, 2.2 * s)));
      daun.setColorAt(k2++, new THREE.Color().setHSL(0.27 + ((k + i) % 5) * 0.012, 0.45, 0.28 + ((k * 3 + i) % 4) * 0.03));
    }
  });
  const pelepah = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), std('#4f8a3a', { roughness: 0.9 }), kelapa.length * 8);
  kelapa.forEach(([x, y], k) => {
    const i = rendang.length + k, p = new THREE.Vector3(X(x), 0, Z(y)), t = 7.5;
    tandaKotakXZ(1, p.x - 0.3, p.z - 0.3, p.x + 0.3, p.z + 0.3, B_HALANG);
    batang.setMatrixAt(i, new THREE.Matrix4().compose(p.clone().setY(t / 2), _q, new THREE.Vector3(0.8, t, 0.8)));
    for (let f = 0; f < 8; f++) {
      const a = f / 8 * Math.PI * 2 + k, q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a, -0.45, 'YXZ'));
      const o = new THREE.Vector3(Math.cos(a) * 1.5, t - 0.3, -Math.sin(a) * 1.5);
      pelepah.setMatrixAt(k * 8 + f, new THREE.Matrix4().compose(p.clone().add(o), q, new THREE.Vector3(3.2, 0.08, 0.7)));
    }
  });
  for (const m of [batang, daun, pelepah]) { m.castShadow = true; m.receiveShadow = true; scene.add(m); }
}

function binaJalan([nama, x0, y0, x1, y1, garisan], i) {
  const w = (x1 - x0) * S, d = (y1 - y0) * S, ppu = 24;
  const [c, ctx] = kanvasBaru(Math.min(2048, Math.round(w * ppu)), Math.min(2048, Math.round(d * ppu)));
  const kx = c.width / w, kz = c.height / d;
  ctx.fillStyle = ctx.createPattern(teksturKonkrit('#55595d').image, 'repeat'); ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(0, 0, c.width, 3); ctx.fillRect(0, c.height - 3, c.width, 3); ctx.fillRect(0, 0, 3, c.height); ctx.fillRect(c.width - 3, 0, 3, c.height);
  ctx.strokeStyle = '#f2f2f2'; ctx.lineWidth = 0.15 * kx;
  if (garisan === 'tengah') {
    ctx.setLineDash([2.5 * ppu, 2 * ppu]); ctx.beginPath();
    if (w >= d) { ctx.moveTo(0, c.height / 2); ctx.lineTo(c.width, c.height / 2); } else { ctx.moveTo(c.width / 2, 0); ctx.lineTo(c.width / 2, c.height); }
    ctx.stroke(); ctx.setLineDash([]);
  } else if (garisan === 'petak') {
    // dua barisan petak letak kenderaan (2.5 m x 5 m) dengan lorong di tengah
    for (const zr of [[0.6, 5.6], [d - 5.6, d - 0.6]]) for (let x = 1; x + 2.5 <= w - 1; x += 2.5) {
      ctx.beginPath(); ctx.moveTo(x * kx, zr[0] * kz); ctx.lineTo(x * kx, zr[1] * kz); ctx.stroke();
    }
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), std('#ffffff', { map: tekstur(c), roughness: 0.92 }));
  m.rotation.x = -Math.PI / 2; m.position.set(X((x0 + x1) / 2), 0.03 + i * 0.006, Z((y0 + y1) / 2)); m.receiveShadow = true;
  m.userData.jalan = nama; kumpAras[1].add(m);
}

function binaPerabot() {
  const kotakUnit = new THREE.BoxGeometry(1, 1, 1);
  for (const [k, list] of Object.entries(perabot)) {
    const [a, jenis] = k.split('|');
    const mat = jenis === 'lampu' ? std('#ffffff', { emissive: '#fff4dc', emissiveIntensity: 0.9 }) : std(PERABOT_BAHAN[jenis], { roughness: 0.7 });
    const m = new THREE.InstancedMesh(kotakUnit, mat, list.length);
    list.forEach((mm, i) => m.setMatrixAt(i, mm));
    m.receiveShadow = true; m.castShadow = false; kumpAras[+a].add(m);
  }
}

// ------------------------- BINA SEMUA ----------------------------------
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
binaPersekitaran();
BLOK.forEach(binaBlok);
JEJANTAS.forEach(binaJejantas);
LAIN.forEach(binaLain);
JALAN.forEach(binaJalan);
binaPapanTanda();
gabungSemua();
binaPerabot();
binaSekitar();
renderer.shadowMap.needsUpdate = true;

// ------------------------- KAMERA -------------------------------------
const kotakSekolah = (() => {
  const xs = PAGAR.titik.map(p => X(p[0])), zs = PAGAR.titik.map(p => Z(p[1]));
  return new THREE.Box3(new THREE.Vector3(Math.min(...xs), 0, Math.min(...zs)), new THREE.Vector3(Math.max(...xs), ARAS_MAKS * H + 2, Math.max(...zs)));
})();
function jarakMuat(arah, pusat, bucu) {
  const cam = camera.clone(); let lo = 5, hi = 1500;
  for (let i = 0; i < 26; i++) {
    const mid = (lo + hi) / 2; cam.position.copy(pusat).addScaledVector(arah, mid); cam.lookAt(pusat); cam.updateMatrixWorld();
    const ok = bucu.every(v => { const p = v.clone().project(cam); return Math.abs(p.x) < 0.95 && Math.abs(p.y) < 0.86 && p.z < 1; });
    if (ok) hi = mid; else lo = mid;
  }
  return hi;
}
function bucuKotak(b) { const r = []; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) r.push(new THREE.Vector3(x, y, z)); return r; }
function kiraPaparan(atas = false) {
  const kotak = kotakSekolah.clone(); if (leraian) kotak.max.y += (ARAS_MAKS - 1) * JARAK_LERAI;
  const pusat = kotak.getCenter(new THREE.Vector3()); pusat.y = leraian ? 4 : 0;
  const bucu = bucuKotak(kotak);
  if (atas) { const arah = new THREE.Vector3(0, 1, 0.0001).normalize(); return { pos: pusat.clone().addScaledVector(arah, jarakMuat(arah, pusat, bucu)), pusat }; }
  let terbaik = null; const el = THREE.MathUtils.degToRad(42);
  for (let az = -180; az < 180; az += 10) {
    const r = THREE.MathUtils.degToRad(az);
    const arah = new THREE.Vector3(Math.sin(r) * Math.cos(el), Math.sin(el), -Math.cos(r) * Math.cos(el)).normalize();
    const j = jarakMuat(arah, pusat, bucu), beza = Math.abs(((az + 40 + 540) % 360) - 180), skor = j * (1 + (180 - beza) / 400);
    if (!terbaik || skor < terbaik.skor) terbaik = { skor, pos: pusat.clone().addScaledVector(arah, j), pusat };
  }
  return terbaik;
}
let animKamera = null;
function terbangKe(pos, sasaran, masa = 1.0) {
  animKamera = { dari: camera.position.clone(), ke: pos.clone(), sDari: controls.target.clone(), sKe: sasaran.clone(), t0: performance.now(), masa: masa * 1000 };
  perluRender = true;
}
function paparanPenuh(segera = false, atas = false) {
  const p = kiraPaparan(atas);
  if (segera) { camera.position.copy(p.pos); controls.target.copy(p.pusat); controls.update(); } else terbangKe(p.pos, p.pusat);
}
function pusatBilik(info) { return info.kotak.getCenter(new THREE.Vector3()).add(new THREE.Vector3(0, kumpAras[info.a].userData.sasaranY, 0)); }
function terbangKeBilik(info, jarak = 38) {
  const p = pusatBilik(info);
  const arah = camera.position.clone().sub(controls.target).normalize();
  if (arah.y < 0.55) { arah.y = 0.8; arah.normalize(); }
  terbangKe(p.clone().addScaledVector(arah, jarak), p);
}

// ------------------------- KEADAAN -------------------------------------
const jalan = { aktif: false, pov: true, pos: new THREE.Vector3(), yaw: Math.PI, pitch: -0.05, aras: 1, fasa: 0, laju: 0, arahBadan: Math.PI, kam: null, simpanKam: null, tLok: 0 };
let arasPilih = 0, leraian = false, labelHidup = true, modWarna = false, dipilih = null, hasilCari = [], perluRender = true;
const JARAK_LERAI = 5.5;
const $ = id => document.getElementById(id);
const elKad = $('kad'), elIsiKad = $('isiKad'), elCari = $('cari'), elCad = $('cadangan');

function kemasSasaran() {
  for (let a = 1; a <= ARAS_MAKS; a++) {
    const u = kumpAras[a].userData;
    if (leraian) { u.sasaranY = (a - 1) * JARAK_LERAI; u.nampak = true; }
    else if (arasPilih === 0 || a <= arasPilih) { u.sasaranY = 0; u.nampak = true; }
    else { u.sasaranY = H * 3; u.nampak = false; }
  }
  const ub = kumpBumbung.userData;
  if (leraian || arasPilih > 0) { ub.sasaranY = 10; ub.nampak = false; } else { ub.sasaranY = 0; ub.nampak = true; }
  for (const l of labelBlok) {
    const n = l.userData.nAras;
    l.position.y = leraian ? (n - 1) * JARAK_LERAI + n * H + 2 : arasPilih ? Math.min(arasPilih, n) * H + 2.2 : l.userData.puncak;
  }
  kemasLabel(); perluRender = true;
}
function kemasLabel() {
  for (const b of bilik) {
    const lain = b.info?.lain || b.lain;
    b.label.visible = !jalan.aktif && labelHidup && !leraian && arasPilih > 0 && b.a === arasPilih && !(b.kat === 'laluan') && !(lain && b.kat === 'kawasan' && !/padang/i.test(b.nama));
  }
}

// butang aras
const elAras = $('aras'), butangAras = [];
for (let a = 0; a <= ARAS_MAKS; a++) {
  const b = document.createElement('button'); b.textContent = a === 0 ? 'Semua' : a;
  b.setAttribute('aria-label', a === 0 ? 'Semua aras' : 'Aras ' + a);
  b.onclick = () => setAras(a); elAras.appendChild(b); butangAras.push(b);
}
function setAras(a) {
  arasPilih = a; if (a > 0 && leraian) setLeraian(false, true);
  butangAras.forEach((b, i) => b.classList.toggle('aktif', i === a));
  kemasSasaran();
}
function setLeraian(on, senyap = false) {
  leraian = on; $('bLeraian').classList.toggle('aktif', on);
  if (on) { arasPilih = 0; butangAras.forEach((b, i) => b.classList.toggle('aktif', i === 0)); }
  if (!senyap) { kemasSasaran(); if (on) { paparanPenuh(); toast('Leraian aras: setiap aras dipisahkan supaya bilik di dalam kelihatan'); } }
}

// ------------------------- SOROTAN ------------------------------------
function buatSorot(info, warna, jenis) {
  const box = info.kotak.clone().expandByScalar(0.12), saiz = box.getSize(new THREE.Vector3()), pusat = box.getCenter(new THREE.Vector3());
  const geo = new THREE.BoxGeometry(saiz.x, saiz.y, saiz.z);
  const g = new THREE.Group(); g.position.copy(pusat);
  const garis = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: warna, depthTest: false, transparent: true }));
  const kulit = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: warna, transparent: true, opacity: 0.25, depthTest: false, depthWrite: false }));
  garis.renderOrder = 25; kulit.renderOrder = 24; g.add(kulit, garis);
  g.userData = { garis, kulit, info, jenis, asas: pusat.clone() }; kumpSorot.add(g); return g;
}
function kosongSorot(jenis) {
  for (const c of [...kumpSorot.children]) if (!jenis || c.userData.jenis === jenis) { kumpSorot.remove(c); c.children.forEach(o => { o.geometry.dispose(); o.material.dispose(); }); }
}

// ------------------------- KAD MAKLUMAT --------------------------------
function papar(html) { elIsiKad.innerHTML = html; elKad.hidden = false; elKad.scrollTop = 0; }
function tutupKad() { elKad.hidden = true; dipilih = null; kosongSorot('pilih'); perluRender = true; if (location.hash) history.replaceState(null, '', location.pathname + location.search); }
$('tutupKad').onclick = () => { tutupKad(); if (hasilCari.length) kosongCarian(); };
const titik = w => `<i class="titik" style="background:${w}"></i>`;
function lokasi(b) { return [b.blok, 'Aras ' + b.aras].filter(Boolean).join(' · '); }
function paparBilik(info) {
  const sama = bilik.filter(b => b !== info && b.blok === info.blok && b.aras === info.aras && b.kat !== 'laluan' && (!info.lain || b.lain) && (info.lain ? false : true));
  papar(`<h2>${esc(info.nama)}</h2>
    <div class="cip"><span>${info.warnaKat.map(titik).join('')}${esc(info.jenis)}</span>${info.blok ? `<span>${esc(info.blok)}</span>` : ''}<span>Aras ${info.aras}</span></div>
    ${sama.length ? `<h3>Juga di ${esc(info.blok)}, Aras ${info.aras}</h3><div class="senarai">${sama.slice(0, 14).map(b => `<button data-i="${bilik.indexOf(b)}">${titik(b.warnaKat[0])}${esc(b.nama)}</button>`).join('')}</div>` : ''}
    <div class="tindak"><button class="utama" id="kJalan">Jalan ke sini</button><button id="kFokus">Fokus</button>${info.lain ? '' : `<button id="kAras">Lihat Aras ${info.aras}</button>`}<button id="kKongsi">Kongsi pautan</button></div>`);
  elIsiKad.querySelectorAll('.senarai button').forEach(b => b.onclick = () => pilih(bilik[+b.dataset.i], { terbang: true }));
  $('kFokus').onclick = () => { if (!info.lain && arasPilih !== info.aras && !leraian) setAras(info.aras); terbangKeBilik(info, 22); };
  if ($('kAras')) $('kAras').onclick = () => setAras(info.aras);
  $('kKongsi').onclick = () => kongsi(info);
  $('kJalan').onclick = () => masukJalan(info);
}
function pilih(info, { terbang = false } = {}) {
  dipilih = info; kosongSorot('pilih'); buatSorot(info, '#FFC83D', 'pilih');
  if (terbang) { if (!info.lain && !leraian && arasPilih !== info.aras) setAras(info.aras); terbangKeBilik(info); }
  paparBilik(info); tutupCadangan();
  history.replaceState(null, '', '#bilik=' + encodeURIComponent(`${info.nama}|${info.blok}|${info.aras}`));
  perluRender = true;
}
function paparBlok(nama) {
  const b = BLOK.find(x => x.nama === nama); if (!b) return;
  const bb = bilik.filter(x => x.blok === nama);
  const kelas = bb.filter(x => x.tahun.length || x.kat === 'pk' || x.kat === 'prasekolah').length;
  papar(`<h2>${esc(nama)}</h2><div class="cip"><span>${b._nAras} aras</span><span>${bb.filter(x => x.kat !== 'laluan').length} ruang</span><span>${kelas} bilik darjah</span></div>
    ${b.aras.map((_, i) => `<h3>Aras ${i + 1}</h3><div class="senarai">${bb.filter(x => x.aras === i + 1 && x.kat !== 'laluan').map(x => `<button data-i="${bilik.indexOf(x)}">${titik(x.warnaKat[0])}${esc(x.nama)}</button>`).join('')}</div>`).join('')}`);
  elIsiKad.querySelectorAll('.senarai button').forEach(x => x.onclick = () => pilih(bilik[+x.dataset.i], { terbang: true }));
  dipilih = null; kosongSorot('pilih');
  const p = b._pusat, arah = camera.position.clone().sub(controls.target).normalize(); if (arah.y < 0.5) { arah.y = 0.7; arah.normalize(); }
  terbangKe(new THREE.Vector3(p.x, 4, p.z).addScaledVector(arah, 70), new THREE.Vector3(p.x, 4, p.z));
}
async function kongsi(info) {
  const url = location.href.split('#')[0] + '#bilik=' + encodeURIComponent(`${info.nama}|${info.blok}|${info.aras}`);
  try {
    if (navigator.share && telefon) await navigator.share({ title: info.nama + ' — ' + NAMA_SEKOLAH, url });
    else { await navigator.clipboard.writeText(url); toast('Pautan disalin'); }
  } catch { toast('Pautan: ' + url); }
}
let tToast = 0;
function toast(t) { const e = $('toast'); e.textContent = t; e.hidden = false; e.style.opacity = 1; clearTimeout(tToast); tToast = setTimeout(() => { e.style.opacity = 0; setTimeout(() => e.hidden = true, 400); }, 2600); }

// ------------------------- CARIAN --------------------------------------
function padan(q) { q = q.trim().toLowerCase(); if (!q) return []; const kata = q.split(/\s+/); return bilik.filter(b => b.kat !== 'laluan' && kata.every(k => b.cari.includes(k))); }
let fokusCad = -1;
function tunjukCadangan() {
  const q = elCari.value; $('kosongCari').hidden = !q;
  const h = padan(q); fokusCad = -1;
  if (!q.trim()) { tutupCadangan(); return; }
  elCad.innerHTML = h.length ? h.slice(0, 7).map(b => `<button data-i="${bilik.indexOf(b)}">${titik(b.warnaKat[0])}<span><div class="nama">${esc(b.nama)}</div><div class="lok">${esc(b.jenis)} · ${esc(lokasi(b))}</div></span></button>`).join('')
    + (h.length > 1 ? `<button class="semua" data-semua="1">Sorot semua ${h.length} tempat</button>` : '')
    : `<button class="semua" disabled>Tiada padanan untuk "${esc(q)}"</button>`;
  elCad.hidden = false;
  elCad.querySelectorAll('button[data-i]').forEach(b => b.onclick = () => { kosongSorot('cari'); hasilCari = []; pilih(bilik[+b.dataset.i], { terbang: true }); elCari.blur(); });
  const s = elCad.querySelector('[data-semua]'); if (s) s.onclick = () => { cari(elCari.value); elCari.blur(); };
}
function tutupCadangan() { elCad.hidden = true; }
function kosongCarian() { elCari.value = ''; $('kosongCari').hidden = true; kosongSorot('cari'); hasilCari = []; tutupCadangan(); perluRender = true; }
function cari(q) {
  kosongSorot('cari'); hasilCari = padan(q); tutupCadangan();
  if (!q.trim()) return;
  if (hasilCari.length === 1) { pilih(hasilCari[0], { terbang: true }); return; }
  if (!hasilCari.length) { papar(`<h2>Tiada padanan</h2><p>Tiada tempat ditemui untuk "<b>${esc(q)}</b>". Cuba "kelas", "makmal", "tangga" atau "4 ADIL".</p>`); return; }
  for (const b of hasilCari) buatSorot(b, '#FFFFFF', 'cari');
  dipilih = null; kosongSorot('pilih'); setLeraian(false, true); setAras(0); paparanPenuh();
  const kump = {}; hasilCari.forEach(b => (kump[b.blok || 'Lain-lain'] ||= []).push(b));
  papar(`<h2>${hasilCari.length} tempat ditemui</h2><p>Semua padanan disorot dengan garis putih bercahaya. Tekan nama untuk pergi ke tempat itu.</p>
    ${Object.entries(kump).map(([k, v]) => `<h3>${esc(k)}</h3><div class="senarai">${v.map(b => `<button data-i="${bilik.indexOf(b)}">${titik(b.warnaKat[0])}${esc(b.nama)}${b.lain ? '' : ` <small style="color:#7a8a9b">A${b.aras}</small>`}</button>`).join('')}</div>`).join('')}`);
  elIsiKad.querySelectorAll('.senarai button').forEach(b => b.onclick = () => pilih(bilik[+b.dataset.i], { terbang: true }));
  perluRender = true;
}
elCari.addEventListener('input', tunjukCadangan);
elCari.addEventListener('focus', () => { if (elCari.value) tunjukCadangan(); });
elCari.addEventListener('keydown', e => {
  const btn = [...elCad.querySelectorAll('button:not([disabled])')];
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); fokusCad = (fokusCad + (e.key === 'ArrowDown' ? 1 : -1) + btn.length) % btn.length; btn.forEach((b, i) => b.classList.toggle('fokus', i === fokusCad)); }
  else if (e.key === 'Enter') { if (fokusCad >= 0 && btn[fokusCad]) btn[fokusCad].click(); else { cari(elCari.value); elCari.blur(); } }
  else if (e.key === 'Escape') tutupCadangan();
});
$('kosongCari').onclick = () => { kosongCarian(); if (!dipilih) elKad.hidden = true; elCari.focus(); };
document.addEventListener('pointerdown', e => { if (!e.target.closest('.cari')) tutupCadangan(); });

// ------------------------- ALAT ---------------------------------------
$('bPenuh').onclick = () => { setLeraian(false, true); setAras(0); paparanPenuh(); };
$('bAtas').onclick = () => { paparanPenuh(false, true); };
$('bLeraian').onclick = () => setLeraian(!leraian);
$('bLabel').onclick = () => { labelHidup = !labelHidup; $('bLabel').classList.toggle('aktif', labelHidup); kemasLabel(); perluRender = true; toast(labelHidup ? 'Label bilik dihidupkan (pilih satu aras untuk melihatnya)' : 'Label bilik dimatikan'); };
$('bWarna').onclick = () => setWarna(!modWarna);
$('bLawatan').onclick = () => { controls.autoRotate = !controls.autoRotate; $('bLawatan').classList.toggle('aktif', controls.autoRotate); if (controls.autoRotate) { tutupKad(); toast('Lawatan automatik — sentuh skrin untuk berhenti'); } };
$('kompas').onclick = () => { const p = controls.target.clone(), d = camera.position.distanceTo(p); terbangKe(p.clone().add(new THREE.Vector3(0, d * 0.7, -d * 0.71)), p); };
function setWarna(on) {
  modWarna = on; $('bWarna').classList.toggle('aktif', on);
  scene.traverse(o => { if (o.userData.warna) { o.geometry.setAttribute('color', on ? o.userData.warna.kat : o.userData.warna.asal); } });
  const p = $('petunjuk');
  if (on) {
    const guna = [...new Set(bilik.map(b => b.kat))].filter(k => k !== 'laluan' && k !== 'kawasan');
    p.innerHTML = guna.map(k => `<div>${titik(KATEGORI[k].warna)}${esc(KATEGORI[k].jenis)}</div>`).join(''); p.hidden = false;
    if (arasPilih === 0 && !leraian) { setAras(1); toast('Warna kategori dipaparkan pada lantai bilik — tukar aras untuk melihat aras lain'); }
  } else p.hidden = true;
  perluRender = true;
}

// ------------------------- LACI SENARAI BILIK --------------------------
const TAPIS = [['semua', 'Semua'], ['kelas', 'Kelas'], ['pk', 'Pend. Khas'], ['prasekolah', 'Prasekolah'], ['pentadbiran', 'Pentadbiran'], ['makmal', 'Makmal / STEM'], ['khas', 'Bilik Khas'], ['tandas', 'Tandas'], ['tangga', 'Tangga'], ['stor', 'Stor'], ['kantin', 'Kantin'], ['kawasan', 'Kawasan']];
let tapisPilih = 'semua';
function binaLaci() {
  $('tapis').innerHTML = TAPIS.map(([k, n]) => `<button data-k="${k}" class="${k === tapisPilih ? 'aktif' : ''}">${k === 'semua' || k === 'kelas' ? '' : titik(KATEGORI[k].warna)}${n}</button>`).join('');
  $('tapis').querySelectorAll('button').forEach(b => b.onclick = () => { tapisPilih = b.dataset.k; binaLaci(); });
  const ok = b => b.kat !== 'laluan' && (tapisPilih === 'semua' || (tapisPilih === 'kelas' ? b.tahun.length > 0 : b.kat === tapisPilih));
  const kump = [...BLOK.map(x => x.nama), ''];
  let html = '';
  for (const k of kump) {
    const v = bilik.filter(b => ok(b) && (k ? b.blok === k : !BLOK.some(x => x.nama === b.blok))); if (!v.length) continue;
    const tanda = BLOK.find(x => x.nama === k)?.tanda || '#607d8b';
    html += `<h4><b style="background:${tanda}">${esc(k || 'Lain-lain')}</b>${v.length} tempat</h4>`;
    const aras = [...new Set(v.map(b => b.aras))].sort();
    for (const a of aras) {
      if (k) html += `<h5>Aras ${a}</h5>`;
      html += v.filter(b => b.aras === a).map(b => `<button data-i="${bilik.indexOf(b)}">${titik(b.warnaKat[0])}${esc(b.nama)}<small>${esc(b.jenis)}</small></button>`).join('');
    }
  }
  $('direktori').innerHTML = html || '<p style="padding:12px;color:#6b7c8f">Tiada tempat dalam kategori ini.</p>';
  $('direktori').querySelectorAll('button').forEach(b => b.onclick = () => { $('laci').hidden = true; pilih(bilik[+b.dataset.i], { terbang: true }); });
}
$('bSenarai').onclick = () => { binaLaci(); $('laci').hidden = false; };
$('tutupLaci').onclick = () => $('laci').hidden = true;
$('laci').addEventListener('click', e => { if (e.target.id === 'laci') $('laci').hidden = true; });

// =====================================================================
//  ORANG (pelawat, murid, guru) — dibina daripada bentuk ringkas
// =====================================================================
const matOrang = new Map();
const mo = (w, o = {}) => { const k = w + JSON.stringify(o); if (!matOrang.has(k)) matOrang.set(k, std(w, { roughness: 0.8, ...o })); return matOrang.get(k); };
function binaOrang({ baju = '#ffffff', seluar = '#1f3a6b', kulit = '#c68b62', kepala = 'rambut', skala = 1, kasut = '#222222', tag = false } = {}) {
  const g = new THREE.Group();
  const kotak = (w, h, d, m) => { const x = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); x.castShadow = true; return x; };
  const kaki = [-0.11, 0.11].map(x => {
    const piv = new THREE.Group(); piv.position.set(x, 0.86, 0);
    const k = kotak(0.17, 0.78, 0.19, mo(seluar)); k.position.y = -0.39; piv.add(k);
    const ks = kotak(0.18, 0.09, 0.27, mo(kasut)); ks.position.set(0, -0.82, 0.04); piv.add(ks);
    g.add(piv); return piv;
  });
  const badan = kotak(0.46, 0.62, 0.25, mo(baju)); badan.position.y = 1.17; g.add(badan);
  if (kepala === 'tudung') { const kain = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.3, 0.42, 14), mo('#f4f4f2')); kain.position.y = 1.34; kain.castShadow = true; g.add(kain); }
  const tangan = [-0.3, 0.3].map(x => {
    const piv = new THREE.Group(); piv.position.set(x, 1.44, 0);
    const t = kotak(0.12, 0.58, 0.14, mo(baju)); t.position.y = -0.27; piv.add(t);
    const tg = kotak(0.1, 0.12, 0.11, mo(kulit)); tg.position.y = -0.62; piv.add(tg);
    g.add(piv); return piv;
  });
  const leher = kotak(0.12, 0.08, 0.12, mo(kulit)); leher.position.y = 1.52; g.add(leher);
  const muka = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 12), mo(kulit)); muka.position.y = 1.67; muka.castShadow = true; g.add(muka);
  if (kepala === 'rambut') { const r = new THREE.Mesh(new THREE.SphereGeometry(0.142, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), mo('#1d1712')); r.position.y = 1.685; r.rotation.x = -0.25; g.add(r); }
  if (kepala === 'tudung') { const t = new THREE.Mesh(new THREE.SphereGeometry(0.155, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), mo('#f4f4f2')); t.position.y = 1.67; t.rotation.x = -0.35; g.add(t); }
  if (kepala === 'songkok') { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.11, 16), mo('#111111')); t.position.y = 1.79; g.add(t); }
  if (kepala === 'topi') { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 16), mo('#1a2a4a')); t.position.y = 1.8; const p = kotak(0.2, 0.02, 0.12, mo('#1a2a4a')); p.position.set(0, 1.77, 0.15); g.add(t, p); }
  if (tag) { const t = kotak(0.1, 0.13, 0.02, mo('#ffc83d', { emissive: '#ffc83d', emissiveIntensity: 0.3 })); t.position.set(0.1, 1.27, 0.135); g.add(t); }
  // mata (supaya nampak arah hadapan)
  for (const x of [-0.05, 0.05]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), mo('#111111')); m.position.set(x, 1.69, 0.125); g.add(m); }
  g.scale.setScalar(skala);
  g.userData = { kaki, tangan };
  return g;
}
function posOrang(o, fasa, kuat) {
  const s = Math.sin(fasa) * kuat;
  o.userData.kaki[0].rotation.x = s; o.userData.kaki[1].rotation.x = -s;
  o.userData.tangan[0].rotation.x = -s * 0.8; o.userData.tangan[1].rotation.x = s * 0.8;
}
// Murid dan guru di sekitar sekolah: [x, y, aras, jenis, arah (darjah)]
const ORANG = [
  [60, 200, 1, 'mL', 40], [74, 214, 1, 'mP', 220], [92, 192, 1, 'mL', 120], [104, 262, 1, 'mL', 300], [52, 300, 1, 'mP', 10], [120, 332, 1, 'mL', 200],
  [1100, 190, 1, 'mL', 90], [1122, 176, 1, 'mP', 270], [1080, 205, 1, 'mP', 0],
  [405, 62, 1, 'jaga', 180], [560, 138, 1, 'guruP', 90], [720, 140, 1, 'guruL', 270], [700, 250, 1, 'mL', 30], [722, 252, 1, 'mP', 200], [744, 247, 1, 'mL', 110],
  [980, 292, 2, 'mP', 90], [992, 295, 2, 'mL', 260], [257, 250, 1, 'guruL', 0], [600, 470, 2, 'mL', 180], [820, 446, 1, 'guruP', 90],
];
const JENIS_ORANG = {
  mL: { baju: '#f7f7f7', seluar: '#1f3a6b', kepala: 'songkok', skala: 0.8 },
  mP: { baju: '#2c4f8f', seluar: '#2c4f8f', kepala: 'tudung', skala: 0.8 },
  guruL: { baju: '#7a3b2e', seluar: '#2a2d33', kepala: 'rambut' },
  guruP: { baju: '#8e3b74', seluar: '#8e3b74', kepala: 'tudung' },
  jaga: { baju: '#3c4f6b', seluar: '#1f2733', kepala: 'topi' },
};
for (const [x, y, a, j, arah] of ORANG) {
  const o = binaOrang(JENIS_ORANG[j]); o.position.set(X(x), lantaiY(a), Z(y)); o.rotation.y = THREE.MathUtils.degToRad(arah);
  posOrang(o, 0.4, (x + y) % 3 === 0 ? 0.3 : 0); kumpAras[a].add(o);
}
renderer.shadowMap.needsUpdate = true;
function lantaiY(a) { return (a - 1) * H + 0.1; }

// Pelawat (watak pemain) + bayang bulat
const pelawat = binaOrang({ baju: '#2f6db5', seluar: '#2b2f36', kepala: 'rambut', tag: true });
pelawat.visible = false; scene.add(pelawat);
const bayangPelawat = (() => {
  const [c, ctx] = kanvasBaru(64, 64); const gr = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, 64, 64);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ map: tekstur(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); return m;
})();

// =====================================================================
//  MOD JALAN-JALAN (pelawat berjalan dalam kawasan sekolah)
// =====================================================================
const MULA_JALAN = [420, 45];      // kedudukan mula (piksel pelan): dalam pintu pagar utama
const bolehCache = [];
function kiraBoleh(a) {
  const p = petaAras[a], o = new Uint8Array(p.length), nx = PG.nx;
  for (let k = 1; k < PG.nz - 1; k++) for (let i = 1; i < nx - 1; i++) {
    const j = k * nx + i;
    if (a > 1 && !(p[j] & B_LANTAI)) continue;
    let ok = 1;
    for (let dk = -1; dk <= 1 && ok; dk++) for (let di = -1; di <= 1; di++) if (p[j + dk * nx + di] & B_HALANG) { ok = 0; break; }
    o[j] = ok;
  }
  return o;
}
const boleh = a => (bolehCache[a] ||= kiraBoleh(a));
function sel(x, z) { const i = Math.floor((x - PG.x0) / PG.s), k = Math.floor((z - PG.z0) / PG.s); return (i < 0 || k < 0 || i >= PG.nx || k >= PG.nz) ? -1 : k * PG.nx + i; }
const bolehDi = (a, x, z) => { const j = sel(x, z); return j >= 0 && boleh(a)[j] === 1; };
const bitDi = (a, x, z, bit) => { const j = sel(x, z); return j >= 0 && (petaAras[a][j] & bit) !== 0; };
function cariDekat(a, x, z, r = 3) {
  if (bolehDi(a, x, z)) return [x, z];
  for (let rr = PG.s; rr <= r; rr += PG.s) for (let t = 0; t < 24; t++) {
    const u = x + Math.cos(t / 24 * Math.PI * 2) * rr, v = z + Math.sin(t / 24 * Math.PI * 2) * rr;
    if (bolehDi(a, u, v)) return [u, v];
  }
  return null;
}
function letak(a, x, z, yaw) {
  const p = cariDekat(a, x, z, 8) || [x, z];
  jalan.aras = a; jalan.pos.set(p[0], lantaiY(a), p[1]);
  if (yaw !== undefined) { jalan.yaw = yaw; jalan.arahBadan = yaw + Math.PI; }
  jalan.pitch = -0.05; jalan.kam = null; kemasLokasi(true); lukisPetaMini();
}
function masukJalan(info) {
  if (!jalan.aktif) {
    jalan.simpanKam = { pos: camera.position.clone(), sasaran: controls.target.clone() };
    tutupKad(); kosongCarian(); setLeraian(false, true); setAras(0); $('laci').hidden = true;
    controls.autoRotate = false; $('bLawatan').classList.remove('aktif');
    controls.enabled = false; animKamera = null; camera.near = 0.08; camera.fov = 66; camera.updateProjectionMatrix();
    jalan.aktif = true; document.body.classList.add('modJalan');
    labelBlok.forEach(l => l.visible = false); kemasLabel();
    $('hudJalan').hidden = false; $('tip').hidden = true;
    toast(telefon ? 'Tolak bulatan di kiri bawah untuk berjalan. Seret skrin untuk menoleh.' : 'Berjalan: W A S D / anak panah (Shift = lari). Seret tetikus untuk menoleh. V = tukar kamera.');
  } else tutupKad();
  if (info) { const c = info.kotak.getCenter(new THREE.Vector3()); letak(info.a, c.x, c.z); }
  else letak(1, X(MULA_JALAN[0]), Z(MULA_JALAN[1]), Math.PI);
  kemasKamera(); perluRender = true;
}
function keluarJalan() {
  jalan.aktif = false; document.body.classList.remove('modJalan');
  $('hudJalan').hidden = true; pelawat.visible = false; bayangPelawat.visible = false;
  camera.near = 0.5; camera.fov = 40; camera.updateProjectionMatrix(); controls.enabled = true;
  labelBlok.forEach(l => l.visible = true); kemasLabel();
  const sm = jalan.simpanKam; if (sm) { camera.position.copy(sm.pos); controls.target.copy(sm.sasaran); controls.update(); }
  kekunci.clear(); joy.x = joy.y = 0; joy.id = null; elTombol.style.transform = ''; perluRender = true;
}
function kemasKamera() {
  pelawat.visible = bayangPelawat.visible = jalan.aktif && !jalan.pov;
  $('jKamera').innerHTML = jalan.pov ? '<b>Orang Pertama</b><small>tekan: orang ketiga</small>' : '<b>Orang Ketiga</b><small>tekan: orang pertama</small>';
  jalan.kam = null;
}
function togolKamera() { jalan.pov = !jalan.pov; kemasKamera(); perluRender = true; }
function tukarAras(d) {
  const a = jalan.aras + d, p = cariDekat(a, jalan.pos.x, jalan.pos.z, 2.5); if (!p) return;
  const e = $('pudar'); e.style.opacity = 1;
  setTimeout(() => { letak(a, p[0], p[1]); toast((d > 0 ? 'Naik ke ' : 'Turun ke ') + 'Aras ' + a); e.style.opacity = 0; perluRender = true; }, 280);
}
function kemasLokasi(paksa) {
  const now = performance.now(); if (!paksa && now - jalan.tLok < 250) return; jalan.tLok = now;
  const { x, z } = jalan.pos, a = jalan.aras;
  const dlm = bilik.filter(b => b.a === a && b.kat !== 'laluan' && x >= b.kotak.min.x && x <= b.kotak.max.x && z >= b.kotak.min.z && z <= b.kotak.max.z);
  const b = dlm.find(b => b.kat !== 'kawasan') || dlm[0];
  let teks;
  if (b) teks = b.nama + (b.lain ? '' : ` · ${b.blok}, Aras ${a}`);
  else {
    const bl = BLOK.find(B => B._kotak && x >= B._kotak.min.x && x <= B._kotak.max.x && z >= B._kotak.min.z && z <= B._kotak.max.z && a <= B._nAras);
    const jj = JEJANTAS.find(J => J.aras.includes(a) && x >= X(J.x0) && x <= X(J.x1) && z >= Z(J.y0) && z <= Z(J.y1));
    teks = jj ? `${jj.nama} · Aras ${a}` : bl ? `Koridor ${bl.nama} · Aras ${a}` : 'Kawasan sekolah';
  }
  $('lokasi').textContent = teks;
  const diTangga = bitDi(a, x, z, B_TANGGA);
  $('jNaik').hidden = !(diTangga && a < ARAS_MAKS && cariDekat(a + 1, x, z, 2.5));
  $('jTurun').hidden = !(diTangga && a > 1 && cariDekat(a - 1, x, z, 2.5));
}
// --- input: kayu bedik, papan kekunci, seret untuk menoleh ---
const kekunci = new Set(), joy = { x: 0, y: 0, id: null };
const elJoy = $('joystik'), elTombol = elJoy.firstElementChild;
function gerakJoy(e) {
  const r = elJoy.getBoundingClientRect(), R = r.width / 2, maks = R * 0.62;
  let dx = e.clientX - r.left - R, dy = e.clientY - r.top - R; const m = Math.hypot(dx, dy);
  if (m > maks) { dx *= maks / m; dy *= maks / m; }
  joy.x = dx / maks; joy.y = -dy / maks; elTombol.style.transform = `translate(${dx}px, ${dy}px)`;
}
elJoy.addEventListener('pointerdown', e => { joy.id = e.pointerId; elJoy.setPointerCapture(e.pointerId); gerakJoy(e); e.preventDefault(); });
elJoy.addEventListener('pointermove', e => { if (e.pointerId === joy.id) gerakJoy(e); });
const lepasJoy = e => { if (e.pointerId !== joy.id) return; joy.id = null; joy.x = joy.y = 0; elTombol.style.transform = ''; };
elJoy.addEventListener('pointerup', lepasJoy); elJoy.addEventListener('pointercancel', lepasJoy);
const KEKUNCI = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift', 'q', 'e'];
addEventListener('keydown', e => {
  if (!jalan.aktif || e.target === elCari) return;
  const k = e.key.toLowerCase();
  if (KEKUNCI.includes(k)) { kekunci.add(k); e.preventDefault(); }
  if (k === 'v') togolKamera();
  if (k === 'escape') keluarJalan();
});
addEventListener('keyup', e => kekunci.delete(e.key.toLowerCase()));
addEventListener('blur', () => kekunci.clear());
let pandang = null;
kanvas.addEventListener('pointerdown', e => { if (!jalan.aktif || pandang) return; pandang = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
kanvas.addEventListener('pointermove', e => {
  if (!pandang || e.pointerId !== pandang.id) return;
  const k = telefon ? 0.0065 : 0.0045;
  jalan.yaw -= (e.clientX - pandang.x) * k; jalan.pitch = clamp(jalan.pitch - (e.clientY - pandang.y) * k, -1.25, 1.2);
  pandang.x = e.clientX; pandang.y = e.clientY; perluRender = true;
});
const lepasPandang = e => { if (pandang && e.pointerId === pandang.id) pandang = null; };
kanvas.addEventListener('pointerup', lepasPandang); kanvas.addEventListener('pointercancel', lepasPandang);
$('bJalan').onclick = () => masukJalan();
$('jKeluar').onclick = keluarJalan;
$('jKamera').onclick = togolKamera;
$('jNaik').onclick = () => tukarAras(1);
$('jTurun').onclick = () => tukarAras(-1);

// --- kemas kini setiap bingkai ---
const _kepala = new THREE.Vector3(), _arah = new THREE.Vector3(), _q2 = new THREE.Vector3();
function kemasJalan(dt) {
  let mx = joy.x, my = joy.y;
  if (kekunci.has('w') || kekunci.has('arrowup')) my += 1;
  if (kekunci.has('s') || kekunci.has('arrowdown')) my -= 1;
  if (kekunci.has('a')) mx -= 1;
  if (kekunci.has('d')) mx += 1;
  if (kekunci.has('arrowleft') || kekunci.has('q')) jalan.yaw += dt * 1.9;
  if (kekunci.has('arrowright') || kekunci.has('e')) jalan.yaw -= dt * 1.9;
  const n = Math.hypot(mx, my), mag = Math.min(1, n);
  const laju = (kekunci.has('shift') || mag > 0.97 && joy.id !== null ? 4.2 : 2.4) * mag;
  if (n > 0.05) {
    const sy = Math.sin(jalan.yaw), cy = Math.cos(jalan.yaw);
    const vx = (-sy * my + cy * mx) / n, vz = (-cy * my - sy * mx) / n, a = jalan.aras;
    const nx = jalan.pos.x + vx * laju * dt, nz = jalan.pos.z + vz * laju * dt;
    if (bolehDi(a, nx, nz)) { jalan.pos.x = nx; jalan.pos.z = nz; }
    else if (bolehDi(a, nx, jalan.pos.z)) jalan.pos.x = nx;
    else if (bolehDi(a, jalan.pos.x, nz)) jalan.pos.z = nz;
    let sasar = Math.atan2(vx, vz), beza = ((sasar - jalan.arahBadan + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    jalan.arahBadan += beza * Math.min(1, dt * 10);
    jalan.fasa += dt * laju * 3.4;
    kemasLokasi(); lukisPetaMini();
  }
  jalan.laju += (laju - jalan.laju) * Math.min(1, dt * 8);
  const kuat = Math.min(0.75, jalan.laju * 0.26);
  pelawat.position.copy(jalan.pos); pelawat.rotation.y = jalan.arahBadan; posOrang(pelawat, jalan.fasa, kuat);
  bayangPelawat.position.set(jalan.pos.x, jalan.pos.y + 0.02, jalan.pos.z);
  if (jalan.pov) {
    const bob = Math.abs(Math.sin(jalan.fasa)) * 0.045 * Math.min(1, jalan.laju / 2);
    camera.position.set(jalan.pos.x, jalan.pos.y + 1.6 + bob, jalan.pos.z);
    camera.rotation.set(jalan.pitch, jalan.yaw, 0, 'YXZ');
  } else {
    const a = jalan.aras, pt = clamp(jalan.pitch - 0.22, -1.1, 0.5);
    _kepala.set(jalan.pos.x, jalan.pos.y + 1.5, jalan.pos.z);
    _arah.set(-Math.sin(jalan.yaw) * Math.cos(pt), Math.sin(pt), -Math.cos(jalan.yaw) * Math.cos(pt));
    let jarak = 0.4;
    for (let d = 0.4; d <= 4.6; d += 0.1) {
      _q2.copy(_kepala).addScaledVector(_arah, -d);
      const j = sel(_q2.x, _q2.z); if (j < 0 || petaAras[a][j] & B_HALANG) break;
      jarak = d;
    }
    const dd = Math.max(0.4, jarak - 0.15);
    _q2.copy(_kepala).addScaledVector(_arah, -dd);
    if (dd < 1.6) _q2.y += (1.6 - dd) * 0.9;  // ruang sempit: kamera naik & pandang ke bawah
    if (bitDi(a, _q2.x, _q2.z, B_LANTAI) || (a > 1)) _q2.y = Math.min(_q2.y, lantaiY(a) + H - 0.35);
    pelawat.visible = _q2.distanceTo(_kepala) > 0.75;
    _q2.y = Math.max(_q2.y, lantaiY(a) + 0.4);
    if (!jalan.kam) jalan.kam = _q2.clone(); else jalan.kam.lerp(_q2, Math.min(1, dt * 12));
    camera.position.copy(jalan.kam); camera.lookAt(_kepala.x, _kepala.y - 0.25, _kepala.z);
  }
}
// --- peta mini ---
const PM = { x0: -65, z0: -36, w: 131, h: 73, cw: 262, ch: 146 };
const asasPeta = [];
function asasPetaMini(a) {
  if (asasPeta[a]) return asasPeta[a];
  const [c, ctx] = kanvasBaru(PM.cw, PM.ch), img = ctx.createImageData(PM.cw, PM.ch), d = img.data, p = petaAras[a];
  for (let py = 0; py < PM.ch; py++) for (let px = 0; px < PM.cw; px++) {
    const j = sel(PM.x0 + (px + 0.5) / PM.cw * PM.w, PM.z0 + (py + 0.5) / PM.ch * PM.h), v = j < 0 ? 0 : p[j];
    let col = a === 1 ? [178, 200, 168, 255] : [0, 0, 0, 0];
    if (v & B_LANTAI) col = [238, 230, 212, 255];
    if (v & B_TANGGA) col = [255, 200, 61, 255];
    if (v & B_HALANG) col = [55, 68, 84, 255];
    d.set(col, (py * PM.cw + px) * 4);
  }
  ctx.putImageData(img, 0, 0); return (asasPeta[a] = c);
}
function lukisPetaMini() {
  const c = $('petaMini'), ctx = c.getContext('2d'), a = jalan.aras;
  ctx.clearRect(0, 0, c.width, c.height);
  if (a > 1) { ctx.globalAlpha = 0.35; ctx.drawImage(asasPetaMini(1), 0, 0); ctx.globalAlpha = 1; }
  ctx.drawImage(asasPetaMini(a), 0, 0);
  const x = (jalan.pos.x - PM.x0) / PM.w * PM.cw, y = (jalan.pos.z - PM.z0) / PM.h * PM.ch;
  const dx = -Math.sin(jalan.yaw), dy = -Math.cos(jalan.yaw), sud = Math.atan2(dy, dx);
  ctx.fillStyle = 'rgba(211,47,47,.28)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, 22, sud - 0.55, sud + 0.55); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d32f2f'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#0f2742'; ctx.font = '700 11px system-ui'; ctx.fillText('Aras ' + a, 5, 13);
}

// ------------------------- TEKAN & HOVER -------------------------------
const raycaster = new THREE.Raycaster(), tetikus = new THREE.Vector2(), _b = new THREE.Box3(), _v = new THREE.Vector3();
function bilikDiTitik(cx, cy) {
  const r = kanvas.getBoundingClientRect();
  tetikus.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  raycaster.setFromCamera(tetikus, camera);
  let terbaik = null, jarak = Infinity;
  const bumbungAda = kumpBumbung.visible && kumpBumbung.userData.nampak;
  for (const b of bilik) {
    const g = kumpAras[b.a]; if (!g.visible || !g.userData.nampak) continue;
    _b.copy(b.kotak).translate(_v.set(0, g.position.y, 0));
    const p = raycaster.ray.intersectBox(_b, _v); if (!p) continue;
    let d = p.distanceTo(raycaster.ray.origin);
    if (b.kat === 'kawasan' || b.kat === 'laluan') d += 3; // utamakan bangunan
    if (bumbungAda && !b.lain && b.a < (BLOK.find(x => x.nama === b.blok)?._nAras || 1)) d += 0.5;
    if (d < jarak) { jarak = d; terbaik = b; }
  }
  return terbaik;
}
let mula = null, bilJari = 0;
kanvas.addEventListener('pointerdown', e => {
  bilJari++; mula = bilJari === 1 ? [e.clientX, e.clientY] : null;
  if (controls.autoRotate) { controls.autoRotate = false; $('bLawatan').classList.remove('aktif'); }
  animKamera = null; $('tip').hidden = true;
});
kanvas.addEventListener('pointerup', e => {
  bilJari = Math.max(0, bilJari - 1); if (!mula || jalan.aktif) { mula = null; return; }
  const gerak = Math.hypot(e.clientX - mula[0], e.clientY - mula[1]); mula = null;
  if (gerak >= 6) return;
  const b = bilikDiTitik(e.clientX, e.clientY);
  if (b) pilih(b);
});
kanvas.addEventListener('pointercancel', () => { bilJari = Math.max(0, bilJari - 1); mula = null; });
let tHover = 0;
kanvas.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || e.buttons || jalan.aktif) return;
  const now = performance.now(); if (now - tHover < 50) return; tHover = now;
  const b = bilikDiTitik(e.clientX, e.clientY), tip = $('tip');
  kanvas.style.cursor = b ? 'pointer' : 'grab';
  if (b) { const r = pentas.getBoundingClientRect(); tip.textContent = b.nama + (b.lain ? '' : ` · ${b.blok}, Aras ${b.aras}`); tip.style.left = (e.clientX - r.left) + 'px'; tip.style.top = (e.clientY - r.top) + 'px'; tip.hidden = false; }
  else tip.hidden = true;
});
kanvas.addEventListener('pointerleave', () => { $('tip').hidden = true; });

// ------------------------- SAIZ & GELUNG RENDER -----------------------
function ubahSaiz() {
  const w = pentas.clientWidth, h = pentas.clientHeight;
  renderer.setSize(w, h, false); labelRenderer.setSize(w, h);
  camera.aspect = w / h; camera.updateProjectionMatrix(); perluRender = true;
}
new ResizeObserver(ubahSaiz).observe(pentas);
controls.addEventListener('change', () => { perluRender = true; });

const elKompas = $('kompas').firstElementChild;
let berjalan = true, tLepas = performance.now();
function gelung(t) {
  if (!berjalan) return;
  requestAnimationFrame(gelung);
  const dt = Math.min(0.1, (t - tLepas) / 1000); tLepas = t;
  if (animKamera) {
    const u = Math.min(1, (t - animKamera.t0) / animKamera.masa), e = u < .5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2;
    camera.position.lerpVectors(animKamera.dari, animKamera.ke, e); controls.target.lerpVectors(animKamera.sDari, animKamera.sKe, e);
    if (u >= 1) animKamera = null; perluRender = true;
  }
  // animasi aras (gelongsor naik / turun)
  let bergerak = false;
  for (const g of [...kumpAras.slice(1), kumpBumbung]) {
    const u = g.userData, dy = u.sasaranY - g.position.y;
    if (u.nampak) g.visible = true;
    if (Math.abs(dy) > 0.01) { g.position.y += dy * Math.min(1, dt * 9); bergerak = true; }
    else { g.position.y = u.sasaranY; if (!u.nampak) g.visible = false; }
    if (!u.nampak && Math.abs(dy) < 1.5) g.visible = false;
  }
  if (bergerak) { renderer.shadowMap.needsUpdate = true; perluRender = true; }
  if (jalan.aktif) kemasJalan(dt); else controls.update();
  const ada = kumpSorot.children.length > 0;
  if (ada) {
    const den = 0.5 + 0.5 * Math.sin(t / 1000 * 5);
    for (const s of kumpSorot.children) {
      const i = s.userData.info; s.position.copy(s.userData.asas); s.position.y += kumpAras[i.a].position.y;
      s.visible = kumpAras[i.a].visible;
      s.userData.kulit.material.opacity = (s.userData.jenis === 'pilih' ? 0.18 : 0.1) + 0.22 * den; s.userData.garis.material.opacity = 0.55 + 0.45 * den;
    }
  }
  if (perluRender || ada || controls.autoRotate || jalan.aktif) {
    const az = Math.atan2(camera.position.x - controls.target.x, camera.position.z - controls.target.z);
    elKompas.style.transform = `rotate(${az}rad)`;
    renderer.render(scene, camera); labelRenderer.render(scene, camera); susunLabel(); perluRender = false;
  }
}
// Sorok label yang bertindih (label blok & bilik besar diutamakan)
function susunLabel() {
  const w = pentas.clientWidth, h = pentas.clientHeight, letak = [];
  const senarai = [...labelBlok, ...(dipilih ? [dipilih.label] : []), ...bilikIkutLuas.map(b => b.label)];
  for (const l of senarai) {
    const el = l.element;
    if (!l.visible || el.style.display === 'none') continue;
    if (!l.userData.w || !l.userData.h) { l.userData.w = el.offsetWidth; l.userData.h = el.offsetHeight; }
    _v.setFromMatrixPosition(l.matrixWorld).project(camera);
    const x = (_v.x + 1) / 2 * w, y = (1 - _v.y) / 2 * h, lw = l.userData.w / 2 + 2, lh = l.userData.h / 2 + 2;
    const r = [x - lw, y - lh, x + lw, y + lh];
    const tindih = q => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1];
    if (labelBlok.includes(l)) {
      // label blok sentiasa dipapar: jauhi tepi skrin & butang di kanan, jika bertindih anjak ke atas
      let geser = 0;
      if (_v.z < 1 && x > -0.4 * w && x < 1.4 * w) geser = Math.min(Math.max(x, lw + 6), w - 62 - lw) - x;
      r[0] += geser; r[2] += geser; el.style.marginLeft = geser + 'px';
      let anjak = 0;
      while (letak.some(tindih) && anjak < 6 * lh) { r[1] -= 2 * lh; r[3] -= 2 * lh; anjak += 2 * lh; }
      el.style.marginTop = -anjak + 'px'; el.style.visibility = 'visible'; letak.push(r); continue;
    }
    const ok = _v.z < 1 && !letak.some(tindih);
    el.style.visibility = ok ? 'visible' : 'hidden';
    if (ok) letak.push(r);
  }
}
let bilikIkutLuas = [];
document.addEventListener('visibilitychange', () => {
  if (document.hidden) berjalan = false;
  else if (!berjalan) { berjalan = true; perluRender = true; tLepas = performance.now(); requestAnimationFrame(gelung); }
});

bilikIkutLuas = bilik.filter(b => b.kat !== 'laluan').sort((p, q) => { const s1 = p.kotak.getSize(new THREE.Vector3()), s2 = q.kotak.getSize(new THREE.Vector3()); return s2.x * s2.z - s1.x * s1.z; });
ubahSaiz();
setAras(0);
paparanPenuh(true);
// pautan terus ke bilik (#bilik=nama|blok|aras)
const hash = decodeURIComponent(location.hash || '');
if (hash.startsWith('#bilik=')) {
  const [n, bl, ar] = hash.slice(7).split('|');
  const b = bilik.find(x => x.nama === n && x.blok === bl && String(x.aras) === ar) || bilik.find(x => x.nama === n);
  if (b) setTimeout(() => pilih(b, { terbang: true }), 300);
}
const muat = $('muat'); muat.style.opacity = 0; setTimeout(() => muat.remove(), 650);
requestAnimationFrame(gelung);

// Untuk ujian automatik (tidak menjejaskan pengguna)
window.__pelan = { papanTanda, bilik, cari, setAras, setLeraian, setWarna, pilih, paparBlok, camera, controls, renderer, scene, jalan, masukJalan, keluarJalan, tukarAras, kekunci, togolKamera, petaAras, boleh, sel, PG };
