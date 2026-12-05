# Faksi Mayat Hidup Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Faksi ketiga, Mayat Hidup (Jiwa, Bangkit sekali, sedot hidup), dengan sprite cat ulang Tiny Swords asli.

**Architecture:** Data di `sim/src/definisi/mayat.ts`, mekanik di `sim/src/sistem/mayat.ts`, keadaan di `KeadaanTim.mayat` (null untuk faksi lain). Aset adalah cermin set Kerajaan di `custom_assets/MayatHidup/<pack>/<path asli>`, jadi renderer memakai jalur gambar Kerajaan dengan sumber yang diganti.

**Tech Stack:** TypeScript 5.9, vitest, pnpm monorepo; LibreSprite (batch) dan agy CLI untuk sprite; Python PIL untuk pemeriksaan gaya.

**Spec:** `docs/superpowers/specs/2026-12-05-faksi-mayat-hidup-design.md`

## Global Constraints

- Hash regresi Kerajaan (`0d67a9e3`, `15bc9977`, `d1f5cdcd`) dan hash headless `8d0fc0e8` tidak boleh berubah.
- Tes determinisme Orc tetap lulus.
- `sim/src` di luar `definisi/` tidak boleh mengecek nama unit/bangunan (aturan `arsitektur.test.ts`).
- Semua nama orisinal; kunci faksi `'mayat'`, awalan kunci `mh`.
- Commit di cabang `feat/faksi-mayat-hidup`, trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- File di `sprites-maker/` di luar folder `mayat_hidup/` tidak diubah.

---

### Task 1: Data faksi Mayat Hidup

**Files:**
- Create: `packages/sim/src/definisi/mayat.ts`
- Modify: `packages/shared/src/konstanta.ts` (`FAKSI`, `LABEL_FAKSI`, `HERO_FAKSI`)
- Modify: `packages/sim/src/definisi/{unit,bangunan,riset,faksi}.ts` (gabung data, `DefUnit.bangkit`, `DefUnit.sedotHidup`, `DefFaksi.mayat`)
- Test: `packages/sim/test/mayat-unit.test.ts`

**Interfaces:**
- Produces: `PeranUnitMayat`, `PeranHeroMayat`, `JenisBangunanMayat`, `JenisRisetMayat`, `UNIT_MAYAT`, `SKILL_MAYAT`, `BANGUNAN_MAYAT`, `RISET_MAYAT`; `DefUnit.bangkit?: { porsiHp: number; jedaTick: number }`; `DefUnit.sedotHidup?: { porsi: number; radius: number }`; `DefSkill.isiJiwa?: number`; `DefSkill.hanyaMayat?: boolean`; `DefFaksi.mayat: boolean`; helper `adalahMayat(faksi)`.

- [ ] Tes: `FAKSI_DEF.mayat` lengkap (7 fungsi bangunan, 6 unit reguler, 3 hero), semua kunci `mh*` ada di `UNIT`/`BANGUNAN`, `faksiDariHero('mhRajaNisan') === 'mayat'`, `mhPrajurit.bangkit` dan `mhPengawal.bangkit` ada, kecepatan tiap unit = padanan Kerajaan × 0,92 (dibulatkan).
- [ ] Jalankan `pnpm vitest run packages/sim/test/mayat-unit.test.ts`, harus gagal.
- [ ] Tulis data (angka dari spec §2), gabung ke registri.
- [ ] Jalankan tes, lalu `pnpm -r typecheck` dan tes regresi hash.
- [ ] Commit.

### Task 2: Jiwa

**Files:**
- Create: `packages/sim/src/sistem/mayat.ts`
- Modify: `packages/sim/src/tipe.ts` (`KeadaanMayat`, `KeadaanTim.mayat`, kejadian `jiwa`)
- Modify: `packages/sim/src/dunia.ts` (inisialisasi, `langkahMayat`)
- Modify: `packages/sim/src/sistem/tempur.ts` (`lukaiUnit`: Jiwa dari kematian, tanpa daging jatuh untuk unit Mayat Hidup)
- Modify: `packages/sim/src/sistem/pekerja.ts`, `ai.ts` (Penggali tidak memanen domba/daging)
- Modify: `packages/sim/src/hash.ts`, `snapshot.ts`
- Test: `packages/sim/test/mayat-jiwa.test.ts`

**Interfaces:**
- Produces: `JIWA = { radius: 320, perPop: 6, hero: 20, periodeTick: 120 }`, `keadaanMayatUntuk(faksi)`, `jiwaDariKematian(dunia, korban)`, `langkahMayat(dunia)`, `bisaMemanenDaging(u)`.

- [ ] Tes: kematian dalam 320 px dari bangunan aktif memberi `6 × pop`; di luar radius 0; hero 20; aliran +1 per 120 tick per pusat aktif; unit Mayat Hidup mati tidak menjatuhkan daging; Penggali yang diperintah ke domba tidak memanen.
- [ ] Implementasi, jalankan tes dan regresi hash.
- [ ] Commit.

### Task 3: Bangkit sekali

**Files:**
- Modify: `packages/sim/src/sistem/mayat.ts`, `tempur.ts`, `tipe.ts` (`Unit.sudahBangkit`), `hash.ts`, `snapshot.ts`
- Test: `packages/sim/test/mayat-bangkit.test.ts`

**Interfaces:**
- Produces: `KeadaanMayat.antreBangkit: { peran, x, y, sisaTick }[]`, `catatBangkit(dunia, korban): boolean`.

- [ ] Tes: Prajurit Tulang mati → masuk antrean → setelah 180 tick muncul unit baru 40% HP, `sudahBangkit = true`; mati lagi → tidak masuk antrean; Pemanah tidak bangkit; pop penuh tidak mencegah bangkit.
- [ ] Implementasi, tes, commit.

### Task 4: Penyembuhan dan sedot hidup

**Files:**
- Modify: `packages/sim/src/sistem/tempur.ts` (`langkahMonk` melewati Mayat Hidup; Pendeta sedot hidup saat menembak), `hero.ts` (skill `hanyaMayat`, `isiJiwa`)
- Test: `packages/sim/test/mayat-sembuh.test.ts`

- [ ] Tes: Monk Kerajaan tidak menyembuhkan Prajurit Tulang sekutu; Pendeta menembak → kawan Mayat Hidup terparah dalam 160 px pulih 50% dmg; Lonceng Duka memulihkan Mayat Hidup saja dan menambah 20 Jiwa.
- [ ] Implementasi, tes, commit.

### Task 5: Determinisme

**Files:**
- Test: `packages/sim/test/mayat-determinisme.test.ts`

- [ ] Tes: match Mayat Hidup lawan Kerajaan (AI) dua kali → hash sama; snapshot tim Mayat Hidup bolak-balik utuh; regresi hash Kerajaan tetap.
- [ ] Commit.

### Task 6: Manifes cermin dan salin aset

**Files:**
- Create: `packages/aset/src/mayat.ts`, `scripts/salin-aset-mayat.mjs`, `scripts/potret-mayat.py`
- Modify: `packages/aset/src/{index,orc}.ts` (`SEMUA_FAKSI`), `packages/aset/test/manifes.test.ts`

**Interfaces:**
- Produces: `cermin(aset): Aset` (path `MayatHidup/<pack>/<file>`, `pack: 'custom'`), `MAYAT.unit[warna]`, `MAYAT.bangunan[warna]`, `MAYAT.fase`, `MAYAT.pawnFree`, `MAYAT.hero[warna][peran]`, `SEMUA_MAYAT`.
- Aset yang belum dibuat agy tidak didaftarkan (tes manifes memeriksa keberadaan file). Renderer memakai cadangan sprite Kerajaan yang diwarnai.

- [ ] Tes manifes, implementasi, commit.

### Task 7: Klien (lobi, HUD, render)

**Files:**
- Modify: `packages/ui/src/{lobi,hud}.ts`, `packages/render/src/{entitas,efek,gambar}.ts`, `packages/client/src/main.ts`
- Test: `packages/ui/test/hud-mayat.test.ts`

- [ ] Tes HUD: label "Jiwa" untuk tim Mayat Hidup, kartu bangun `mh*`.
- [ ] Render: sumber sheet cermin per kategori, tumpukan tulang untuk antrean bangkit, angka hijau `jiwa`.
- [ ] Commit.

### Task 8: AI

**Files:**
- Modify: `packages/sim/src/sistem/ai.ts`
- Test: `packages/sim/test/ai-mayat.test.ts`

- [ ] Tes: AI Mayat Hidup membangun, melatih, dan menyelesaikan match tanpa error; tidak pernah mengirim Penggali ke domba.
- [ ] Commit.

### Task 9: Sprite (paralel, agy)

- [ ] Loop iterasi per tema (spec §6.4) sampai 99 sheet lolos `periksa-gaya.py`.
- [ ] `node scripts/salin-aset-mayat.mjs`, `python3 scripts/potret-mayat.py`, daftarkan di manifes, commit aset.

### Task 10: Seimbang, browser, dokumentasi

- [ ] `FAKSI_A=mayat FAKSI_B=kerajaan N=30` × 3 seed, setel angka sampai gabungan 40–60%.
- [ ] Cek di browser: lobi, match, sprite, Jiwa, bangkit; tangkapan layar ke `docs/tangkapan/09-faksi-mayat-hidup.jpg`.
- [ ] PRD §22, `docs/faksi/README.md`, catatan implementasi di spec, `pnpm run periksa`, commit.
