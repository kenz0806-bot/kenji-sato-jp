#!/usr/bin/env python3
"""書き出したサイトの書体を、Google Fonts から、自分のサイトの中（shotai/）へ移す。

  python3 shotai.py <書き出した先のフォルダ> [--tame=<元の書体をためておく所>] [--saki=<先に読む書体の表.json>]

すること
1. HTML・CSS・JS にある Google Fonts の住所から、使っている書体と太さを集める
2. サイトに出てくる字だけに切り出して、shotai/*.woff2 に置く（1つの太さが1ファイル。1ページの通信が60〜130回から3〜5回に減る）
3. HTML の <head> に @font-face を直に書き、Google への読み込みを外す
4. 文字を打つ欄に触れたときだけ、サイトに無い字のために、Google Fonts の細切れを足す（読むだけの人は通信しない）
5. 書体の使用条件（SIL Open Font License）を shotai/OFL.txt に入れる

要るもの：fontTools と brotli（pip install fonttools brotli）。元の書体は、はじめの1回だけ Google Fonts から取る。
同じフォルダに2回かけても、2回目は何もしない。元の案のフォルダには使わない（書き出した写しにだけ使う）。
"""
import sys, os, re, glob, html, json, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor

NE = sys.argv[1].rstrip('/')
OPT = dict(a[2:].split('=', 1) for a in sys.argv[2:] if a.startswith('--') and '=' in a)
TAME = OPT.get('tame') or os.path.join(tempfile.gettempdir(), 'shotai-tame')
GF = r'https://fonts\.googleapis\.com/css2\?[^"\'\s)<>`]+'
# いつも入れておく字（英数字・かな・約物・記号・数の字・道具の札で使う字）
KIHON = ''.join(map(chr, [*range(0x20, 0x7f), *range(0x3041, 0x3097), *range(0x30a1, 0x30fd)])) + \
    '\u00a0¥§©®°±·×÷–—―‐‑‥…‘’“”′″※→←↑↓⇒−≒≠≦≧∞√∑①②③④⑤⑥⑦⑧⑨⑩○●◎△▲▽▼□■◇◆☆★〒、。〃々〆〇「」『』【】〔〕〈〉《》〜゛゜・ー！＂＃＄％＆＇（）＊＋，－．／：；＜＝＞？＠［＼］＾＿｛｜｝～￥' \
    '０１２３４５６７８９一二三四五六七八九十百千万億兆円年月日時分秒曜火水木金土'
# 名前を変えて配る決まりのある書体（使用条件の Reserved Font Name）。画面の見え方は同じ
BETSUMEI = {'IBM Plex Sans JP': 'KS Text JP', 'IBM Plex Sans': 'KS Text', 'IBM Plex Sans Condensed': 'KS Text Condensed', 'IBM Plex Mono': 'KS Text Mono', 'IBM Plex Serif': 'KS Text Serif'}
yomu = lambda p: open(p, encoding='utf-8', errors='ignore').read()
def kaku(p, s):
    open(p + '.tmp', 'w', encoding='utf-8').write(s); os.replace(p + '.tmp', p)
FAILU = [p for p in glob.glob(NE + '/**/*', recursive=True) if os.path.isfile(p) and re.search(r'\.(html|m?js|css|json|svg|xml)$', p) and '/shotai/' not in p]
def chuukaeshi(u):  # 1つの住所 → [(家族, 軸, 値, 太さ)]
    o = []
    for m in re.findall(r'family=([^&]+)', html.unescape(u)):
        k, _, j = m.partition(':'); jiku, _, ne = j.partition('@'); k = k.replace('+', ' ').replace('%20', ' ')
        if not j: o.append((k, '', '', '400')); continue
        for v in ne.split(';'):
            x = v.split(',')
            if '..' in x[-1]:
                a, b = map(int, x[-1].split('..')); hyaku = [w for w in range(100, 1000, 100) if a <= w <= b]
                o += [(k, jiku, ','.join(x[:-1] + [str(w)]), str(w)) for w in hyaku]
            else: o.append((k, jiku, v, x[-1]))
    return o
def namae(k, v): return re.sub(r'[^a-z0-9]+', '-', (BETSUMEI.get(k, k) + '-' + (v or '400')).lower()).strip('-')
def moto(k, jiku, v):  # 元の書体（全部の字）
    p = os.path.join(TAME, re.sub(r'[^A-Za-z0-9]+', '-', k) + '-' + (re.sub(r'[^0-9]+', '-', v) or '400') + '.ttf')
    if not os.path.exists(p):
        u = 'https://fonts.googleapis.com/css2?family=' + k.replace(' ', '+') + (f':{jiku}@{v}' if jiku else '')
        css = subprocess.run(['curl', '-sSf', '--retry', '3', '-m', '30', '-A', 'Mozilla/4.0', u], capture_output=True, text=True, check=True).stdout
        b = re.findall(r'url\((https://fonts\.gstatic\.com/[^)]+)\)', css); assert len(b) == 1, (k, v, len(b))
        subprocess.run(['curl', '-sSf', '--retry', '3', '-m', '120', '-o', p + '.tmp', b[0]], check=True); os.replace(p + '.tmp', p)
    return p
def kiru(x):
    k, jiku, v, w = x; na = namae(k, v); out = f'{NE}/shotai/{na}.woff2'
    subprocess.run([sys.executable, '-m', 'fontTools.subset', moto(k, jiku, v), '--text-file=' + JI, '--flavor=woff2', '--layout-features=*', '--no-notdef-outline', '--ignore-missing-unicodes', '--output-file=' + out], check=True)
    if k in BETSUMEI:
        from fontTools.ttLib import TTFont
        f = TTFont(out)
        for r in list(f['name'].names):
            if r.nameID in (1, 3, 4, 6, 16, 17, 18, 21, 22, 25): f['name'].removeNames(nameID=r.nameID)
        for i, s in ((1, BETSUMEI[k]), (3, na), (4, BETSUMEI[k] + ' ' + w), (6, na)): f['name'].setName(s, i, 3, 1, 0x409)
        f.flavor = 'woff2'; f.save(out)
    return na, os.path.getsize(out)
def main():
    global JI
    T = {p: yomu(p) for p in FAILU}; SUMI = [p for p in T if p.endswith('.html') and 'id="shotai"' in T[p]]
    U = {u for t in T.values() for u in re.findall(GF, t)}
    if not U: print('Google Fonts の読み込みは無い' + ('（もう移してある）' if SUMI else '')); return
    F = sorted({x for u in U for x in chuukaeshi(u)})
    ji = set(KIHON)
    for p, t in T.items():
        if p.endswith(('.js', '.mjs', '.css')): t = re.sub(r'/\*.*?\*/', '', t, flags=re.S); t = re.sub(r'(^|\s)//[^\n]*', '', t)
        elif p.endswith('.html'): t = re.sub(r'<!--.*?-->', '', t, flags=re.S)
        ji |= {c for c in html.unescape(t) if ord(c) > 0x7e and not 0xd800 <= ord(c) < 0xe000}
        ji |= {chr(int(m, 16)) for m in re.findall(r'\\u([0-9a-fA-F]{4})', t) if not 0xd800 <= int(m, 16) < 0xe000 and int(m, 16) > 0x7e}
    os.makedirs(TAME, exist_ok=True); os.makedirs(NE + '/shotai', exist_ok=True)
    JI = os.path.join(TAME, f'ji-{os.getpid()}.txt'); open(JI, 'w', encoding='utf-8').write(''.join(sorted(ji)))
    with ThreadPoolExecutor(int(OPT.get('narabi', 2))) as ex: omosa = dict(ex.map(kiru, F))
    os.remove(JI)
    kao = lambda x, michi: f"@font-face{{font-family:'{BETSUMEI.get(x[0], x[0])}';font-style:normal;font-weight:{x[3]};font-display:swap;src:url({michi}{namae(x[0], x[2])}.woff2) format('woff2')}}"
    # HTML の外で読んでいる住所（場面が来たときに JS が足すもの、CSS の @import）は、小さな CSS にする
    SOTO = {}
    def soto(u):
        n = 'soto-' + re.sub(r'[^a-z0-9]+', '-', '-'.join(sorted({namae(x[0], x[2]) for x in chuukaeshi(u)})))[:80] + '.css'
        if n not in SOTO: SOTO[n] = 1; kaku(f'{NE}/shotai/{n}', '\n'.join(kao(x, '') for x in chuukaeshi(u)) + '\n')
        return n
    SAKI = json.load(open(OPT['saki'], encoding='utf-8')) if 'saki' in OPT else {}
    kazu = 0
    for p, t in T.items():
        t0 = t
        if p.endswith('.html'):
            us = []; ms = list(re.finditer(r'[ \t]*<link\b[^>]*href="(' + GF + r')"[^>]*>\n?', t))
            for m in ms: us.append(m[1])
            if us:
                xs = sorted({x for u in us for x in chuukaeshi(u)}); ne = '/' if re.search(r'<link[^>]+href="/css/', t) or re.search(r'<base\b', t) is None and os.path.basename(p) == '404.html' and 'href="/' in t[:6000] else ''
                saki = SAKI.get(os.path.basename(p)) or SAKI.get('*') or []
                atama = ''.join(f'<link rel="preload" href="{ne}shotai/{namae(x[0], x[2])}.woff2" as="font" type="font/woff2" crossorigin>\n' for x in xs if f'{x[0]}:{x[3]}' in saki)
                atama += '<style id="shotai">\n' + '\n'.join(kao(x, ne + 'shotai/') for x in xs) + '\n</style>\n'
                moto_u = html.unescape(us[0])
                atama += "<script>addEventListener('focusin',function f(e){if(!/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;removeEventListener('focusin',f);var l=document.createElement('link');l.rel='stylesheet';l.href=" + json.dumps(moto_u) + ";document.getElementById('shotai').before(l)})</script>\n"
                i = ms[0].start(); t = t[:i] + '\0' + t[i:]; t = re.sub(r'[ \t]*<link\b[^>]*href="' + GF + r'"[^>]*>\n?', '', t)
                t = re.sub(r'[ \t]*<link\b[^>]*rel="preconnect"[^>]*href="https://fonts\.(?:googleapis|gstatic)\.com"[^>]*>\n?', '', t); t = re.sub(r'[ \t]*<link\b[^>]*href="https://fonts\.(?:googleapis|gstatic)\.com"[^>]*rel="preconnect"[^>]*>\n?', '', t)
                t = t.replace('\0', atama); kazu += 1
        elif p.endswith(('.js', '.mjs')): t = re.sub(GF, lambda m: 'shotai/' + soto(m[0]), t)
        elif p.endswith('.css'): t = re.sub(GF, lambda m: os.path.relpath(NE + '/shotai', os.path.dirname(p)) + '/' + soto(m[0]), t)
        if p.endswith(('.html', '.js', '.mjs', '.css')):   # 名前を変えて配る書体は、名指しの所にも新しい名を先に並べる
            for a, b in BETSUMEI.items():
                if any(x[0] == a for x in F): t = re.sub(r"""(?<!family=)(['"])""" + re.escape(a) + r"\1", lambda m: f"{m[1]}{b}{m[1]},{m[1]}{a}{m[1]}", t)
        if t != t0: kaku(p, t)
    # 使用条件
    o = ['このフォルダの書体は、次の書体から、このサイトで使う字だけを切り出したものです。SIL Open Font License 1.1 で配られています。\n']; jo = ''
    for k in sorted({x[0] for x in F}):
        r = subprocess.run(['curl', '-sSf', '--retry', '2', '-m', '20', 'https://raw.githubusercontent.com/google/fonts/main/ofl/' + re.sub(r'[^a-z0-9]', '', k.lower()) + '/OFL.txt'], capture_output=True, text=True)
        if r.returncode: print('！使用条件の文が取れない', k); continue
        c = r.stdout.replace('\r', '').strip(); i = c.find('This Font Software is licensed under'); o.append(f'{k}\n{c[:i].strip()}\n'); jo = c[i:]
    kaku(f'{NE}/shotai/OFL.txt', '\n'.join(o) + '\n----\n' + jo + '\n')
    print(f'書体 {len(F)}（{sum(omosa.values()) // 1024}KB）　字 {len(ji)}　HTML {kazu}枚' + (f'　あとから読む分 {len(SOTO)}' if SOTO else ''))
    for n, s in sorted(omosa.items()): print(f'  {n}.woff2 {s // 1024}KB')
    nokori = [os.path.relpath(p, NE) for p in FAILU if re.search(r'<link[^>]*fonts\.g|url\(["\']?https://fonts\.g', yomu(p))]
    if nokori: print('！まだ Google Fonts を読んでいる：', nokori[:8])
if __name__ == '__main__': main()
