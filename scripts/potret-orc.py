#!/usr/bin/env python3
"""Membuat potret 64x64 hero Orc dari frame Idle pertama sheet-nya.

    python3 scripts/potret-orc.py

Jalankan setelah scripts/salin-aset-orc.mjs. Hasil: custom_assets/Orc/Heroes/<Warna>/<Hero>_Portrait.png
Potret = bagian atas badan (kepala + bahu) dari isi frame, diskalakan nearest-neighbour.
"""
from pathlib import Path
from PIL import Image

AKAR = Path(__file__).resolve().parent.parent / 'custom_assets' / 'Orc' / 'Heroes'
HERO = ['OrcWarchief', 'OrcBlademaster', 'OrcArchShaman']
UKURAN = 64

for warna in ['Blue', 'Red', 'Yellow', 'Purple']:
    for h in HERO:
        sheet = Image.open(AKAR / warna / f'{h}.png').convert('RGBA')
        frame = sheet.crop((0, 0, 192, 192))
        kiri, atas, kanan, bawah = frame.getbbox()
        lebar = kanan - kiri
        # Persegi dari puncak kepala setinggi lebar isi (maks 70% tinggi isi).
        sisi = min(max(lebar, 40), int((bawah - atas) * 0.7))
        cx = (kiri + kanan) // 2
        kotak = (cx - sisi // 2, atas - 2, cx - sisi // 2 + sisi, atas - 2 + sisi)
        potret = frame.crop(kotak).resize((UKURAN, UKURAN), Image.NEAREST)
        potret.save(AKAR / warna / f'{h}_Portrait.png')
        print('✔', warna, h)
