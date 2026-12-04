import { describe, expect, it } from 'vitest'
import {
  buatAi, buatDunia, buatSnapshot, hashDunia, langkahAi, langkahBanyak, terapkanPerintah,
  terapkanSnapshot, type Dunia,
} from '../src/index.js'

// Spec faksi Orc §4.3 & §7.1 — Orc lawan Kerajaan tetap deterministik.

function match(menit: number): Dunia {
  const d = buatDunia({ seed: 31337, heroBlue: 'orcBilahAngin', heroRed: 'king' })
  const ai = d.pemainAktif.map((tim, i) => buatAi(tim, 'susah', 31337 + i))
  for (let t = 0; t < 60 * 60 * menit && d.hasil.jenis === 'berlangsung'; t++) {
    for (const a of ai) for (const p of langkahAi(d, a)) terapkanPerintah(d, a.tim, p)
    langkahBanyak(d, 1)
  }
  return d
}

describe('determinisme Orc lawan Kerajaan', () => {
  it('dua run identik menghasilkan hash yang sama', () => {
    const a = match(4)
    const b = match(4)
    expect(hashDunia(a)).toBe(hashDunia(b))
    expect(a.tim.blue.faksi).toBe('orc')
  }, 60_000)

  it('keadaan Orc ikut dalam hash', () => {
    const d = buatDunia({ seed: 1, heroBlue: 'orcKepalaSuku', heroRed: 'king' })
    const h0 = hashDunia(d)
    d.tim.blue.orc!.amarah = 12
    expect(hashDunia(d)).not.toBe(h0)
  })

  it('snapshot membawa keadaan Orc bolak-balik utuh', () => {
    const host = buatDunia({ seed: 9, heroBlue: 'king', heroRed: 'orcPenenunPetir' })
    const o = host.tim.red.orc!
    o.amarah = 64.5
    o.genderangSisa = 3
    o.rampasan = { gold: 1.5, daging: 0.25, x: 10, y: 20 }
    o.rampasanGold = 140
    const s = JSON.parse(JSON.stringify(buatSnapshot(host, 'red')))
    const tamu = buatDunia({ seed: 9, heroBlue: 'king', heroRed: 'orcPenenunPetir' })
    terapkanSnapshot(tamu, s, new Map(), 'red')
    expect(tamu.tim.red.orc).toEqual(o)
    expect(buatSnapshot(host, 'blue').orc).toBeUndefined()
  })
})
