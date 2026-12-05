// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { buatBangunan, buatDunia, segarkanDaya } from '@hftf/sim'
import { Hud, hurufSumberKetiga } from '../src/hud.js'

// Spec faksi Robot §7 — HUD khusus tim Robot.

const buatHud = (): Hud => new Hud('', {
  pilihTab: vi.fn(), mulaiBangun: vi.fn(), latih: vi.fn(), bangkitkanHero: vi.fn(),
  pilihFilterUnit: vi.fn(), genderang: vi.fn(),
})

describe('HUD faksi Robot', () => {
  it('kotak daging menjadi Energi hanya untuk tim Robot, dan berganti bersih dari Jiwa', () => {
    const hud = buatHud()
    const d = buatDunia({ seed: 3, heroBlue: 'mhRajaNisan', heroRed: 'rbKomandan' })
    hud.perbaruiSumberDaya(d, 'blue')
    expect(hud.akar.querySelector('.sumber.jiwa')).not.toBeNull()
    hud.perbaruiSumberDaya(d, 'red')
    const kotak = hud.akar.querySelector<HTMLElement>('.sumber.energi')!
    expect(kotak).not.toBeNull()
    expect(kotak.title).toContain('Energi')
    expect(hud.akar.querySelector('.sumber.jiwa')).toBeNull()
  })

  it('pita memakai nama PABRIK BAJA', () => {
    const hud = buatHud()
    const d = buatDunia({ seed: 3, heroBlue: 'rbPelebur', heroRed: 'king' })
    hud.perbaruiPita(d, 'blue', 'AI')
    expect(hud.akar.textContent).toContain('PABRIK BAJA')
  })

  it('kartu Bangun memakai bangunan Robot dan biaya Energi berhuruf e', () => {
    const hud = buatHud()
    const d = buatDunia({ seed: 3, heroBlue: 'rbPenyambung', heroRed: 'king' })
    hud.perbaruiKisi(d, 'blue', null)
    const nama = [...hud.akar.querySelectorAll('#kisi-produksi .kartu')].map((k) => k.textContent ?? '')
    expect(nama.some((t) => t.includes('Pembangkit'))).toBe(true)
    expect(nama.some((t) => t.includes('Castle'))).toBe(false)
    expect(hurufSumberKetiga('robot')).toBe('e')
  })

  it('bangunan tanpa daya diberi keterangan', () => {
    const hud = buatHud()
    const d = buatDunia({ seed: 3, heroBlue: 'rbKomandan', heroRed: 'king' })
    const lab = buatBangunan(d, 'blue', 'rbLab', 100, 100)
    lab.fase = 'aktif'
    segarkanDaya(d)
    hud.perbaruiSeleksi(d, 'blue', [], lab)
    expect(hud.akar.textContent).toContain('Tanpa daya')
  })
})
