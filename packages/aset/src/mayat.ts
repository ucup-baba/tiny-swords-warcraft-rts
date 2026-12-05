import type { Aset } from './jenis.js'
import { HERO_BLUE } from './manifes.js'
import { SIAP_MAYAT } from './mayat-siap.js'

// Manifes aset faksi Mayat Hidup (spec docs/superpowers/specs/2026-12-05-faksi-mayat-hidup-design.md §6).
//
// Set Mayat Hidup adalah CERMIN set Kerajaan: setiap sheet Kerajaan punya
// pasangan cat ulang dengan ukuran, jumlah frame, dan susunan yang sama di
// custom_assets/MayatHidup/<pack>/<path asli>. Karena itu renderer menggambar
// unit Mayat Hidup dengan kode Kerajaan, lalu mengganti sumbernya lewat cermin().
//
// Sheet dibuat bertahap (agy CLI + LibreSprite). SIAP_MAYAT, yang ditulis
// scripts/salin-aset-mayat.mjs, mendaftar sheet yang sudah ada; sheet yang belum
// ada jatuh kembali ke sheet Kerajaan aslinya.

const ALASAN = 'Faksi Mayat Hidup tidak ada di pack resmi; sheet Kerajaan dicat ulang di sprites-maker'

/** Unit Mayat Hidup → unit Kerajaan yang sheet-nya dicat ulang. */
export const PADANAN_UNIT_MAYAT = {
  mhPenggali: 'pawn',
  mhPrajurit: 'warrior',
  mhPemanah: 'archer',
  mhPengawal: 'lancer',
  mhPendeta: 'monk',
  mhRajaNisan: 'king',
  mhPenarikLonceng: 'champion',
  // Selira memakai animasi Monk dengan sheet hero tersendiri (lihat pathCermin).
  mhPenenunKabut: 'monk',
} as const
export type PeranMayatAset = keyof typeof PADANAN_UNIT_MAYAT

/** Bangunan Mayat Hidup → bangunan Kerajaan padanannya. */
export const PADANAN_BANGUNAN_MAYAT = {
  mhMakam: 'castle',
  mhNisan: 'house',
  mhRuangTulang: 'barracks',
  mhLorong: 'archery',
  mhKapel: 'monastery',
  mhMenara: 'tower',
  mhAltar: 'altar',
} as const
export type JenisBangunanMayatAset = keyof typeof PADANAN_BANGUNAN_MAYAT

export const adalahUnitMayatAset = (peran: string): peran is PeranMayatAset => peran in PADANAN_UNIT_MAYAT
export const adalahBangunanMayatAset = (jenis: string): jenis is JenisBangunanMayatAset =>
  jenis in PADANAN_BANGUNAN_MAYAT

const SELIRA: Record<string, string> = { 'Idle.png': 'Idle.png', 'Run.png': 'Run.png', 'Heal.png': 'Attack.png' }

/** Path cermin (relatif custom_assets/) untuk sheet Kerajaan `a`. */
export function pathCermin(a: Aset, peran?: PeranMayatAset): string {
  if (peran === 'mhPenenunKabut') {
    const m = /Units\/(\w+) Units\/Monk\/(\w+\.png)$/.exec(a.file)
    if (m && SELIRA[m[2]!]) return `MayatHidup/custom/Heroes/${m[1]}/selira/${SELIRA[m[2]!]}`
  }
  return `MayatHidup/${a.pack}/${a.file}`
}

const siap = new Set<string>(SIAP_MAYAT.map((e) => e.file))

/**
 * Sheet Mayat Hidup untuk sheet Kerajaan `a`. Kalau cat ulangnya belum ada,
 * sheet Kerajaan aslinya yang dipakai, supaya game tetap bisa dimainkan.
 */
export function cermin(a: Aset, peran?: PeranMayatAset): Aset {
  const file = pathCermin(a, peran)
  if (!siap.has(file)) return a
  return { ...a, file, pack: 'custom', alasan: ALASAN }
}

/** Potret 64×64 hero Mayat Hidup (dibuat scripts/potret-mayat.py). */
export function potretMayat(peran: 'mhRajaNisan' | 'mhPenenunKabut' | 'mhPenarikLonceng'): Aset {
  const asal = peran === 'mhPenenunKabut' ? HERO_BLUE.king.potret : HERO_BLUE[PADANAN_UNIT_MAYAT[peran]].potret
  const file = peran === 'mhPenenunKabut'
    ? 'MayatHidup/custom/Heroes/Blue/selira/Portrait.png'
    : pathCermin(asal)
  if (!siap.has(file)) return asal
  return { ...asal, file, pack: 'custom', alasan: ALASAN }
}

/** Semua sheet Mayat Hidup yang sudah ada, untuk validator dan preloader. */
export const SEMUA_MAYAT: Record<string, Aset> = Object.fromEntries(
  SIAP_MAYAT.map((e) => [`mayat.${e.file}`, { ...e, pack: 'custom', fps: 0, alasan: ALASAN } satisfies Aset]),
)
