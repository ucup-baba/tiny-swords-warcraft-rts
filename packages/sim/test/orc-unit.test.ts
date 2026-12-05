import { describe, expect, it } from 'vitest'
import {
  BANGUNAN, SKILL, UNIT, antreLatih, buatBangunan, buatDunia, buatUnit, hitungBatasUnit,
  langkahUnitTempur, lukaiUnit, mulaiRevive, mulaiRiset, pakaiSkill, pengali, risetDi,
  terapkanPerintah, type Dunia,
} from '../src/index.js'

// Spec faksi Orc §3 — unit, hero, bangunan, riset.

const duniaOrc = (hero: 'orcKepalaSuku' | 'orcBilahAngin' | 'orcPenenunPetir' = 'orcKepalaSuku'): Dunia =>
  buatDunia({ seed: 5, heroBlue: hero, heroRed: 'king' })

const kaya = (d: Dunia): void => {
  d.tim.blue.sumberDaya = { gold: 99999, kayu: 99999, daging: 99999 }
}

describe('awal match Orc', () => {
  it('mulai dengan Benteng Suku, Pondok, dan Kuli', () => {
    const d = duniaOrc()
    const jenis = d.bangunan.filter((b) => b.tim === 'blue').map((b) => b.jenis)
    expect(jenis).toContain('orcBenteng')
    expect(jenis).toContain('orcPondok')
    expect(jenis).not.toContain('castle')
    const pekerja = d.unit.filter((u) => u.tim === 'blue' && !u.hero)
    expect(pekerja.length).toBeGreaterThan(0)
    expect(pekerja.every((u) => u.peran === 'orcKuli')).toBe(true)
  })
})

describe('batas Kuli', () => {
  it('maksimal 8 Kuli per Benteng Suku aktif, termasuk antrean', () => {
    const d = duniaOrc()
    kaya(d)
    const benteng = d.bangunan.find((b) => b.tim === 'blue' && b.jenis === 'orcBenteng')!
    const awal = hitungBatasUnit(d, 'blue', 'orcKuli')!
    expect(awal.maks).toBe(8)
    let berhasil = 0
    let alasan: string | null = null
    for (let i = 0; i < 5; i++) {
      alasan = antreLatih(d, benteng, 'orcKuli')
      if (alasan) break
      berhasil++
    }
    expect(berhasil).toBe(8 - awal.jumlah)
    expect(alasan).toBe('Batas Kuli tercapai')
  })

  it('Benteng kedua menaikkan batas menjadi 16', () => {
    const d = duniaOrc()
    buatBangunan(d, 'blue', 'orcBenteng', 1200, 1200)
    expect(hitungBatasUnit(d, 'blue', 'orcKuli')!.maks).toBe(16)
  })

  it('Pawn Kerajaan tidak berbatas', () => {
    const d = duniaOrc()
    expect(hitungBatasUnit(d, 'red', 'pawn')).toBeNull()
  })
})

describe('sifat unit', () => {
  const pukulan = (peran: 'orcPengamuk', porsiHp: number): number => {
    const d = duniaOrc()
    const u = buatUnit(d, 'blue', peran, 1500, 1500)
    u.hp = u.hpMaks * porsiHp
    const t = buatUnit(d, 'red', 'warrior', 1530, 1500)
    t.hp = t.hpMaks = 99999
    langkahUnitTempur(d, u)
    return 99999 - t.hp
  }

  it('Pengamuk: DMG +50% saat HP di bawah 40%', () => {
    const penuh = pukulan('orcPengamuk', 1)
    const sekarat = pukulan('orcPengamuk', 0.3)
    expect(penuh).toBeGreaterThan(0)
    expect(sekarat / penuh).toBeCloseTo(1.5)
  })

  it('Penunggang Babi: DMG ke bangunan ×2', () => {
    const d = duniaOrc()
    const u = buatUnit(d, 'blue', 'orcBabi', 1500, 1500)
    const b = buatBangunan(d, 'red', 'house', 1560, 1500)
    const hp0 = b.hp
    langkahUnitTempur(d, u)
    const harap = UNIT.orcBabi.dmg * 2 * pengali('tusuk', 'bangunan')
    expect(hp0 - b.hp).toBeCloseTo(harap)
  })
})

describe('skill hero Orc', () => {
  it('Pusaran Bilah melukai dan mendorong musuh di sekitar', () => {
    const d = duniaOrc('orcBilahAngin')
    const hero = d.unit.find((u) => u.tim === 'blue' && u.hero)!
    const t = buatUnit(d, 'red', 'warrior', hero.x + 60, hero.y)
    t.hp = t.hpMaks = 9999
    const x0 = t.x
    expect(pakaiSkill(d, hero)).toBeNull()
    expect(t.hp).toBeLessThan(9999)
    expect(t.x).toBeGreaterThan(x0)
    expect(SKILL.orcBilahAngin.radius).toBe(140)
  })

  it('Badai Petir melukai musuh dalam radius 180', () => {
    const d = duniaOrc('orcPenenunPetir')
    const hero = d.unit.find((u) => u.tim === 'blue' && u.hero)!
    const dekat = buatUnit(d, 'red', 'warrior', hero.x + 170, hero.y)
    const jauh = buatUnit(d, 'red', 'warrior', hero.x + 260, hero.y)
    const hpDekat = dekat.hp
    const hpJauh = jauh.hp
    pakaiSkill(d, hero)
    expect(dekat.hp).toBeLessThan(hpDekat)
    expect(jauh.hp).toBe(hpJauh)
  })

  it('Raungan Perang menyembuhkan sekutu', () => {
    const d = duniaOrc()
    const hero = d.unit.find((u) => u.tim === 'blue' && u.hero)!
    const s = buatUnit(d, 'blue', 'orcPrajurit', hero.x + 50, hero.y)
    s.hp = 50
    pakaiSkill(d, hero)
    expect(s.hp).toBe(50 + SKILL.orcKepalaSuku.nilai)
  })
})

describe('Altar Leluhur & riset', () => {
  it('hero Orc dibangkitkan di Altar Leluhur', () => {
    const d = duniaOrc()
    kaya(d)
    const hero = d.unit.find((u) => u.tim === 'blue' && u.hero)!
    lukaiUnit(d, hero, 99999, null, 'red')
    expect(d.tim.blue.heroGugur?.peran).toBe('orcKepalaSuku')
    const altar = buatBangunan(d, 'blue', 'orcAltar', 1200, 1200)
    expect(mulaiRevive(d, altar)).toBeNull()
  })

  it('riset hanya tersedia di bangunan faksinya sendiri', () => {
    expect(risetDi('orcBarak')).toEqual(['orcKapakBergerigi', 'orcKulitTebal'])
    for (const r of risetDi('barracks')) expect(r.startsWith('orc')).toBe(false)
    const d = duniaOrc()
    kaya(d)
    const barak = buatBangunan(d, 'blue', 'orcBarak', 1200, 1200)
    expect(mulaiRiset(d, barak, 'orcKapakBergerigi')).toBeNull()
    expect(mulaiRiset(d, barak, 'baju' as never)).not.toBeNull()
  })

  it('Orc tidak bisa mendirikan bangunan Kerajaan', () => {
    const d = duniaOrc()
    kaya(d)
    const n = d.bangunan.length
    const kuli = d.unit.find((u) => u.tim === 'blue' && u.peran === 'orcKuli')!
    terapkanPerintah(d, 'blue', { jenis: 'bangun', ids: [kuli.id], bangunan: 'house', x: kuli.x + 200, y: kuli.y })
    expect(d.bangunan.length).toBe(n)
    expect(BANGUNAN.house.faksi).toBe('kerajaan')
  })
})
