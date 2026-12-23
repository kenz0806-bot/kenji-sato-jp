#!/usr/bin/env python3
"""見出しの書体を作り直す。M PLUS 1（SIL OFL 1.1）から、このサイトの太い字に出てくる字だけを切り出し、
字の左右の空きと、隣り合う字の組の空きを、輪郭から測って詰める。
  python3 kata/moji.py <元の M PLUS 1 の ttf（太さの変わるもの）>
出すもの：moji/midashi.woff2（全ページの見出し）、moji/kopi.woff2（最初の画面の文だけ。軽い）、kata/haba.json（詰めたあとの字の幅）
字が足りないときは、Google Fonts の M PLUS 1 の太字が代わりに出るので、作り直さなくても読める。"""
import sys, os, re, json, glob, html
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.varLib import instancer
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.basePen import BasePen
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
import tempfile
KOKO = os.path.dirname(os.path.abspath(__file__)); AN = os.path.dirname(KOKO); NAI = os.path.join(AN, '../共通/naiyou')
MOTO = sys.argv[1]
KOPI = ['佐藤健司', 'がいれば、', '答え合わせが、', 'できる。']
tag = lambda s: html.unescape(re.sub(r'<[^>]+>', '\n', s))
# 太い字で組む文を集める
BUN = list(KOPI)
def atsume(x, k=None):
    if isinstance(x, str):
        if k in ('h1', 'k2', 'title', 't', 'q', 'dt', 'name', 'label', 'shuyaku', 'mijikai', 'no', 'time', 'v', 'k', 'tag', 'group', 'g', 'sub') or (k == 'html' and len(x) < 60): BUN.extend(tag(x).split('\n'))
        for s in re.findall(r'<(?:strong|b|h\d|summary)[^>]*>(.*?)</(?:strong|b|h\d|summary)>', x, re.S): BUN.extend(tag(s).split('\n'))
    elif isinstance(x, list): [atsume(v, k) for v in x]
    elif isinstance(x, dict): [atsume(v, kk) for kk, v in x.items()]
for f in glob.glob(NAI + '/pages/*.json') + [NAI + '/hensyu.json', NAI + '/kyotsu.json']: atsume(json.load(open(f, encoding='utf-8')))
for f in [os.path.join(KOKO, 'kotoba.mjs'), os.path.join(KOKO, 'bubun.mjs'), os.path.join(AN, 'index.html'), os.path.join(AN, '../共通/kakidashi.mjs')]:
    if os.path.exists(f): t = open(f, encoding='utf-8').read(); BUN += [s for s in re.findall(r"[^\x00-\x7f][^'\"<>`\n]{0,60}", t)]
BUN = [s.strip() for s in BUN if s and s.strip()]
JI = sorted({c for s in BUN for c in s if ord(c) > 0x20} | set(map(chr, range(0x21, 0x7f))) | set('　「」『』（）、。・ー―…〜：／％＋＝―←→↑↓0123456789'))
KUMI = {(a, b) for s in BUN for a, b in zip(s, s[1:]) if a.strip() and b.strip()}
class Ten(BasePen):          # 輪郭を、細かい点の列にする
    def __init__(s, gs): super().__init__(gs); s.sen = []; s.p = None
    def _moveTo(s, p): s.p = s.h = p
    def _lineTo(s, p): s.sen.append((s.p, p)); s.p = p
    def _curveToOne(s, a, b, c):
        p0 = s.p; m = p0
        for i in range(1, 9): t = i / 8; q = tuple((1-t)**3*p0[j] + 3*(1-t)**2*t*a[j] + 3*(1-t)*t*t*b[j] + t**3*c[j] for j in (0, 1)); s.sen.append((m, q)); m = q
        s.p = c
    def _qCurveToOne(s, a, c):
        p0 = s.p; m = p0
        for i in range(1, 7): t = i / 6; q = tuple((1-t)**2*p0[j] + 2*(1-t)*t*a[j] + t*t*c[j] for j in (0, 1)); s.sen.append((m, q)); m = q
        s.p = c
    def _closePath(s): s.sen.append((s.p, s.h))
    def _endPath(s): pass
YS = list(range(-100, 860, 24))
def tsukuru(ji, out, kumi):
    o = subset.Options(); o.layout_features = []; o.notdef_outline = True; o.ignore_missing_unicodes = True; o.glyph_names = True; o.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]; o.drop_tables += ['GSUB', 'GPOS', 'GDEF', 'vhea', 'vmtx', 'VORG', 'BASE', 'STAT', 'HVAR', 'VVAR', 'MVAR']
    f = TTFont(MOTO); s = subset.Subsetter(o); s.populate(text=''.join(ji)); s.subset(f)
    f = instancer.instantiateVariableFont(f, {'wght': 700}, inplace=False)
    cm, gs, hm = f.getBestCmap(), f.getGlyphSet(), f['hmtx']; hashi = {}; haba = {}
    for c in ji:
        g = cm.get(ord(c))
        if not g: continue
        pen = Ten(gs); gs[g].draw(pen); xs = [p[0] for l in pen.sen for p in l]
        if not xs: continue
        L, R, adv = min(xs), max(xs), hm[g][0]; kana = 0x3041 <= ord(c) <= 0x30ff and c not in '・ー'; kan = 0x4e00 <= ord(c) <= 0x9fff
        if c in '、。，．': a, b = 30, 130
        elif c in '」』）】': a, b = 30, 90
        elif c in '「『（【': a, b = 90, 30
        elif c == '・': a, b = 90, 90
        elif c == 'ー': a, b = 40, 40
        elif kana: a, b = 34, 34
        elif kan: a, b = 36, 36
        else: a, b = L, adv - R
        dx = a - L; w = int(round(R - L + a + b))
        if a != L or w != adv:
            gl = f['glyf'][g]
            if gl.isComposite():
                for k in gl.components: k.x += int(round(dx))
            elif gl.numberOfContours > 0:
                gl.coordinates.translate((int(round(dx)), 0)); gl.coordinates.toInt()
            gl.recalcBounds(f['glyf']); hm[g] = (w, gl.xMin)
        d = [[None, None] for _ in YS]
        for (x0, y0), (x1, y1) in pen.sen:
            for i, y in enumerate(YS):
                if (y0 <= y < y1) or (y1 <= y < y0): x = x0 + (x1 - x0) * (y - y0) / (y1 - y0) + dx; e = d[i]; e[0] = x if e[0] is None else min(e[0], x); e[1] = x if e[1] is None else max(e[1], x)
        hashi[c] = d; haba[c] = w
    f.close if False else None
    # 隣り合う字の組：高さごとの空きの平均を、一定に近づける
    kern = {}
    for a, b in sorted(kumi):
        if a not in hashi or b not in hashi or a in '、。，．「『（【' or b in '」』）】、。，．・' or ord(a) < 0x3000 or ord(b) < 0x3000: continue
        s = [min(150, (haba[a] - (p[1] if p[1] is not None else haba[a] - 150)) + (q[0] if q[0] is not None else 150)) for p, q in zip(hashi[a], hashi[b])]
        naka = s[6:36]; hei = sum(naka) / len(naka); k = 98 - hei; k = max(-70, min(18, k * .8)); k = max(k, 46 - min(s))
        if abs(k) >= 6: kern[(a, b)] = int(round(k))
    if kern:
        fea = 'feature kern {\n' + '\n'.join(f'  pos \\{cm[ord(a)]} \\{cm[ord(b)]} {v};' for (a, b), v in kern.items()) + '\n} kern;\n'
        fea = 'languagesystem DFLT dflt;\nlanguagesystem kana dflt;\nlanguagesystem hani dflt;\nlanguagesystem latn dflt;\n' + fea.replace('\\', '')
        addOpenTypeFeaturesFromString(f, fea)
    f['hhea'].advanceWidthMax = max(v[0] for v in hm.metrics.values()); f.flavor = 'woff2'; os.makedirs(os.path.dirname(out), exist_ok=True); f.save(out)
    return haba, kern, os.path.getsize(out)
def nagasa(s, h, k): return round((sum(h.get(c, 1000) for c in s) + sum(k.get(p, 0) for p in zip(s, s[1:]))) / 1000, 4)
h1, k1, o1 = tsukuru(sorted(set(''.join(KOPI))), AN + '/moji/kopi.woff2', {(a, b) for s in KOPI for a, b in zip(s, s[1:])})
h2, k2, o2 = tsukuru(JI, AN + '/moji/midashi.woff2', KUMI)
json.dump({'kopi': {s: nagasa(s, h1, k1) for s in KOPI}, 'ji': len(JI), 'kumi': len(k2)}, open(KOKO + '/haba.json', 'w'), ensure_ascii=False)
print('最初の画面', o1 // 1024, 'KB', {s: nagasa(s, h1, k1) for s in KOPI}); print('見出し', len(JI), '字', len(k2), '組', o2 // 1024, 'KB'); print({a + b: v for (a, b), v in k1.items()})
