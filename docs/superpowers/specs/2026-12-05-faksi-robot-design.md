# Design Spec: Faksi Robot

**Tanggal:** 2026-12-05
**Dasar:** fondasi multi-faksi dari [spec Orc](2026-12-04-faksi-orc-design.md) dan pola cermin aset dari [spec Mayat Hidup](2026-12-05-faksi-mayat-hidup-design.md)
**Rujukan:** [`docs/faksi/README.md`](../../faksi/README.md) faksi #5 (dikerjakan sebelum Elf atas permintaan pemilik proyek)

---

## 1. Tujuan

Menambah **Robot** sebagai faksi keempat. Pemilik proyek menyerahkan rancangan
ke Claude Code dengan dua syarat: berbeda dari faksi yang sudah ada, dan sprite-nya
**digambar baru** (bukan cat ulang) dengan nada gaya Tiny Swords, dibuat oleh agy
CLI dengan arahan Claude Code.

| Keputusan | Pilihan |
|---|---|
| Identitas | **Mesin dan jaringan energi** |
| Ekonomi | Gold dan kayu seperti biasa; **Energi menggantikan daging**, dihasilkan Pembangkit |
| Mekanik kedua | **Jaringan daya**: bangunan hanya bekerja di dalam jangkauan Inti atau Pembangkit |
| Kelemahan | Unit 6% lebih lambat; hanya bisa diperbaiki Teknisi dan skill Robot; Pembangkit jadi titik lemah |
| Basis seni | Sprite baru di atas **susunan sheet Kerajaan** (ukuran frame, baris animasi, dan jumlah frame sama), nada Tiny Swords |
| Pembuatan sprite | agy CLI (`Gemini 4 Neon (XHigh)`) menggambar lewat LibreSprite; Claude Code meninjau |
| Nama | Semua orisinal |

Beda dengan faksi yang ada:

| | Kerajaan | Orc | Mayat Hidup | **Robot** |
|---|---|---|---|---|
| Sumber ke-3 | Daging (domba, daging jatuh) | Daging + rampasan | Jiwa dari kematian | **Energi dari bangunan** |
| Kekuatan | Riset, Monk | Menyerang, Genderang | Bertahan, Bangkit | **Ekonomi pasif stabil, unit tangguh** |
| Kelemahan | Ditekan awal | Pekerja dibatasi | Lambat | **Basis bisa "dimatikan" dengan menghancurkan Pembangkit** |

---

## 2. Data faksi

Kunci faksi `'robot'`, label **Robot**. Kunci unit dan bangunan diberi awalan `rb`.
Data di `packages/sim/src/definisi/robot.ts`, didaftarkan di `FAKSI_DEF` dan `HERO_FAKSI`.

Angka awal diturunkan dari padanan Kerajaan: HP +10%, kecepatan −6%, daging diganti
Energi dengan jumlah sama. Pekerja dibatasi **7 per Inti** (pelajaran dari Mayat
Hidup: faksi tanpa daging membebaskan semua pekerja untuk menambang).

### 2.1 Unit

| Kunci | Nama | Susunan sheet | Peran | Catatan |
|---|---|---|---|---|
| `rbRakit` | Unit Rakit | Pawn | Pekerja | Maks 7 per Inti, tidak memanen domba/daging, tanpa biaya Energi |
| `rbPenjaga` | Penjaga Baja | Warrior | Garis depan | |
| `rbPenembak` | Penembak Baut | Archer | Jarak jauh | |
| `rbPendobrak` | Pendobrak | Lancer | Penyerbu | ×1,5 kerusakan ke bangunan |
| `rbTeknisi` | Teknisi | Monk | Penyembuh | Hanya memperbaiki unit Robot |

### 2.2 Hero

| Kunci | Nama | Susunan sheet | Skill | Efek | Jeda |
|---|---|---|---|---|---|
| `rbKomandan` | Kordo, Komandan Inti | Hero king | Lonjakan Daya | Perbaiki unit Robot 100 HP radius 210, +15 Energi | 11 dtk |
| `rbPelebur` | Bram, Pelebur | Hero champion | Hantaman Piston | 85 kerusakan radius 150, dorong 50 | 10 dtk |
| `rbPenyambung` | Ilya-7, Penyambung Arus | Monk | Badai Arus | 85 kerusakan radius 170 | 11 dtk |

Ilya-7 menyerang jarak jauh (jarak 200, sihir).

### 2.3 Bangunan

| Kunci | Nama | Fungsi | Susunan sheet |
|---|---|---|---|
| `rbInti` | Inti Pabrik | pusat (memberi daya) | Castle |
| `rbPembangkit` | Pembangkit | supply (memberi daya, +Energi) | House |
| `rbBengkel` | Bengkel Rakit | produksi1 (Penjaga, Pendobrak) | Barracks |
| `rbGudang` | Gudang Senjata | produksi2 (Penembak) | Archery |
| `rbLab` | Lab Arus | produksi3 (Teknisi) | Monastery |
| `rbMenara` | Menara Tesla | pertahanan | Tower |
| `rbStasiun` | Stasiun Rakit Ulang | altar | Altar |

Ukuran, HP, dan harga awal sama dengan padanan Kerajaan.

### 2.4 Riset

**Bilah Baja** (+Tebas, Bengkel), **Pelat Baja** (+Baju, Bengkel), **Laras Presisi**
(+Tusuk, Gudang), **Kumparan Arus** (+Sihir, Lab). Angka sama dengan Kerajaan.

---

## 3. Energi

- Disimpan di slot `sumberDaya.daging` (seperti Jiwa). HUD menampilkan label
  **Energi** untuk tim Robot, huruf biaya `e`.
- Tiap **Pembangkit aktif** memberi **+1 Energi per 120 tick**; tiap **Inti aktif**
  juga +1 per 120 tick.
- Energi awal sama dengan daging awal.
- Unit Rakit tidak memanen domba atau daging jatuh. Unit Robot yang mati tetap
  menjatuhkan daging (rongsokan) untuk dipungut lawan (pelajaran Mayat Hidup: ekonomi
  daging lawan bergantung pada daging jatuh).
- Kejadian `energi {tim, jumlah, x, y}` tidak dipancarkan per detik (terlalu ramai);
  HUD cukup menampilkan angkanya.

## 4. Jaringan daya

- Bangunan Robot dengan fungsi `produksi1/2/3`, `pertahanan`, dan `altar` **berdaya**
  kalau berada dalam **400 px** dari Inti atau Pembangkit Robot aktif milik tim yang sama.
- Bangunan tanpa daya: antrean latih, riset, dan bangkit hero **berhenti** (waktunya
  tidak berkurang); menara tidak menembak. Begitu daya kembali, semuanya lanjut.
- Status dihitung ulang tiap 30 tick di `langkahRobot` dan disimpan sebagai
  `Bangunan.tanpaDaya` (hanya pernah `true` untuk bangunan Robot). Hash memasukkan
  tanda `~` untuk bangunan tanpa daya, jadi hash faksi lain tidak berubah.
- Bangunan boleh didirikan di luar jaringan (pemain diberi tahu lewat tampilan redup).
- AI menaruh bangunan di sekitar Inti, jadi selalu di dalam jaringan.

## 5. Perbaikan

- `FAKSI_DEF.sembuhSendiri` (Mayat Hidup dan Robot `true`): unit faksi itu hanya bisa
  dipulihkan efek dari faksi yang sama. Menggantikan pemeriksaan khusus Mayat Hidup.
- **Teknisi** memakai perilaku Monk (menyembuhkan otomatis), hanya ke unit Robot.
- **Lonjakan Daya** (Kordo) hanya memperbaiki unit Robot dan menambah 15 Energi.

## 6. Aset

### 6.1 Prinsip

Set Robot memakai **susunan sheet Kerajaan**: setiap sheet Robot punya ukuran,
ukuran frame, jumlah frame, dan arti baris yang sama dengan sheet Kerajaan
padanannya, di `custom_assets/Robot/<pack>/<path asli>`. Renderer menggambar unit
Robot dengan kode Kerajaan dan sumber cermin, seperti Mayat Hidup. Yang berbeda:
**gambarnya baru**, bukan cat ulang.

Nada Tiny Swords yang wajib dijaga:

- Proporsi chibi: kepala besar, badan pendek, tinggi karakter mendekati padanan Kerajaan.
- Outline gelap `#161c2e` 1 px di seluruh tepi.
- Palet kecil (≤ 24 warna per sheet), blok warna rata dengan 1–2 nada bayangan, tanpa gradasi halus.
- Bayangan elips di kaki sama seperti aslinya (alfa sama).
- Warna tim di bagian yang mudah dikenali (panel dada, lampu, bendera).

### 6.2 Kriteria gaya (`scripts/periksa-gaya.py --baru`)

1. Ukuran sheet sama dengan padanan.
2. Frame yang kosong di asli tetap kosong; frame berisi tetap berisi.
3. Tinggi isi tiap frame 70–130% dari asli; tepi bawah (kaki) selisih ≤ 6 px.
4. Outline `#161c2e` minimal 60% dari piksel tepi.
5. Semua warna dari palet Robot ∪ warna tim sheet asli ∪ bayangan asli; tidak ada alfa baru.
6. Jumlah warna ≤ 24.
7. Minimal 60% piksel isi berubah dibanding asli (benar-benar gambar baru).

### 6.3 Loop iterasi

Sama seperti Mayat Hidup: agy menggambar satu tema dan menjalankan pemeriksa,
Claude Code meninjau lembar kontak (asli | baru), koreksi maksimal 5 putaran per
tema. Penjaga Baja dikerjakan pertama sebagai acuan gaya.

---

## 7. Klien

- Lobi: `'robot'` masuk `FAKSI`; hero Kordo, Bram, Ilya-7.
- HUD: label Energi, huruf `e`, pita "<WARNA> PABRIK BAJA", kartu bangunan tanpa daya
  diberi tanda "Tanpa daya".
- Render: cermin seperti Mayat Hidup; bangunan tanpa daya digambar redup.

## 8. AI

- Urutan bangun berbasis fungsi yang sudah ada; pekerja tidak pernah ke domba/daging.
- Bangunan baru ditaruh dalam 400 px dari Inti (sudah begitu: acak ±420 dipersempit
  ke ±360 untuk tim Robot).

## 9. Determinisme, hash, LAN

- `KeadaanTim` tidak bertambah blok baru; `Bangunan.tanpaDaya` hanya diisi untuk
  bangunan Robot. Hash Kerajaan, Orc, dan Mayat Hidup tidak berubah.
- Snapshot membawa `tanpaDaya`.

## 10. Pengujian

| File | Isi |
|---|---|
| `sim/test/regresi-hash.test.ts` | Tetap lulus tanpa perubahan |
| `sim/test/robot.test.ts` | Data, Energi dari Pembangkit/Inti, jaringan daya (antrean berhenti, menara diam), batas Rakit, perbaikan hanya Robot, Lonjakan Daya |
| `sim/test/robot-determinisme.test.ts` | AI Robot lawan Kerajaan dua kali → hash identik, AI hanya membangun isi faksi Robot, tidak mengirim Rakit ke domba |
| `ui/test/hud-robot.test.ts` | Label Energi, kartu bangun Robot, pita |

Penyeimbangan: Robot lawan Kerajaan, Orc, dan Mayat Hidup, 3 seed, target 40–60%.

## 11. Urutan kerja

| Tahap | Isi |
|---|---|
| **R1** | Spec, brief agy, daftar aset, `periksa-gaya.py --baru`; agy mulai dengan Penjaga Baja |
| **R2** | Data dan mekanik sim, generalisasi `sembuhSendiri`/`tanpaDaging`, tes |
| **R3** | Manifes cermin Robot, salin aset, render, HUD, lobi |
| **R4** | AI dan uji seimbang |
| **R5** | Dokumentasi, `pnpm run periksa`, commit |

## Catatan implementasi (2026-12-05)

Yang berbeda dari spec di atas setelah implementasi dan uji seimbang (PRD §23):

| Bagian | Spec | Implementasi | Alasan |
|---|---|---|---|
| Unit Rakit | Maks 7 per Inti | Maks **5** per Inti | Uji seimbang: dengan 6 Robot menang 62–63% lawan semua faksi |
| Lonjakan Daya | Perbaiki 100 HP, +15 Energi | Perbaiki **75** HP, **+10** Energi | Kordo hero terkuat; uji seimbang |
| Penempatan AI | Acak ±360 dari Inti | Acak ±300; menara maju 260, geser 90 (faksi lain 420 / 380 / 140) | Bangunan AI tetap di dalam jaringan 400 px |
| Pembuat sprite | agy CLI menggambar, Claude Code meninjau | Penjaga Baja oleh agy; semua sheet lain **digambar Claude Code** lewat skrip LibreSprite (`skrip/figur_umum.js` untuk figur, `skrip/bangunan.js` untuk bangunan) | Kuota agy terlalu lambat |
| Bentuk Unit Rakit | Robot kecil gempal berkaki | **Kepala saja** yang melayang di atas api pendorong, tangan bola baja melayang, kubah berwarna tim | Usul pengguna (2026-12-05). Piksel kepala dibuat [agent-sprite-forge](https://github.com/0x0funky/agent-sprite-forge) (`pixel_look.py ask-redraw`, penggaris tanpa AI dari desain yang digambar agy) dalam dua ukuran, 63 baris untuk sheet free dan 50 untuk u010; `sprites-maker/robot/kepala_asf/ubah.py` mengubahnya jadi data piksel dan `figur_umum.js` menempelkannya, jadi semua pose kerja tetap dari skrip |
| Pemeriksa gaya | Palet Robot | Palet Robot ditambah warna outline `#161c2e` | Sheet efek asli tidak punya outline, padahal outline wajib |
| Tes jaringan daya AI | Tidak ada bangunan tanpa daya | Boleh tanpa daya bila Inti/Pembangkit di dekatnya dihancurkan | Lawan memang bisa mematikan basis Robot (kelemahan yang disengaja) |
