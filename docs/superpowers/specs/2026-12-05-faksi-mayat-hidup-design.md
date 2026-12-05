# Design Spec: Faksi Mayat Hidup

**Tanggal:** 2026-12-05
**Dasar:** fondasi multi-faksi dari [spec Orc](2026-12-04-faksi-orc-design.md) (`FAKSI_DEF`, helper kemampuan, faksi diturunkan dari hero)
**Rujukan:** [`docs/faksi/README.md`](../../faksi/README.md) faksi #3

---

## 1. Tujuan

Menambah **Mayat Hidup** sebagai faksi ketiga, asimetris terhadap Kerajaan dan Orc,
dengan sprite yang gayanya **sama dengan pack asli Tiny Swords**. Sprite Orc dibuat
dari nol dan hasilnya lebih besar dan lebih detail dari pack asli; kali ini sprite
dibuat dengan mengecat ulang sprite asli.

| Keputusan | Pilihan |
|---|---|
| Identitas | **Siklus kematian** |
| Ekonomi | Gold dan kayu seperti biasa; **Jiwa menggantikan daging** |
| Mekanik kedua | **Bangkit sekali** untuk unit garis depan |
| Kelemahan | Unit 8% lebih lambat, tidak bisa disembuhkan cara biasa |
| Basis seni | Cat ulang sprite asli Tiny Swords (Update 010 dan Free Pack) |
| Pembuatan sprite | agy CLI (`Gemini 4 Neon (XHigh)`) mengecat lewat LibreSprite; Claude Code meninjau |
| Nama | Semua orisinal |

Bukan bagian dari spec ini: faksi 4–6, perubahan angka Kerajaan atau Orc.

---

## 2. Data faksi

Kunci faksi `'mayat'`, label **Mayat Hidup**. Kunci unit dan bangunan diberi awalan
`mh`. Data ada di `packages/sim/src/definisi/mayat.ts`, didaftarkan di `FAKSI_DEF`
dan `HERO_FAKSI`, mengikuti pola `definisi/orc.ts`.

### 2.1 Unit

Angka awal diturunkan dari padanan Kerajaan: kecepatan −8%, daging diganti Jiwa
dengan jumlah sama.

| Kunci | Nama | Asal sprite | Peran | Catatan |
|---|---|---|---|---|
| `mhPenggali` | Penggali Kubur | Pawn | Pekerja | Tidak berburu domba dan tidak memungut daging |
| `mhPrajurit` | Prajurit Tulang | Warrior | Garis depan | **Bangkit sekali** |
| `mhPemanah` | Pemanah Tulang | Archer | Jarak jauh | |
| `mhPengawal` | Pengawal Makam | Lancer | Penyerbu | **Bangkit sekali** |
| `mhPendeta` | Pendeta Ratap | Monk | Caster | Menyerang (sihir); **sedot hidup 50%** |

### 2.2 Hero

| Kunci | Nama | Asal sprite | Skill | Efek | Jeda |
|---|---|---|---|---|---|
| `mhRajaNisan` | Adrak, Raja Nisan | Hero king | Hantaman Nisan | 90 kerusakan radius 140, dorong 40 | 10 dtk |
| `mhPenenunKabut` | Selira, Penenun Kabut | Monk | Kabut Ratap | 85 kerusakan radius 180 | 11 dtk |
| `mhPenarikLonceng` | Gorm, Penarik Lonceng | Hero champion | Lonceng Duka | Pulihkan kawan Mayat Hidup 60 HP radius 220, +20 Jiwa | 11 dtk |

Selira menyerang jarak jauh (jarak 200). Adrak dan Gorm jarak dekat. HP dan
kerusakan per level memakai rumus hero yang sudah ada.

### 2.3 Bangunan

| Kunci | Nama | Fungsi | Asal sprite |
|---|---|---|---|
| `mhMakam` | Makam Agung | pusat | Castle |
| `mhNisan` | Nisan | supply | House |
| `mhRuangTulang` | Ruang Tulang | produksi1 (Prajurit, Pengawal) | Barracks |
| `mhLorong` | Lorong Pemanah | produksi2 (Pemanah) | Archery |
| `mhKapel` | Kapel Ratap | produksi3 (Pendeta) | Monastery |
| `mhMenara` | Menara Lonceng | pertahanan | Tower |
| `mhAltar` | Altar Kubur | altar | Altar Kerajaan |

Ukuran, HP, dan harga awal sama dengan padanan Kerajaan.

### 2.4 Riset

Empat riset dengan angka sama seperti padanan Kerajaan: **Tulang Diasah** (+Tebas,
Ruang Tulang), **Tulang Mengeras** (+Baju, Ruang Tulang), **Busur Tulang** (+Tusuk,
Lorong Pemanah), **Ratapan Kuno** (+Sihir, Kapel Ratap).

---

## 3. Jiwa

- Jiwa disimpan di slot `sumberDaya.daging` yang sudah ada. Tidak ada sumber daya
  ke-4: harga, `mampuBayar`, snapshot, dan AI tetap bekerja. HUD menampilkan label
  **Jiwa** dan ikon jiwa untuk tim Mayat Hidup.
- **Dari kematian**: setiap unit yang mati (milik siapa pun, termasuk goblin dan unit
  Mayat Hidup sendiri) dalam radius **320 px** dari bangunan aktif tim Mayat Hidup
  memberi tim itu **6 × pop** Jiwa (hero 20, goblin 6). Satu kematian bisa memberi
  Jiwa ke beberapa tim Mayat Hidup kalau bangunan masing-masing dalam radius.
- **Aliran pusat**: tiap pusat aktif memberi **+1 Jiwa per 120 tick** (2 detik).
- Jiwa awal sama dengan daging awal.
- Penggali Kubur tidak bisa memanen domba atau memungut daging jatuh. Unit Mayat
  Hidup yang mati tidak menjatuhkan daging.
- Kejadian `jiwa {tim, jumlah, x, y}` dipancarkan untuk efek angka hijau di klien.

## 4. Bangkit sekali

- `DefUnit.bangkit = { porsiHp: 0.4, jedaTick: 180 }` pada `mhPrajurit` dan `mhPengawal`.
- Saat unit itu mati dan belum pernah bangkit, unit dihapus seperti biasa, lalu
  catatan `{ peran, x, y, sisaTick }` masuk `KeadaanTim.mayat.antreBangkit`.
- Setelah 180 tick (3 detik), unit baru muncul di titik itu dengan 40% HP dan
  `sudahBangkit = true`. Unit bangkitan yang mati lagi tidak masuk antrean.
- Selama menunggu, tumpukan tulang (sprite `Dead` dari Update 010) digambar di titik
  itu. Antrean ikut snapshot supaya klien LAN bisa menggambarnya.
- Statistik gugur dan bunuh dihitung normal di kematian pertama.
- Kalau populasi tim penuh saat jeda habis, bangkit tetap terjadi (unit bangkitan
  tidak dibatasi pop).

## 5. Penyembuhan dan sedot hidup

- Helper `bisaDisembuhkan(target, faksiPenyembuh)`: unit Mayat Hidup hanya bisa
  dipulihkan oleh efek dari faksi Mayat Hidup.
- Monk Kerajaan dan Dukun Orc tidak memilih unit Mayat Hidup sebagai pasien.
  Skill hero penyembuh faksi lain melewati unit Mayat Hidup.
- **Pendeta Ratap** bukan penyembuh; ia menyerang dengan proyektil sihir. Saat
  menembak, kawan Mayat Hidup paling terluka dalam radius 160 px dipulihkan sebesar
  **50% kerusakan tembakan itu**.
- **Lonceng Duka** (Gorm) hanya memulihkan unit Mayat Hidup.

## 6. Aset

### 6.1 Prinsip

Set Mayat Hidup adalah **cermin** set Kerajaan: untuk setiap sheet yang dipakai
Kerajaan (Update 010, Free Pack, dan custom), ada sheet Mayat Hidup dengan path
relatif, ukuran, jumlah frame, dan susunan yang sama, di bawah
`custom_assets/MayatHidup/<pack>/<path asli>`. Karena susunannya sama, renderer
menggambar unit Mayat Hidup dengan kode Kerajaan; yang diganti hanya sumber sheet.

Daftar lengkap (99 sheet) dibuat otomatis dari manifes Kerajaan ke
`sprites-maker/mayat_hidup/daftar_aset.json`.

### 6.2 Pembuatan

- Folder kerja `sprites-maker/mayat_hidup/` (di luar repo), brief di `BRIEF.md`.
- agy CLI mengecat ulang lewat skrip batch LibreSprite: ganti palet per piksel
  (outline `#161c2e` dan warna tim tetap), lalu detail kecil per frame.
- `scripts/salin-aset-faksi.mjs mayat` (dulu `salin-aset-mayat.mjs`) menyalin hasil ke `custom_assets/MayatHidup/`.
- Potret hero 64×64 dibuat dari frame Idle pertama, seperti Orc.

### 6.3 Kriteria gaya (`scripts/periksa-gaya.py`)

1. Ukuran sheet sama dengan asli.
2. Kotak batas karakter per frame selisih ≤ 2 px.
3. Outline `#161c2e` di tepi tidak berkurang lebih dari 5%.
4. Semua warna berasal dari palet asli sheet itu atau palet Mayat Hidup; tidak ada alfa baru.
5. Jumlah warna ≤ asli + 6.
6. Minimal 20% piksel berubah.

### 6.4 Loop iterasi

1. agy mengecat satu tema dan menjalankan `periksa-gaya.py`.
2. Claude Code menjalankan ulang pemeriksaan dan meninjau lembar banding (asli | baru).
3. Koreksi dikirim ke agy; maksimal 5 putaran per tema, lalu dilaporkan ke pemilik proyek.
4. Prajurit Tulang dikerjakan pertama dan lembar bandingnya dikirim ke pemilik proyek.

### 6.5 Manifes

`packages/aset/src/mayat.ts` membangun manifes cermin dari manifes Kerajaan
(`pack: 'custom'`, `alasan` tertulis), diekspor lewat `SEMUA_FAKSI`. Tes manifes
yang ada memeriksa path, ukuran, dan tabrakan kunci.

---

## 7. Klien

- **Lobi**: `'mayat'` masuk `FAKSI`; pemilih Faksi dan daftar hero mengikutinya.
- **HUD**: label dan ikon Jiwa menggantikan daging untuk tim Mayat Hidup; kartu bangun
  dan latih membaca `FAKSI_DEF` seperti Orc; pita status menampilkan
  "<WARNA> KAUM NISAN".
- **Render**: unit dan bangunan Mayat Hidup memakai jalur gambar Kerajaan dengan
  sumber cermin; tumpukan tulang untuk antrean bangkit; angka "+N" hijau untuk
  kejadian `jiwa`; efek bangkit sederhana (kilau hijau).

## 8. AI

- Memakai urutan bangun berbasis fungsi yang sudah ada.
- Pekerja tidak pernah diberi tugas domba atau daging.
- Tambahan: pasukan yang menang jumlah tetap menyerang seperti biasa; pasukan yang
  kalah jumlah mundur ke basis sendiri, tempat kematian memberi Jiwa.

---

## 9. Determinisme, hash, LAN

- `KeadaanTim.mayat` bernilai `null` untuk faksi lain; hash hanya memasukkan blok
  Mayat Hidup kalau tidak null, jadi hash Kerajaan dan Orc tidak berubah.
- Snapshot membawa `mayat` (antrean bangkit). Perintah baru: tidak ada.

## 10. Pengujian

| File | Isi |
|---|---|
| `sim/test/regresi-hash.test.ts` | Tetap lulus tanpa perubahan |
| `sim/test/mayat-jiwa.test.ts` | Jiwa dari kematian dalam radius, tidak di luar radius, aliran pusat, tidak ada daging jatuh, Penggali tidak berburu domba |
| `sim/test/mayat-bangkit.test.ts` | Bangkit setelah 180 tick dengan 40% HP, hanya sekali, hanya unit `bangkit` |
| `sim/test/mayat-sembuh.test.ts` | Monk tidak menyembuhkan Mayat Hidup, sedot hidup Pendeta, Lonceng Duka |
| `sim/test/mayat-determinisme.test.ts` | Match Mayat Hidup lawan Kerajaan dua kali → hash identik; snapshot bolak-balik |
| `aset/test/manifes.test.ts` | Manifes cermin lengkap, path dan ukuran valid |
| `ui/test/hud-mayat.test.ts` | Label Jiwa, kartu bangun faksi |

Penyeimbangan: `scripts/uji-seimbang.mjs` Mayat Hidup lawan Kerajaan, 3 seed × N=30,
target win rate gabungan **40–60%**, tidak ada match < 2 menit. Hasil dicatat di PRD.

## 11. Urutan kerja

| Tahap | Isi |
|---|---|
| **M1** | Spec, alat periksa gaya, brief agy; agy mulai dengan Prajurit Tulang |
| **M2** | Data dan mekanik sim (Jiwa, Bangkit, sedot hidup, penyembuhan), tes |
| **M3** | Manifes cermin, salin aset, render, HUD, lobi |
| **M4** | AI dan uji seimbang |
| **M5** | Cek di browser, dokumentasi (PRD, README faksi), `pnpm run periksa` |

Sprite dikerjakan agy paralel dengan M2–M4. Sampai sprite jadi, renderer memakai
sprite Kerajaan yang diwarnai ulang sebagai cadangan.

---

## Catatan implementasi (2026-12-05)

Yang berbeda dari spec di atas setelah implementasi dan uji seimbang (PRD §22):

| Bagian | Spec | Implementasi | Alasan |
|---|---|---|---|
| Penggali Kubur | Biaya Jiwa sama dengan daging Pawn, tanpa batas | 0 Jiwa, maksimal 5 per Makam | Pekerja selalu bisa diganti; tanpa batas semua Penggali menambang dan ekonominya terlalu kuat |
| Jiwa dari kematian | 6 per pop, hero 20, goblin 6 | 3 per pop, hero 10, goblin 3 | Uji seimbang |
| Aliran Makam | +1 Jiwa per 120 tick (30/menit) | +1 Jiwa per 180 tick (20/menit) | Tanpa daging semua Penggali menambang; aliran gratis membuat ekonominya terlalu kuat |
| Bangkit | 40% HP setelah 180 tick (3 detik) | 30% HP setelah 300 tick (5 detik) | Uji seimbang |
| HP unit | Sama dengan Kerajaan | Prajurit 140, Pemanah 88, Pengawal 205 (±7% lebih rendah) | Bangkit membuat unit yang sama terlalu awet |
| Daging jatuh | Unit Mayat Hidup tidak menjatuhkan daging | Tetap menjatuhkan | Ekonomi daging lawan bergantung pada daging jatuh |
| Pengawal Makam | Penyerbu | Garis depan | Bertahan di depan bersama Prajurit Tulang, bukan memburu bangunan |
| Bangunan | HP sama dengan Kerajaan | HP −15%, dmg Menara Lonceng 15 | AI Mayat Hidup bertahan dan terlalu sering menang di basisnya |
| Kejadian `jiwa` | Untuk efek angka hijau | Hanya dikirim ke tim sendiri (disaring snapshot) | Info ekonomi lawan tidak dibocorkan |
