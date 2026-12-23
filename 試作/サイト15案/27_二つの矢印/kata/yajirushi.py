#!/usr/bin/env python3
import sys, json, os
from PIL import Image, ImageDraw, ImageFilter
KOKO = os.path.dirname(os.path.abspath(__file__)); AN = os.path.dirname(KOKO); j = json.load(sys.stdin); os.makedirs(AN + '/img/ya', exist_ok=True)
U = 24 / 19.1; SS = 8; css = ['/* 頭の面では、自分の矢印が、そのページの答え方の形になる。kata/yajirushi.mjs が作る（手で直さない） */']; hot = {}
for n, qs in j['k'].items():
    if not qs: continue
    P = [(max(-13, min(26, x)), max(-13, min(26, y))) for q in qs for x, y in q['p']] if any(abs(v) > 60 for q in qs for p in q['p'] for v in p) else [tuple(p) for q in qs for p in q['p']]
    x0, y0, x1, y1 = min(p[0] for p in P), min(p[1] for p in P), max(p[0] for p in P), max(p[1] for p in P)
    u = min(U, 44 / max(x1 - x0, y1 - y0)); W = int((x1 - x0) * u) + 5; H = int((y1 - y0) * u) + 5; hx, hy = -x0 * u + 2, -y0 * u + 2; hot[n] = (round(hx), round(hy))
    for k, z in ((1, ''), (2, '-2x')):
        m = SS * k; im = Image.new('L', (W * m, H * m), 0); d = ImageDraw.Draw(im); f = lambda p: ((max(x0 - 9, min(x1 + 9, p[0])) * u + hx) * m, (max(y0 - 9, min(y1 + 9, p[1])) * u + hy) * m)
        for q in qs: d.polygon([f(p) for p in q['p']], fill=0 if q.get('ana') else 255)
        r = m * 2 + 1; fu = im
        for _ in range(1): fu = fu.filter(ImageFilter.MaxFilter(r))
        fu = fu.resize((W * k, H * k), Image.LANCZOS); im = im.resize((W * k, H * k), Image.LANCZOS)
        o = Image.new('RGBA', im.size, (255, 255, 255, 0)); o.putalpha(fu); o = Image.composite(Image.merge('RGBA', (Image.new('L', im.size, 0),) * 3 + (fu,)), o, im); o.save(f'{AN}/img/ya/{n}{z}.png', optimize=True)
for p, n in j['p'].items():
    if n == 'none': css.append(f'html[data-p="{p}"]:not([data-hanare]) .d-atama{{cursor:none}}'); continue
    h = '%d %d' % hot[n]; t = 'default' if n in ('wait', 'progress') else n
    css.append(f'html[data-p="{p}"]:not([data-hanare]) .d-atama{{cursor:url(../img/ya/{n}.png) {h},{t};cursor:image-set(url(../img/ya/{n}.png) 1x,url(../img/ya/{n}-2x.png) 2x) {h},{t}}}')
css.append('html[data-p] .d-atama :is(a,button,summary){cursor:pointer}')
css.append(f'html[data-p="index"]:not([data-hanare]) .hero{{cursor:url(../img/ya/default.png) {hot["default"][0]} {hot["default"][1]},default;cursor:image-set(url(../img/ya/default.png) 1x,url(../img/ya/default-2x.png) 2x) {hot["default"][0]} {hot["default"][1]},default}}')
open(AN + '/css/ya.css', 'w', encoding='utf-8').write('\n'.join(css) + '\n'); print(len(hot), '種類', hot['default'], hot['crosshair'])
