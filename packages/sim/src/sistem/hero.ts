import { adalahPeranHero, adalahUnitMayat } from '../definisi/faksi.js'
import { SKILL, type PeranHero } from '../definisi/unit.js'
import type { Dunia, Unit } from '../tipe.js'
import { bermusuhan, jarak, sekutu } from '../util.js'
import { dorong } from './gerak.js'
import { bisaDisembuhkanOleh, isiJiwaSkill } from './mayat.js'
import { tambahAmarah } from './orc.js'
import { lukaiUnit, sembuhkan } from './tempur.js'

export const adalahHero = (peran: Unit['peran']): peran is PeranHero => adalahPeranHero(peran)

/**
 * Mengaktifkan skill [Q] hero (PRD §4B). Mengembalikan alasan gagal, atau null
 * kalau berhasil.
 */
export function pakaiSkill(dunia: Dunia, u: Unit): string | null {
  if (!u.hero || !adalahHero(u.peran)) return 'Bukan hero'
  if (u.skillJeda > 0) return 'Skill belum siap'

  const def = SKILL[u.peran]
  u.skillJeda = def.jeda
  u.aksi = 'serang'
  u.tikAksi = 0.55

  if (def.menyembuhkan) {
    // Royal Blessing: menyembuhkan semua sekutu di sekitar, termasuk diri sendiri.
    for (const s of dunia.unit) {
      if (!sekutu(s.tim, u.tim, dunia)) continue
      if (jarak(u.x, u.y, s.x, s.y) > def.radius) continue
      // Mayat Hidup hanya dipulihkan efek Mayat Hidup; Lonceng Duka hanya memulihkan Mayat Hidup.
      if (!bisaDisembuhkanOleh(s, u)) continue
      if (def.hanyaMayat && !adalahUnitMayat(s)) continue
      sembuhkan(s, def.nilai, dunia)
    }
    if (def.isiAmarah) tambahAmarah(dunia, u.tim, def.isiAmarah)
    if (def.isiJiwa) isiJiwaSkill(dunia, u, def.isiJiwa)
  } else {
    // Iterasi mundur: lukaiUnit bisa menghapus unit dari array.
    for (let i = dunia.unit.length - 1; i >= 0; i--) {
      const t = dunia.unit[i]
      if (!t || !bermusuhan(t.tim, u.tim, dunia)) continue
      if (jarak(u.x, u.y, t.x, t.y) > def.radius) continue
      if (def.dorongan) dorong(t, u.x, u.y, def.dorongan, dunia)
      // Skill memakai tipe 'sihir': netral terhadap baju ringan maupun berat.
      // Memakai tipe serangan dasar hero membuat Titan Cleave kena pengali
      // 0,8 melawan pasukan berbaju berat, sementara Royal Blessing yang
      // menyembuhkan tidak terkena pengali apa pun — ketimpangan itu membuat
      // Raja Aldric menang 77% melawan Torin.
      lukaiUnit(dunia, t, def.nilai, u, undefined, 'sihir')
    }
  }

  dunia.kejadian.push({
    jenis: 'skillHero', id: u.id, tim: u.tim, peran: u.peran,
    x: u.x, y: u.y, radius: def.radius,
  })
  return null
}
