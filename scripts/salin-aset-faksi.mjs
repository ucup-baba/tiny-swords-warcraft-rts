#!/usr/bin/env node
// Menyalin sheet faksi cermin yang LOLOS pemeriksa gaya dari sprites-maker (di
// luar repo) ke custom_assets/<Folder>, lalu menulis ulang
// packages/aset/src/<faksi>-siap.ts (spec Mayat Hidup §6, spec Robot §6).
//
//   node scripts/salin-aset-faksi.mjs mayat [folder-sumber]
//   node scripts/salin-aset-faksi.mjs robot [folder-sumber]
//
// Bisa dijalankan ulang kapan pun. Sheet yang belum ada atau GAGAL tidak
// disalin, dan game memakai sheet Kerajaan aslinya untuk sheet itu. Potret hero
// Monk (Selira, Ilya-7) 64x64 dibuat dari frame Idle pertamanya.

import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const FAKSI = {
  mayat: { sumber: 'mayat_hidup', folder: 'MayatHidup', siap: 'SIAP_MAYAT', heroMonk: 'selira', periksa: [], kata: 'dicat ulang' },
  robot: { sumber: 'robot', folder: 'Robot', siap: 'SIAP_ROBOT', heroMonk: 'ilya', periksa: ['--baru'], kata: 'digambar' },
}

const faksi = process.argv[2]
const f = FAKSI[faksi]
if (!f) {
  console.error(`pakai: node scripts/salin-aset-faksi.mjs <${Object.keys(FAKSI).join('|')}> [folder-sumber]`)
  process.exit(2)
}

const AKAR = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SUMBER = resolve(process.argv[3] ?? join(AKAR, '..', 'sprites-maker', f.sumber))
const DAFTAR = join(SUMBER, 'daftar_aset.json')
const HASIL = join(SUMBER, 'out')
const TUJUAN = join(AKAR, 'custom_assets', f.folder)
const SIAP_TS = join(AKAR, 'packages', 'aset', 'src', `${faksi}-siap.ts`)

const daftar = JSON.parse(readFileSync(DAFTAR, 'utf8'))
const periksa = spawnSync('python3', [join(AKAR, 'scripts', 'periksa-gaya.py'), DAFTAR, HASIL, ...f.periksa], { encoding: 'utf8' })
if (periksa.error) throw periksa.error
const lolos = new Set(
  periksa.stdout.split('\n').filter((b) => b.startsWith('LOLOS ')).map((b) => b.slice('LOLOS '.length).trim()),
)
const gagal = periksa.stdout.split('\n').filter((b) => b.startsWith('GAGAL '))

const siap = []
for (const e of daftar) {
  if (!lolos.has(e.tujuan)) continue
  const ke = join(TUJUAN, e.tujuan)
  mkdirSync(dirname(ke), { recursive: true })
  copyFileSync(join(HASIL, e.tujuan), ke)
  siap.push({ file: `${f.folder}/${e.tujuan}`, fw: e.fw, fh: e.fh, kolom: e.kolom, baris: e.baris })
}

// Potret hero Monk: frame Idle pertama, kepala + bahu, nearest-neighbour ke 64x64.
const idleMonk = join(TUJUAN, `custom/Heroes/Blue/${f.heroMonk}/Idle.png`)
if (existsSync(idleMonk)) {
  const potret = join(dirname(idleMonk), 'Portrait.png')
  const py = spawnSync('python3', ['-c', `
from PIL import Image
f = Image.open(${JSON.stringify(idleMonk)}).convert('RGBA').crop((0, 0, 192, 192))
l, a, r, b = f.getbbox()
sisi = min(max(r - l, 40), int((b - a) * 0.7))
cx = (l + r) // 2
f.crop((cx - sisi // 2, a - 2, cx - sisi // 2 + sisi, a - 2 + sisi)).resize((64, 64), Image.NEAREST).save(${JSON.stringify(potret)})
`], { encoding: 'utf8' })
  if (py.status !== 0) throw new Error(py.stderr)
  siap.push({ file: `${f.folder}/custom/Heroes/Blue/${f.heroMonk}/Portrait.png`, fw: 64, fh: 64, kolom: 1, baris: 1 })
}

siap.sort((a, b) => a.file.localeCompare(b.file))
const baris = siap.map((s) => `  { file: '${s.file}', fw: ${s.fw}, fh: ${s.fh}, kolom: ${s.kolom}, baris: ${s.baris} },`)
writeFileSync(SIAP_TS, `// DIBUAT OTOMATIS oleh scripts/salin-aset-faksi.mjs ${faksi} — jangan diedit tangan.
// Sheet ${f.folder} yang sudah ${f.kata} dan lolos scripts/periksa-gaya.py${f.periksa.length ? ` ${f.periksa.join(' ')}` : ''}.

export const ${f.siap}: readonly { file: string; fw: number; fh: number; kolom: number; baris: number }[] = [
${baris.join('\n')}
]
`)

console.log(`✔ ${siap.length} sheet ${f.folder} siap (${lolos.size} lolos dari ${daftar.length} entri)`)
if (gagal.length) console.log(`  ${gagal.length} GAGAL, tidak disalin:\n  ${gagal.join('\n  ')}`)
