import { describe, expect, it } from 'vitest'
import {
  BANGUNAN, DAYA, UNIT, buatAi, buatBangunan, buatDunia, buatSnapshot, hashDunia, langkahAi, langkahBanyak,
  segarkanDaya, terapkanPerintah, terapkanSnapshot, type Dunia, type Perintah,
} from '../src/index.js'

// Spec faksi Robot §8–§10 — AI Robot, hash, dan snapshot.

function match(menit: number, seed = 2718): { d: Dunia; perintah: Perintah[] } {
  const d = buatDunia({ seed, heroBlue: 'rbKomandan', heroRed: 'king' })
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

describe('AI dan determinisme Robot lawan Kerajaan', () => {
  const a = match(4)

  it('dua run identik menghasilkan hash yang sama', () => {
    const b = match(4)
    expect(hashDunia(a.d)).toBe(hashDunia(b.d))
    expect(a.d.tim.blue.faksi).toBe('robot')
  }, 120_000)

  it('AI hanya mendirikan dan melatih isi faksi Robot', () => {
    const bangun = a.perintah.filter((p) => p.jenis === 'bangun').map((p) => p.bangunan)
    expect(bangun.length).toBeGreaterThan(0)
    for (const j of bangun) expect(BANGUNAN[j].faksi).toBe('robot')
    const latih = a.perintah.filter((p) => p.jenis === 'latih').map((p) => p.peran)
    expect(latih.some((p) => !UNIT[p].pekerja)).toBe(true)
    for (const p of latih) expect(UNIT[p].faksi).toBe('robot')
  })

  it('AI tidak pernah mengirim Unit Rakit ke domba atau daging', () => {
    const domba = new Set(a.d.domba.map((x) => x.id))
    for (const p of a.perintah) {
      if (p.jenis !== 'kumpul') continue
      expect(domba.has(p.targetId)).toBe(false)
    }
    expect(a.d.unit.some((u) => u.tim === 'blue' && u.bawaanJenis === 'daging')).toBe(false)
  })

  it('AI menaruh bangunan produksinya di dalam jaringan daya', () => {
    // Bangunan boleh kehilangan daya hanya karena sumber di dekatnya dihancurkan lawan.
    const tanpa = a.d.bangunan.filter((b) => b.tim === 'blue' && b.tanpaDaya)
    for (const b of tanpa) {
      const sumberHancur = a.d.bangunan.some((s) => s.tim === 'blue' && s.fase === 'hancur'
        && (s.jenis === 'rbInti' || s.jenis === 'rbPembangkit') && Math.hypot(s.x - b.x, s.y - b.y) <= DAYA.radius)
      expect(sumberHancur).toBe(true)
    }
    const bangun = a.perintah.filter((p) => p.jenis === 'bangun')
    expect(bangun.length).toBeGreaterThan(0)
  })

  it('status tanpa daya ikut dalam hash dan snapshot', () => {
    const host = buatDunia({ seed: 9, heroBlue: 'king', heroRed: 'rbPelebur' })
    const h0 = hashDunia(host)
    const lab = buatBangunan(host, 'red', 'rbLab', 100, 100)
    lab.fase = 'aktif'
    const h1 = hashDunia(host)
    segarkanDaya(host)
    expect(lab.tanpaDaya).toBe(true)
    expect(hashDunia(host)).not.toBe(h1)
    expect(h1).not.toBe(h0)

    const s = JSON.parse(JSON.stringify(buatSnapshot(host, 'red')))
    const tamu = buatDunia({ seed: 9, heroBlue: 'king', heroRed: 'rbPelebur' })
    terapkanSnapshot(tamu, s, new Map(), 'red')
    expect(tamu.bangunan.find((b) => b.id === lab.id)!.tanpaDaya).toBe(true)
    expect(tamu.bangunan.filter((b) => b.tanpaDaya)).toHaveLength(1)
  })
})
