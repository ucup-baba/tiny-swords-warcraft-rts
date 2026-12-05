import { faksiDariHero } from '@hftf/shared'
import { describe, expect, it } from 'vitest'
import {
  BANGUNAN, FAKSI_DEF, JIWA, UNIT, buatBangunan, buatDunia, buatUnit, langkahBanyak, langkahMayat,
  langkahUnitTempur, lukaiUnit, pakaiSkill, terapkanPerintah, type Dunia,
} from '../src/index.js'

// Spec faksi Mayat Hidup §2–§5.

const duniaMayat = (): Dunia => buatDunia({ seed: 7, heroBlue: 'mhRajaNisan', heroRed: 'king' })
const JAUH = { x: 1500, y: 1500 }

/** Bangunan aktif Mayat Hidup di titik tertentu (tanpa menunggu konstruksi). */
function nisanAktif(d: Dunia, x: number, y: number) {
  const b = buatBangunan(d, 'blue', 'mhNisan', x, y)
  b.fase = 'aktif'
  b.hp = b.hpMaks
  return b
}

describe('data faksi Mayat Hidup', () => {
  it('terdaftar lengkap di FAKSI_DEF', () => {
    const f = FAKSI_DEF.mayat
    expect(f.mayat).toBe(true)
    expect(f.penjarah).toBe(false)
    expect(Object.values(f.bangunan).every((k) => k in BANGUNAN)).toBe(true)
    expect(f.unitReguler.every((k) => k in UNIT)).toBe(true)
    expect(f.hero).toHaveLength(3)
    expect(faksiDariHero('mhPenenunKabut')).toBe('mayat')
  })

  it('unit 8% lebih lambat dari padanan Kerajaan', () => {
    const pasangan = [['mhPenggali', 'pawn'], ['mhPrajurit', 'warrior'], ['mhPemanah', 'archer'],
      ['mhPengawal', 'lancer'], ['mhPendeta', 'monk']] as const
    for (const [mh, kr] of pasangan) {
      expect(UNIT[mh].kecepatan).toBe(Math.round(UNIT[kr].kecepatan * 0.92))
    }
  })

  it('hanya Prajurit Tulang dan Pengawal Makam yang bisa bangkit', () => {
    const bangkit = FAKSI_DEF.mayat.unitReguler.filter((k) => UNIT[k].bangkit)
    expect(bangkit.sort()).toEqual(['mhPengawal', 'mhPrajurit'])
  })

  it('tim Mayat Hidup punya keadaan mayat, faksi lain null', () => {
    const d = duniaMayat()
    expect(d.tim.blue.faksi).toBe('mayat')
    expect(d.tim.blue.mayat).not.toBeNull()
    expect(d.tim.red.mayat).toBeNull()
    expect(d.tim.neutral.mayat).toBeNull()
  })
})

describe('Jiwa', () => {
  it('kematian dalam radius bangunan aktif memberi 6 × pop', () => {
    const d = duniaMayat()
    nisanAktif(d, JAUH.x, JAUH.y)
    const jiwa0 = d.tim.blue.sumberDaya.daging
    const musuh = buatUnit(d, 'red', 'lancer', JAUH.x + 200, JAUH.y)
    lukaiUnit(d, musuh, 9999, null, 'blue')
    expect(d.tim.blue.sumberDaya.daging - jiwa0).toBe(JIWA.perPop * UNIT.lancer.pop)
    expect(d.kejadian.some((k) => k.jenis === 'jiwa' && k.tim === 'blue')).toBe(true)
  })

  it('kematian di luar radius tidak memberi Jiwa', () => {
    const d = duniaMayat()
    nisanAktif(d, JAUH.x, JAUH.y)
    const jiwa0 = d.tim.blue.sumberDaya.daging
    const musuh = buatUnit(d, 'red', 'warrior', JAUH.x + JIWA.radius + 50, JAUH.y)
    lukaiUnit(d, musuh, 9999, null, 'blue')
    expect(d.tim.blue.sumberDaya.daging).toBe(jiwa0)
  })

  it('kematian unit sendiri dan goblin juga memberi Jiwa', () => {
    const d = duniaMayat()
    nisanAktif(d, JAUH.x, JAUH.y)
    const jiwa0 = d.tim.blue.sumberDaya.daging
    lukaiUnit(d, buatUnit(d, 'blue', 'mhPemanah', JAUH.x, JAUH.y + 50), 9999, null, 'red')
    lukaiUnit(d, buatUnit(d, 'neutral', 'warrior', JAUH.x, JAUH.y - 50), 9999, null, 'red')
    expect(d.tim.blue.sumberDaya.daging - jiwa0).toBe(JIWA.perPop + JIWA.goblin)
  })

  it('pusat aktif mengalirkan +1 Jiwa per JIWA.periodeTick', () => {
    const d = duniaMayat()
    const pusat = d.bangunan.filter((b) => b.tim === 'blue' && b.jenis === 'mhMakam' && b.fase === 'aktif').length
    expect(pusat).toBeGreaterThan(0)
    const jiwa0 = d.tim.blue.sumberDaya.daging
    for (let i = 0; i < JIWA.periodeTick; i++) {
      d.tick++
      langkahMayat(d)
    }
    expect(d.tim.blue.sumberDaya.daging - jiwa0).toBe(pusat)
  })

  it('unit Mayat Hidup tetap menjatuhkan daging untuk dipungut lawan', () => {
    // Ekonomi daging lawan bergantung pada daging jatuh; tanpanya Kerajaan
    // kelaparan melawan Mayat Hidup (uji seimbang 2026-12-05).
    const d = duniaMayat()
    lukaiUnit(d, buatUnit(d, 'blue', 'mhPemanah', JAUH.x, JAUH.y), 9999, null, 'red')
    expect(d.daging).toHaveLength(1)
  })

  it('Penggali Kubur yang diperintah ke domba tidak memanen', () => {
    const d = duniaMayat()
    const penggali = d.unit.find((u) => u.tim === 'blue' && u.peran === 'mhPenggali')!
    const domba = d.domba[0]!
    terapkanPerintah(d, 'blue', { jenis: 'kumpul', ids: [penggali.id], targetId: domba.id })
    langkahBanyak(d, 5)
    expect(penggali.tugas).not.toBe('gembala')
    expect(penggali.bawaanJenis).not.toBe('daging')
  })
})

describe('Bangkit sekali', () => {
  it('Prajurit Tulang bangkit setelah jedaTick dengan porsiHp HP, lalu tidak lagi', () => {
    const d = duniaMayat()
    const p = buatUnit(d, 'blue', 'mhPrajurit', JAUH.x, JAUH.y)
    lukaiUnit(d, p, 9999, null, 'red')
    expect(d.unit.includes(p)).toBe(false)
    expect(d.tim.blue.mayat!.antreBangkit).toHaveLength(1)

    for (let i = 0; i < UNIT.mhPrajurit.bangkit!.jedaTick - 1; i++) langkahMayat(d)
    expect(d.unit.some((u) => u.peran === 'mhPrajurit' && u.tim === 'blue')).toBe(false)
    langkahMayat(d)
    const baru = d.unit.find((u) => u.peran === 'mhPrajurit' && u.tim === 'blue')!
    expect(baru).toBeDefined()
    expect(baru.hp).toBe(Math.round(UNIT.mhPrajurit.hp * UNIT.mhPrajurit.bangkit!.porsiHp))
    expect(baru.sudahBangkit).toBe(true)
    expect(baru.x).toBe(JAUH.x)
    expect(d.kejadian.some((k) => k.jenis === 'bangkit')).toBe(true)

    lukaiUnit(d, baru, 9999, null, 'red')
    expect(d.tim.blue.mayat!.antreBangkit).toHaveLength(0)
  })

  it('Pemanah Tulang tidak bangkit', () => {
    const d = duniaMayat()
    lukaiUnit(d, buatUnit(d, 'blue', 'mhPemanah', JAUH.x, JAUH.y), 9999, null, 'red')
    expect(d.tim.blue.mayat!.antreBangkit).toHaveLength(0)
  })

  it('statistik gugur dihitung di kematian pertama', () => {
    const d = duniaMayat()
    const g0 = d.tim.blue.statistik.gugur
    lukaiUnit(d, buatUnit(d, 'blue', 'mhPengawal', JAUH.x, JAUH.y), 9999, null, 'red')
    expect(d.tim.blue.statistik.gugur).toBe(g0 + 1)
  })
})

describe('penyembuhan dan sedot hidup', () => {
  it('Monk Kerajaan tidak menyembuhkan sekutu Mayat Hidup', () => {
    const d = buatDunia({ seed: 3, heroBlue: 'mhRajaNisan', heroRed: 'king' })
    d.aliansi.red = d.aliansi.blue
    const monk = buatUnit(d, 'red', 'monk', JAUH.x, JAUH.y)
    const tulang = buatUnit(d, 'blue', 'mhPrajurit', JAUH.x + 60, JAUH.y)
    tulang.hp = 50
    for (let i = 0; i < 300; i++) langkahUnitTempur(d, monk)
    expect(tulang.hp).toBe(50)
  })

  it('Pendeta Ratap memulihkan kawan Mayat Hidup terparah saat menembak', () => {
    const d = duniaMayat()
    const pendeta = buatUnit(d, 'blue', 'mhPendeta', JAUH.x, JAUH.y)
    const kawan = buatUnit(d, 'blue', 'mhPrajurit', JAUH.x + 80, JAUH.y)
    kawan.hp = 40
    buatUnit(d, 'red', 'warrior', JAUH.x + 150, JAUH.y)
    for (let i = 0; i < 5 && kawan.hp === 40; i++) langkahUnitTempur(d, pendeta)
    expect(kawan.hp).toBeCloseTo(40 + UNIT.mhPendeta.dmg * 0.5)
  })

  it('Lonceng Duka memulihkan Mayat Hidup dan menambah 20 Jiwa', () => {
    const d = buatDunia({ seed: 4, heroBlue: 'mhPenarikLonceng', heroRed: 'king' })
    const gorm = buatUnit(d, 'blue', 'mhPenarikLonceng', JAUH.x, JAUH.y)
    const kawan = buatUnit(d, 'blue', 'mhPemanah', JAUH.x + 50, JAUH.y)
    kawan.hp = 30
    const jiwa0 = d.tim.blue.sumberDaya.daging
    expect(pakaiSkill(d, gorm)).toBeNull()
    expect(kawan.hp).toBe(Math.min(30 + 60, kawan.hpMaks))
    expect(d.tim.blue.sumberDaya.daging - jiwa0).toBe(20)
  })

  it('Royal Blessing Kerajaan melewati unit Mayat Hidup', () => {
    const d = buatDunia({ seed: 4, heroBlue: 'mhRajaNisan', heroRed: 'king' })
    const raja = buatUnit(d, 'blue', 'king', JAUH.x, JAUH.y)
    const tulang = buatUnit(d, 'blue', 'mhPrajurit', JAUH.x + 40, JAUH.y)
    tulang.hp = 30
    pakaiSkill(d, raja)
    expect(tulang.hp).toBe(30)
  })
})
