#!/usr/bin/env node
// Menyalin sprite faksi Orc dari folder sprites-maker (di luar repo) ke
// custom_assets/Orc. Hanya PNG yang disalin; sumber .ase tetap di sprites-maker.
//
//   node scripts/salin-aset-orc.mjs [folder-sprites-maker]
//
// Bisa dijalankan ulang kapan pun sprite diperbarui. Setelahnya jalankan
// `python3 scripts/potret-orc.py` untuk membuat potret 64x64 hero Orc.

import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const AKAR = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SUMBER = resolve(process.argv[2] ?? join(AKAR, '..', 'sprites-maker'))
const TUJUAN = join(AKAR, 'custom_assets', 'Orc')

const WARNA_UNIT = ['Blue', 'Red', 'Yellow', 'Purple']
const WARNA_BANGUNAN = [...WARNA_UNIT, 'Black']
const UNIT = ['OrcWarrior', 'OrcBerserker', 'OrcHunter', 'OrcBoarRider', 'OrcShaman']
const HERO = ['OrcWarchief', 'OrcBlademaster', 'OrcArchShaman']
const BANGUNAN = ['Castle', 'House1', 'House2', 'House3', 'Barracks', 'Archery', 'Monastery', 'Tower', 'Altar']

let jumlah = 0
function salin(dari, ke) {
  if (!existsSync(dari)) throw new Error(`Sumber tidak ada: ${dari}`)
  mkdirSync(dirname(ke), { recursive: true })
  copyFileSync(dari, ke)
  jumlah++
}

for (const w of WARNA_BANGUNAN) {
  salin(join(SUMBER, 'orc_pawn', w, `OrcPawn_${w}_All.png`), join(TUJUAN, 'Pawn', `Kuli_${w}.png`))
  for (const b of BANGUNAN) {
    salin(join(SUMBER, 'orc_buildings', `${w} Buildings`, `${b}.png`), join(TUJUAN, 'Buildings', w, `${b}.png`))
  }
}
for (const w of WARNA_UNIT) {
  for (const u of UNIT) {
    salin(join(SUMBER, 'orcs', w, u, `${u}_${w}_All.png`), join(TUJUAN, 'Units', w, `${u}.png`))
  }
  for (const h of HERO) {
    salin(join(SUMBER, 'orc_heroes', w, h, `${h}_${w}_All.png`), join(TUJUAN, 'Heroes', w, `${h}.png`))
  }
}
for (const b of BANGUNAN) {
  salin(join(SUMBER, 'orc_buildings', 'Construction', `${b}_Construction.png`), join(TUJUAN, 'Buildings', 'Construction', `${b}.png`))
  salin(join(SUMBER, 'orc_buildings', 'Destroyed', `${b}_Destroyed.png`), join(TUJUAN, 'Buildings', 'Destroyed', `${b}.png`))
}

console.log(`✔ ${jumlah} berkas PNG Orc disalin ke ${TUJUAN}`)
