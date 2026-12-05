// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { buatDunia } from '@hftf/sim'
import { Hud, hurufSumberKetiga } from '../src/hud.js'

// Spec faksi Mayat Hidup §7 — HUD khusus tim Mayat Hidup.

const buatHud = (): Hud => new Hud('', {
  pilihTab: vi.fn(), mulaiBangun: vi.fn(), latih: vi.fn(), bangkitkanHero: vi.fn(),
  pilihFilterUnit: vi.fn(), genderang: vi.fn(),
})

describe('HUD faksi Mayat Hidup', () => {
  it('kotak daging menjadi Jiwa hanya untuk tim Mayat Hidup', () => {
    const hud = buatHud()
    const d = buatDunia({ seed: 3, heroBlue: 'king', heroRed: 'mhRajaNisan' })
    hud.perbaruiSumberDaya(d, 'blue')
    expect(hud.akar.querySelector('.sumber.jiwa')).toBeNull()
    hud.perbaruiSumberDaya(d, 'red')
    const kotak = hud.akar.querySelector<HTMLElement>('.sumber.jiwa')!
    expect(kotak).not.toBeNull()
    expect(kotak.title).toContain('Jiwa')
    hud.perbaruiSumberDaya(d, 'blue')
    expect(hud.akar.querySelector('.sumber.jiwa')).toBeNull()
  })

  it('pita memakai nama KAUM NISAN', () => {
    const hud = buatHud()
    const d = buatDunia({ seed: 3, heroBlue: 'mhPenenunKabut', heroRed: 'king' })
    hud.perbaruiPita(d, 'blue', 'AI')
    expect(hud.akar.textContent).toContain('KAUM NISAN')
  })

  it('kartu Bangun memakai bangunan Mayat Hidup dan biaya Jiwa berhuruf j', () => {
    const hud = buatHud()
    const d = buatDunia({ seed: 3, heroBlue: 'mhPenarikLonceng', heroRed: 'king' })
    hud.perbaruiKisi(d, 'blue', null)
    const nama = [...hud.akar.querySelectorAll('#kisi-produksi .kartu')].map((k) => k.textContent ?? '')
    expect(nama.some((t) => t.includes('Makam Agung'))).toBe(true)
    expect(nama.some((t) => t.includes('Castle'))).toBe(false)
    expect(hurufSumberKetiga('mayat')).toBe('j')
    expect(hurufSumberKetiga('kerajaan')).toBe('d')
    expect(hurufSumberKetiga('orc')).toBe('d')
  })
})
