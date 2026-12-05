import { describe, expect, it } from 'vitest'
import type { KesulitanAi } from '@hftf/shared'
import {
  buatAi, buatDunia, hashDunia, langkahAi, langkahBanyak, terapkanPerintah,
  type OpsiDunia,
} from '../src/index.js'

// Pengaman refactor multi-faksi (spec faksi Orc §2.4).
//
// Hash di bawah dicatat dari kode SEBELUM fondasi faksi ditambahkan. Match
// yang hanya berisi Kerajaan harus tetap menghasilkan state yang sama persis,
// bit demi bit. Kalau tes ini gagal, perilaku Kerajaan berubah diam-diam.

interface Kasus {
  nama: string
  opsi: OpsiDunia
  kesulitan: KesulitanAi
  menit: number
  hash: string
}

const KASUS: readonly Kasus[] = [
  { nama: 'klasik2 medium', opsi: { seed: 2026 }, kesulitan: 'medium', menit: 6, hash: '0d67a9e3' },
  { nama: 'klasik2 extreme', opsi: { seed: 77777, heroBlue: 'knight', heroRed: 'berserker' }, kesulitan: 'extreme', menit: 6, hash: '15bc9977' },
  { nama: 'salib4 susah', opsi: { seed: 424242, peta: 'salib4' }, kesulitan: 'susah', menit: 3, hash: 'd1f5cdcd' },
]

function jalankan(k: Kasus): string {
  const d = buatDunia(k.opsi)
  const ai = d.pemainAktif.map((tim, i) => buatAi(tim, k.kesulitan, k.opsi.seed + i))
  const tick = 60 * 60 * k.menit
  for (let t = 0; t < tick && d.hasil.jenis === 'berlangsung'; t++) {
    for (const a of ai) for (const p of langkahAi(d, a)) terapkanPerintah(d, a.tim, p)
    langkahBanyak(d, 1)
  }
  return hashDunia(d)
}

describe('regresi hash Kerajaan (fondasi multi-faksi)', () => {
  for (const k of KASUS) {
    it(`${k.nama} — hash tidak berubah`, () => {
      expect(jalankan(k)).toBe(k.hash)
    }, 60_000)
  }
})
