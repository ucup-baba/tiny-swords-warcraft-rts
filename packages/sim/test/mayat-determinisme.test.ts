import { describe, expect, it } from 'vitest'
import {
  BANGUNAN, UNIT, buatAi, buatDunia, buatSnapshot, hashDunia, langkahAi, langkahBanyak, terapkanPerintah,
  terapkanSnapshot, type Dunia, type Perintah,
} from '../src/index.js'

// Spec faksi Mayat Hidup §8–§10 — AI Mayat Hidup, hash, dan snapshot.

function match(menit: number, seed = 2718): { d: Dunia; perintah: Perintah[] } {
  const d = buatDunia({ seed, heroBlue: 'mhRajaNisan', heroRed: 'king' })
  const ai = d.pemainAktif.map((tim, i) => buatAi(tim, 'susah', seed + i))
  const perintah: Perintah[] = []
  for (let t = 0; t < 60 * 60 * menit && d.hasil.jenis === 'berlangsung'; t++) {
    for (const a of ai) {
      for (const p of langkahAi(d, a)) {
        if (a.tim === 'blue') perintah.push(p)
        terapkanPerintah(d, a.tim, p)
      }
    }
    langkahBanyak(d, 1)
  }
  return { d, perintah }
}

describe('AI dan determinisme Mayat Hidup lawan Kerajaan', () => {
  const a = match(4)

  it('dua run identik menghasilkan hash yang sama', () => {
    const b = match(4)
    expect(hashDunia(a.d)).toBe(hashDunia(b.d))
    expect(a.d.tim.blue.faksi).toBe('mayat')
  }, 120_000)

  it('AI hanya mendirikan dan melatih isi faksi Mayat Hidup', () => {
    const bangun = a.perintah.filter((p) => p.jenis === 'bangun').map((p) => p.bangunan)
    expect(bangun.length).toBeGreaterThan(0)
    for (const j of bangun) expect(BANGUNAN[j].faksi).toBe('mayat')
    const latih = a.perintah.filter((p) => p.jenis === 'latih').map((p) => p.peran)
    expect(latih.some((p) => !UNIT[p].pekerja)).toBe(true)
    for (const p of latih) expect(UNIT[p].faksi).toBe('mayat')
  })

  it('AI tidak pernah mengirim Penggali Kubur ke domba atau daging', () => {
    const domba = new Set(a.d.domba.map((x) => x.id))
    for (const p of a.perintah) {
      if (p.jenis !== 'kumpul') continue
      expect(domba.has(p.targetId)).toBe(false)
    }
    expect(a.d.unit.some((u) => u.tim === 'blue' && u.bawaanJenis === 'daging')).toBe(false)
    expect(a.d.tim.blue.mayat!.jiwaTerkumpul).toBeGreaterThan(0)
  })

  it('keadaan Mayat Hidup ikut dalam hash', () => {
    const d = buatDunia({ seed: 1, heroBlue: 'mhRajaNisan', heroRed: 'king' })
    const h0 = hashDunia(d)
    d.tim.blue.mayat!.jiwaTerkumpul = 5
    const h1 = hashDunia(d)
    expect(h1).not.toBe(h0)
    d.tim.blue.mayat!.antreBangkit.push({ peran: 'mhPrajurit', x: 10, y: 20, sisaTick: 90 })
    expect(hashDunia(d)).not.toBe(h1)
  })

  it('snapshot membawa keadaan Mayat Hidup bolak-balik utuh', () => {
    const host = buatDunia({ seed: 9, heroBlue: 'king', heroRed: 'mhPenenunKabut' })
    const m = host.tim.red.mayat!
    m.jiwaTerkumpul = 77
    m.antreBangkit.push({ peran: 'mhPengawal', x: 300, y: 400, sisaTick: 12 })
    const s = JSON.parse(JSON.stringify(buatSnapshot(host, 'red')))
    const tamu = buatDunia({ seed: 9, heroBlue: 'king', heroRed: 'mhPenenunKabut' })
    terapkanSnapshot(tamu, s, new Map(), 'red')
    expect(tamu.tim.red.mayat).toEqual(m)
    expect(buatSnapshot(host, 'blue').mayat).toBeUndefined()
  })
})
