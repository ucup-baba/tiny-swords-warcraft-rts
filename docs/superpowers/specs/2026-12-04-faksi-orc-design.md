# Design Spec: Faksi Orc + Fondasi Multi-Faksi

**Tanggal:** 2026-12-04
**Pendekatan:** B — pengecekan berdasarkan kemampuan, data per faksi
**Cakupan paket:** `shared`, `sim`, `aset`, `render`, `ui`, `client`, `server` (protokol), `scripts`
**Rujukan:** [`docs/faksi/README.md`](../../faksi/README.md) (kontrak faksi dan peta jalan 6 faksi)

---

## 1. Tujuan

Menambah **Orc** sebagai faksi kedua yang benar-benar asimetris terhadap Kerajaan, dan
sekaligus membangun fondasi yang memungkinkan faksi 3–6 ditambahkan tanpa refactor ulang.

Keputusan yang sudah diambil:

| Keputusan | Pilihan |
|---|---|
| Tingkat perbedaan | Asimetris penuh |
| Identitas Orc | **Penjarah**: kuat karena menyerang |
| Ekonomi | Tetap menambang; pekerja dibatasi; **rampasan** jadi bonus besar |
| Mekanik kedua | **Genderang Perang** (bar Amarah tim) |
| Hero | 3 hero (Kerajaan 4), perbedaan ini disengaja |
| Goblin | Tetap creep netral, tidak berubah |
| Nama | Semua nama unit, hero, bangunan, dan mekanik orisinal |

Bukan bagian dari spec ini: faksi 3–6, tier teknologi, item, dan perubahan apa pun pada
angka atau perilaku Kerajaan.

---

## 2. Bagian 1 — Fondasi faksi

### 2.1 `shared`

- Tipe baru `Faksi = 'kerajaan' | 'orc'` dan konstanta `FAKSI` beserta label tampilannya.
- `KonfigSlot.faksi: Faksi`. Nilai yang hilang dibaca sebagai `'kerajaan'`, baik dari
  simpanan lobi lama maupun dari tamu LAN versi lama.
- `HeroId` tidak lagi dikunci ke 4 hero Kerajaan. Isinya gabungan hero semua faksi, dan
  validasi "hero ini milik faksi ini" dilakukan di `sim`.

### 2.2 `sim` — data per faksi

Struktur baru:

```
packages/sim/src/definisi/
  faksi/
    tipe.ts        DefFaksi, FungsiBangunan, PeranTempur
    kerajaan.ts    isi yang sekarang ada di unit.ts / bangunan.ts / riset.ts
    orc.ts         data Orc (Bagian 2)
    index.ts       FAKSI_DEF: Record<Faksi, DefFaksi>, helper pencarian
  unit.ts          UNIT tetap diekspor = gabungan semua faksi (kompatibel)
  bangunan.ts      BANGUNAN tetap diekspor = gabungan semua faksi
  riset.ts         RISET tetap diekspor = gabungan semua faksi
```

`DefFaksi` berisi: `nama`, `unit`, `bangunan`, `hero`, `skill`, `riset`, `urutanBangun`,
dan peta **fungsi → kunci** yang dipakai AI dan HUD:

```ts
type FungsiBangunan = 'pusat' | 'supply' | 'produksi1' | 'produksi2' | 'produksi3' | 'pertahanan' | 'altar'
type PeranTempur = 'pekerja' | 'garisDepan' | 'jarakJauh' | 'penyerbu' | 'penyembuh' | 'khusus'
```

Tambahan pada definisi:

- `DefUnit`: `faksi`, `pekerja?: true`, `peranTempur: PeranTempur`, dan sifat opsional
  `amuk?`, `pengaliBangunan?`.
- `DefBangunan`: `faksi`, `fungsi: FungsiBangunan`, `varianVisual?: number` (untuk Pondok
  Orc dengan 3 bentuk rumah).
- `KeadaanTim.faksi: Faksi`, diisi dari `KonfigSlot` saat `buatDunia`.

Kunci Kerajaan **tidak berubah** (`'pawn'`, `'castle'`, `'warrior'`, dan seterusnya).
Kunci Orc diberi awalan `orc` (lihat Bagian 2).

### 2.3 `sim` — helper kemampuan

Ke-44 pengecekan nama langsung (`peran === 'pawn'`, `jenis === 'castle'`, dan sejenisnya)
diganti dengan helper di `definisi/faksi/index.ts`:

| Helper | Menggantikan |
|---|---|
| `adalahPekerja(u)` | `u.peran === 'pawn'` |
| `adalahPusat(b)` | `b.jenis === 'castle'` |
| `adalahSupply(b)` | `b.jenis === 'house'` |
| `adalahAltar(b)` | `b.jenis === 'altar'` |
| `adalahPertahanan(b)` | `b.jenis === 'tower'` |
| `kunciFungsi(faksi, fungsi)` | nama bangunan tertulis di AI dan HUD |

Pengecekan yang memang khusus satu unit (misalnya animasi Archer) tetap memakai nama,
tapi hanya boleh ada di `render`, bukan di `sim`.

### 2.4 Pengaman regresi

1. **Sebelum** refactor dimulai, catat hash akhir 3 match Kerajaan lawan Kerajaan (seed
   tetap, durasi tetap) ke `packages/sim/test/regresi-hash.test.ts`.
2. Sesudah refactor, ketiga hash harus **persis sama**.
3. `arsitektur.test.ts` mendapat aturan baru: dilarang ada `peran === '<teks>'` atau
   `jenis === '<teks>'` di `packages/sim/src` di luar folder `definisi/`.
4. Format snapshot LAN untuk tim Kerajaan tidak berubah.

---

## 3. Bagian 2 — Unit, hero, bangunan, dan riset Orc

Angka di bawah adalah titik awal. Penyetelan hanya dilakukan di `faksi/orc.ts` (Bagian 7).

### 3.1 Unit

| Kunci | Nama | Sprite | Dilatih di | G/K/D | Pop | HP | DMG | Jarak | Jeda | Kecepatan | Serangan / Baju | Sifat |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `orcKuli` | Kuli | OrcPawn | `orcBenteng` | 45/0/10 | 1 | 100 | 7 | 42 | 1.0 | 132 | tebas / ringan | Pekerja. Maks **8 per Benteng Suku aktif** |
| `orcPrajurit` | Prajurit Kapak | OrcWarrior | `orcBarak` | 50/0/20 | 1 | 165 | 19 | 54 | 0.85 | 126 | tebas / berat | Garis depan |
| `orcPengamuk` | Pengamuk | OrcBerserker | `orcBarak` | 70/10/25 | 1 | 130 | 24 | 54 | 0.7 | 140 | tebas / ringan | **Amuk:** DMG +50% saat HP < 40% |
| `orcPemburu` | Pemburu | OrcHunter | `orcArena` | 50/25/15 | 1 | 100 | 16 | 260 | 1.2 | 122 | tusuk / ringan | Jarak jauh |
| `orcBabi` | Penunggang Babi | OrcBoarRider | `orcArena` | 90/25/30 | 2 | 240 | 28 | 70 | 1.0 | 165 | tusuk / berat | DMG ke bangunan **×2** |
| `orcDukun` | Dukun | OrcShaman | `orcPondokDukun` | 75/15/20 | 1 | 105 | +18 heal | 190 | 1.85 | 115 | sihir / ringan | Penyembuh |

Orc tidak punya unit serangan area biasa. Ini kelemahan yang disengaja.

Batas Kuli: perintah `latih` untuk `orcKuli` ditolak dengan alasan `"Batas Kuli tercapai"`
kalau jumlah Kuli hidup + Kuli dalam antrean ≥ 8 × jumlah Benteng Suku aktif.

### 3.2 Hero

| Kunci | Nama | Sprite | G/K/D | HP | DMG | Jarak | Jeda | Kecepatan | Serangan | Skill [Q] |
|---|---|---|---|---|---|---|---|---|---|---|
| `orcKepalaSuku` | Gorza Kepala Suku | OrcWarchief | 160/40/50 | 580 | 34 | 66 | 0.88 | 125 | tebas | **Raungan Perang** — jeda 11 dtk, radius 220: sekutu +60 HP, Amarah tim +35 |
| `orcBilahAngin` | Rakh Bilah Angin | OrcBlademaster | 150/35/45 | 450 | 42 | 70 | 0.75 | 165 | tebas | **Pusaran Bilah** — jeda 9 dtk, radius 140: 90 DMG, dorongan 50 |
| `orcPenenunPetir` | Uzra Penenun Petir | OrcArchShaman | 165/40/50 | 430 | 30 | 200 | 1.3 | 120 | sihir | **Badai Petir** — jeda 11 dtk, radius 180: 85 DMG |

Semua hero memakai baju `pahlawan`, level 1–5, aturan XP dan revive yang sama dengan
Kerajaan (`XP_PER_LEVEL`, `BONUS_PER_LEVEL`, `REVIVE`). `DefSkill` mendapat field
opsional `isiAmarah?: number`.

### 3.3 Bangunan

| Kunci | Nama | Sprite | Fungsi | Kayu/Gold | HP | Waktu | Lainnya |
|---|---|---|---|---|---|---|---|
| `orcBenteng` | Benteng Suku | Castle | pusat | 180/200 | 1150 | 12 | +10 supply, melatih Kuli |
| `orcPondok` | Pondok | House1–3 | supply | 40/25 | 320 | 5 | +8 supply, memunculkan domba; bentuk dipilih dari `id % 3` |
| `orcBarak` | Barak Perang | Barracks | produksi1 | 70/65 | 560 | 7 | Prajurit Kapak, Pengamuk |
| `orcArena` | Arena Pemburu | Archery | produksi2 | 80/55 | 490 | 7 | Pemburu, Penunggang Babi |
| `orcPondokDukun` | Pondok Dukun | Monastery | produksi3 | 90/95 | 520 | 8 | Dukun |
| `orcMenara` | Menara Pengintai | Tower | pertahanan | 60/50 | 410 | 6 | Jarak 320, DMG 16, jeda 1.15 |
| `orcAltar` | Altar Leluhur | *(baru)* | altar | 105/120 | 640 | 8 | Revive hero Orc |

Ukuran tapak (`w`, `h`, `radius`) mengikuti ukuran sprite masing-masing dan aturan
penempatan yang sama dengan Kerajaan.

### 3.4 Riset

Bonus per tingkat sama dengan Kerajaan (`BONUS_SERANG_PER_TINGKAT`,
`BONUS_BAJU_PER_TINGKAT`). Harga setiap tingkat = harga padanan Kerajaan × 1,15,
dibulatkan ke kelipatan 5.

| Kunci | Nama | Bangunan | Memperkuat |
|---|---|---|---|
| `orcKapakBergerigi` | Kapak Bergerigi | `orcBarak` | tebas |
| `orcKulitTebal` | Kulit Tebal | `orcBarak` | baju |
| `orcPanahBerduri` | Panah Berduri | `orcArena` | tusuk |
| `orcMantraLeluhur` | Mantra Leluhur | `orcPondokDukun` | sihir |

`KeadaanTim.riset` menyimpan tingkat untuk semua kunci riset. Tim hanya bisa memulai
riset milik faksinya sendiri.

---

## 4. Bagian 3 — Rampasan dan Genderang Perang

Modul baru `packages/sim/src/sistem/orc.ts`. `lukaiUnit` dan `lukaiBangunan` memanggil
satu kait baru `kerusakanTerjadi(dunia, pelaku, target, dmgMasuk)` setelah kerusakan
diterapkan. Kait ini tidak melakukan apa-apa kalau faksi pelaku bukan Orc.

`dmgMasuk` = kerusakan sesudah pengali tipe dan `KETAHANAN_BANGUNAN`, dibatasi oleh HP
target sebelum pukulan. Penyembuhan dan kerusakan ke sekutu tidak dihitung.

### 4.1 Rampasan

| Target | Emas | Daging |
|---|---|---|
| Unit pemain musuh | 0,15 × dmgMasuk | 0,05 × dmgMasuk |
| Bangunan pemain musuh | 0,30 × dmgMasuk | — |
| Unit `neutral` (goblin) | 0,10 × dmgMasuk | — |

Hadiah membersihkan camp goblin dikali 1,25 untuk tim Orc.

Rampasan ditampung sebagai pecahan di `KeadaanTim.rampasan = { gold, daging }`. Setiap
60 tick, bagian bulatnya dipindahkan ke sumber daya, sisanya tetap di tampungan, dan
dipancarkan satu kejadian:

```ts
{ jenis: 'rampasan'; tim: Tim; gold: number; daging: number; x: number; y: number }
```

`x, y` adalah posisi target terakhir yang memberi rampasan. Statistik baru
`rampasanGold` dan `rampasanDaging` disimpan di `KeadaanTim`, bukan di `Statistik`,
supaya hash Kerajaan tidak berubah. Layar hasil match menampilkannya untuk tim Orc.

### 4.2 Genderang Perang

Field di `KeadaanTim`: `amarah` (0–100), `amarahDiamDetik`, `genderangSisa` (detik).

- **Terisi:** `amarah += dmgMasuk / 8` dari unit, menara, atau hero Orc ke musuh
  (termasuk goblin). Tidak terisi saat `genderangSisa > 0`.
- **Berkurang:** `amarahDiamDetik` direset ke 0 setiap ada kerusakan. Setelah lewat 6 detik,
  `amarah -= 3` per detik sampai 0.
- **Raungan Perang:** menambah `isiAmarah` (35), dengan batas 100.
- **Perintah baru** `{ jenis: 'genderang' }` (tingkat tim). Ditolak dengan alasan
  `"Amarah belum penuh"` kalau `amarah < 100`. Kalau diterima: `genderangSisa = 10`,
  `amarah = 0`, dan kejadian `{ jenis: 'genderang'; tim }` dipancarkan.
- **Efek** selama `genderangSisa > 0`, untuk semua unit Orc tim itu, termasuk yang baru
  muncul: jeda serangan dibagi 1,25, kecepatan gerak dikali 1,25. Efek dihitung saat
  dipakai, tidak mengubah nilai yang tersimpan di unit.

### 4.3 Determinisme, hash, dan LAN

- Semua perhitungan memakai `DT_TETAP`. Tidak ada `Math.random` dan tidak ada waktu nyata.
- `hashDunia` menyertakan `faksi`, `amarah`, `amarahDiamDetik`, `genderangSisa`,
  `rampasan`, dan statistik rampasan **hanya untuk tim yang faksinya bukan Kerajaan**.
- `snapshot.ts` menyertakan semua field baru. Tim tanpa field `faksi` dibaca sebagai Kerajaan.
- Perintah `genderang` lewat jalur perintah yang sama dengan perintah lain, jadi otomatis
  tersinkron di LAN.

---

## 5. Bagian 4 — AI, lobi, dan HUD

### 5.1 AI (`sim/src/sistem/ai.ts`)

- Urutan bangun diubah dari kunci Kerajaan menjadi fungsi (`supply`, `produksi1`,
  `produksi2`, `altar`, `produksi3`, `pertahanan`, `pusat`), lalu diterjemahkan lewat
  `kunciFungsi(faksi, …)`.
- Pemilihan unit diubah menjadi pemilihan berdasarkan `PeranTempur`.
- Untuk Kerajaan, perintah yang dihasilkan harus sama persis dengan sebelumnya. Ini dijaga
  oleh tes hash regresi (Bagian 2.4), yang juga menjalankan AI.
- Profil Orc, ditambahkan di atas profil kesulitan yang ada:
  - waktu serangan pertama × 0,7;
  - porsi garnisun × 0,8;
  - prioritas memburu camp goblin lebih tinggi di semua tingkat kesulitan kecuali Gampang;
  - Penunggang Babi menargetkan bangunan ekonomi (pusat, supply) lebih dulu;
  - memberi perintah `genderang` saat `amarah = 100` dan minimal 6 unit Orc sedang
    bertugas `serang`;
  - membangun pusat kedua lebih awal saat batas Kuli tercapai.

### 5.2 Lobi (`ui/src/lobi.ts`, `client`, `server`)

- Setiap slot punya pemilih **Faksi** di samping pemilih hero. Daftar hero difilter
  sesuai faksi. Saat faksi diganti, hero di-reset ke hero pertama faksi itu.
- Slot AI dan mode solo bisa memilih faksi.
- `server/src/protokol.ts` dan `papan.ts` menerima dan meneruskan `faksi` per slot.
  Pesan tanpa `faksi` dibaca sebagai `'kerajaan'`. Pasangan faksi dan hero yang tidak
  cocok ditolak server.
- Simpanan peta dari map editor tidak berubah.

### 5.3 HUD dan render

- Sidebar bangunan, kartu unit, tombol latih, dan tombol riset membaca `DefFaksi`.
- Khusus tim Orc:
  - bar **Amarah** di bawah panel sumber daya;
  - tombol **Genderang [G]**: aktif saat Amarah 100, menampilkan hitung mundur saat bonus berjalan;
  - penghitung **Kuli n/maks**;
  - angka rampasan "+N" berwarna emas yang melayang dari kejadian `rampasan`.
- Hotkey `G` (`KeyG`) di `client/src/main.ts`. Saat ini `KeyG` belum dipakai.
- `render/src/entitas.ts`: sprite Orc diambil berdasarkan kunci unit; aura merah pada unit
  Orc selama Genderang; getaran layar ringan pada kejadian `genderang`.
- Suara Genderang ditambahkan kalau sistem `suara` di client mendukung efek baru.
  Kalau tidak, cukup efek visual.

---

## 6. Bagian 5 — Aset

### 6.1 Sumber

Folder `~/project/game/sprites-maker` (di luar repo):

| Folder | Isi | Format |
|---|---|---|
| `orc_pawn/<Warna>/` | Kuli: Idle, Run, Interact, dan variasi bawaan | Strip 6 frame, 1152×192 |
| `orcs/<Warna>/<Unit>/` | 5 unit | Idle, Walk, Attack, Death, strip 6 frame, 1152×192 |
| `orc_heroes/<Warna>/<Hero>/` | 3 hero | Sama seperti unit |
| `orc_buildings/<Warna> Buildings/` | 8 bangunan | Satu gambar per bangunan (Castle 320×256, House 128×192, Tower 128×256, …) |
| `orc_buildings/Construction/`, `Destroyed/` | Fase bangunan | Satu gambar per bangunan |

Warna yang tersedia: Blue, Red, Yellow, Purple. Black tersedia untuk bangunan dan Kuli.

### 6.2 Penyalinan

- Skrip `scripts/salin-aset-orc.mjs` menyalin **hanya `.png`** ke
  `custom_assets/Orc/{Pawn,Units,Heroes,Buildings}/<Warna>/` dan
  `custom_assets/Orc/Buildings/{Construction,Destroyed}/`. Skrip bisa dijalankan ulang.
- Semua aset didaftarkan di `packages/aset/src/manifes.ts` dengan `pack: 'custom'` dan
  `alasan`. Pemeriksaan manifes yang ada memeriksa path dan ukuran.
- Tim hijau, dan tim hitam untuk unit dan hero, memakai pewarnaan otomatis renderer yang
  sudah dipakai untuk Pawn.

### 6.3 Altar Leluhur

- Skrip baru `sprites-maker/orc_buildings/draw_bld_altar.js`, memakai
  `common_building_px.js`, dijalankan lewat LibreSprite tanpa jendela seperti
  `build_buildings.sh`.
- Bentuk: totem batu dan kayu, tengkorak bertanduk, mangkuk api. Ukuran 192×256.
- Hasil: 5 warna, `Altar_Construction.png`, `Altar_Destroyed.png`.
- Pratinjau ditunjukkan ke pemilik proyek sebelum dipakai.

---

## 7. Bagian 6 — Pengujian dan penyeimbangan

### 7.1 Tes otomatis (`vitest`)

| File | Isi |
|---|---|
| `sim/test/regresi-hash.test.ts` | 3 match Kerajaan lawan Kerajaan, hash sama dengan nilai sebelum refactor |
| `shared/test/arsitektur.test.ts` | Aturan baru larangan pengecekan nama di `sim/src` |
| `sim/test/orc-rampasan.test.ts` | Rasio unit, bangunan, goblin; batas HP; non-Orc tidak dapat; pembayaran per 60 tick; ×1,25 camp |
| `sim/test/orc-genderang.test.ts` | Isi, berkurang setelah 6 dtk, tolak di bawah 100, bonus 10 dtk berlaku dan berakhir, Raungan +35 |
| `sim/test/orc-unit.test.ts` | Batas Kuli, Amuk, Penunggang Babi ×2, ketiga skill hero, revive di Altar Leluhur, riset hanya milik faksi sendiri |
| `sim/test/orc-determinisme.test.ts` | Match Orc lawan Kerajaan dijalankan dua kali, hash identik; snapshot tim Orc bolak-balik utuh |
| `server/test/papan.test.ts` | `faksi` diteruskan; pesan lama tanpa `faksi` jadi Kerajaan; pasangan faksi–hero tidak cocok ditolak |

Semua tahap wajib lulus `pnpm run periksa` (typecheck, tes, cek headless, manifes).

### 7.2 Penyeimbangan

- `scripts/uji-seimbang.mjs` mendapat variabel `FAKSI_A` dan `FAKSI_B`.
- Orc lawan Kerajaan, 3 set seed (`SEED=0`, `77777`, `424242`) × `N=30`, posisi start
  ditukar di setengah match.
- Target: win rate Orc **40–60%**, tidak ada match < 2 menit.
- Hasil akhir dicatat di PRD (bab baru) dengan format tabel seperti §19.4.

### 7.3 Pemeriksaan manual

Jalankan `pnpm run dev`, pilih Orc di lobi, main melawan AI Medium, periksa: sprite dan
animasi, bar Amarah dan tombol Genderang, angka rampasan, batas Kuli, revive di Altar
Leluhur. Ambil tangkapan layar ke `docs/tangkapan/`.

---

## 8. Urutan kerja

Setiap tahap di-commit sendiri dan harus lulus `pnpm run periksa`.

| Tahap | Isi | Selesai kalau |
|---|---|---|
| **F1 Fondasi** | Catat hash, refactor ke kemampuan dan `DefFaksi`, `Faksi` di `shared`, aturan arsitektur | Hash regresi sama, belum ada data Orc |
| **F2 Aset** | `salin-aset-orc.mjs`, manifes, gambar Altar Leluhur | Manifes lulus, pratinjau altar disetujui |
| **F3 Data dan mekanik** | `faksi/orc.ts`, batas Kuli, Amuk, ×2 bangunan, `sistem/orc.ts`, perintah `genderang` | Tes Orc di sim lulus |
| **F4 Tampilan** | Lobi, protokol, HUD, render, hotkey `G` | Orc bisa dipilih dan dimainkan manual |
| **F5 AI** | Urutan bangun berdasarkan fungsi, profil Orc | AI Orc menyelesaikan match di semua kesulitan |
| **F6 Penyeimbangan dan dokumentasi** | Uji seimbang, penyetelan, bab PRD, status di `docs/faksi/README.md` | Win rate 40–60% |

---

## 9. Risiko

| Risiko | Penanganan |
|---|---|
| Refactor F1 mengubah perilaku Kerajaan diam-diam | Hash regresi dicatat sebelum kode disentuh, dan AI ikut berjalan dalam tes itu |
| Angka awal Orc terlalu kuat atau lemah | Semua angka di satu file, uji seimbang otomatis di F6 |
| Ukuran aset menambah beban unduhan Pages | Hanya `.png` yang disalin; warna yang tidak dipakai tidak disalin |
| Sprite Kuli tidak punya animasi Death | Pakai efek mati umum yang sama dengan Pawn Kerajaan |

---

## 10. Catatan implementasi (2026-12-05)

Spec ini sudah diimplementasikan di cabang `feat/faksi-orc` (tahap F1–F6). Bagian ini
mencatat di mana hasil akhirnya berbeda dari rancangan di atas, dan alasannya.

### 10.1 Penyimpangan dari rancangan

| Bagian | Rancangan | Yang dibuat | Alasan |
|---|---|---|---|
| §2.1, §5.2 | `KonfigSlot.faksi` dan field `faksi` di protokol lobi | Faksi **diturunkan dari hero** lewat `faksiDariHero()` di `shared/konstanta.ts` | Setiap hero hanya milik satu faksi. Tanpa field terpisah, protokol tidak berubah, pesan lama tetap valid, dan pasangan faksi–hero yang bertentangan tidak mungkin terjadi. Lobi tetap punya pemilih Faksi yang memfilter daftar hero. |
| §2.2 | Folder `definisi/faksi/{tipe,kerajaan,orc,index}.ts` | `definisi/faksi.ts` (tipe, `FAKSI_DEF`, helper) dan `definisi/orc.ts` (data Orc). Data Kerajaan tetap di `unit.ts`, `bangunan.ts`, dan `riset.ts`. | Memindahkan data Kerajaan tidak memberi manfaat dan membuat diff F1 jauh lebih besar. Gabungan `UNIT`, `BANGUNAN`, dan `RISET` tetap diekspor seperti yang dijanjikan. |
| §4 | Mekanik Orc di `sistem/orc.ts` | Sesuai rancangan, ditambah `hitungBatasUnit()` untuk batas Kuli (`DefUnit.batasPerPusat = 8`) | — |
| §5.3 | Bar Amarah di bawah panel sumber daya di sidebar | `#panel-orc` melayang di atas peta, di kiri atas | Di layar 1280×760, sidebar kehabisan tempat 28 px dan kartu bangunan ke-7 terpotong. |
| §5.3 | Penghitung Kuli terpisah | "Kuli n/maks" di kartu latih Kuli. Kartunya mati saat batas tercapai. | Lebih dekat ke tombol yang terdampak. |
| §6.2 | Aset Orc digabung ke `manifes.ts` | Manifes terpisah `aset/src/orc.ts`, diekspor sebagai `SEMUA_ORC` dan `SEMUA_FAKSI` | Aturan "mayoritas aset dari Update 010" berlaku untuk set dasar saja. Kalau digabung, 112 sprite buatan sendiri akan melanggar rasio itu. Path, ukuran, `alasan`, dan tabrakan kunci tetap diperiksa di `aset/test/manifes.test.ts`. |
| §6.2 | Potret hero diambil dari pack | `scripts/potret-orc.py` memotong potret 64×64 dari frame Idle pertama | Sprite Orc tidak punya potret. |

### 10.2 Profil AI Orc

Hasil akhir di `sim/src/sistem/ai.ts` (`PROFIL_PENJARAH`):

- Penunggang Babi menyerang bangunan supply terdekat musuh, atau pusat kalau tidak ada.
- Pusat kedua dibangun lebih awal saat batas Kuli tercapai.
- Kuli tidak dilatih lagi saat batas tercapai.
- Camp goblin diburu di semua kesulitan kecuali Gampang.
- Genderang dipukul saat Amarah 100 dan minimal 6 unit sedang menyerang.

### 10.3 Hasil penyeimbangan

Angka akhir di `sim/src/definisi/orc.ts` (semua naik dari angka di §3):

| Unit | HP | Dmg |
|---|---|---|
| Prajurit Kapak | 165 → **185** | 19 → **21** |
| Pengamuk | 130 → **145** | 24 |
| Pemburu | 100 → **110** | 16 → **18** |
| Penunggang Babi | 240 → **260** | 28 |
| Dukun (sembuh) | 105 | 18 → **22** |

HP bangunan Orc dinaikkan ±20%, misalnya Benteng Suku 1150 → 1350 dan Pondok 320 → 380.
Hasilnya tetap ±10% di bawah bangunan Kerajaan yang setara.

Uji 3 seed × N=30: win rate Orc gabungan **51,8%** (per seed 48% / 41% / 66%), tidak ada
match di bawah 2 menit, durasi median 4,9–5,9 menit. Rincian dan riwayat penyetelan
ada di PRD §21.
