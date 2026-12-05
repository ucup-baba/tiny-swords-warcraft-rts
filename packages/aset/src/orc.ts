import type { Aset } from './jenis.js'
import { SEMUA_CERMIN } from './cermin.js'

// Manifes aset faksi Orc (spec docs/superpowers/specs/2026-12-04-faksi-orc-design.md §6).
//
// Semua sprite Orc dibuat sendiri di sprites-maker (LibreSprite) lalu disalin ke
// custom_assets/Orc oleh scripts/salin-aset-orc.mjs. Tidak ada padanannya di
// Update 010 maupun Free Pack, jadi pack-nya 'custom' dengan alasan tertulis.
//
// Manifes ini sengaja TIDAK digabung ke SEMUA: rasio "mayoritas Update 010"
// berlaku untuk set dasar (dunia + Kerajaan). Faksi tambahan divalidasi sendiri
// di packages/aset/test/manifes.test.ts dan dimuat lewat SEMUA_FAKSI.

const ALASAN = 'Faksi Orc tidak ada di pack resmi Tiny Swords; sprite dibuat sendiri di sprites-maker'

/** Warna yang punya sheet Orc sendiri. Tim lain memakai Blue lalu di-recolor. */
export const WARNA_ORC = ['blue', 'red', 'yellow', 'purple'] as const
export type WarnaOrc = (typeof WARNA_ORC)[number]
/** Bangunan & Kuli juga punya sheet hitam. */
export const WARNA_ORC_BANGUNAN = [...WARNA_ORC, 'black'] as const
export type WarnaOrcBangunan = (typeof WARNA_ORC_BANGUNAN)[number]

const NAMA_WARNA: Record<WarnaOrcBangunan, string> = {
  blue: 'Blue', red: 'Red', yellow: 'Yellow', purple: 'Purple', black: 'Black',
}

/** Unit & hero Orc: 24 frame berderet — Idle, Walk, Attack, Death masing-masing 6. */
export const BARIS_ORC = { idle: 0, lari: 6, serang: 12, mati: 18, panjang: 6 } as const

export const UNIT_ORC_PERAN = ['orcPrajurit', 'orcPengamuk', 'orcPemburu', 'orcBabi', 'orcDukun'] as const
export type PeranUnitOrcAset = (typeof UNIT_ORC_PERAN)[number]
export const HERO_ORC_PERAN = ['orcKepalaSuku', 'orcBilahAngin', 'orcPenenunPetir'] as const
export type PeranHeroOrcAset = (typeof HERO_ORC_PERAN)[number]

const FILE_UNIT: Record<PeranUnitOrcAset, string> = {
  orcPrajurit: 'OrcWarrior', orcPengamuk: 'OrcBerserker', orcPemburu: 'OrcHunter',
  orcBabi: 'OrcBoarRider', orcDukun: 'OrcShaman',
}
const FILE_HERO: Record<PeranHeroOrcAset, string> = {
  orcKepalaSuku: 'OrcWarchief', orcBilahAngin: 'OrcBlademaster', orcPenenunPetir: 'OrcArchShaman',
}

export const BANGUNAN_ORC_JENIS = [
  'orcBenteng', 'orcPondok', 'orcBarak', 'orcArena', 'orcPondokDukun', 'orcMenara', 'orcAltar',
] as const
export type JenisBangunanOrcAset = (typeof BANGUNAN_ORC_JENIS)[number]

/** Ukuran frame & nama berkas tiap bangunan Orc. Pondok punya 3 varian visual. */
const FILE_BANGUNAN: Record<JenisBangunanOrcAset, { file: readonly string[]; w: number; h: number }> = {
  orcBenteng: { file: ['Castle'], w: 320, h: 256 },
  orcPondok: { file: ['House1', 'House2', 'House3'], w: 128, h: 192 },
  orcBarak: { file: ['Barracks'], w: 192, h: 256 },
  orcArena: { file: ['Archery'], w: 192, h: 256 },
  orcPondokDukun: { file: ['Monastery'], w: 192, h: 320 },
  orcMenara: { file: ['Tower'], w: 128, h: 256 },
  orcAltar: { file: ['Altar'], w: 192, h: 256 },
}

const satuGambar = (file: string, w: number, h: number): Aset =>
  ({ file, pack: 'custom', fw: w, fh: h, kolom: 1, baris: 1, fps: 0, alasan: ALASAN })

const deret = (file: string, kolom: number, fps: number): Aset =>
  ({ file, pack: 'custom', fw: 192, fh: 192, kolom, baris: 1, fps, alasan: ALASAN })

/**
 * Kuli: satu sheet 131 frame. Rentang [awal, panjang] per tag LibreSprite.
 * Nama kunci sengaja sama dengan PAWN_FREE agar logika pemilih animasi bisa dipakai ulang.
 */
export const TAG_KULI = {
  idle: [0, 8], idleKapak: [8, 8], idleBeliung: [16, 8], idlePalu: [24, 8], idlePisau: [32, 8],
  idleKayu: [40, 8], idleGold: [48, 8], idleDaging: [56, 8],
  lari: [64, 6], lariKapak: [70, 6], lariBeliung: [76, 6], lariPalu: [82, 6], lariPisau: [88, 6],
  lariKayu: [94, 6], lariGold: [100, 6], lariDaging: [106, 6],
  aksiKapak: [112, 6], aksiBeliung: [118, 6], aksiPalu: [124, 3], aksiPisau: [127, 4],
} as const satisfies Record<string, readonly [number, number]>
export type TagKuli = keyof typeof TAG_KULI

function unitWarna(w: WarnaOrc): Record<PeranUnitOrcAset | PeranHeroOrcAset, Aset> {
  const W = NAMA_WARNA[w]
  const hasil = {} as Record<PeranUnitOrcAset | PeranHeroOrcAset, Aset>
  for (const p of UNIT_ORC_PERAN) hasil[p] = deret(`Orc/Units/${W}/${FILE_UNIT[p]}.png`, 24, 10)
  for (const p of HERO_ORC_PERAN) hasil[p] = deret(`Orc/Heroes/${W}/${FILE_HERO[p]}.png`, 24, 10)
  return hasil
}

function bangunanWarna(w: WarnaOrcBangunan): Record<JenisBangunanOrcAset, readonly Aset[]> {
  const W = NAMA_WARNA[w]
  const hasil = {} as Record<JenisBangunanOrcAset, readonly Aset[]>
  for (const j of BANGUNAN_ORC_JENIS) {
    const d = FILE_BANGUNAN[j]
    hasil[j] = d.file.map((f) => satuGambar(`Orc/Buildings/${W}/${f}.png`, d.w, d.h))
  }
  return hasil
}

function bangunanFase(fase: 'Construction' | 'Destroyed'): Record<JenisBangunanOrcAset, readonly Aset[]> {
  const hasil = {} as Record<JenisBangunanOrcAset, readonly Aset[]>
  for (const j of BANGUNAN_ORC_JENIS) {
    const d = FILE_BANGUNAN[j]
    hasil[j] = d.file.map((f) => satuGambar(`Orc/Buildings/${fase}/${f}.png`, d.w, d.h))
  }
  return hasil
}

function potretWarna(w: WarnaOrc): Record<PeranHeroOrcAset, Aset> {
  const W = NAMA_WARNA[w]
  const hasil = {} as Record<PeranHeroOrcAset, Aset>
  // Dibuat scripts/potret-orc.py dari frame Idle pertama.
  for (const p of HERO_ORC_PERAN) hasil[p] = satuGambar(`Orc/Heroes/${W}/${FILE_HERO[p]}_Portrait.png`, 64, 64)
  return hasil
}

export const ORC = {
  potret: Object.fromEntries(WARNA_ORC.map((w) => [w, potretWarna(w)])) as Record<WarnaOrc, Record<PeranHeroOrcAset, Aset>>,
  unit: Object.fromEntries(WARNA_ORC.map((w) => [w, unitWarna(w)])) as Record<WarnaOrc, ReturnType<typeof unitWarna>>,
  kuli: Object.fromEntries(
    WARNA_ORC_BANGUNAN.map((w) => [w, deret(`Orc/Pawn/Kuli_${NAMA_WARNA[w]}.png`, 131, 10)]),
  ) as Record<WarnaOrcBangunan, Aset>,
  bangunan: Object.fromEntries(
    WARNA_ORC_BANGUNAN.map((w) => [w, bangunanWarna(w)]),
  ) as Record<WarnaOrcBangunan, ReturnType<typeof bangunanWarna>>,
  konstruksi: bangunanFase('Construction'),
  hancur: bangunanFase('Destroyed'),
}

/** Semua aset Orc, rata, untuk validator dan preloader. */
export const SEMUA_ORC: Record<string, Aset> = (() => {
  const hasil: Record<string, Aset> = {}
  for (const w of WARNA_ORC) {
    for (const [p, a] of Object.entries(ORC.unit[w])) hasil[`orc.unit.${w}.${p}`] = a
    for (const [p, a] of Object.entries(ORC.potret[w])) hasil[`orc.potret.${w}.${p}`] = a
  }
  for (const w of WARNA_ORC_BANGUNAN) {
    hasil[`orc.kuli.${w}`] = ORC.kuli[w]
    for (const [j, daftar] of Object.entries(ORC.bangunan[w])) {
      daftar.forEach((a, i) => { hasil[`orc.bangunan.${w}.${j}.${i}`] = a })
    }
  }
  for (const [j, daftar] of Object.entries(ORC.konstruksi)) daftar.forEach((a, i) => { hasil[`orc.konstruksi.${j}.${i}`] = a })
  for (const [j, daftar] of Object.entries(ORC.hancur)) daftar.forEach((a, i) => { hasil[`orc.hancur.${j}.${i}`] = a })
  return hasil
})()

/** Potret 64x64 hero mana pun (Kerajaan atau Orc) — dipakai lobi & HUD sebagai cadangan. */
export const adalahHeroOrcAset = (peran: string): peran is PeranHeroOrcAset =>
  (HERO_ORC_PERAN as readonly string[]).includes(peran)

/** Aset semua faksi tambahan (di luar set dasar SEMUA). */
export const SEMUA_FAKSI: Record<string, Aset> = { ...SEMUA_ORC, ...SEMUA_CERMIN }
