import { faksiDariHero } from '@hftf/shared'
import { describe, expect, it } from 'vitest'
import {
  BANGUNAN, DAYA, ENERGI, FAKSI_DEF, SKILL, UNIT, antreLatih, bisaDisembuhkanOleh, bisaMemanenDaging, buatBangunan,
  buatDunia, buatUnit, hitungBatasUnit, langkahBanyak, langkahBangunan, langkahRobot, langkahUnitTempur, lukaiUnit,
  pakaiSkill, segarkanDaya, terapkanPerintah, type Bangunan, type Dunia,
} from '../src/index.js'

// Spec faksi Robot §2–§5.

const duniaRobot = (): Dunia => buatDunia({ seed: 7, heroBlue: 'rbKomandan', heroRed: 'king' })
const JAUH = { x: 1500, y: 1500 }

/** Bangunan aktif Robot di titik tertentu (tanpa menunggu konstruksi). */
function aktif(d: Dunia, jenis: Bangunan['jenis'], x: number, y: number): Bangunan {
  const b = buatBangunan(d, 'blue', jenis, x, y)
  b.fase = 'aktif'
  b.hp = b.hpMaks
  b.sisaBangun = 0
  return b
}

describe('data faksi Robot', () => {
  it('terdaftar lengkap di FAKSI_DEF', () => {
    const f = FAKSI_DEF.robot
    expect(f.jaringanDaya).toBe(true)
    expect(f.tanpaDaging).toBe(true)
    expect(f.sembuhSendiri).toBe(true)
    expect(f.mayat).toBe(false)
    expect(f.penjarah).toBe(false)
    expect(Object.values(f.bangunan).every((k) => BANGUNAN[k].faksi === 'robot')).toBe(true)
    expect(f.unitReguler.every((k) => UNIT[k].faksi === 'robot')).toBe(true)
    expect(f.hero).toHaveLength(3)
    expect(faksiDariHero('rbPenyambung')).toBe('robot')
  })

  it('unit 10% lebih tangguh dan 6% lebih lambat dari padanan Kerajaan', () => {
    const pasangan = [['rbRakit', 'pawn'], ['rbPenjaga', 'warrior'], ['rbPenembak', 'archer'],
      ['rbPendobrak', 'lancer'], ['rbTeknisi', 'monk']] as const
    for (const [rb, kr] of pasangan) {
      expect(UNIT[rb].kecepatan).toBe(Math.round(UNIT[kr].kecepatan * 0.94))
      expect(UNIT[rb].hp).toBe(Math.round(UNIT[kr].hp * 1.1))
    }
  })

  it('tim Robot tidak punya blok keadaan baru', () => {
    const d = duniaRobot()
    expect(d.tim.blue.faksi).toBe('robot')
    expect(d.tim.blue.mayat).toBeNull()
    expect(d.tim.blue.orc).toBeNull()
  })

  it('Unit Rakit dibatasi per Inti dan tidak memanen daging', () => {
    const d = duniaRobot()
    expect(hitungBatasUnit(d, 'blue', 'rbRakit').maks).toBe(UNIT.rbRakit.batasPerPusat)
    const rakit = d.unit.find((u) => u.tim === 'blue' && u.peran === 'rbRakit')!
    expect(bisaMemanenDaging(rakit)).toBe(false)
    terapkanPerintah(d, 'blue', { jenis: 'kumpul', ids: [rakit.id], targetId: d.domba[0]!.id })
    langkahBanyak(d, 5)
    expect(rakit.tugas).not.toBe('gembala')
  })

  it('unit Robot yang hancur tetap menjatuhkan rongsokan (daging) untuk lawan', () => {
    const d = duniaRobot()
    lukaiUnit(d, buatUnit(d, 'blue', 'rbPenjaga', JAUH.x, JAUH.y), 9999, null, 'red')
    expect(d.daging).toHaveLength(1)
  })
})

describe('Energi', () => {
  it('Inti dan tiap Pembangkit aktif memberi +1 per periode', () => {
    const d = duniaRobot()
    aktif(d, 'rbPembangkit', JAUH.x, JAUH.y)
    aktif(d, 'rbPembangkit', JAUH.x + 200, JAUH.y)
    const konstruksi = buatBangunan(d, 'blue', 'rbPembangkit', JAUH.x, JAUH.y + 300)
    konstruksi.fase = 'konstruksi'
    // Basis awal: Inti + satu Pembangkit.
    const awal = d.bangunan.filter((b) => b.tim === 'blue' && b.fase === 'aktif' && b.id !== konstruksi.id).length - 2
    expect(awal).toBe(2)
    const e0 = d.tim.blue.sumberDaya.daging
    const k0 = d.tim.red.sumberDaya.daging
    for (let i = 0; i < ENERGI.periodeTick; i++) {
      d.tick++
      langkahRobot(d)
    }
    expect(d.tim.blue.sumberDaya.daging - e0).toBe(awal + 2)
    expect(d.tim.red.sumberDaya.daging).toBe(k0)
  })
})

describe('jaringan daya', () => {
  it('bangunan produksi di luar 400 px dari sumber daya kehilangan daya', () => {
    const d = duniaRobot()
    const dalam = aktif(d, 'rbBengkel', JAUH.x, JAUH.y)
    aktif(d, 'rbPembangkit', JAUH.x + DAYA.radius - 10, JAUH.y)
    const luar = aktif(d, 'rbGudang', JAUH.x + 2 * DAYA.radius + 100, JAUH.y)
    segarkanDaya(d)
    expect(dalam.tanpaDaya).toBeUndefined()
    expect(luar.tanpaDaya).toBe(true)
  })

  it('Pembangkit dan Inti sendiri tidak pernah tanpa daya; bangunan faksi lain tidak disentuh', () => {
    const d = duniaRobot()
    const pb = aktif(d, 'rbPembangkit', JAUH.x, JAUH.y)
    const barak = buatBangunan(d, 'red', 'barracks', JAUH.x + 2000, JAUH.y)
    barak.fase = 'aktif'
    segarkanDaya(d)
    expect(pb.tanpaDaya).toBeUndefined()
    expect(barak.tanpaDaya).toBeUndefined()
    expect(d.bangunan.some((b) => b.tim !== 'blue' && b.tanpaDaya)).toBe(false)
  })

  it('antrean latih berhenti tanpa daya dan lanjut saat daya kembali', () => {
    const d = duniaRobot()
    const bengkel = aktif(d, 'rbBengkel', JAUH.x, JAUH.y)
    d.tim.blue.sumberDaya.gold = 999
    d.tim.blue.sumberDaya.kayu = 999
    d.tim.blue.sumberDaya.daging = 999
    expect(antreLatih(d, bengkel, 'rbPenjaga')).toBeNull()
    segarkanDaya(d)
    expect(bengkel.tanpaDaya).toBe(true)
    const sisa0 = bengkel.antrean[0]!.sisaDetik
    for (let i = 0; i < 120; i++) langkahBangunan(d, bengkel)
    expect(bengkel.antrean[0]!.sisaDetik).toBe(sisa0)

    aktif(d, 'rbPembangkit', JAUH.x + 150, JAUH.y)
    segarkanDaya(d)
    expect(bengkel.tanpaDaya).toBeUndefined()
    for (let i = 0; i < 60 * UNIT.rbPenjaga.waktuLatih + 5; i++) langkahBangunan(d, bengkel)
    expect(bengkel.antrean).toHaveLength(0)
    expect(d.unit.some((u) => u.tim === 'blue' && u.peran === 'rbPenjaga')).toBe(true)
  })

  it('Menara Tesla tanpa daya tidak menembak', () => {
    const d = duniaRobot()
    const menara = aktif(d, 'rbMenara', JAUH.x, JAUH.y)
    const musuh = buatUnit(d, 'red', 'warrior', JAUH.x + 100, JAUH.y)
    segarkanDaya(d)
    expect(menara.tanpaDaya).toBe(true)
    for (let i = 0; i < 300; i++) langkahBangunan(d, menara)
    expect(d.proyektil).toHaveLength(0)
    expect(musuh.hp).toBe(musuh.hpMaks)

    aktif(d, 'rbPembangkit', JAUH.x - 150, JAUH.y)
    segarkanDaya(d)
    for (let i = 0; i < 120; i++) langkahBangunan(d, menara)
    expect(d.proyektil.length).toBeGreaterThan(0)
  })

  it('langkahRobot menyegarkan daya tiap periode', () => {
    const d = duniaRobot()
    const gudang = aktif(d, 'rbGudang', JAUH.x, JAUH.y)
    d.tick = DAYA.periodeTick
    langkahRobot(d)
    expect(gudang.tanpaDaya).toBe(true)
  })
})

describe('perbaikan', () => {
  it('Teknisi hanya memperbaiki unit Robot', () => {
    const d = buatDunia({ seed: 3, heroBlue: 'rbKomandan', heroRed: 'king' })
    d.aliansi.red = d.aliansi.blue
    const teknisi = buatUnit(d, 'blue', 'rbTeknisi', JAUH.x, JAUH.y)
    const prajurit = buatUnit(d, 'red', 'warrior', JAUH.x + 60, JAUH.y)
    prajurit.hp = 50
    for (let i = 0; i < 300; i++) langkahUnitTempur(d, teknisi)
    expect(prajurit.hp).toBe(50)

    const penjaga = buatUnit(d, 'blue', 'rbPenjaga', JAUH.x - 60, JAUH.y)
    penjaga.hp = 50
    for (let i = 0; i < 300; i++) langkahUnitTempur(d, teknisi)
    expect(penjaga.hp).toBeGreaterThan(50)
  })

  it('Monk Kerajaan dan Pendeta Mayat Hidup tidak memperbaiki Robot', () => {
    const d = duniaRobot()
    const robot = buatUnit(d, 'blue', 'rbPenjaga', JAUH.x, JAUH.y)
    expect(bisaDisembuhkanOleh(robot, buatUnit(d, 'blue', 'monk', JAUH.x, JAUH.y))).toBe(false)
    expect(bisaDisembuhkanOleh(robot, buatUnit(d, 'blue', 'mhPendeta', JAUH.x, JAUH.y))).toBe(false)
    expect(bisaDisembuhkanOleh(robot, buatUnit(d, 'blue', 'rbTeknisi', JAUH.x, JAUH.y))).toBe(true)
  })

  it('Lonjakan Daya memperbaiki unit Robot saja dan menambah Energi', () => {
    const d = buatDunia({ seed: 4, heroBlue: 'rbKomandan', heroRed: 'king' })
    d.aliansi.red = d.aliansi.blue
    const kordo = buatUnit(d, 'blue', 'rbKomandan', JAUH.x, JAUH.y)
    const robot = buatUnit(d, 'blue', 'rbPenembak', JAUH.x + 50, JAUH.y)
    const manusia = buatUnit(d, 'red', 'archer', JAUH.x - 50, JAUH.y)
    robot.hp = 30
    manusia.hp = 30
    const e0 = d.tim.blue.sumberDaya.daging
    expect(pakaiSkill(d, kordo)).toBeNull()
    expect(robot.hp).toBe(Math.min(30 + SKILL.rbKomandan.nilai, robot.hpMaks))
    expect(manusia.hp).toBe(30)
    expect(d.tim.blue.sumberDaya.daging - e0).toBe(SKILL.rbKomandan.isiSumber3)
  })
})
