#!/usr/bin/env python3
"""Pemeriksa gaya sprite faksi turunan Tiny Swords (spec Mayat Hidup §6.3).

Membandingkan sheet hasil cat ulang dengan sheet asli Tiny Swords, lalu
memeriksa aturan yang membuat gayanya tetap sama dengan pack asli:

  1. ukuran sheet sama;
  2. kotak batas karakter per frame selisih <= 2 px tiap sisi (tetap chibi);
  3. outline gelap asli (#161c2e) tetap dipakai di tepi sprite;
  4. semua warna berasal dari palet asli sheet itu atau palet faksi;
  5. jumlah warna <= jumlah warna asli + 6;
  6. sheet benar-benar dicat ulang (>= 20% piksel berubah).

Pemakaian:
  python3 scripts/periksa-gaya.py DAFTAR.json AKAR_HASIL [--tema prajurit] [--banding keluar.png]

DAFTAR.json berisi entri {sumber, tujuan, tema, fw, fh, kolom, baris}.
Hasil dicari di AKAR_HASIL/<tujuan>. Kode keluar 1 kalau ada yang gagal.
"""

import argparse
import json
import os
import sys

from PIL import Image

OUTLINE = (0x16, 0x1C, 0x2E)

# Palet faksi Mayat Hidup. Nada dan kecerahannya mengikuti palet Tiny Swords:
# sedikit warna, kontras jelas, tanpa gradasi halus.
PALET_MAYAT = {
    # tulang
    (0xE8, 0xDC, 0xC0), (0xC3, 0xB3, 0x93), (0x8F, 0x7F, 0x6B),
    # besi berkarat
    (0x6B, 0x6F, 0x7A), (0x47, 0x4B, 0x57), (0x2E, 0x31, 0x40), (0x8A, 0x5A, 0x3C),
    # kain busuk dan kabut ungu
    (0x5B, 0x3F, 0x6E), (0x3B, 0x29, 0x50), (0x7E, 0x63, 0x95),
    # cahaya jiwa
    (0x9B, 0xE3, 0x6B), (0x4F, 0xAE, 0x5A), (0xD4, 0xF7, 0xA8),
    # batu nisan
    (0x9A, 0xA0, 0xA6), (0x6D, 0x73, 0x7A), (0x4A, 0x4F, 0x57),
    # kayu mati
    (0x5A, 0x46, 0x36), (0x3D, 0x2F, 0x26),
}

BATAS_BBOX = 2
TAMBAHAN_WARNA = 6
MIN_BERUBAH = 0.20


def bingkai(im, fw, fh, kolom, baris):
    for r in range(baris):
        for c in range(kolom):
            kotak = (c * fw, r * fh, (c + 1) * fw, (r + 1) * fh)
            if kotak[2] <= im.size[0] and kotak[3] <= im.size[1]:
                yield (r, c), im.crop(kotak)


def warna_tepi(im):
    w, h = im.size
    px = im.load()
    tepi = {}
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                X, Y = x + dx, y + dy
                if X < 0 or Y < 0 or X >= w or Y >= h or px[X, Y][3] == 0:
                    tepi[(r, g, b)] = tepi.get((r, g, b), 0) + 1
                    break
    return tepi


def periksa(entri, akar_hasil):
    salah = []
    hasil_path = os.path.join(akar_hasil, entri['tujuan'])
    if not os.path.exists(hasil_path):
        return ['belum ada']
    asli = Image.open(entri['sumber']).convert('RGBA')
    baru = Image.open(hasil_path).convert('RGBA')
    if asli.size != baru.size:
        return [f'ukuran {baru.size} != asli {asli.size}']

    fw, fh = entri['fw'], entri['fh']
    kolom, baris = entri['kolom'], entri['baris']
    bbox_buruk = []
    for (pos, fa), (_, fb) in zip(bingkai(asli, fw, fh, kolom, baris), bingkai(baru, fw, fh, kolom, baris)):
        ba, bb = fa.getbbox(), fb.getbbox()
        if ba is None and bb is None:
            continue
        if ba is None or bb is None:
            bbox_buruk.append(f'{pos}: kosong di salah satu sheet')
            continue
        selisih = max(abs(p - q) for p, q in zip(ba, bb))
        if selisih > BATAS_BBOX:
            bbox_buruk.append(f'{pos}: bbox selisih {selisih}px')
    if bbox_buruk:
        salah.append(f'{len(bbox_buruk)} frame keluar batas bbox, mis. {bbox_buruk[0]}')

    ta, tb = warna_tepi(asli), warna_tepi(baru)
    fa = ta.get(OUTLINE, 0) / max(1, sum(ta.values()))
    fb = tb.get(OUTLINE, 0) / max(1, sum(tb.values()))
    if fb < fa - 0.05:
        salah.append(f'outline #161c2e di tepi {fb:.0%} < asli {fa:.0%}')

    da, db = asli.getdata(), baru.getdata()
    warna_asli = {p[:3] for p in da if p[3] > 0}
    alfa_asli = {p[3] for p in da}
    diizinkan = warna_asli | PALET_MAYAT
    warna_baru = {p[:3] for p in db if p[3] > 0}
    asing = warna_baru - diizinkan
    if asing:
        contoh = ', '.join('#%02x%02x%02x' % c for c in list(asing)[:4])
        salah.append(f'{len(asing)} warna di luar palet, mis. {contoh}')
    alfa_asing = {p[3] for p in db} - alfa_asli
    if alfa_asing:
        salah.append(f'nilai alfa baru {sorted(alfa_asing)[:4]} (tidak ada di asli)')
    if len(warna_baru) > len(warna_asli) + TAMBAHAN_WARNA:
        salah.append(f'{len(warna_baru)} warna > asli {len(warna_asli)} + {TAMBAHAN_WARNA}')

    opak = sum(1 for p in da if p[3] > 0)
    berubah = sum(1 for p, q in zip(da, db) if p[3] > 0 and p != q)
    if opak and berubah / opak < MIN_BERUBAH:
        salah.append(f'hanya {berubah / opak:.0%} piksel berubah (< {MIN_BERUBAH:.0%})')
    return salah


def banding(daftar, akar_hasil, keluar, zoom=2):
    """Lembar banding: tiap baris = frame pertama tiap baris animasi, asli | baru."""
    potong = []
    for e in daftar:
        hasil_path = os.path.join(akar_hasil, e['tujuan'])
        if not os.path.exists(hasil_path):
            continue
        asli = Image.open(e['sumber']).convert('RGBA')
        baru = Image.open(hasil_path).convert('RGBA')
        for r in range(e['baris']):
            kotak = (0, r * e['fh'], e['fw'], (r + 1) * e['fh'])
            fa, fb = asli.crop(kotak), baru.crop(kotak)
            if fa.getbbox() is None:
                continue
            potong.append((fa, fb))
    if not potong:
        return False
    lebar = max(a.size[0] for a, _ in potong) * zoom
    tinggi = sum(a.size[1] for a, _ in potong) * zoom
    lembar = Image.new('RGBA', (lebar * 2 + 8, tinggi), (88, 140, 88, 255))
    y = 0
    for fa, fb in potong:
        za = fa.resize((fa.size[0] * zoom, fa.size[1] * zoom), Image.NEAREST)
        zb = fb.resize((fb.size[0] * zoom, fb.size[1] * zoom), Image.NEAREST)
        lembar.alpha_composite(za, (0, y))
        lembar.alpha_composite(zb, (lebar + 8, y))
        y += za.size[1]
    lembar.save(keluar)
    return True


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('daftar')
    ap.add_argument('akar_hasil')
    ap.add_argument('--tema', help='hanya entri dengan tema ini (boleh dipisah koma)')
    ap.add_argument('--banding', help='tulis lembar banding asli|baru ke file ini')
    ap.add_argument('--semua', action='store_true', help='laporkan juga yang belum dibuat')
    arg = ap.parse_args()

    daftar = json.load(open(arg.daftar))
    if arg.tema:
        tema = set(arg.tema.split(','))
        daftar = [e for e in daftar if e['tema'] in tema]

    gagal = 0
    lolos = 0
    for e in daftar:
        salah = periksa(e, arg.akar_hasil)
        if salah == ['belum ada']:
            if arg.semua:
                print(f'..   {e["tujuan"]}: belum ada')
            continue
        if salah:
            gagal += 1
            print(f'GAGAL {e["tujuan"]}')
            for s in salah:
                print(f'      - {s}')
        else:
            lolos += 1
            print(f'LOLOS {e["tujuan"]}')
    print(f'\n{lolos} lolos, {gagal} gagal dari {len(daftar)} entri')
    if arg.banding and banding(daftar, arg.akar_hasil, arg.banding):
        print(f'lembar banding: {arg.banding}')
    sys.exit(1 if gagal else 0)


if __name__ == '__main__':
    main()
