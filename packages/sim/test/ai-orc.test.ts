import { describe, expect, it } from 'vitest'
import {
  BANGUNAN, UNIT, buatAi, buatDunia, buatUnit, hitungBatasUnit, langkahAi, langkahBanyak, terapkanPerintah,
  type Dunia, type Perintah,
} from '../src/index.js'

// Spec faksi Orc §5.1 — AI memainkan Orc dengan perintah yang sama dengan pemain.

function match(menit: number, seed = 4242): { d: Dunia; perintah: Perintah[]; kuliMaks: number; batasDilanggar: boolean } {
  const d = buatDunia({ seed, heroBlue: 'orcPenenunPetir', heroRed: 'king' })
  const ai = d.pemainAktif.map((tim, i) => buatAi(tim, 'susah', seed + i))
  const perintah: Perintah[] = []
  let kuliMaks = 0
  let batasDilanggar = false
  for (let t = 0; t < 60 * 60 * menit && d.hasil.jenis === 'berlangsung'; t++) {
    for (const a of ai) {
      for (const p of langkahAi(d, a)) {
        if (a.tim === 'blue') perintah.push(p)
        terapkanPerintah(d, a.tim, p)
      }
    }
    langkahBanyak(d, 1)
    if (t % 60 === 0) {
      const b = hitungBatasUnit(d, 'blue', 'orcKuli')!
      kuliMaks = Math.max(kuliMaks, b.jumlah)
      if (b.maks > 0 && b.jumlah > b.maks) batasDilanggar = true
    }
  }
  return { d, perintah, kuliMaks, batasDilanggar }
}

describe('AI faksi Orc', () => {
  const hasil = match(4)

  it('hanya mendirikan dan melatih isi faksi Orc', () => {
    const { d, perintah } = hasil
    const bangun = perintah.filter((p) => p.jenis === 'bangun').map((p) => p.bangunan)
    expect(bangun.length).toBeGreaterThan(0)
    for (const j of bangun) expect(BANGUNAN[j].faksi).toBe('orc')
    const latih = perintah.filter((p) => p.jenis === 'latih').map((p) => p.peran)
    for (const p of latih) expect(UNIT[p].faksi).toBe('orc')
    const fungsi = new Set(d.bangunan.filter((b) => b.tim === 'blue').map((b) => BANGUNAN[b.jenis].fungsi))
    expect(fungsi.has('produksi1')).toBe(true)
    expect(fungsi.has('produksi2')).toBe(true)
  }, 60_000)

  it('melatih pasukan Orc dan tidak melanggar batas Kuli', () => {
    const { perintah, batasDilanggar } = hasil
    const latih = new Set(perintah.filter((p) => p.jenis === 'latih').map((p) => p.peran))
    expect([...latih].some((p) => p !== 'orcKuli')).toBe(true)
    expect(batasDilanggar).toBe(false)
  })

  it('memukul Genderang saat Amarah penuh dan cukup pasukan bertempur', () => {
    const d = buatDunia({ seed: 7, heroBlue: 'orcKepalaSuku', heroRed: 'king' })
    const ai = buatAi('blue', 'susah', 1)
    for (let i = 0; i < 6; i++) {
      const u = buatUnit(d, 'blue', 'orcPrajurit', 1500 + i * 20, 1500)
      u.tugas = 'serangPindah'
    }
    d.tim.blue.orc!.amarah = 100
    ai.timer = 0
    expect(langkahAi(d, ai)).toContainEqual({ jenis: 'genderang' })

    // Amarah belum penuh: tidak ada genderang.
    d.tim.blue.orc!.amarah = 99
    ai.timer = 0
    expect(langkahAi(d, ai).some((p) => p.jenis === 'genderang')).toBe(false)
  })

  it('AI Kerajaan tidak pernah memukul Genderang', () => {
    const d = buatDunia({ seed: 7, heroBlue: 'king', heroRed: 'orcKepalaSuku' })
    const ai = buatAi('blue', 'extreme', 1)
    for (let i = 0; i < 8; i++) buatUnit(d, 'blue', 'warrior', 1500 + i * 20, 1500).tugas = 'serangPindah'
    ai.timer = 0
    expect(langkahAi(d, ai).some((p) => p.jenis === 'genderang')).toBe(false)
  })
})
