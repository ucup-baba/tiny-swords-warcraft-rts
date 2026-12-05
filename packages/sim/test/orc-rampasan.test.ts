import { describe, expect, it } from 'vitest'
import {
  GOBLIN, RAMPASAN, buatBangunan, buatDunia, buatUnit, hadiahCamp, langkahOrc,
  lukaiBangunan, lukaiUnit, peranGoblin, type Dunia,
} from '../src/index.js'

// Spec faksi Orc §4.1 — Rampasan.

const duniaOrc = (): Dunia => buatDunia({ seed: 5, heroBlue: 'orcKepalaSuku', heroRed: 'king' })
const TENGAH = { x: 1500, y: 1500 }

describe('rampasan dari kerusakan', () => {
  it('hanya tim Orc yang punya keadaan Orc', () => {
    const d = duniaOrc()
    expect(d.tim.blue.faksi).toBe('orc')
    expect(d.tim.blue.orc).not.toBeNull()
    expect(d.tim.red.faksi).toBe('kerajaan')
    expect(d.tim.red.orc).toBeNull()
    expect(d.tim.neutral.orc).toBeNull()
  })

  it('unit pemain musuh: 0,15 emas + 0,05 daging per kerusakan', () => {
    const d = duniaOrc()
    const t = buatUnit(d, 'red', 'warrior', TENGAH.x, TENGAH.y)
    lukaiUnit(d, t, 100, null, 'blue')
    expect(d.tim.blue.orc!.rampasan.gold).toBeCloseTo(15)
    expect(d.tim.blue.orc!.rampasan.daging).toBeCloseTo(5)
    expect(d.tim.blue.orc!.rampasan.x).toBe(TENGAH.x)
  })

  it('dibatasi HP target sebelum pukulan', () => {
    const d = duniaOrc()
    const t = buatUnit(d, 'red', 'warrior', TENGAH.x, TENGAH.y)
    t.hp = 30
    lukaiUnit(d, t, 100, null, 'blue')
    expect(d.tim.blue.orc!.rampasan.gold).toBeCloseTo(30 * RAMPASAN.unitGold)
  })

  it('bangunan pemain musuh: 0,30 emas per kerusakan yang benar-benar masuk', () => {
    const d = duniaOrc()
    const b = buatBangunan(d, 'red', 'house', TENGAH.x, TENGAH.y)
    const hp0 = b.hp
    lukaiBangunan(d, b, 100, 'blue')
    const masuk = hp0 - b.hp
    expect(masuk).toBeGreaterThan(0)
    expect(d.tim.blue.orc!.rampasan.gold).toBeCloseTo(masuk * RAMPASAN.bangunanGold)
    expect(d.tim.blue.orc!.rampasan.daging).toBe(0)
  })

  it('goblin netral: 0,10 emas per kerusakan', () => {
    const d = duniaOrc()
    const g = buatUnit(d, 'neutral', 'warrior', TENGAH.x, TENGAH.y)
    lukaiUnit(d, g, 50, null, 'blue')
    expect(d.tim.blue.orc!.rampasan.gold).toBeCloseTo(5)
    expect(d.tim.blue.orc!.rampasan.daging).toBe(0)
  })

  it('tim Kerajaan tidak mendapat rampasan', () => {
    const d = duniaOrc()
    const t = buatUnit(d, 'blue', 'orcPrajurit', TENGAH.x, TENGAH.y)
    const gold0 = d.tim.red.sumberDaya.gold
    lukaiUnit(d, t, 100, null, 'red')
    expect(d.tim.red.orc).toBeNull()
    expect(d.tim.red.sumberDaya.gold).toBe(gold0)
  })

  it('kerusakan dari sumber tanpa tim tidak memberi rampasan', () => {
    const d = duniaOrc()
    const t = buatUnit(d, 'red', 'warrior', TENGAH.x, TENGAH.y)
    lukaiUnit(d, t, 100, null)
    expect(d.tim.blue.orc!.rampasan.gold).toBe(0)
  })
})

describe('pembayaran rampasan', () => {
  it('bagian bulat dibayar tiap 60 tick, pecahan tetap ditampung', () => {
    const d = duniaOrc()
    const o = d.tim.blue.orc!
    o.rampasan.gold = 12.7
    o.rampasan.daging = 3.2
    const gold0 = d.tim.blue.sumberDaya.gold
    const daging0 = d.tim.blue.sumberDaya.daging

    d.tick = 30
    langkahOrc(d)
    expect(d.tim.blue.sumberDaya.gold).toBe(gold0)

    d.tick = RAMPASAN.periodeTick - 1
    langkahOrc(d)
    expect(d.tim.blue.sumberDaya.gold).toBe(gold0 + 12)
    expect(d.tim.blue.sumberDaya.daging).toBe(daging0 + 3)
    expect(o.rampasan.gold).toBeCloseTo(0.7)
    expect(o.rampasan.daging).toBeCloseTo(0.2)
    expect(o.rampasanGold).toBe(12)
    expect(o.rampasanDaging).toBe(3)
    expect(d.kejadian).toContainEqual(expect.objectContaining({ jenis: 'rampasan', tim: 'blue', gold: 12, daging: 3 }))
  })

  it('tidak ada kejadian kalau tampungan di bawah 1', () => {
    const d = duniaOrc()
    d.tim.blue.orc!.rampasan.gold = 0.5
    d.tick = RAMPASAN.periodeTick - 1
    langkahOrc(d)
    expect(d.kejadian.some((k) => k.jenis === 'rampasan')).toBe(false)
  })
})

describe('camp goblin', () => {
  it('hadiah gold goblin ×1,25 untuk Orc, utuh untuk Kerajaan', () => {
    const d = duniaOrc()
    expect(hadiahCamp(d, 'blue', 20)).toBe(25)
    expect(hadiahCamp(d, 'red', 20)).toBe(20)
  })

  it('membunuh goblin camp memberi gold ×1,25 langsung', () => {
    const d = duniaOrc()
    const g = d.unit.find((u) => u.campId !== null)
    expect(g, 'peta klasik2 punya camp goblin').toBeDefined()
    const gold0 = d.tim.blue.sumberDaya.gold
    const dasar = GOBLIN[peranGoblin(g!)].gold
    lukaiUnit(d, g!, 99999, null, 'blue')
    expect(d.tim.blue.sumberDaya.gold - gold0).toBe(Math.round(dasar * RAMPASAN.pengaliCamp))
  })
})
