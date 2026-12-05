// Faksi Orc — "Penjarah" (spec docs/superpowers/specs/2026-12-04-faksi-orc-design.md).
//
// Satu-satunya sumber angka Orc. Penyetelan keseimbangan hanya dilakukan di
// file ini. File ini hanya boleh mengimpor TIPE dari unit/bangunan/riset:
// ketiganya mengimpor nilai dari sini, jadi impor nilai balik akan melingkar.

import type { DefBangunan } from './bangunan.js'
import type { DefRiset } from './riset.js'
import type { DefSkill, DefUnit } from './unit.js'

export type PeranUnitOrc =
  | 'orcKuli' | 'orcPrajurit' | 'orcPengamuk' | 'orcPemburu' | 'orcBabi' | 'orcDukun'
  | 'orcKepalaSuku' | 'orcBilahAngin' | 'orcPenenunPetir'

export type PeranHeroOrc = 'orcKepalaSuku' | 'orcBilahAngin' | 'orcPenenunPetir'

export type JenisBangunanOrc =
  | 'orcBenteng' | 'orcPondok' | 'orcBarak' | 'orcArena' | 'orcPondokDukun' | 'orcMenara' | 'orcAltar'

export type JenisRisetOrc = 'orcKapakBergerigi' | 'orcKulitTebal' | 'orcPanahBerduri' | 'orcMantraLeluhur'

export const UNIT_ORC: Record<PeranUnitOrc, DefUnit> = {
  orcKuli: {
    faksi: 'orc', peranTempur: 'pekerja', pekerja: true, batasPerPusat: 8,
    nama: 'Kuli', kategori: 'pawn', dariBangunan: 'orcBenteng',
    gold: 45, kayu: 0, daging: 10, pop: 1,
    hp: 100, dmg: 7, jarak: 42, jeda: 1.0, kecepatan: 132, waktuLatih: 4.5, serangan: 'tebas', baju: 'ringan',
  },
  orcPrajurit: {
    faksi: 'orc', peranTempur: 'garisDepan',
    nama: 'Prajurit Kapak', kategori: 'warrior', dariBangunan: 'orcBarak',
    gold: 50, kayu: 0, daging: 20, pop: 1,
    hp: 185, dmg: 21, jarak: 54, jeda: 0.85, kecepatan: 126, waktuLatih: 5.5, serangan: 'tebas', baju: 'berat',
  },
  orcPengamuk: {
    faksi: 'orc', peranTempur: 'garisDepan',
    nama: 'Pengamuk', kategori: 'warrior', dariBangunan: 'orcBarak',
    gold: 70, kayu: 10, daging: 25, pop: 1,
    hp: 145, dmg: 24, jarak: 54, jeda: 0.7, kecepatan: 140, waktuLatih: 6.0, serangan: 'tebas', baju: 'ringan',
    amuk: { ambangHp: 0.4, pengali: 1.5 },
  },
  orcPemburu: {
    faksi: 'orc', peranTempur: 'jarakJauh',
    nama: 'Pemburu', kategori: 'archer', dariBangunan: 'orcArena',
    gold: 50, kayu: 25, daging: 15, pop: 1,
    hp: 110, dmg: 18, jarak: 260, jeda: 1.2, kecepatan: 122, waktuLatih: 5.5, serangan: 'tusuk', baju: 'ringan',
  },
  orcBabi: {
    faksi: 'orc', peranTempur: 'penyerbu',
    nama: 'Penunggang Babi', kategori: 'lancer', dariBangunan: 'orcArena',
    gold: 90, kayu: 25, daging: 30, pop: 2,
    hp: 260, dmg: 28, jarak: 70, jeda: 1.0, kecepatan: 165, waktuLatih: 7.0, serangan: 'tusuk', baju: 'berat',
    pengaliBangunan: 2,
  },
  orcDukun: {
    faksi: 'orc', peranTempur: 'penyembuh',
    nama: 'Dukun', kategori: 'caster', dariBangunan: 'orcPondokDukun',
    gold: 75, kayu: 15, daging: 20, pop: 1,
    hp: 105, dmg: 22, jarak: 190, jeda: 1.85, kecepatan: 115, waktuLatih: 6.0, serangan: 'sihir', baju: 'ringan',
    penyembuh: true,
  },

  orcKepalaSuku: {
    faksi: 'orc', peranTempur: 'hero',
    nama: 'Gorza Kepala Suku', kategori: 'hero', dariBangunan: 'orcAltar',
    gold: 160, kayu: 40, daging: 50, pop: 3,
    hp: 580, dmg: 34, jarak: 66, jeda: 0.88, kecepatan: 125, waktuLatih: 10, serangan: 'tebas', baju: 'pahlawan',
    hero: true,
  },
  orcBilahAngin: {
    faksi: 'orc', peranTempur: 'hero',
    nama: 'Rakh Bilah Angin', kategori: 'hero', dariBangunan: 'orcAltar',
    gold: 150, kayu: 35, daging: 45, pop: 3,
    hp: 450, dmg: 42, jarak: 70, jeda: 0.75, kecepatan: 165, waktuLatih: 10, serangan: 'tebas', baju: 'pahlawan',
    hero: true,
  },
  orcPenenunPetir: {
    faksi: 'orc', peranTempur: 'hero',
    nama: 'Uzra Penenun Petir', kategori: 'hero', dariBangunan: 'orcAltar',
    gold: 165, kayu: 40, daging: 50, pop: 3,
    hp: 430, dmg: 30, jarak: 200, jeda: 1.3, kecepatan: 120, waktuLatih: 10, serangan: 'sihir', baju: 'pahlawan',
    hero: true,
  },
}

export const SKILL_ORC: Record<PeranHeroOrc, DefSkill> = {
  orcKepalaSuku: { nama: 'Raungan Perang', jeda: 11, radius: 220, nilai: 60, menyembuhkan: true, isiAmarah: 35 },
  orcBilahAngin: { nama: 'Pusaran Bilah', jeda: 9, radius: 140, nilai: 90, dorongan: 50 },
  orcPenenunPetir: { nama: 'Badai Petir', jeda: 11, radius: 180, nilai: 85 },
}

export const BANGUNAN_ORC: Record<JenisBangunanOrc, DefBangunan> = {
  orcBenteng: {
    faksi: 'orc', fungsi: 'pusat',
    nama: 'Benteng Suku', kayu: 180, gold: 200, hp: 1350, supply: 10,
    w: 230, h: 184, radius: 92, melatih: ['orcKuli'], waktuBangun: 12,
  },
  orcPondok: {
    faksi: 'orc', fungsi: 'supply', varianVisual: 3,
    nama: 'Pondok', kayu: 40, gold: 25, hp: 380, supply: 8,
    w: 112, h: 168, radius: 46, melatih: [], waktuBangun: 5,
  },
  orcBarak: {
    faksi: 'orc', fungsi: 'produksi1',
    nama: 'Barak Perang', kayu: 70, gold: 65, hp: 675, supply: 0,
    w: 168, h: 224, radius: 64, melatih: ['orcPrajurit', 'orcPengamuk'], waktuBangun: 7,
  },
  orcArena: {
    faksi: 'orc', fungsi: 'produksi2',
    nama: 'Arena Pemburu', kayu: 80, gold: 55, hp: 585, supply: 0,
    w: 168, h: 224, radius: 64, melatih: ['orcPemburu', 'orcBabi'], waktuBangun: 7,
  },
  orcPondokDukun: {
    faksi: 'orc', fungsi: 'produksi3',
    nama: 'Pondok Dukun', kayu: 90, gold: 95, hp: 630, supply: 0,
    w: 164, h: 268, radius: 64, melatih: ['orcDukun'], waktuBangun: 8,
  },
  orcMenara: {
    faksi: 'orc', fungsi: 'pertahanan',
    nama: 'Menara Pengintai', kayu: 60, gold: 50, hp: 495, supply: 0,
    w: 112, h: 224, radius: 46, melatih: [], waktuBangun: 6,
    jarak: 320, dmg: 16, jeda: 1.15,
  },
  orcAltar: {
    faksi: 'orc', fungsi: 'altar',
    nama: 'Altar Leluhur', kayu: 105, gold: 120, hp: 765, supply: 0,
    w: 168, h: 224, radius: 66, melatih: [], waktuBangun: 8,
  },
}

/** Harga riset Orc = padanan Kerajaan × 1,15, dibulatkan ke kelipatan 5. */
export const RISET_ORC: Record<JenisRisetOrc, DefRiset> = {
  orcKapakBergerigi: {
    faksi: 'orc', nama: 'Kapak Bergerigi', singkat: '+Tebas', dariBangunan: 'orcBarak', memperkuat: 'tebas',
    tingkat: [
      { gold: 115, kayu: 70, detik: 30 },
      { gold: 220, kayu: 125, detik: 45 },
      { gold: 370, kayu: 205, detik: 62 },
    ],
  },
  orcKulitTebal: {
    faksi: 'orc', nama: 'Kulit Tebal', singkat: '+Baju', dariBangunan: 'orcBarak', memperkuat: null,
    tingkat: [
      { gold: 125, kayu: 80, detik: 32 },
      { gold: 230, kayu: 140, detik: 48 },
      { gold: 390, kayu: 220, detik: 66 },
    ],
  },
  orcPanahBerduri: {
    faksi: 'orc', nama: 'Panah Berduri', singkat: '+Tusuk', dariBangunan: 'orcArena', memperkuat: 'tusuk',
    tingkat: [
      { gold: 115, kayu: 80, detik: 30 },
      { gold: 220, kayu: 145, detik: 45 },
      { gold: 370, kayu: 230, detik: 62 },
    ],
  },
  orcMantraLeluhur: {
    faksi: 'orc', nama: 'Mantra Leluhur', singkat: '+Sihir', dariBangunan: 'orcPondokDukun', memperkuat: 'sihir',
    tingkat: [
      { gold: 150, kayu: 90, detik: 36 },
      { gold: 265, kayu: 160, detik: 52 },
      { gold: 435, kayu: 255, detik: 70 },
    ],
  },
}
