# トップの壁の行の字と、題の上下2行（kata/kotoba.mjs の TSUZUKI）を、輪郭の点にして js/hekimen-ji.js に書き出す。文を変えたら、1度だけ動かす
#   python3 -I kata/kabe-ji.py <M PLUS 1 の可変フォント.ttf> [出力.js]      （pip install fonttools。書体は Google Fonts の「M PLUS 1」）
import sys, os, re, statistics
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.recordingPen import DecomposingRecordingPen

KOKO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(KOKO, 'js/hekimen-ji.js')
L = [re.sub(r'<[^>]+>', '', t).strip() for t in re.findall(r'<button class="kb-gyo"[^>]*>(.*?)</button>', open(os.path.join(KOKO, 'index.html'), encoding='utf-8').read(), re.S)]
DAI = re.findall(r"'([^']+)'", re.search(r'export const TSUZUKI = \[(.*?)\]', open(os.path.join(KOKO, 'kata/kotoba.mjs'), encoding='utf-8').read()).group(1)); NL = len(L); L = L + DAI
AIDA, KANA = .05, .86                # 字と字のあいだ（1字の幅に対して）、かなをどこまで上下いっぱいに近づけるか

f = instancer.instantiateVariableFont(TTFont(sys.argv[1]), {'wght': 900}); gs = f.getGlyphSet(); cm = f.getBestCmap()

def mag(p0, p1, p2, out, d=0):        # 曲線を、目で見て分からない細かさまで割る
    mx = (p0[0] + 2 * p1[0] + p2[0]) / 4; my = (p0[1] + 2 * p1[1] + p2[1]) / 4; lx = (p0[0] + p2[0]) / 2; ly = (p0[1] + p2[1]) / 2
    if d > 6 or ((mx - lx) ** 2 + (my - ly) ** 2) ** .5 < 1.5: out.append(p2); return
    a = ((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2); b = ((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2); mag(p0, a, (mx, my), out, d + 1); mag((mx, my), b, p2, out, d + 1)

def sen(p0, p1, out):                 # 長い横線は、たわめるように割る
    n = max(1, int(abs(p1[0] - p0[0]) // 230) + (1 if abs(p1[0] - p0[0]) > 230 else 0))
    for i in range(1, n + 1): out.append((p0[0] + (p1[0] - p0[0]) * i / n, p0[1] + (p1[1] - p0[1]) * i / n))

def rinkaku(c):
    pen = DecomposingRecordingPen(gs); gs[cm[ord(c)]].draw(pen); C = []; cur = None
    for op, a in pen.value:
        if op == 'moveTo': cur = [a[0]]; C.append(cur)
        elif op == 'lineTo': sen(cur[-1], a[0], cur)
        elif op == 'qCurveTo':
            p = list(a)
            if p[-1] is None:         # 角のない輪郭
                p = p[:-1]; s = ((p[-1][0] + p[0][0]) / 2, (p[-1][1] + p[0][1]) / 2); cur = [s]; C.append(cur); p = p + [s]
            q = p[:-1]; e = p[-1]
            for i, k in enumerate(q):
                n = e if i == len(q) - 1 else ((k[0] + q[i + 1][0]) / 2, (k[1] + q[i + 1][1]) / 2); mag(cur[-1], k, n, cur)
        elif op == 'curveTo': raise SystemExit('この書体の曲線の形には対応していない')
        elif op in ('closePath', 'endPath'):
            if len(cur) > 1 and cur[0] != cur[-1]: sen(cur[-1], cur[0], cur)
    return C

def hako(C): x = [p[0] for c in C for p in c]; y = [p[1] for c in C for p in c]; return min(x), min(y), max(x), max(y)
ref = [hako(rinkaku(c)) for c in '増高認連関算']; ue = statistics.median(b[3] for b in ref); st = statistics.median(b[1] for b in ref); H = ue - st

A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
def ji(n, k):
    n = max(0, min(64 ** k - 1, int(round(n)))); s = ''
    for _ in range(k): s = A[n % 64] + s; n //= 64
    return s

R = []; tot = 0
for s in L:
    X = 0; row = []
    for i, c in enumerate(s):
        C = rinkaku(c); x0, y0, x1, y1 = hako(C); hh = y1 - y0
        if c in '、。' or hh < H * .55: fy = lambda y: (ue - y) / H
        else:
            t = (ue - y1) * (1 - KANA); e = (y0 - st) * (1 - KANA); fy = lambda y, t=t, e=e, y0=y0, y1=y1: (t + (y1 - y) / (y1 - y0) * (H - t - e)) / H
        row.append([[(X + p[0] - x0, fy(p[1])) for p in q] for q in C]); X += x1 - x0 + (AIDA * 1000 if i < len(s) - 1 else 0)
    o = []
    for g in row:
        for q in g:
            pts = []
            for x, v in q:
                e = ji(x / X * 262143, 3) + ji(max(0, min(1, (v + .03) / 1.06)) * 4095, 2)
                if not pts or pts[-1] != e: pts.append(e)
            if len(pts) > 1 and pts[0] == pts[-1]: pts.pop()
            if len(pts) > 2: o.append(''.join(pts)); tot += len(pts)
    R.append((s, round(X / 1000, 3), '.'.join(o)))
kaku = lambda q: '[' + ',\n'.join('{bun:"%s",haba:%s,ten:"%s"}' % r for r in q) + ']'
open(OUT, 'w', encoding='utf-8').write('// 壁の行と、題の上下2行の、字の輪郭（M PLUS 1 の最も太い字。横は左端0〜右端1、縦は上0〜下1）。haba は字の幅の合計\nexport default ' + kaku(R[:NL]) + ';\nexport const DAI = ' + kaku(R[NL:]) + ';\n')
print(len(L), '行', tot, '点', '→', OUT)
