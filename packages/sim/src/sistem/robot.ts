// Mekanik faksi Robot — Energi dan jaringan daya
// (spec docs/superpowers/specs/2026-12-05-faksi-robot-design.md §3–§4).
//
// Semua fungsi di sini hanya menyentuh tim/bangunan faksi `jaringanDaya`, jadi
// hash match faksi lain tidak berubah.

import { BANGUNAN } from '../definisi/bangunan.js'
import { FAKSI_DEF, fungsiBangunan, pakaiJaringanDaya } from '../definisi/faksi.js'
import type { FungsiBangunan } from '../definisi/bangunan.js'
import type { Bangunan, Dunia } from '../tipe.js'
import { jarak } from '../util.js'

export const ENERGI = {
  /** Tiap Inti dan Pembangkit aktif memberi +1 Energi sekali per periode ini (30/menit). */
  periodeTick: 120,
} as const

export const DAYA = {
  /** Bangunan berdaya kalau pusatnya dalam jarak ini dari Inti/Pembangkit aktif. */
  radius: 400,
  /** Status daya dihitung ulang sekali per periode ini. */
  periodeTick: 30,
} as const

/** Fungsi bangunan yang memancarkan daya (dan Energi). */
const SUMBER_DAYA: readonly FungsiBangunan[] = ['pusat', 'supply']
/** Fungsi bangunan yang butuh daya untuk bekerja. */
const BUTUH_DAYA: readonly FungsiBangunan[] = ['produksi1', 'produksi2', 'produksi3', 'pertahanan', 'altar']

export const adalahSumberDaya = (b: Bangunan): boolean =>
  b.fase === 'aktif' && pakaiJaringanDaya(b) && SUMBER_DAYA.includes(fungsiBangunan(b))

export const butuhDaya = (b: { jenis: Bangunan['jenis'] }): boolean =>
  pakaiJaringanDaya(b) && BUTUH_DAYA.includes(BANGUNAN[b.jenis].fungsi)

/** Apakah titik (x, y) berada dalam jaringan daya tim (dipakai HUD untuk pratinjau). */
export function dalamJaringan(dunia: Dunia, tim: Bangunan['tim'], x: number, y: number): boolean {
  return dunia.bangunan.some((s) => s.tim === tim && adalahSumberDaya(s) && jarak(s.x, s.y, x, y) <= DAYA.radius)
}

/** Hitung ulang `tanpaDaya` semua bangunan berjaringan. Bangunan lain tidak pernah disentuh. */
export function segarkanDaya(dunia: Dunia): void {
  for (const b of dunia.bangunan) {
    if (b.fase !== 'aktif' || !butuhDaya(b)) {
      if (b.tanpaDaya) delete b.tanpaDaya
      continue
    }
    if (dalamJaringan(dunia, b.tim, b.x, b.y)) {
      if (b.tanpaDaya) delete b.tanpaDaya
    } else {
      b.tanpaDaya = true
    }
  }
}

export function langkahRobot(dunia: Dunia): void {
  if (dunia.tick % DAYA.periodeTick === 0) segarkanDaya(dunia)
  if (dunia.tick % ENERGI.periodeTick !== ENERGI.periodeTick - 1) return
  for (const tim of dunia.pemainAktif) {
    const k = dunia.tim[tim]
    if (!FAKSI_DEF[k.faksi].jaringanDaya) continue
    for (const b of dunia.bangunan) {
      if (b.tim === tim && adalahSumberDaya(b)) k.sumberDaya.daging += 1
    }
  }
}
