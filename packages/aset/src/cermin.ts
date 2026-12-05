import type { Aset } from './jenis.js'
import { HERO_BLUE } from './manifes.js'
import { SIAP_MAYAT } from './mayat-siap.js'
import { SIAP_ROBOT } from './robot-siap.js'

// Manifes aset faksi cermin: Mayat Hidup (spec 2026-12-05-faksi-mayat-hidup-design.md §6)
// dan Robot (spec 2026-12-05-faksi-robot-design.md §6).
//
// Set faksi cermin memakai SUSUNAN set Kerajaan: setiap sheet Kerajaan punya
// pasangan dengan ukuran, jumlah frame, dan susunan yang sama di
// custom_assets/<Folder>/<pack>/<path asli>. Mayat Hidup mengecat ulang sheet
// Kerajaan; Robot menggambar baru di atas susunannya. Karena susunannya sama,
// renderer menggambar unit faksi cermin dengan kode Kerajaan, lalu mengganti
// sumbernya lewat cermin().
//
// Sheet dibuat bertahap (agy CLI + LibreSprite). SIAP_*, yang ditulis
// scripts/salin-aset-faksi.mjs, mendaftar sheet yang sudah ada; sheet yang belum
// ada jatuh kembali ke sheet Kerajaan aslinya.

type PeranKerajaanAset = 'pawn' | 'warrior' | 'archer' | 'lancer' | 'monk' | 'king' | 'champion'
type BangunanKerajaanAset = 'castle' | 'house' | 'barracks' | 'archery' | 'monastery' | 'tower' | 'altar'

interface DefCermin {
  folder: string
  alasan: string
  unit: Record<string, PeranKerajaanAset>
  bangunan: Record<string, BangunanKerajaanAset>
  /** Hero yang memakai animasi Monk dengan sheet hero tersendiri. */
  heroMonk: { peran: string; folder: string }
  siap: readonly { file: string; fw: number; fh: number; kolom: number; baris: number }[]
}

/** Unit Mayat Hidup → unit Kerajaan yang sheet-nya dicat ulang. */
export const PADANAN_UNIT_MAYAT = {
  mhPenggali: 'pawn',
  mhPrajurit: 'warrior',
  mhPemanah: 'archer',
  mhPengawal: 'lancer',
  mhPendeta: 'monk',
  mhRajaNisan: 'king',
  mhPenarikLonceng: 'champion',
  // Selira memakai animasi Monk dengan sheet hero tersendiri.
  mhPenenunKabut: 'monk',
} as const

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

/** Unit Robot → unit Kerajaan yang susunan sheet-nya dipakai. */
export const PADANAN_UNIT_ROBOT = {
  rbRakit: 'pawn',
  rbPenjaga: 'warrior',
  rbPenembak: 'archer',
  rbPendobrak: 'lancer',
  rbTeknisi: 'monk',
  rbKomandan: 'king',
  rbPelebur: 'champion',
  // Ilya-7 memakai animasi Monk dengan sheet hero tersendiri.
  rbPenyambung: 'monk',
} as const

/** Bangunan Robot → bangunan Kerajaan padanannya. */
export const PADANAN_BANGUNAN_ROBOT = {
  rbInti: 'castle',
  rbPembangkit: 'house',
  rbBengkel: 'barracks',
  rbGudang: 'archery',
  rbLab: 'monastery',
  rbMenara: 'tower',
  rbStasiun: 'altar',
} as const

const CERMIN: readonly DefCermin[] = [
  {
    folder: 'MayatHidup',
    alasan: 'Faksi Mayat Hidup tidak ada di pack resmi; sheet Kerajaan dicat ulang di sprites-maker',
    unit: PADANAN_UNIT_MAYAT,
    bangunan: PADANAN_BANGUNAN_MAYAT,
    heroMonk: { peran: 'mhPenenunKabut', folder: 'selira' },
    siap: SIAP_MAYAT,
  },
  {
    folder: 'Robot',
    alasan: 'Faksi Robot tidak ada di pack resmi; digambar baru dengan susunan sheet Kerajaan di sprites-maker',
    unit: PADANAN_UNIT_ROBOT,
    bangunan: PADANAN_BANGUNAN_ROBOT,
    heroMonk: { peran: 'rbPenyambung', folder: 'ilya' },
    siap: SIAP_ROBOT,
  },
]

export type PeranCerminAset = keyof typeof PADANAN_UNIT_MAYAT | keyof typeof PADANAN_UNIT_ROBOT
export type JenisBangunanCerminAset = keyof typeof PADANAN_BANGUNAN_MAYAT | keyof typeof PADANAN_BANGUNAN_ROBOT
const HERO_CERMIN = ['mhRajaNisan', 'mhPenenunKabut', 'mhPenarikLonceng', 'rbKomandan', 'rbPelebur', 'rbPenyambung'] as const
export type HeroCerminAset = (typeof HERO_CERMIN)[number]

const PEMILIK = new Map<string, DefCermin>()
for (const c of CERMIN) for (const k of [...Object.keys(c.unit), ...Object.keys(c.bangunan)]) PEMILIK.set(k, c)
const SIAP = new Set<string>(CERMIN.flatMap((c) => c.siap.map((e) => e.file)))

export const adalahUnitCerminAset = (peran: string): peran is PeranCerminAset =>
  PEMILIK.get(peran)?.unit[peran] !== undefined
export const adalahBangunanCerminAset = (jenis: string): jenis is JenisBangunanCerminAset =>
  PEMILIK.get(jenis)?.bangunan[jenis] !== undefined
export const adalahHeroCerminAset = (peran: string): peran is HeroCerminAset =>
  (HERO_CERMIN as readonly string[]).includes(peran)

/** Unit Kerajaan yang susunan sheet-nya dipakai unit faksi cermin. */
export const padananUnitCermin = (peran: PeranCerminAset): PeranKerajaanAset => PEMILIK.get(peran)!.unit[peran]!
/** Bangunan Kerajaan yang susunan sheet-nya dipakai bangunan faksi cermin. */
export const padananBangunanCermin = (jenis: JenisBangunanCerminAset): BangunanKerajaanAset =>
  PEMILIK.get(jenis)!.bangunan[jenis]!
/** Hero Monk bersheet sendiri (Selira, Ilya-7). */
export const adalahHeroMonkCermin = (peran: string): boolean => CERMIN.some((c) => c.heroMonk.peran === peran)

const PETA_HERO_MONK: Record<string, string> = { 'Idle.png': 'Idle.png', 'Run.png': 'Run.png', 'Heal.png': 'Attack.png' }

/** Path cermin (relatif custom_assets/) untuk sheet Kerajaan `a` milik unit/bangunan `kunci`. */
export function pathCermin(a: Aset, kunci: PeranCerminAset | JenisBangunanCerminAset): string {
  const c = PEMILIK.get(kunci)!
  if (kunci === c.heroMonk.peran) {
    const m = /Units\/(\w+) Units\/Monk\/(\w+\.png)$/.exec(a.file)
    if (m && PETA_HERO_MONK[m[2]!]) return `${c.folder}/custom/Heroes/${m[1]}/${c.heroMonk.folder}/${PETA_HERO_MONK[m[2]!]}`
  }
  return `${c.folder}/${a.pack}/${a.file}`
}

/**
 * Sheet faksi cermin untuk sheet Kerajaan `a`. Kalau sheet faksinya belum ada,
 * sheet Kerajaan aslinya yang dipakai, supaya game tetap bisa dimainkan.
 */
export function cermin(a: Aset, kunci: PeranCerminAset | JenisBangunanCerminAset): Aset {
  const file = pathCermin(a, kunci)
  if (!SIAP.has(file)) return a
  return { ...a, file, pack: 'custom', alasan: PEMILIK.get(kunci)!.alasan }
}

/** Potret 64×64 hero faksi cermin. */
export function potretCermin(peran: HeroCerminAset): Aset {
  const c = PEMILIK.get(peran)!
  if (peran === c.heroMonk.peran) {
    const asal = HERO_BLUE.king.potret
    const file = `${c.folder}/custom/Heroes/Blue/${c.heroMonk.folder}/Portrait.png`
    return SIAP.has(file) ? { ...asal, file, pack: 'custom', alasan: c.alasan } : asal
  }
  const pd = c.unit[peran] as 'king' | 'champion'
  return cermin(HERO_BLUE[pd].potret, peran)
}

/** Semua sheet faksi cermin yang sudah ada, untuk validator dan preloader. */
export const SEMUA_CERMIN: Record<string, Aset> = Object.fromEntries(
  CERMIN.flatMap((c) => c.siap.map((e) => [
    `cermin.${e.file}`, { ...e, pack: 'custom', fps: 0, alasan: c.alasan } satisfies Aset,
  ])),
)
