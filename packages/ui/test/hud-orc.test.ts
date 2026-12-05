// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { buatDunia, buatUnit } from '@hftf/sim'
import { Hud, kunciFilter } from '../src/hud.js'

// Spec faksi Orc §5.3 — HUD khusus tim Orc.

const buatHud = () => {
  const aksi = {
    pilihTab: vi.fn(), mulaiBangun: vi.fn(), latih: vi.fn(), bangkitkanHero: vi.fn(),
    pilihFilterUnit: vi.fn(), genderang: vi.fn(),
  }
  return { hud: new Hud('', aksi), aksi }
}
const panel = (hud: Hud): HTMLElement => hud.akar.querySelector<HTMLElement>('#panel-orc')!
const tombol = (hud: Hud): HTMLButtonElement => hud.akar.querySelector<HTMLButtonElement>('.tombol-genderang')!

describe('HUD faksi Orc', () => {
  it('panel Amarah tersembunyi untuk Kerajaan dan tampil untuk Orc', () => {
    const { hud } = buatHud()
    const d = buatDunia({ seed: 3, heroBlue: 'king', heroRed: 'orcKepalaSuku' })
    hud.perbaruiSumberDaya(d, 'blue')
    expect(panel(hud).style.display).toBe('none')
    hud.perbaruiSumberDaya(d, 'red')
    expect(panel(hud).style.display).toBe('')
    expect(panel(hud).textContent).toContain('Amarah 0')
  })

  it('tombol Genderang siap saat Amarah penuh dan memanggil aksi', () => {
    const { hud, aksi } = buatHud()
    const d = buatDunia({ seed: 3, heroBlue: 'orcBilahAngin', heroRed: 'king' })
    hud.perbaruiSumberDaya(d, 'blue')
    expect(tombol(hud).classList.contains('siap')).toBe(false)
    d.tim.blue.orc!.amarah = 100
    hud.perbaruiSumberDaya(d, 'blue')
    expect(tombol(hud).classList.contains('siap')).toBe(true)
    tombol(hud).click()
    expect(aksi.genderang).toHaveBeenCalledOnce()
    d.tim.blue.orc!.amarah = 0
    d.tim.blue.orc!.genderangSisa = 7.2
    hud.perbaruiSumberDaya(d, 'blue')
    expect(tombol(hud).textContent).toBe('Berbunyi 8')
  })

  it('kartu Bangun memakai bangunan Orc, kartu Pasukan menampilkan Kuli n/maks', () => {
    const { hud } = buatHud()
    const d = buatDunia({ seed: 3, heroBlue: 'orcKepalaSuku', heroRed: 'king' })
    hud.perbaruiKisi(d, 'blue', null)
    const nama = [...hud.akar.querySelectorAll('#kisi-produksi .kartu')].map((k) => k.textContent ?? '')
    expect(nama.some((t) => t.includes('Benteng Suku'))).toBe(true)
    expect(nama.some((t) => t.includes('Castle'))).toBe(false)
    hud.akar.querySelector<HTMLButtonElement>('[data-tab="pasukan"]')!.click()
    hud.perbaruiKisi(d, 'blue', null)
    const teks = hud.akar.querySelector('#kisi-produksi')!.textContent ?? ''
    expect(teks).toMatch(/Kuli \d+\/8/)
  })

  it('kelompok filter unit Orc memakai kunci yang sama dengan Kerajaan', () => {
    const d = buatDunia({ seed: 3, heroBlue: 'orcKepalaSuku', heroRed: 'king' })
    const u = (p: Parameters<typeof buatUnit>[2]) => kunciFilter(buatUnit(d, 'blue', p, 100, 100))
    expect(u('orcKuli')).toBe('pawn')
    expect(u('orcPrajurit')).toBe('warrior')
    expect(u('orcPengamuk')).toBe('warrior')
    expect(u('orcPemburu')).toBe('archer')
    expect(u('orcBabi')).toBe('lancer')
    expect(u('orcDukun')).toBe('monk')
    expect(u('mage')).toBe('mage')
    expect(u('monk')).toBe('monk')
  })
})
