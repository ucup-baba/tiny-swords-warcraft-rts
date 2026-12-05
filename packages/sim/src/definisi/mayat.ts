// Faksi Mayat Hidup — "Siklus kematian"
// (spec docs/superpowers/specs/2026-12-05-faksi-mayat-hidup-design.md).
//
// Satu-satunya sumber angka Mayat Hidup. Angka awal diturunkan dari padanan
// Kerajaan: kecepatan -8%, daging diganti Jiwa dengan jumlah sama (disimpan di
// slot daging). Penggali Kubur tidak butuh Jiwa supaya pekerja selalu bisa
// diganti walau Jiwa habis (uji seimbang 2026-12-05). File ini hanya boleh mengimpor TIPE dari unit/bangunan/riset:
// ketiganya mengimpor nilai dari sini, jadi impor nilai balik akan melingkar.

import type { DefBangunan } from './bangunan.js'
import type { DefRiset } from './riset.js'
import type { DefSkill, DefUnit } from './unit.js'

export type PeranUnitMayat =
  | 'mhPenggali' | 'mhPrajurit' | 'mhPemanah' | 'mhPengawal' | 'mhPendeta'
  | 'mhRajaNisan' | 'mhPenenunKabut' | 'mhPenarikLonceng'

export type PeranHeroMayat = 'mhRajaNisan' | 'mhPenenunKabut' | 'mhPenarikLonceng'

export type JenisBangunanMayat =
  | 'mhMakam' | 'mhNisan' | 'mhRuangTulang' | 'mhLorong' | 'mhKapel' | 'mhMenara' | 'mhAltar'

export type JenisRisetMayat = 'mhTulangDiasah' | 'mhTulangMengeras' | 'mhBusurTulang' | 'mhRatapanKuno'

/** Bangkit sekali (spec §4, disetel uji seimbang): 30% HP setelah 300 tick (5 detik). */
const BANGKIT = { porsiHp: 0.3, jedaTick: 300 } as const

export const UNIT_MAYAT: Record<PeranUnitMayat, DefUnit> = {
  mhPenggali: {
    faksi: 'mayat', peranTempur: 'pekerja', pekerja: true,
    nama: 'Penggali Kubur', kategori: 'pawn', dariBangunan: 'mhMakam',
    gold: 45, kayu: 0, daging: 0, pop: 1,
    hp: 85, dmg: 6, jarak: 42, jeda: 1.0, kecepatan: 121, waktuLatih: 4.5, serangan: 'tebas', baju: 'ringan',
    // Penggali sedikit: semuanya bebas menambang karena tidak ada daging (uji seimbang).
    batasPerPusat: 5,
  },
  mhPrajurit: {
    faksi: 'mayat', peranTempur: 'garisDepan',
    nama: 'Prajurit Tulang', kategori: 'warrior', dariBangunan: 'mhRuangTulang',
    gold: 55, kayu: 0, daging: 20, pop: 1,
    hp: 140, dmg: 20, jarak: 54, jeda: 0.82, kecepatan: 116, waktuLatih: 5.5, serangan: 'tebas', baju: 'berat',
    bangkit: BANGKIT,
  },
  mhPemanah: {
    faksi: 'mayat', peranTempur: 'jarakJauh',
    nama: 'Pemanah Tulang', kategori: 'archer', dariBangunan: 'mhLorong',
    gold: 50, kayu: 25, daging: 15, pop: 1,
    hp: 88, dmg: 17, jarak: 285, jeda: 1.25, kecepatan: 110, waktuLatih: 5.5, serangan: 'tusuk', baju: 'ringan',
  },
  mhPengawal: {
    faksi: 'mayat', peranTempur: 'garisDepan',
    nama: 'Pengawal Makam', kategori: 'lancer', dariBangunan: 'mhRuangTulang',
    gold: 85, kayu: 20, daging: 25, pop: 2,
    hp: 205, dmg: 32, jarak: 80, jeda: 1.02, kecepatan: 103, waktuLatih: 7.0, serangan: 'tusuk', baju: 'berat',
    bangkit: BANGKIT,
  },
  mhPendeta: {
    faksi: 'mayat', peranTempur: 'jarakJauh',
    nama: 'Pendeta Ratap', kategori: 'caster', dariBangunan: 'mhKapel',
    gold: 80, kayu: 15, daging: 20, pop: 1,
    hp: 110, dmg: 22, jarak: 195, jeda: 1.85, kecepatan: 106, waktuLatih: 6.5, serangan: 'sihir', baju: 'ringan',
    sedotHidup: { porsi: 0.5, radius: 160 },
  },

  mhRajaNisan: {
    faksi: 'mayat', peranTempur: 'hero',
    nama: 'Adrak Raja Nisan', kategori: 'hero', dariBangunan: 'mhAltar',
    gold: 160, kayu: 40, daging: 50, pop: 3,
    hp: 560, dmg: 32, jarak: 66, jeda: 0.88, kecepatan: 112, waktuLatih: 10, serangan: 'tebas', baju: 'pahlawan',
    hero: true,
  },
  mhPenenunKabut: {
    faksi: 'mayat', peranTempur: 'hero',
    nama: 'Selira Penenun Kabut', kategori: 'hero', dariBangunan: 'mhAltar',
    gold: 165, kayu: 40, daging: 50, pop: 3,
    hp: 430, dmg: 30, jarak: 200, jeda: 1.3, kecepatan: 110, waktuLatih: 10, serangan: 'sihir', baju: 'pahlawan',
    hero: true,
  },
  mhPenarikLonceng: {
    faksi: 'mayat', peranTempur: 'hero',
    nama: 'Gorm Penarik Lonceng', kategori: 'hero', dariBangunan: 'mhAltar',
    gold: 165, kayu: 35, daging: 50, pop: 3,
    hp: 520, dmg: 44, jarak: 76, jeda: 0.90, kecepatan: 118, waktuLatih: 10, serangan: 'tebas', baju: 'pahlawan',
    hero: true,
  },
}

export const SKILL_MAYAT: Record<PeranHeroMayat, DefSkill> = {
  mhRajaNisan: { nama: 'Hantaman Nisan', jeda: 10, radius: 140, nilai: 90, dorongan: 40 },
  mhPenenunKabut: { nama: 'Kabut Ratap', jeda: 11, radius: 180, nilai: 85 },
  mhPenarikLonceng: { nama: 'Lonceng Duka', jeda: 11, radius: 220, nilai: 60, menyembuhkan: true, hanyaMayat: true, isiJiwa: 20 },
}

// HP bangunan -15% dan menara lebih lemah: AI Mayat Hidup cenderung bertahan dan
// menang di basisnya sendiri (uji seimbang 2026-12-05).
export const BANGUNAN_MAYAT: Record<JenisBangunanMayat, DefBangunan> = {
  mhMakam: {
    faksi: 'mayat', fungsi: 'pusat',
    nama: 'Makam Agung', kayu: 220, gold: 250, hp: 1280, supply: 10,
    w: 230, h: 184, radius: 92, melatih: ['mhPenggali'], waktuBangun: 18,
  },
  mhNisan: {
    faksi: 'mayat', fungsi: 'supply',
    nama: 'Nisan', kayu: 50, gold: 30, hp: 360, supply: 8,
    w: 112, h: 168, radius: 46, melatih: [], waktuBangun: 7,
  },
  mhRuangTulang: {
    faksi: 'mayat', fungsi: 'produksi1',
    nama: 'Ruang Tulang', kayu: 90, gold: 80, hp: 640, supply: 0,
    w: 168, h: 224, radius: 64, melatih: ['mhPrajurit', 'mhPengawal'], waktuBangun: 10,
  },
  mhLorong: {
    faksi: 'mayat', fungsi: 'produksi2',
    nama: 'Lorong Pemanah', kayu: 100, gold: 70, hp: 550, supply: 0,
    w: 168, h: 224, radius: 64, melatih: ['mhPemanah'], waktuBangun: 10,
  },
  mhKapel: {
    faksi: 'mayat', fungsi: 'produksi3',
    nama: 'Kapel Ratap', kayu: 110, gold: 120, hp: 600, supply: 0,
    w: 164, h: 268, radius: 64, melatih: ['mhPendeta'], waktuBangun: 11,
  },
  mhMenara: {
    faksi: 'mayat', fungsi: 'pertahanan',
    nama: 'Menara Lonceng', kayu: 75, gold: 60, hp: 470, supply: 0,
    w: 112, h: 224, radius: 46, melatih: [], waktuBangun: 8,
    jarak: 340, dmg: 15, jeda: 1.15,
  },
  mhAltar: {
    faksi: 'mayat', fungsi: 'altar',
    nama: 'Altar Kubur', kayu: 130, gold: 150, hp: 720, supply: 0,
    w: 168, h: 224, radius: 66, melatih: [], waktuBangun: 12,
  },
}

export const RISET_MAYAT: Record<JenisRisetMayat, DefRiset> = {
  mhTulangDiasah: {
    faksi: 'mayat', nama: 'Tulang Diasah', singkat: '+Tebas', dariBangunan: 'mhRuangTulang', memperkuat: 'tebas',
    tingkat: [
      { gold: 100, kayu: 60, detik: 30 },
      { gold: 190, kayu: 110, detik: 45 },
      { gold: 320, kayu: 180, detik: 62 },
    ],
  },
  mhTulangMengeras: {
    faksi: 'mayat', nama: 'Tulang Mengeras', singkat: '+Baju', dariBangunan: 'mhRuangTulang', memperkuat: null,
    tingkat: [
      { gold: 110, kayu: 70, detik: 32 },
      { gold: 200, kayu: 120, detik: 48 },
      { gold: 340, kayu: 190, detik: 66 },
    ],
  },
  mhBusurTulang: {
    faksi: 'mayat', nama: 'Busur Tulang', singkat: '+Tusuk', dariBangunan: 'mhLorong', memperkuat: 'tusuk',
    tingkat: [
      { gold: 100, kayu: 70, detik: 30 },
      { gold: 190, kayu: 125, detik: 45 },
      { gold: 320, kayu: 200, detik: 62 },
    ],
  },
  mhRatapanKuno: {
    faksi: 'mayat', nama: 'Ratapan Kuno', singkat: '+Sihir', dariBangunan: 'mhKapel', memperkuat: 'sihir',
    tingkat: [
      { gold: 130, kayu: 80, detik: 36 },
      { gold: 230, kayu: 140, detik: 52 },
      { gold: 380, kayu: 220, detik: 70 },
    ],
  },
}
