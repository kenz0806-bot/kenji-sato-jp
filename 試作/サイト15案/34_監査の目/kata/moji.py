#!/usr/bin/env python3
"""小さな書体を2つ作る（元は M PLUS 2。SIL OFL 1.1）。 python3 kata/moji.py <M PLUS 2 の太さ500の ttf>
moji/kopi.woff2 … 最初の画面の文だけ（先に届く）   moji/yaku.woff2 … 見出しの約物を半角の幅に詰める"""
import sys, os, re
from fontTools.ttLib import TTFont
from fontTools import subset
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
K = open(os.path.join(D, 'kata/kotoba.mjs'), encoding='utf-8').read()
KOPI = ''.join(sorted(set(''.join(re.findall(r"(?:kakidashi|tsuzuki|jimusho) = '([^']+)'", K)) + '0123456789')))
YAKU = '、。，．「」『』（）・：'
def tsukuru(ji, out, na):
    f = TTFont(sys.argv[1]); o = subset.Options(); o.layout_features = []; o.notdef_outline = True; o.drop_tables += ['GSUB', 'GPOS', 'GDEF', 'vhea', 'vmtx', 'VORG', 'BASE', 'STAT', 'HVAR', 'MVAR']
    s = subset.Subsetter(o); s.populate(text=ji); s.subset(f); cm, hm, gl = f.getBestCmap(), f['hmtx'], f['glyf']
    for c in ji:
        if c not in YAKU or ord(c) not in cm: continue
        g = cm[ord(c)]; q = gl[g]; adv, lsb = hm[g]; w = 560 if c in '・：' else 500; dx = -500 if c in '「『（' else -(adv - w) // 2 if c in '・：' else 0
        if dx: q.coordinates.translate((dx, 0)); q.recalcBounds(gl)
        hm[g] = (w, q.xMin)
    for r in f['name'].names:
        if r.nameID in (1, 3, 4, 6, 16): r.string = na
    f.flavor = 'woff2'; os.makedirs(os.path.join(D, 'moji'), exist_ok=True); f.save(os.path.join(D, 'moji', out)); print(out, len(ji), os.path.getsize(os.path.join(D, 'moji', out)))
tsukuru(KOPI, 'kopi.woff2', 'M34 Kopi'); tsukuru(YAKU, 'yaku.woff2', 'M34 Yaku')
