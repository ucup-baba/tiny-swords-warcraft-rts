import { describe, expect, it } from 'vitest'
import { DT_TETAP } from '@hftf/shared'
import {
  AMARAH, buatDunia, buatUnit, langkahMenuju, langkahOrc, langkahUnitTempur, lukaiUnit,
  pakaiSkill, pengaliGenderang, pukulGenderang, terapkanPerintah, type Dunia,
} from '../src/index.js'

// Spec faksi Orc §4.2 — Genderang Perang.

const duniaOrc = (): Dunia => buatDunia({ seed: 5, heroBlue: 'orcKepalaSuku', heroRed: 'king' })
const jalankanOrc = (d: Dunia, detik: number): void => {
  for (let i = 0; i < Math.round(detik / DT_TETAP); i++) {
    langkahOrc(d)
    d.tick++
  }
}

describe('Amarah', () => {
  it('terisi 1 per 8 kerusakan ke musuh', () => {
    const d = duniaOrc()
    const t = buatUnit(d, 'red', 'warrior', 1500, 1500)
    lukaiUnit(d, t, 80, null, 'blue')
    expect(d.tim.blue.orc!.amarah).toBeCloseTo(10)
  })

  it('dibatasi 100', () => {
    const d = duniaOrc()
    const t = buatUnit(d, 'red', 'warrior', 1500, 1500)
    t.hp = t.hpMaks = 99999
    lukaiUnit(d, t, 999, null, 'blue')
    expect(d.tim.blue.orc!.amarah).toBe(100)
  })

  it('bertahan 6 detik setelah kerusakan terakhir, lalu turun 3/detik', () => {
    const d = duniaOrc()
    const o = d.tim.blue.orc!
    o.amarah = 50
    o.amarahDiamDetik = 0
    jalankanOrc(d, 6)
    expect(o.amarah).toBeCloseTo(50)
    jalankanOrc(d, 1)
    expect(o.amarah).toBeCloseTo(47, 0)
    jalankanOrc(d, 30)
    expect(o.amarah).toBe(0)
  })

  it('kerusakan baru mereset hitungan diam', () => {
    const d = duniaOrc()
    const o = d.tim.blue.orc!
    o.amarahDiamDetik = 5
    lukaiUnit(d, buatUnit(d, 'red', 'warrior', 1500, 1500), 8, null, 'blue')
    expect(o.amarahDiamDetik).toBe(0)
  })

  it('Raungan Perang menambah 35 Amarah', () => {
    const d = duniaOrc()
    const hero = d.unit.find((u) => u.tim === 'blue' && u.hero)!
    expect(hero.peran).toBe('orcKepalaSuku')
    expect(pakaiSkill(d, hero)).toBeNull()
    expect(d.tim.blue.orc!.amarah).toBe(35)
  })
})

describe('perintah genderang', () => {
  it('ditolak saat Amarah belum penuh', () => {
    const d = duniaOrc()
    d.tim.blue.orc!.amarah = 99
    expect(pukulGenderang(d, 'blue')).toBe('Amarah belum penuh')
    terapkanPerintah(d, 'blue', { jenis: 'genderang' })
    expect(d.tim.blue.orc!.genderangSisa).toBe(0)
  })

  it('ditolak untuk faksi tanpa Genderang', () => {
    const d = duniaOrc()
    expect(pukulGenderang(d, 'red')).not.toBeNull()
  })

  it('Amarah penuh: 10 detik bonus, Amarah kembali 0, kejadian dipancarkan', () => {
    const d = duniaOrc()
    d.tim.blue.orc!.amarah = 100
    terapkanPerintah(d, 'blue', { jenis: 'genderang' })
    expect(d.tim.blue.orc!.genderangSisa).toBe(AMARAH.genderangDetik)
    expect(d.tim.blue.orc!.amarah).toBe(0)
    expect(d.kejadian).toContainEqual({ jenis: 'genderang', tim: 'blue' })
    expect(pengaliGenderang(d, 'blue')).toBe(1.25)
    expect(pengaliGenderang(d, 'red')).toBe(1)
  })

  it('Amarah tidak terisi selama Genderang berbunyi', () => {
    const d = duniaOrc()
    d.tim.blue.orc!.amarah = 100
    pukulGenderang(d, 'blue')
    lukaiUnit(d, buatUnit(d, 'red', 'warrior', 1500, 1500), 80, null, 'blue')
    expect(d.tim.blue.orc!.amarah).toBe(0)
  })

  it('bonus berakhir setelah 10 detik', () => {
    const d = duniaOrc()
    d.tim.blue.orc!.amarah = 100
    pukulGenderang(d, 'blue')
    jalankanOrc(d, 9.9)
    expect(pengaliGenderang(d, 'blue')).toBe(1.25)
    jalankanOrc(d, 0.2)
    expect(pengaliGenderang(d, 'blue')).toBe(1)
  })
})

describe('efek Genderang pada unit', () => {
  it('jeda serangan dibagi 1,25', () => {
    const d = duniaOrc()
    const u = buatUnit(d, 'blue', 'orcPrajurit', 1500, 1500)
    buatUnit(d, 'red', 'warrior', 1530, 1500)
    d.tim.blue.orc!.amarah = 100
    pukulGenderang(d, 'blue')
    langkahUnitTempur(d, u)
    expect(u.jedaTimer).toBeCloseTo(u.jeda / 1.25)
  })

  it('kecepatan gerak dikali 1,25, nilai tersimpan tidak berubah', () => {
    const geser = (genderang: boolean): number => {
      const d = duniaOrc()
      const u = buatUnit(d, 'blue', 'orcPrajurit', 1500, 1500)
      if (genderang) {
        d.tim.blue.orc!.amarah = 100
        pukulGenderang(d, 'blue')
      }
      const x0 = u.x
      const y0 = u.y
      langkahMenuju(d, u, u.x + 400, u.y)
      return Math.hypot(u.x - x0, u.y - y0)
    }
    const biasa = geser(false)
    const cepat = geser(true)
    expect(biasa).toBeGreaterThan(0)
    expect(cepat / biasa).toBeCloseTo(1.25)
  })
})
