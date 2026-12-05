#!/usr/bin/env node
// Menyalin sheet faksi Mayat Hidup yang LOLOS pemeriksa gaya dari sprites-maker
// (di luar repo) ke custom_assets/MayatHidup, lalu menulis ulang
// packages/aset/src/mayat-siap.ts (spec Mayat Hidup §6).
//
//   node scripts/salin-aset-mayat.mjs [folder-mayat_hidup]
//
// Bisa dijalankan ulang kapan pun. Sheet yang belum ada atau GAGAL tidak
// disalin, dan game memakai sheet Kerajaan aslinya untuk sheet itu.
// Potret Selira (64x64) dibuat dari frame Idle pertamanya.

import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const AKAR = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SUMBER = resolve(process.argv[2] ?? join(AKAR, '..', 'sprites-maker', 'mayat_hidup'))
const DAFTAR = join(SUMBER, 'daftar_aset.json')
const HASIL = join(SUMBER, 'out')
const TUJUAN = join(AKAR, 'custom_assets', 'MayatHidup')
const SIAP_TS = join(AKAR, 'packages', 'aset', 'src', 'mayat-siap.ts')

const daftar = JSON.parse(readFileSync(DAFTAR, 'utf8'))
const periksa = spawnSync('python3', [join(AKAR, 'scripts', 'periksa-gaya.py'), DAFTAR, HASIL], { encoding: 'utf8' })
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
  siap.push({ file: `MayatHidup/${e.tujuan}`, fw: e.fw, fh: e.fh, kolom: e.kolom, baris: e.baris })
}

// Potret Selira: frame Idle pertama, kepala + bahu, nearest-neighbour ke 64x64.
const idleSelira = join(TUJUAN, 'custom/Heroes/Blue/selira/Idle.png')
if (existsSync(idleSelira)) {
  const potret = join(dirname(idleSelira), 'Portrait.png')
  const py = spawnSync('python3', ['-c', `
from PIL import Image
f = Image.open(${JSON.stringify(idleSelira)}).convert('RGBA').crop((0, 0, 192, 192))
l, a, r, b = f.getbbox()
sisi = min(max(r - l, 40), int((b - a) * 0.7))
cx = (l + r) // 2
f.crop((cx - sisi // 2, a - 2, cx - sisi // 2 + sisi, a - 2 + sisi)).resize((64, 64), Image.NEAREST).save(${JSON.stringify(potret)})
`], { encoding: 'utf8' })
  if (py.status !== 0) throw new Error(py.stderr)
  siap.push({ file: 'MayatHidup/custom/Heroes/Blue/selira/Portrait.png', fw: 64, fh: 64, kolom: 1, baris: 1 })
}

siap.sort((a, b) => a.file.localeCompare(b.file))
const baris = siap.map((s) => `  { file: '${s.file}', fw: ${s.fw}, fh: ${s.fh}, kolom: ${s.kolom}, baris: ${s.baris} },`)
writeFileSync(SIAP_TS, `// DIBUAT OTOMATIS oleh scripts/salin-aset-mayat.mjs — jangan diedit tangan.
// Sheet Mayat Hidup yang sudah dicat ulang dan lolos scripts/periksa-gaya.py.

export const SIAP_MAYAT: readonly { file: string; fw: number; fh: number; kolom: number; baris: number }[] = [
${baris.join('\n')}
]
`)

console.log(`✔ ${siap.length} sheet Mayat Hidup siap (${lolos.size} lolos dari ${daftar.length} entri)`)
if (gagal.length) console.log(`  ${gagal.length} GAGAL, tidak disalin:\n  ${gagal.join('\n  ')}`)
