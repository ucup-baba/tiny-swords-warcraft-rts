// Faksi Robot — "Mesin dan jaringan energi"
// (spec docs/superpowers/specs/2026-12-05-faksi-robot-design.md).
//
// Satu-satunya sumber angka Robot. Angka awal diturunkan dari padanan Kerajaan:
// HP +10%, kecepatan -6%, daging diganti Energi (disimpan di slot daging).
// File ini hanya boleh mengimpor TIPE dari unit/bangunan/riset: ketiganya
// mengimpor nilai dari sini, jadi impor nilai balik akan melingkar.

import type { DefBangunan } from './bangunan.js'
import type { DefRiset } from './riset.js'
import type { DefSkill, DefUnit } from './unit.js'

export type PeranUnitRobot =
  | 'rbRakit' | 'rbPenjaga' | 'rbPenembak' | 'rbPendobrak' | 'rbTeknisi'
  | 'rbKomandan' | 'rbPelebur' | 'rbPenyambung'

export type PeranHeroRobot = 'rbKomandan' | 'rbPelebur' | 'rbPenyambung'

export type JenisBangunanRobot =
  | 'rbInti' | 'rbPembangkit' | 'rbBengkel' | 'rbGudang' | 'rbLab' | 'rbMenara' | 'rbStasiun'

export type JenisRisetRobot = 'rbBilahBaja' | 'rbPelatBaja' | 'rbLarasPresisi' | 'rbKumparan'

export const UNIT_ROBOT: Record<PeranUnitRobot, DefUnit> = {
  rbRakit: {
    faksi: 'robot', peranTempur: 'pekerja', pekerja: true,
    nama: 'Unit Rakit', kategori: 'pawn', dariBangunan: 'rbInti',
    gold: 45, kayu: 0, daging: 0, pop: 1,
    hp: 94, dmg: 6, jarak: 42, jeda: 1.0, kecepatan: 124, waktuLatih: 4.5, serangan: 'tebas', baju: 'ringan',
    // Tanpa daging semua pekerja bebas menambang; jumlahnya dibatasi (pelajaran Mayat Hidup).
    batasPerPusat: 6,
  },
  rbPenjaga: {
    faksi: 'robot', peranTempur: 'garisDepan',
    nama: 'Penjaga Baja', kategori: 'warrior', dariBangunan: 'rbBengkel',
    gold: 55, kayu: 0, daging: 20, pop: 1,
    hp: 165, dmg: 20, jarak: 54, jeda: 0.82, kecepatan: 118, waktuLatih: 5.5, serangan: 'tebas', baju: 'berat',
  },
  rbPenembak: {
    faksi: 'robot', peranTempur: 'jarakJauh',
    nama: 'Penembak Baut', kategori: 'archer', dariBangunan: 'rbGudang',
    gold: 50, kayu: 25, daging: 15, pop: 1,
    hp: 105, dmg: 17, jarak: 285, jeda: 1.25, kecepatan: 113, waktuLatih: 5.5, serangan: 'tusuk', baju: 'ringan',
  },
  rbPendobrak: {
    faksi: 'robot', peranTempur: 'penyerbu',
    nama: 'Pendobrak', kategori: 'lancer', dariBangunan: 'rbBengkel',
    gold: 85, kayu: 20, daging: 25, pop: 2,
    hp: 242, dmg: 32, jarak: 80, jeda: 1.02, kecepatan: 105, waktuLatih: 7.0, serangan: 'tusuk', baju: 'berat',
    pengaliBangunan: 1.5,
  },
  rbTeknisi: {
    faksi: 'robot', peranTempur: 'penyembuh',
    nama: 'Teknisi', kategori: 'caster', dariBangunan: 'rbLab',
    gold: 80, kayu: 15, daging: 20, pop: 1,
    hp: 121, dmg: 26, jarak: 195, jeda: 1.85, kecepatan: 108, waktuLatih: 6.5, serangan: 'sihir', baju: 'ringan',
    penyembuh: true,
  },

  rbKomandan: {
    faksi: 'robot', peranTempur: 'hero',
    nama: 'Kordo Komandan Inti', kategori: 'hero', dariBangunan: 'rbStasiun',
    gold: 160, kayu: 40, daging: 50, pop: 3,
    hp: 616, dmg: 32, jarak: 66, jeda: 0.88, kecepatan: 115, waktuLatih: 10, serangan: 'tebas', baju: 'pahlawan',
    hero: true,
  },
  rbPelebur: {
    faksi: 'robot', peranTempur: 'hero',
    nama: 'Bram Pelebur', kategori: 'hero', dariBangunan: 'rbStasiun',
    gold: 165, kayu: 35, daging: 50, pop: 3,
    hp: 572, dmg: 44, jarak: 76, jeda: 0.90, kecepatan: 120, waktuLatih: 10, serangan: 'tebas', baju: 'pahlawan',
    hero: true,
  },
  rbPenyambung: {
    faksi: 'robot', peranTempur: 'hero',
    nama: 'Ilya-7 Penyambung Arus', kategori: 'hero', dariBangunan: 'rbStasiun',
    gold: 165, kayu: 40, daging: 50, pop: 3,
    hp: 470, dmg: 30, jarak: 200, jeda: 1.3, kecepatan: 112, waktuLatih: 10, serangan: 'sihir', baju: 'pahlawan',
    hero: true,
  },
}

export const SKILL_ROBOT: Record<PeranHeroRobot, DefSkill> = {
  rbKomandan: { nama: 'Lonjakan Daya', jeda: 11, radius: 210, nilai: 100, menyembuhkan: true, isiSumber3: 15 },
  rbPelebur: { nama: 'Hantaman Piston', jeda: 10, radius: 150, nilai: 85, dorongan: 50 },
  rbPenyambung: { nama: 'Badai Arus', jeda: 11, radius: 170, nilai: 85 },
}

export const BANGUNAN_ROBOT: Record<JenisBangunanRobot, DefBangunan> = {
  rbInti: {
    faksi: 'robot', fungsi: 'pusat',
    nama: 'Inti Pabrik', kayu: 220, gold: 250, hp: 1500, supply: 10,
    w: 230, h: 184, radius: 92, melatih: ['rbRakit'], waktuBangun: 18,
  },
  rbPembangkit: {
    faksi: 'robot', fungsi: 'supply',
    nama: 'Pembangkit', kayu: 50, gold: 30, hp: 420, supply: 8,
    w: 112, h: 168, radius: 46, melatih: [], waktuBangun: 7,
  },
  rbBengkel: {
    faksi: 'robot', fungsi: 'produksi1',
    nama: 'Bengkel Rakit', kayu: 90, gold: 80, hp: 750, supply: 0,
    w: 168, h: 224, radius: 64, melatih: ['rbPenjaga', 'rbPendobrak'], waktuBangun: 10,
  },
  rbGudang: {
    faksi: 'robot', fungsi: 'produksi2',
    nama: 'Gudang Senjata', kayu: 100, gold: 70, hp: 650, supply: 0,
    w: 168, h: 224, radius: 64, melatih: ['rbPenembak'], waktuBangun: 10,
  },
  rbLab: {
    faksi: 'robot', fungsi: 'produksi3',
    nama: 'Lab Arus', kayu: 110, gold: 120, hp: 700, supply: 0,
    w: 164, h: 268, radius: 64, melatih: ['rbTeknisi'], waktuBangun: 11,
  },
  rbMenara: {
    faksi: 'robot', fungsi: 'pertahanan',
    nama: 'Menara Tesla', kayu: 75, gold: 60, hp: 550, supply: 0,
    w: 112, h: 224, radius: 46, melatih: [], waktuBangun: 8,
    jarak: 340, dmg: 18, jeda: 1.15,
  },
  rbStasiun: {
    faksi: 'robot', fungsi: 'altar',
    nama: 'Stasiun Rakit Ulang', kayu: 130, gold: 150, hp: 850, supply: 0,
    w: 168, h: 224, radius: 66, melatih: [], waktuBangun: 12,
  },
}

export const RISET_ROBOT: Record<JenisRisetRobot, DefRiset> = {
  rbBilahBaja: {
    faksi: 'robot', nama: 'Bilah Baja', singkat: '+Tebas', dariBangunan: 'rbBengkel', memperkuat: 'tebas',
    tingkat: [
      { gold: 100, kayu: 60, detik: 30 },
      { gold: 190, kayu: 110, detik: 45 },
      { gold: 320, kayu: 180, detik: 62 },
    ],
  },
  rbPelatBaja: {
    faksi: 'robot', nama: 'Pelat Baja', singkat: '+Baju', dariBangunan: 'rbBengkel', memperkuat: null,
    tingkat: [
      { gold: 110, kayu: 70, detik: 32 },
      { gold: 200, kayu: 120, detik: 48 },
      { gold: 340, kayu: 190, detik: 66 },
    ],
  },
  rbLarasPresisi: {
    faksi: 'robot', nama: 'Laras Presisi', singkat: '+Tusuk', dariBangunan: 'rbGudang', memperkuat: 'tusuk',
    tingkat: [
      { gold: 100, kayu: 70, detik: 30 },
      { gold: 190, kayu: 125, detik: 45 },
      { gold: 320, kayu: 200, detik: 62 },
    ],
  },
  rbKumparan: {
    faksi: 'robot', nama: 'Kumparan Arus', singkat: '+Sihir', dariBangunan: 'rbLab', memperkuat: 'sihir',
    tingkat: [
      { gold: 130, kayu: 80, detik: 36 },
      { gold: 230, kayu: 140, detik: 52 },
      { gold: 380, kayu: 220, detik: 70 },
    ],
  },
}
