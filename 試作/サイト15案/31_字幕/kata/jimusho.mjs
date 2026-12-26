// 業務の一覧・事務所・代表・社外監査役・お問い合わせの部品
// 主な支援：左に、いまと、事務所がすること。右の絵に灯りが入り、目指す状態が、2行目の字幕の場所に点く
const e2 = K => K.koma ? K.koma + 2 : K.e + '-k2';
const shien = NAKA => (b, H) => `<ul class="j-shien">${b.items.map(i => {
  const [ima, tasu, saki] = i.cols;
  return `<li><a href="${i.href}"><p class="k"><span class="k-no">${i.no}</span><strong class="k-dai">${H.dai(i.title, i.kire)}</strong></p>
<p class="j-ima"><small>${ima.k}</small><span>${ima.v}</span></p><p class="j-tasu"><small>${tasu.k}</small><span>${tasu.v}</span></p>
<div class="j-koma"><img src="img/naka/${e2(NAKA[i.href.replace('.html', '')])}.webp" alt="" width="960" height="402" loading="lazy" decoding="async"><p class="k"><small>${saki.k}</small><span class="k-dai">${H.dai(saki.v)}</span></p></div></a></li>`;
}).join('\n')}</ul>`;

// そのほかの支援：業務の名に、そのページの2行を、字幕として添える
const jisho = NAKA => (b, H) => `<ul class="j-jisho">${b.items.map(i => `<li><a href="${i.href}"><span class="s-dai">${H.dai(i.t, i.kire)}</span><span class="j-yaku">${NAKA[i.href.replace('.html', '')].maku.map(x => `<span class="nb">${x}</span>`).join('')}</span></a></li>`).join('\n')}</ul>`;

// 日程の見本：行のあいだを、日数の開きに合わせる
const nittei = b => `<dl class="b-dl r-dates">${b.items.map((i, n) => `<div${i.main ? ' class="j-shuyaku"' : ''} style="--hi:${n ? i.day - b.items[n - 1].day : 0}"><dt>${i.dt}</dt><dd>${i.dd}</dd></div>`).join('')}</dl>`;

export const buhin = (p, { NAKA, nagare }) => {
  let shi = 0, moto1 = null;
  return {
    // 見本のカードは、見えている文がそのままリンクの名前になる
    compare: (b, H, moto) => b.role === 'join' ? shien(NAKA)(b, H) : b.role === 'sheets' ? moto(b).replace(/(<a [^>]*?) aria-label="[^"]*"/g, '$1') : moto(b),
    links: (b, H, moto) => b.role === 'services' ? jisho(NAKA)(b, H) : moto(b),
    dl: (b, H, moto) => b.role === 'dates' ? nittei(b) : moto(b),
    // ご依頼の流れ：はじめの3段だけ、場面の絵で見せる
    steps: (b, H, moto) => p.name === 'services' && !b.role && !b.start ? nagare(b, H) : moto(b),
    // 英語の1文の下に、日本語の字幕
    p: (b, H, moto) => {
      if (b.role === 'copy-en') { moto1 = b; return ''; }
      if (b.role === 'copy') return `<div class="j-eiga"><p class="j-eigo-koe" lang="en">${moto1.html}</p><p class="j-eigo-ji">${H.dai(b.html, b.kire)}</p></div>`;
      if (b.role === 'poem') return `<p class="j-shi" data-n="${++shi}">${b.html}</p>`;
      if (b.role === 'say') return `<p class="j-iu">${H.dai(b.html, b.kire)}</p>`;
      return moto(b);
    },
  };
};
