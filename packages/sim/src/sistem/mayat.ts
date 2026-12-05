// Mekanik faksi Mayat Hidup — Jiwa, Bangkit sekali, dan aturan penyembuhan
// (spec docs/superpowers/specs/2026-12-05-faksi-mayat-hidup-design.md §3–§5).
//
// Semua fungsi di sini tidak melakukan apa-apa untuk tim yang `mayat`-nya null
// (Kerajaan, Orc, neutral), sehingga hash match faksi lain tidak berubah.

import type { Tim } from '@hftf/shared'
import { FAKSI_DEF, adalahPusat, adalahUnitMayat } from '../definisi/faksi.js'
import { UNIT } from '../definisi/unit.js'
import type { Dunia, KeadaanMayat, Unit } from '../tipe.js'
import { jarak, sekutu } from '../util.js'
import { buatUnit } from './spawn.js'

export const JIWA = {
  /** Kematian dalam radius ini dari bangunan aktif tim Mayat Hidup memberi Jiwa. */
  radius: 320,
  /** Jiwa per 1 pop unit yang mati. */
  perPop: 3,
  hero: 10,
  goblin: 3,
  /** Tiap pusat aktif memberi +1 Jiwa sekali per periode ini (20 Jiwa/menit, uji seimbang). */
  periodeTick: 180,
} as const

export function keadaanMayatBaru(): KeadaanMayat {
  return { antreBangkit: [], jiwaTerkumpul: 0 }
}

/** Keadaan Mayat Hidup baru kalau faksinya mayat, null untuk faksi lain. */
export const keadaanMayatUntuk = (faksi: keyof typeof FAKSI_DEF): KeadaanMayat | null =>
  FAKSI_DEF[faksi].mayat ? keadaanMayatBaru() : null

function tambahJiwa(dunia: Dunia, tim: Tim, jumlah: number, x: number, y: number): void {
  const k = dunia.tim[tim]
  if (!k.mayat || jumlah <= 0) return
  k.sumberDaya.daging += jumlah
  k.mayat.jiwaTerkumpul += jumlah
  dunia.kejadian.push({ jenis: 'jiwa', tim, jumlah, x, y })
}

/** Jiwa untuk satu kematian (spec §3). */
export function nilaiJiwa(korban: Unit): number {
  if (korban.tim === 'neutral') return JIWA.goblin
  if (korban.hero) return JIWA.hero
  return JIWA.perPop * UNIT[korban.peran].pop
}

/**
 * Kait kematian unit: setiap tim Mayat Hidup yang punya bangunan aktif dalam
 * radius mendapat Jiwa. Satu kematian bisa memberi Jiwa ke beberapa tim.
 */
export function jiwaDariKematian(dunia: Dunia, korban: Unit): void {
  const nilai = nilaiJiwa(korban)
  for (const tim of dunia.pemainAktif) {
    if (!dunia.tim[tim].mayat) continue
    const dekat = dunia.bangunan.some((b) =>
      b.tim === tim && b.fase === 'aktif' && jarak(b.x, b.y, korban.x, korban.y) <= JIWA.radius)
    if (dekat) tambahJiwa(dunia, tim, nilai, korban.x, korban.y)
  }
}

/**
 * Kait kematian unit: unit dengan `bangkit` yang belum pernah bangkit masuk
 * antrean. Mengembalikan true kalau unit akan bangkit.
 */
export function catatBangkit(dunia: Dunia, korban: Unit): boolean {
  const def = UNIT[korban.peran].bangkit
  const m = dunia.tim[korban.tim].mayat
  if (!def || !m || korban.sudahBangkit) return false
  m.antreBangkit.push({ peran: korban.peran, x: korban.x, y: korban.y, sisaTick: def.jedaTick })
  return true
}

/** Penggali Kubur tidak memanen domba atau daging jatuh (spec §3). */
export const bisaMemanenDaging = (u: Unit): boolean => !adalahUnitMayat(u)

/** Unit Mayat Hidup hanya bisa dipulihkan efek dari faksi Mayat Hidup (spec §5). */
export const bisaDisembuhkanOleh = (target: Unit, penyembuh: Unit): boolean =>
  !adalahUnitMayat(target) || adalahUnitMayat(penyembuh)

/** Sedot hidup Pendeta Ratap: dipanggil saat menembak (spec §5). */
export function sedotHidup(dunia: Dunia, penembak: Unit, dmg: number, sembuhkan: (u: Unit, n: number) => void): void {
  const def = UNIT[penembak.peran].sedotHidup
  if (!def) return
  let pasien: Unit | null = null
  let terparah = 1
  for (const s of dunia.unit) {
    if (s.hp >= s.hpMaks || !adalahUnitMayat(s) || !sekutu(s.tim, penembak.tim, dunia)) continue
    if (jarak(penembak.x, penembak.y, s.x, s.y) > def.radius) continue
    const porsi = s.hp / s.hpMaks
    if (porsi < terparah) {
      terparah = porsi
      pasien = s
    }
  }
  if (pasien) sembuhkan(pasien, dmg * def.porsi)
}

/** Lonceng Duka dan skill sejenis menambah Jiwa tim. */
export function isiJiwaSkill(dunia: Dunia, hero: Unit, jumlah: number): void {
  tambahJiwa(dunia, hero.tim, jumlah, hero.x, hero.y)
}

export function langkahMayat(dunia: Dunia): void {
  const alir = dunia.tick % JIWA.periodeTick === JIWA.periodeTick - 1
  for (const tim of dunia.pemainAktif) {
    const m = dunia.tim[tim].mayat
    if (!m) continue

    if (alir) {
      for (const b of dunia.bangunan) {
        if (b.tim === tim && b.fase === 'aktif' && adalahPusat(b)) tambahJiwa(dunia, tim, 1, b.x, b.y)
      }
    }

    if (m.antreBangkit.length === 0) continue
    const sisa: KeadaanMayat['antreBangkit'] = []
    for (const a of m.antreBangkit) {
      a.sisaTick--
      if (a.sisaTick > 0) {
        sisa.push(a)
        continue
      }
      const def = UNIT[a.peran]
      const u = buatUnit(dunia, tim, a.peran, a.x, a.y)
      u.hp = Math.max(1, Math.round(def.hp * (def.bangkit?.porsiHp ?? 0.4)))
      u.sudahBangkit = true
      dunia.kejadian.push({ jenis: 'bangkit', tim, id: u.id, x: a.x, y: a.y })
    }
    m.antreBangkit = sisa
  }
}

