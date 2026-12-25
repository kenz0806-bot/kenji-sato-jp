// トップの本文を組んで、index.html の <main> の中へ書き入れる。　node kata/top.mjs　のあとに、共通の書き出し（--gawa=top）
// 言葉は kotoba.mjs から読む。ここには並べ方だけを書く
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as K from './kotoba.mjs';
import { nb, attr } from '../../共通/buhin.mjs';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const n = s => s.includes('｜') ? s.split('｜').map(x => `<span class="nb">${x}</span>`).join('') : nb(s);      // 「｜」で、折り返してよい所を手で決められる
// 文の終わりの「。」は読み上げだけに残し、目には黒い「。」を見せる。ushiro：最後の文節にくっつけて、いっしょに折り返す物
const owaru = (s, ushiro = '') => { const h = n(s.replace(/。$/, '')), i = h.lastIndexOf('<span class="nb">'), z = '<span class="vh">。</span>' + ushiro; return i >= 0 && h.endsWith('</span>') ? `${h.slice(0, i)}<span class="nb a-owari">${h.slice(i + 17, -7)}${z}</span>` : h + z; };
const saki = (h, t, c = '') => `<a href="${h}"${c ? ` class="${c}"` : ''}${/^[\w-]+\.html$/.test(h) ? ` data-p="${h.slice(0, -5)}"` : ''}>${t}</a>`;
// 黒い物の、止まっているときの絵。どこに置いても同じ1枚を使う（読むのは1回だけ）
const E = (na, c, hayai) => `<picture><source srcset="img/${na}-index.avif 720w, img/${na}-index-2x.avif 1080w" sizes="(max-width:900px) 78vw, 43vw" type="image/avif"><img class="${c}" src="img/${na}.webp" alt="" width="720" height="1000" ${hayai ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>`;
// 書く欄の縁
const fuchi = '<svg class="fuchi" aria-hidden="true"><rect pathLength="100"/></svg>';
// 黒い物を1つ、文の床に置く。na：場所の名前、ue：上に足す物
const mono = (na, ue = '', e = 'maru') => `<span class="mo mo-${na}${e === 'toi' ? ' mo-tatsu' : ''}" aria-hidden="true">${ue}${E(e, 'mo-s')}</span>`;
const za = (na, ue, e) => `<span class="za za-${na}" aria-hidden="true">${mono(na, ue, e)}</span>`;

export const main = `
<!-- 最初の画面 -->
<section class="t1" id="hajime" data-u="matsu" aria-label="はじめに">
<h1 class="t1-dai"><small class="t1-jim">${K.jimusho}</small> <span class="t1-na">${n(K.dare)}</span><span class="t1-ji">${owaru(K.tsuzuki.replace('、', '、｜'), za('oo', E('toi', 'mo-q', true)))}</span></h1>
<div class="t1-toi" aria-live="polite">${K.mittsu.map((w, i) => `<p${i ? ' hidden' : ''}>${owaru(w.toi)}</p>`).join('')}</div>
${K.hitokoto ? `<p class="t1-hito">${n(K.hitokoto)}</p>` : ''}
<div class="t1-koto">
<p class="t1-gyou"><span class="gyo">上場企業・上場準備企業の</span><span class="gyo g2">${K.mittsu.map((w, i, z) => { const a = `<a href="#${w.id}">${w.mijikai}</a>`; return `<span class="nb">${a}${i < z.length - 1 ? '、' : 'の'}</span>`; }).join('')}</span><span class="gyo g3">実務支援。</span></p>
<p class="t1-reki"><span class="nb">PwC&nbsp;Japan有限責任監査法人にて</span><span class="nb">約9年。</span><br>京都　公認会計士・税理士</p>
</div>
</section>

<!-- 道具：問いを選ぶと、3行の答えになる。書きかえて、写せる -->
<section class="kt" id="kotae" aria-labelledby="ktDai">
<div class="kt-hidari">
<h2 class="kt-dai" id="ktDai">${n(K.dougu.dai)}</h2>
<p class="kt-soe">${n(K.dougu.soe)}</p>
<div class="kt-erabu" role="group" aria-label="聞かれた問いを選ぶ">${K.mittsu.map((w, i) => `<button type="button" data-w="${i}" aria-pressed="${!i}" data-kotae="${attr(JSON.stringify(w.kotae))}">${owaru(w.toi, '<i class="tsubu" aria-hidden="true"></i>')}</button>`).join('')}</div>
</div>
<form class="kt-kami" id="ktKami">
<p class="kt-q" id="ktQ">${owaru(K.mittsu[0].toi)}</p>
${K.dougu.gyou.map((g, i) => `<div class="kt-gyo"><label for="kt${i}">${g}</label><span class="kt-ran"><textarea id="kt${i}" rows="1" maxlength="120" autocomplete="off" spellcheck="false" placeholder="${attr(K.dougu.kara[i])}">${K.mittsu[0].kotae[i]}</textarea>${fuchi}</span></div>`).join('\n')}
<div class="kt-soko"><button class="kt-utsusu" type="submit">コピー</button><p class="kt-shirase" id="ktShirase" aria-live="polite">${K.dougu.mamoru}</p>${za('kt')}</div>
</form>
</section>

<!-- 3つの業務 -->
<section class="wk" id="works">
<h2 class="wk-na">実務支援</h2>
${K.mittsu.map((w, i) => `
<article class="w" id="${w.id}" data-w="${i}">
<div class="w-atama">
<h3 class="w-na">${w.na}</h3>
<p class="w-uri">${n(w.uri[0])}</p>
<p class="w-bun">${n(w.uri[1])}</p>
</div>
<div class="w-naka">
<p class="w-toi">${owaru(w.toi, '<i class="w-tatsu"></i>')}</p>
<p class="w-dai">${owaru(w.dai, za('w'))}</p>
<dl class="w-dl">
${w.dl.map(([a, b]) => `<div><dt>${a}</dt><dd>${n(b)}</dd></div>`).join('\n')}
</dl>
<p class="w-saki b-iki">${saki(w.href, w.na)}</p>
<!--kata:${w.rei}--><!--/kata:${w.rei}-->
</div>
</article>`).join('\n')}

<div class="ba wh">
<h3 class="s-midashi">そのほかの支援</h3>
<div class="ba-naka">
<ul class="wh-na">
<li>${saki('consolidated-closing.html', '連結決算の支援')}</li>
<li>${saki('lease-accounting.html', '<span class="nb">新会計基準対応</span><span class="nb">（新リース会計基準など）</span>')}</li>
<li>${saki('internal-audit.html', '内部監査')}</li>
<li>${saki('outside-cfo.html', '社外CFO（中小企業の方も）')}</li>
<li>${saki('aup.html', 'AUP業務（合意された手続）')}</li>
<li>${saki('fraud-investigation.html', '不正調査・不正対応')}</li>
<li>${saki('ai.html', '<span class="nb">AI・ITの活用</span><span class="nb">（会計システムの導入など）</span>')}</li>
<li>${saki('services.html#other', '<span class="nb">M&amp;Aの財務調査（DD）、</span><span class="nb">原価計算・管理会計の支援、</span><span class="nb">会計・内部統制に関する</span><span class="nb">規程の作成</span>')}</li>
</ul>
<p class="b-iki">${saki('services.html#other', '支援の一覧を見る')}</p>
</div>
</div>

<p class="kime" id="kime"><span class="gyo">会計処理を決めるのは、</span><span class="gyo">貴社です<span class="vh">。</span>${za('kime')}</span></p>
</section>

<section class="ba sm" id="samples">
<h2 class="s-midashi">成果物の例</h2>
<div class="ba-naka">
<p>架空の会社の資料です。</p>
<div class="sm-1">
<p class="sm-dai">${saki('sample-closing.html', '決算スケジュール表')}</p>
<p>${n('誰が、いつまでに、誰に何を渡すか。')}</p>
<ol class="sm-hi" aria-label="決算スケジュール表の主な日">${[['3月31日', '実地棚卸'], ['4月16日', '単体の数値を確定'], ['4月23日', '連結精算表の数値を確定'], ['5月11日', '決算短信を発表'], ['5月21日', '計算書類などを承認'], ['6月17日', '有価証券報告書などを提出'], ['6月24日', '定時株主総会']].map(([h, t]) => `<li><svg class="wa" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" pathLength="100"/></svg><time>${h}</time><span>${n(t)}</span></li>`).join('')}</ol>
</div>
<div class="sm-1">
<p class="sm-dai">${saki('sample-jsox.html', '<span class="nb">現状診断の成果物</span><span class="nb">（J-SOX）</span>')}</p>
<p>${n('どの課題を、どの順に進めるか。')}</p>
<ol class="sm-tsuki" aria-label="3か月の工程表の例">${[['1か月目', '退職者の権限の確認と停止の手順'], ['2か月目', '決算整理仕訳のレビュー記録の運用開始'], ['3か月目', '整えた記録で整備状況の評価を実施']].map(([h, t]) => `<li><svg class="wa" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" pathLength="100"/></svg><strong>${h}</strong><span>${n(t)}</span></li>`).join('')}</ol>
</div>
</div>
</section>

<!-- 代表：ここにだけ、色がある -->
<section class="hi" id="about">
<h2 class="vh">代表</h2>
<img class="hi-e" src="profile.jpg" width="480" height="640" alt="佐藤 健司" loading="lazy" decoding="async">
<div class="hi-moji">
<p class="hi-naze">${n(K.naze.dai)}</p>
<p>${n(K.naze.bun).replace('PwC Japan', 'PwC&nbsp;Japan')}</p>
<p class="hi-koe">${n('困りごとが「助かった」に変わる瞬間が、この仕事でいちばんの喜びです。')}</p>
<p class="hi-na">佐藤 健司　<small>さとう けんじ</small></p>
<p class="hi-shi">公認会計士・税理士</p>
<p class="b-chu"><span class="nb">京都市　公認会計士登録番号 40449</span><span class="nb">　近畿税理士会 所属</span></p>
<p>PwC&nbsp;Japan有限責任監査法人にて約9年。${n('上場企業の財務諸表監査と内部統制監査（J-SOX）を統括主査として担当。')}</p>
<p class="b-chu">${K.shoumei}</p>
<ul class="narabi"><li>${saki('about.html#message', '代表あいさつ')}</li><li>${saki('about.html#profile', 'プロフィール')}</li></ul>
</div>
</section>

<section class="ba kn" id="auditor">
<h2 class="s-midashi">社外監査役</h2>
<div class="ba-naka">
<p class="b-in">${n('会計と内部統制の経験を、取締役会・監査役会で。')}</p>
<p>${n('上場企業・上場準備企業の社外監査役について、就任のご相談を承ります。')}</p>
<ul class="narabi"><li>${saki('auditor.html', '社外監査役について')}</li><li>${saki('contact.html#ask-auditor', '就任を相談する')}</li></ul>
</div>
</section>

<section class="ba nt" id="notes">
<h2 class="s-midashi">代表ノート</h2>
<div class="ba-naka">
<ul class="b-saki">
<li>${saki('close-faster.html', '<strong class="s-dai">決算早期化の進め方</strong><i class="tsubu" aria-hidden="true"></i>')}<p class="b-chu">${n('資料が届いた日と、作業を始めた日を比べる。')}</p></li>
<li>${saki('jsox-guide.html', '<strong class="s-dai">J-SOX対応の進め方</strong><i class="tsubu" aria-hidden="true"></i>')}<p class="b-chu">${n('売上の計上日を、何と照らし合わせるか。')}</p></li>
<li>${saki('ipo-internal-control.html', `<strong class="s-dai">${n('上場準備の内部統制は、どこから始めるか')}</strong><i class="tsubu" aria-hidden="true"></i>`)}<p class="b-chu">${n('契約から入金まで、承認の記録をたどる。')}</p></li>
</ul>
<p class="b-iki">${saki('journal.html', '代表ノートの一覧')}</p>
</div>
</section>

<!-- どう始まるか -->
<section class="fl" id="flow">
<div class="ba fl-atama">
<h2 class="s-midashi">進め方</h2>
<div class="ba-naka">
<p class="fl-hito">${n(K.hajimaru.dai)}</p>
<p>${n(K.hajimaru.bun)}</p>
<p class="t-okuru">${saki('contact.html#form', K.hajimaru.osu, 'b-urushi')}</p>
</div>
</div>
<ol class="fl-dan">
<li>${za('fl', '', 'toi')}<h3>初回のご相談</h3><p class="fl-toki">オンラインで30〜60分</p><p>${n('いまの状況を、正確な言葉にしてお返しします。')}${n('初回のご相談に、費用はいただいておりません。')}</p></li>
<li>${za('fl')}<h3>ご提案</h3><p>${n('お引き受けする範囲と成果物、期間、進め方、報酬をお伝えします。')}</p></li>
<li>${za('fl')}<h3>ご了承の後に着手</h3><p>${n('代表と貴社の分担、期限、確認の手順を決めます。')}</p></li>
</ol>
<ul class="narabi"><li>${saki('services.html#fees', 'ご依頼の流れ')}</li><li>${saki('online.html#s1', '全国対応について')}</li></ul>
</section>

<!-- 終わり：最初の画面と同じ版面。続きは、読む人が書く -->
<section class="ow" id="contact">
<div class="ow-ue">
<h2 class="ow-dai">${n('まずは、お話を聞かせてください。')}</h2>
<p>${n('資料がそろう前でもご相談いただけます。')}${n('一文でも構いません。')}</p>
<div class="ow-oku"><p class="t-okuru">${saki('contact.html#form', K.osu, 'b-urushi')}</p>
<p class="b-chu">初回 30〜60分・オンライン<br>${n('メールでご返信し、初回のご相談の日程を調整します。')}</p></div>
</div>
<div class="ow-kaku" id="tsuzuki">
<p class="ow-chuui b-chu" id="owChuui">${n(K.chuui)}</p>
<label for="q">${n(K.dare)}</label>
<span class="ow-ran"><textarea id="q" aria-describedby="owChuui" rows="1" maxlength="60" autocomplete="off" spellcheck="false" enterkeyhint="done" placeholder="気がかりを書く"></textarea>${fuchi}${za('ow')}</span>
<p class="ow-soko"><a href="contact.html#form" data-okuru-kara="#owBun"><span class="nb">この文で</span><span class="nb">お問い合わせへ進む</span></a><span id="owBun" hidden></span></p>
</div>
</section>

<p class="yoin">${n(K.yoin)}</p>
`;

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const f = path.join(DIR, 'index.html'), s = fs.readFileSync(f, 'utf8'), i = s.indexOf('>', s.indexOf('<main')) + 1, j = s.indexOf('</main>');
  fs.writeFileSync(f, s.slice(0, i) + '\n' + main.trim() + '\n\n' + s.slice(j)); console.log('main を書き入れた', main.length);
}
