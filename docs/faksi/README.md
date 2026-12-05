# Faksi — Peta Jalan 6 Faksi

Dokumen ini adalah rujukan untuk setiap faksi yang ditambahkan ke game. Setiap faksi
baru wajib mengikuti **kontrak faksi** di bawah, lalu mendapat spec sendiri di
`docs/superpowers/specs/` sebelum kodenya ditulis.

Genre dan semangatnya mengikuti RTS klasik dengan 4 ras, ditambah 2 ras fiksi ilmiah.
**Semua nama, unit, dan mekanik dibuat sendiri.** Jangan memakai nama unit, hero,
bangunan, atau mekanik khas dari game lain. Nama file sprite lama di `sprites-maker`
(misalnya `OrcBlademaster`) hanya nama kerja, bukan nama di dalam game.

## Daftar faksi

| # | Faksi | Identitas inti | Status |
|---|---|---|---|
| 1 | **Kerajaan** (manusia) | Bertahan dan riset | Selesai (M0–M10) |
| 2 | **Orc** | Penjarah: kuat karena menyerang | Bisa dimainkan |
| 3 | **Mayat Hidup** | Siklus kematian | Bisa dimainkan |
| 4 | **Elf Hutan** | Hutan yang hidup | Rencana |
| 5 | **Robot** | Mesin dan jaringan energi | Bisa dimainkan (dikerjakan sebelum Elf) |
| 6 | **Alien** | Mutasi dan perpindahan | Rencana |

Urutan pengerjaan mengikuti nomor. Faksi berikutnya baru dimulai setelah faksi
sebelumnya lolos uji keseimbangan (lihat bagian *Syarat selesai*).

## Identitas per faksi

Faksi 3–6 masih draf. Isinya arah, bukan keputusan. Setiap faksi dibahas ulang saat
gilirannya tiba.

### 1. Kerajaan — bertahan dan riset

- Tower pertahanan, riset 3 tingkat, Monk menyembuhkan otomatis.
- Ekonomi stabil: pekerja banyak dan bangunan kuat.
- Lemah kalau ditekan terus sebelum riset selesai.

### 2. Orc — penjarah

- Membunuh unit dan merusak bangunan musuh memberi **rampasan** emas dan daging.
- Bangunan murah dan cepat dibangun, tapi HP-nya rendah.
- Pekerja lebih sedikit dan ekonomi pasif lemah, jadi Orc harus terus menekan.
- Mekanik kedua: **Genderang Perang**. Bar Amarah tim terisi dari kerusakan; saat penuh, tekan `G` untuk serangan dan gerak lebih cepat selama 10 detik.
- Detail lengkap: [spec Orc](../superpowers/specs/2026-12-04-faksi-orc-design.md), hasil uji keseimbangan di PRD §21.

### 3. Mayat Hidup — siklus kematian

- **Jiwa** menggantikan daging: setiap kematian (kawan, lawan, atau goblin) dalam 320 px
  dari bangunan aktif mereka memberi 3 Jiwa per pop (hero 10), dan tiap Makam Agung
  mengalirkan 30 Jiwa per menit.
- Prajurit Tulang dan Pengawal Makam **bangkit sekali** 5 detik setelah mati dengan 30% HP.
- Penggali Kubur tidak memanen domba dan dibatasi per Makam. Unit 8% lebih lambat dan
  hanya dipulihkan efek Mayat Hidup (sedot hidup Pendeta Ratap, Lonceng Duka).
- Detail lengkap: [spec Mayat Hidup](../superpowers/specs/2026-12-05-faksi-mayat-hidup-design.md), hasil uji keseimbangan di PRD §22.

### 4. Elf Hutan — hutan yang hidup (draf)

- Pekerja bisa **menanam pohon**, jadi kayu bisa diperbarui dan hutan bisa dijadikan tembok.
- Unit mendapat bonus (regenerasi atau sulit terlihat) saat berdiri dekat pohon.
- Kuat di jarak jauh, rapuh di jarak dekat.

### 5. Robot — mesin dan jaringan energi

- **Energi** menggantikan daging: Inti Pabrik dan tiap Pembangkit aktif menghasilkan
  30 Energi per menit. Unit Rakit tidak memanen domba dan dibatasi per Inti.
- **Jaringan daya**: bangunan produksi, Menara Tesla, dan Stasiun Rakit Ulang hanya
  bekerja dalam 400 px dari Inti atau Pembangkit. Hancurkan Pembangkitnya dan
  antrean latih, riset, serta menaranya berhenti.
- Unit 10% lebih tangguh dan 6% lebih lambat; hanya diperbaiki Teknisi dan Lonjakan Daya.
- Sprite **digambar baru** di atas susunan sheet Kerajaan, bukan cat ulang.
- Detail lengkap: [spec Robot](../superpowers/specs/2026-12-05-faksi-robot-design.md), hasil uji keseimbangan di PRD §23.

### 6. Alien — mutasi dan perpindahan (draf)

- Unit **bermutasi** setelah mengumpulkan cukup pembunuhan dan berganti bentuk menjadi
  versi yang lebih kuat.
- Bangunan bisa dipindah ke tempat lain dengan waktu jeda.
- Satu sumber daya gabungan (**Biomassa**) menggantikan emas, kayu, dan daging.

## Kontrak faksi

Setiap faksi wajib mendefinisikan hal berikut di `packages/sim`. Bentuk datanya
ditetapkan oleh spec fondasi faksi (tahap 1 Orc).

| Bagian | Isi minimal |
|---|---|
| **Identitas** | Nama, ringkasan satu kalimat, mekanik unik (1–2, tidak lebih) |
| **Sumber daya** | Sumber daya yang dipakai, cara mendapatkannya, aturan supply |
| **Bangunan** | Pusat (drop-off + pekerja), supply, 3 bangunan produksi, pertahanan, bangunan hero |
| **Unit** | 1 pekerja + minimal 5 unit reguler |
| **Hero** | 3–4 hero, masing-masing dengan skill aktif |
| **Riset** | Minimal 3 jalur riset |
| **Tempur** | Setiap unit memakai tipe serangan (`tebas`/`tusuk`/`sihir`) dan baju yang sudah ada. Tipe baru hanya boleh ditambah lewat spec |
| **AI** | Profil AI yang bisa memainkan faksi ini di semua tingkat kesulitan |
| **Aset** | Lihat *Aset* di bawah |

Aturan tetap:

- `packages/sim` tetap deterministik dan tidak menyentuh DOM. Mekanik faksi tidak
  boleh membaca waktu nyata atau `Math.random`.
- Data faksi adalah satu-satunya sumber angka. Jangan menulis angka unit di renderer,
  UI, atau AI.
- Faksi dipilih per slot di lobi, sama seperti pilihan hero. Dua pemain boleh memakai
  faksi yang sama.

## Aset

Urutan sumber aset tetap mengikuti PRD §16.1. Untuk faksi baru, sebagian besar
aset harus dibuat sendiri.

| Sumber | Untuk |
|---|---|
| `~/project/game/sprites-maker` | Sprite beranimasi. Digambar lewat skrip `draw_*.js` yang dijalankan LibreSprite (`tools/libresprite/squashfs-root/AppRun`) |
| agy CLI (subagent `image-generator`) | Hanya gambar diam: potret hero, ikon, konsep. Hasilnya dirapikan dulu di LibreSprite atau Krita |
| ImageMagick | Mengganti warna, memotong, dan menggabung sheet |

Syarat setiap unit:

- Animasi **Idle, Walk, Attack, Death**, frame 192×192, sama seperti sprite Orc yang ada.
- Minimal 4 warna: Blue, Red, Yellow, Purple. Warna hijau dan hitam memakai pewarnaan
  otomatis di renderer.
- Bangunan punya 3 keadaan: aktif, konstruksi, hancur.

Sprite yang sudah jadi disalin ke `custom_assets/<Faksi>/` dan didaftarkan di
`packages/aset/src/manifes.ts`, supaya pemeriksaan path dan ukuran di CI ikut berjalan.

### Ketersediaan aset saat ini

| Faksi | Yang sudah ada | Yang belum |
|---|---|---|
| Kerajaan | Lengkap | — |
| Orc | Lengkap: pekerja, 5 unit, 3 hero, 7 bangunan + Altar Leluhur, disalin ke `custom_assets/Orc` | — |
| Mayat Hidup | Lengkap: 99 sheet cermin set Kerajaan yang dicat ulang agy CLI lewat LibreSprite dan lolos `scripts/periksa-gaya.py`, disalin ke `custom_assets/MayatHidup` | — |
| Elf Hutan | — | Semua |
| Robot | Lengkap: 99 sheet susunan set Kerajaan yang **digambar baru** (bukan cat ulang) oleh Claude Code lewat skrip LibreSprite di `sprites-maker/robot`, lolos `scripts/periksa-gaya.py --baru`, disalin ke `custom_assets/Robot` | — |
| Alien | — | Semua |

## Syarat selesai

Sebuah faksi dianggap selesai kalau:

1. Bisa dipilih di lobi dan dimainkan lewat LAN maupun lawan AI.
2. Semua aset lolos pemeriksaan manifes.
3. `pnpm run periksa` lulus.
4. Uji keseimbangan AI lawan AI (`scripts/uji-seimbang.mjs`, 3 set seed seperti AC-19.2)
   memberi tingkat kemenangan **40–60%** melawan setiap faksi yang sudah selesai,
   dan tidak ada match yang selesai di bawah 2 menit.
