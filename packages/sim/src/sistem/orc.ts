// Mekanik faksi Orc — Rampasan dan Genderang Perang (spec faksi Orc §4).
//
// Semua fungsi di sini tidak melakukan apa-apa untuk tim yang `orc`-nya null
// (Kerajaan, neutral), sehingga hash match Kerajaan tidak berubah.

import { DT_TETAP, type Tim } from '@hftf/shared'
import { FAKSI_DEF, adalahPusat } from '../definisi/faksi.js'
import { UNIT, type PeranUnit } from '../definisi/unit.js'
import type { Dunia, KeadaanOrc } from '../tipe.js'
import { bermusuhan } from '../util.js'

export const RAMPASAN = {
  /** Per 1 kerusakan ke unit pemain musuh. */
  unitGold: 0.15,
  unitDaging: 0.05,
  /** Per 1 kerusakan ke bangunan pemain musuh. */
  bangunanGold: 0.3,
  /** Per 1 kerusakan ke apa pun milik neutral (goblin). */
  netralGold: 0.1,
  /** Pengali gold goblin yang dibunuh tim Orc. */
  pengaliCamp: 1.25,
  /** Tampungan dibayar tiap sekian tick. */
  periodeTick: 60,
} as const

export const AMARAH = {
  maks: 100,
  /** Kerusakan yang dibutuhkan untuk +1 Amarah. */
  dmgPerPoin: 8,
  /** Amarah mulai turun setelah sekian detik tanpa memberi kerusakan. */
  diamDetik: 6,
  turunPerDetik: 3,
  genderangDetik: 10,
  /** Jeda serangan dibagi, kecepatan gerak dikali — selama Genderang. */
  pengali: 1.25,
} as const

export function keadaanOrcBaru(): KeadaanOrc {
  return {
    amarah: 0, amarahDiamDetik: 0, genderangSisa: 0,
    rampasan: { gold: 0, daging: 0, x: 0, y: 0 },
    rampasanGold: 0, rampasanDaging: 0,
  }
}

/** Keadaan Orc baru kalau faksinya penjarah, null untuk faksi lain. */
export const keadaanOrcUntuk = (faksi: keyof typeof FAKSI_DEF): KeadaanOrc | null =>
  FAKSI_DEF[faksi].penjarah ? keadaanOrcBaru() : null

/**
 * Kait yang dipanggil lukaiUnit/lukaiBangunan setelah kerusakan diterapkan.
 * `dmgMasuk` sudah dibatasi HP target sebelum pukulan.
 */
export function kerusakanTerjadi(
  dunia: Dunia, pelaku: Tim | null, timTarget: Tim, x: number, y: number,
  dmgMasuk: number, keBangunan: boolean,
): void {
  if (!pelaku || dmgMasuk <= 0) return
  const o = dunia.tim[pelaku].orc
  if (!o || !bermusuhan(pelaku, timTarget, dunia)) return

  const r = o.rampasan
  if (timTarget === 'neutral') r.gold += dmgMasuk * RAMPASAN.netralGold
  else if (keBangunan) r.gold += dmgMasuk * RAMPASAN.bangunanGold
  else {
    r.gold += dmgMasuk * RAMPASAN.unitGold
    r.daging += dmgMasuk * RAMPASAN.unitDaging
  }
  r.x = x
  r.y = y

  o.amarahDiamDetik = 0
  if (o.genderangSisa <= 0) o.amarah = Math.min(AMARAH.maks, o.amarah + dmgMasuk / AMARAH.dmgPerPoin)
}

/** Gold goblin untuk pembunuhnya; tim Orc mendapat ×1,25. */
export function hadiahCamp(dunia: Dunia, pembunuh: Tim, gold: number): number {
  return dunia.tim[pembunuh].orc ? Math.round(gold * RAMPASAN.pengaliCamp) : gold
}

/** Tambahan Amarah dari skill (Raungan Perang). Tidak terisi saat Genderang aktif. */
export function tambahAmarah(dunia: Dunia, tim: Tim, jumlah: number): void {
  const o = dunia.tim[tim].orc
  if (!o || o.genderangSisa > 0) return
  o.amarah = Math.min(AMARAH.maks, o.amarah + jumlah)
}

/** Perintah `genderang`. Mengembalikan alasan gagal, atau null kalau berhasil. */
export function pukulGenderang(dunia: Dunia, tim: Tim): string | null {
  const o = dunia.tim[tim].orc
  if (!o) return 'Faksi ini tidak punya Genderang Perang'
  if (o.genderangSisa > 0) return 'Genderang sedang berbunyi'
  if (o.amarah < AMARAH.maks) return 'Amarah belum penuh'
  o.amarah = 0
  o.genderangSisa = AMARAH.genderangDetik
  dunia.kejadian.push({ jenis: 'genderang', tim })
  return null
}

/** Pengali kecepatan serang & gerak tim ini saat ini (1 kalau tidak ada Genderang). */
export function pengaliGenderang(dunia: Dunia, tim: Tim): number {
  const o = dunia.tim[tim].orc
  return o && o.genderangSisa > 0 ? AMARAH.pengali : 1
}

/** Satu langkah mekanik Orc untuk semua tim penjarah. */
export function langkahOrc(dunia: Dunia): void {
  const bayar = dunia.tick % RAMPASAN.periodeTick === RAMPASAN.periodeTick - 1
  for (const tim of dunia.pemainAktif) {
    const o = dunia.tim[tim].orc
    if (!o) continue

    if (o.genderangSisa > 0) o.genderangSisa = Math.max(0, o.genderangSisa - DT_TETAP)
    o.amarahDiamDetik += DT_TETAP
    if (o.amarahDiamDetik > AMARAH.diamDetik && o.amarah > 0) {
      o.amarah = Math.max(0, o.amarah - AMARAH.turunPerDetik * DT_TETAP)
    }

    if (!bayar) continue
    const gold = Math.floor(o.rampasan.gold)
    const daging = Math.floor(o.rampasan.daging)
    if (gold <= 0 && daging <= 0) continue
    o.rampasan.gold -= gold
    o.rampasan.daging -= daging
    o.rampasanGold += gold
    o.rampasanDaging += daging
    const s = dunia.tim[tim].sumberDaya
    s.gold += gold
    s.daging += daging
    dunia.kejadian.push({ jenis: 'rampasan', tim, gold, daging, x: o.rampasan.x, y: o.rampasan.y })
  }
}

/**
 * Jumlah unit berbatas (Kuli) yang hidup + dalam antrean, dan batasnya.
 * null kalau unit itu tidak berbatas.
 */
export function hitungBatasUnit(dunia: Dunia, tim: Tim, peran: PeranUnit): { jumlah: number; maks: number } | null {
  const batas = UNIT[peran].batasPerPusat
  if (batas === undefined) return null
  let pusat = 0
  let antre = 0
  for (const b of dunia.bangunan) {
    if (b.tim !== tim) continue
    if (b.fase === 'aktif' && adalahPusat(b)) pusat++
    for (const a of b.antrean) if (a.peran === peran) antre++
  }
  let hidup = 0
  for (const u of dunia.unit) if (u.tim === tim && u.peran === peran) hidup++
  return { jumlah: hidup + antre, maks: batas * pusat }
}
