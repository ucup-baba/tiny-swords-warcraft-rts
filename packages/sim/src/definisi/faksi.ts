// Registri faksi dan helper kemampuan (spec faksi Orc §2).
//
// Logika sim TIDAK boleh bertanya "apakah ini 'pawn'?" — ia bertanya "apakah
// ini pekerja?". Aturan ini ditegakkan packages/shared/test/arsitektur.test.ts.

import { HERO_FAKSI, faksiDariHero, type Faksi } from '@hftf/shared'
import { BANGUNAN, type FungsiBangunan, type JenisBangunan } from './bangunan.js'
import { RISET, SEMUA_RISET, type JenisRiset } from './riset.js'
import { UNIT, UNIT_REGULER, type PeranHero, type PeranUnit } from './unit.js'

export interface DefFaksi {
  nama: string
  pekerja: PeranUnit
  hero: readonly PeranHero[]
  /** Fungsi bangunan → kunci bangunan faksi ini. */
  bangunan: Record<FungsiBangunan, JenisBangunan>
  /** Mekanik khusus: Rampasan + Genderang Perang (spec Orc §4). */
  penjarah: boolean
  /** Mekanik khusus: Jiwa, Bangkit sekali, tidak bisa disembuhkan biasa (spec Mayat Hidup). */
  mayat: boolean
  /** Pekerja tidak memanen domba/daging; sumber ke-3 dari mekanik faksi (Mayat Hidup, Robot). */
  tanpaDaging: boolean
  /** Unit faksi ini hanya bisa dipulihkan efek faksi yang sama, dan sebaliknya. */
  sembuhSendiri: boolean
  /** Mekanik khusus: Energi dari bangunan dan jaringan daya (spec Robot §3–§4). */
  jaringanDaya: boolean
  /** Unit non-hero yang bisa dilatih, urut seperti kartu Pasukan. */
  unitReguler: readonly PeranUnit[]
}

export const FAKSI_DEF: Record<Faksi, DefFaksi> = {
  kerajaan: {
    nama: 'Kerajaan',
    pekerja: 'pawn',
    hero: HERO_FAKSI.kerajaan,
    bangunan: {
      pusat: 'castle', supply: 'house', produksi1: 'barracks', produksi2: 'archery',
      produksi3: 'monastery', pertahanan: 'tower', altar: 'altar',
    },
    penjarah: false,
    mayat: false,
    tanpaDaging: false,
    sembuhSendiri: false,
    jaringanDaya: false,
    unitReguler: UNIT_REGULER,
  },
  orc: {
    nama: 'Orc',
    pekerja: 'orcKuli',
    hero: HERO_FAKSI.orc,
    bangunan: {
      pusat: 'orcBenteng', supply: 'orcPondok', produksi1: 'orcBarak', produksi2: 'orcArena',
      produksi3: 'orcPondokDukun', pertahanan: 'orcMenara', altar: 'orcAltar',
    },
    penjarah: true,
    mayat: false,
    tanpaDaging: false,
    sembuhSendiri: false,
    jaringanDaya: false,
    unitReguler: ['orcKuli', 'orcPrajurit', 'orcPengamuk', 'orcPemburu', 'orcBabi', 'orcDukun'],
  },
  mayat: {
    nama: 'Mayat Hidup',
    pekerja: 'mhPenggali',
    hero: HERO_FAKSI.mayat,
    bangunan: {
      pusat: 'mhMakam', supply: 'mhNisan', produksi1: 'mhRuangTulang', produksi2: 'mhLorong',
      produksi3: 'mhKapel', pertahanan: 'mhMenara', altar: 'mhAltar',
    },
    penjarah: false,
    mayat: true,
    tanpaDaging: true,
    sembuhSendiri: true,
    jaringanDaya: false,
    unitReguler: ['mhPenggali', 'mhPrajurit', 'mhPemanah', 'mhPengawal', 'mhPendeta'],
  },
  robot: {
    nama: 'Robot',
    pekerja: 'rbRakit',
    hero: HERO_FAKSI.robot,
    bangunan: {
      pusat: 'rbInti', supply: 'rbPembangkit', produksi1: 'rbBengkel', produksi2: 'rbGudang',
      produksi3: 'rbLab', pertahanan: 'rbMenara', altar: 'rbStasiun',
    },
    penjarah: false,
    mayat: false,
    tanpaDaging: true,
    sembuhSendiri: true,
    jaringanDaya: true,
    unitReguler: ['rbRakit', 'rbPenjaga', 'rbPenembak', 'rbPendobrak', 'rbTeknisi'],
  },
}

export { faksiDariHero }

export const kunciFungsi = (faksi: Faksi, fungsi: FungsiBangunan): JenisBangunan =>
  FAKSI_DEF[faksi].bangunan[fungsi]

/** Urutan kartu Bangun di sidebar, berdasarkan fungsi (sama untuk semua faksi). */
const URUTAN_FUNGSI: readonly FungsiBangunan[] = [
  'supply', 'produksi1', 'produksi2', 'produksi3', 'pertahanan', 'altar', 'pusat',
]
export const urutanBangunFaksi = (faksi: Faksi): readonly JenisBangunan[] =>
  URUTAN_FUNGSI.map((f) => kunciFungsi(faksi, f))

export const unitRegulerFaksi = (faksi: Faksi): readonly PeranUnit[] => FAKSI_DEF[faksi].unitReguler

export const pekerjaFaksi = (faksi: Faksi): PeranUnit => FAKSI_DEF[faksi].pekerja

export const heroFaksi = (faksi: Faksi): readonly PeranHero[] => FAKSI_DEF[faksi].hero

/** Unit milik faksi Mayat Hidup (dari definisinya, bukan dari tim). */
export const adalahUnitMayat = (u: { peran: PeranUnit }): boolean => FAKSI_DEF[UNIT[u.peran].faksi].mayat

const defFaksiUnit = (u: { peran: PeranUnit }): DefFaksi => FAKSI_DEF[UNIT[u.peran].faksi]

/** Pekerja faksi tanpa daging tidak memanen domba atau daging jatuh. */
export const bisaMemanenDaging = (u: { peran: PeranUnit }): boolean => !defFaksiUnit(u).tanpaDaging

/**
 * Faksi `sembuhSendiri` hanya dipulihkan oleh faksinya sendiri, dan penyembuhnya
 * hanya memulihkan faksinya sendiri (spec Mayat Hidup §5, spec Robot §5).
 */
export function bisaDisembuhkanOleh(target: { peran: PeranUnit }, penyembuh: { peran: PeranUnit }): boolean {
  const ft = UNIT[target.peran].faksi
  const fp = UNIT[penyembuh.peran].faksi
  return ft === fp || (!FAKSI_DEF[ft].sembuhSendiri && !FAKSI_DEF[fp].sembuhSendiri)
}

/** Bangunan faksi berjaringan daya (Robot). */
export const pakaiJaringanDaya = (b: { jenis: JenisBangunan }): boolean => FAKSI_DEF[BANGUNAN[b.jenis].faksi].jaringanDaya

export const adalahPekerja = (u: { peran: PeranUnit }): boolean => UNIT[u.peran].pekerja === true
export const adalahPeranHero = (peran: PeranUnit): peran is PeranHero => UNIT[peran].hero === true

export const fungsiBangunan = (b: { jenis: JenisBangunan }): FungsiBangunan => BANGUNAN[b.jenis].fungsi
export const adalahPusat = (b: { jenis: JenisBangunan }): boolean => fungsiBangunan(b) === 'pusat'
export const adalahSupply = (b: { jenis: JenisBangunan }): boolean => fungsiBangunan(b) === 'supply'
export const adalahAltar = (b: { jenis: JenisBangunan }): boolean => fungsiBangunan(b) === 'altar'
export const adalahPertahanan = (b: { jenis: JenisBangunan }): boolean => fungsiBangunan(b) === 'pertahanan'

/** Riset pertahanan (yang mengurangi kerusakan diterima) milik faksi mana pun. */
export const RISET_BAJU: readonly JenisRiset[] = SEMUA_RISET.filter((r) => RISET[r].memperkuat === null)
