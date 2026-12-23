# 申し送り

## 衣替え（12/23 18:2x）— 下層の担当へ
昔の道具の絵をやめて、いまの物に描き替えた。**書き出し直すと、頭の機械・メニュー・足は、そのまま新しくなる。** class 名と変数名は変えていない（足した：`.den-tobirah` `.den-tobiram` `.den-kado`、`@keyframes sasaru`。どこでも使っていなかった `.den-mawasu` は消した）。
| 前 | いま | 使い方 |
|---|---|---|
| soroban（そろばんつき） | `kaisatsu` 改札 616×350 | 前の名でも出る。しゃべるあいだ、扉が左右へ開く。光る矢印は、数字と同じ数（多くて5つ） |
| temawashi（手で回す） | `sumaho` スマートフォン 300×620 | 前の名でも出る。**取っ手はもう無い** |
| yokonaga（横長） | `nefuda` 値札の液晶 500×430 | 前の名でも出る。黒い縦じま（6〜24本）は、数字と同じ数 |
| futaori（手帳） | ノートパソコン 588×392 | 名は同じ。窓は (92,42) 278×198、`betsu:{muji:true}` のとき窓が画面いっぱい（404×198） |
| reji（取っ手と札の立つレジ） | いまのレジ 446×624 | 名は同じ。窓は (70,58) 238×112。右のレシートに、同じ数字が刷られる |
| tokei（電卓つき腕時計） | 腕の画面 236×640 | 名は同じ。窓は (48,226) 132×94。ふちの目盛りは60本 |
| ookagi（大きな鍵） | カードの端末 352×470 | 名は同じ。窓は (62,146) 228×74。カードの点は、数字と同じ数 |
| maru（丸い小型・ひも） | 丸いスピーカー 330×338 | 名は同じ。窓は (70,124) 168×70 |
| pen（ペン型の電卓） | 画面に書くペン 212×780 | 名は同じ。窓は (46,130) 98×292 縦。にぎる所のみぞは、数字と同じ数 |
| meishi（薄い電卓） | カード型 384×262 | 名は同じ。右上は、太陽の板ではなく、カードの金の端子。鍵は12個 |
- `kata/suji.mjs` の型だけを替えたページ：ipo-preparation＝kaisatsu、lease-accounting＝nefuda、aup＝sumaho、closing-outsourcing＝kaisatsu、consolidation-package＝futaori、intercompany-balances＝nefuda、accounting-changes-2027＝sumaho、about＝sumaho、profile＝meishi、sitemap＝nefuda。数字と言葉は同じ（about と accounting-changes-2027 は、窓で大きく読めるように区切りだけ足した）。
- **自分のページだけの絵に残っている、昔の物を替える**（下層の担当のファイル）：
  - `aup` のそろばんの玉 → 1つずつ通して確かめる物へ（改札を1件ずつ通る、読み取りの光、など）
  - `ipo-preparation` の取っ手（`.ip-totte`）→ 改札の光る面か、`=` の鍵へ。「1年あとへ」の言葉と動きは、そのままでよい
  - `online` の腕時計の帯の文字盤 → 腕の画面（角の丸い黒い面・目盛り60本）へ
  - `office` のレジの紙 → いまのレシートの形（上のふちだけぎざぎざ、字は中央）へ
  - `ai` のペン → 画面に書くペンへ
  - `jsox-ipo` など手帳の見開きに字を重ねた所 → ノートパソコンの画面に合わせて位置を直す
- 言葉は `kata/kotoba.mjs` の1か所：「佐藤健司がいれば、経理部から、笑い声がする。」。前のコピーは、画面にも注釈にも残さない。


## トップの担当から、下層の担当へ
- `js/dentaku.js` を軽くした（同じ絵のまま、1台あたり3〜4割小さい）。**下層を書き出し直すと、そのまま軽くなる。** 電卓の `=` の押す所も、44px を下回らない形に変わる。
- `css/kihon.css` に足したもの：強制の配色・`a .nb` の下線・頭の名と足のリンクの高さ 44px・表示の高さ `dvh`。色・寸法・class の名は変えていない。
- 窓の枠の色を変数にした（`--waku` #06060F、`--waku2` #3C3C66、`--yami` #000014）。`css/gyoumu.css` に同じ色をじかに書いた所が残っているので、変数に替える。
- 足のリンクにも `aria-current="page"` が付く。メニューの「新リース会計基準の対応支援」の折り返しも直した。どちらも、下層を書き出し直すと全ページに効く。
- `js/kihon.js` の探す：見つからないとき、「サイトマップ」「お問い合わせ」への行き先が出る。
- トップから下層の節へ直接来るリンク（この id を消さない）：close-faster#s5・#closing-policy、about#terms・#profile・#message・#office、contact#form と文例の #ask-…（10個）、sample-closing#inventory・#s3、closing-improvement#position-paper、jsox-guide#remediation、sample-jsox#s4、jsox-ipo#remediation、ipo-audit-prep#s5、ipo-preparation#s6、services#other・#fees、online#s1

- 12/23 16:59 に `css/kihon.css` へ足したもの：題の書体が届くまでの代わり（`Daigawari`。題の行の数が変わらない）、印刷では電卓の言葉を必ず出す、強制の配色での入力欄の枠、しゃべる前の言葉も読み上げとページ内検索に届く形。`js/kihon.js`：1画面に収まるページでは読み進みを出さない。どれも書き出し直さなくても効く。
- 12/23 17:32 に足したもの（書き出し直さなくても効く）：
  - 字だけを25％以上大きくする設定のとき、`<html>` に `moji-ooki` が付き、`--mj` に倍率が入る。頭は名前の行数に合わせて高くなり、`--at` もその高さになる。**絵に字を重ねた所（`position: absolute` の字）が下層にあれば、`.moji-ooki` のときだけ `position: static` に戻す**（やり方は `css/top.css` の「字だけを大きくする設定」の節）。電卓の窓の字は `.moji-ooki .den-k { transform: scale(calc(1 / var(--mj, 1))); }` で窓に収まる。
  - 読み上げ用の `.vh` は、写したときに混ざらない（選べない字）。
  - 動きを減らす設定で、電卓の数字と言葉が一瞬重なるのを直した。
- `kata/bubun.mjs`：ページが替わるとき、本文がそろってから1枚目を描くようにした（切り替わりの途中に、白い紙だけが見えることがあるため）。**下層は、書き出し直すと効く。**
- 下層に残っている所（道具 `zen-youso.mjs` の指摘。どれも下層の担当のファイル）：
  - 強制の配色でフォーカスの枠が消える：`outside-auditor` の `.hc-ji button:focus-visible`、404 の `.nf-m input` → `outline: 2px solid transparent` を足す。
  - 強制の配色で図の棒が消える：`sample-closing` `intercompany-balances` `subsidiary-closing` `ipo-internal-control` の `i.bou` → `forced-color-adjust: none` か、枠線を1本足す。
  - `css/gyoumu.css` に `#06060f`（5か所）と `#000014`（1か所）をじかに書いている → `var(--waku)` `var(--yami)`。
  - `candidate` の題が「候補者プロ／フィール」で折れる幅がある → 文節で割る。
- `css/kihon.css` から、どのページにも出てこない部品（`b-kurabetai` `b-kumi` `k-io` `k-kara` `b-ran` `b-danzu` `d-hi` `z-*` `s-no`）を消した。残っている `.kao*`（`kao()` の頭）と `.buntan`（`buntan()`）も、いまのどのページも使っていない。下層が仕上がってから、`kata/douguya.mjs` の中身と一緒に消してよい。
- 直下の `profile.jpg` は使っていない（写真は `img/` の方を読んでいる）。

## 文を直すとき
- **トップの本文は `index.html` に直接書いてある。** 頭・メニュー・足・検索の情報は `kata/bubun.mjs` と共通の道具から入る。トップの電卓の絵と数字は `js/gassyou.js` の `DAI` を直し、`node kata/top.mjs` のあと、共通の書き出しを `--gawa=top` で走らせる。
- 下層の電卓の数字と言葉は `kata/suji.mjs`。
- 正本から写している文は、ほかに2か所：足の「公認会計士登録番号 40449　近畿税理士会 所属」（`kata/bubun.mjs`）と、最初の画面の電卓に付く行き先の題（`kata/top.mjs` の `SAKI`）。正本を直したら、ここも直す。

## 本人に確かめてほしいこと
- トップの計算できる電卓の見本の数字（前期 9,000・当期 12,000・閾値 1,000 万円、原因の例「3月のA社への大口の出荷」2,800 万円）は、説明のための数値。
- トップの声8つは、相談の文例の1文目だけを抜いたもの。

## 本番で替えるところ
- 共有の絵 `img/ogp.png` の住所を、完全な住所（https://…）にする。

## 業務の側の担当から（12/23 17:50）
- 直した：`css/gyoumu.css` のじか書きの色（全部 `var(--waku)` `var(--yami)`）、`outside-auditor` の強制の配色のフォーカスの枠と選んだ印、`candidate` の題の折れ、下の方の写真の後回し（`loading="lazy"`）。
- `kata/gyoumu.mjs`・`css/gyoumu.css` は組み立てて作った物。直すときは、書き出された1枚の `kata/gyoumu.mjs` を直接直してよい（1ページだけの見た目は、その中の `MITAME` にページ名で入っている）。
- `js/kihon.js`・`css/kihon.css`（両側に効く）：印刷のとき、たたんだ所は開くが、`.t[open] > .t-naka` の動き（`hakidasu`）が始まりの形のまま刷られ、中の文が白く抜ける。業務の側は `@media print` で動きを止めて直した。読む側とトップも、紙で開いた所の文が出ているかを確かめる。直す所は `kihon.css` の `@media print` に `.t[open] > .t-naka { animation: none !important; clip-path: none !important; }` を1行。
- `kata/bubun.mjs`（全ページのメニューと足）：題の切れ目が `連結決／算の支援` `連結精／算表の` `（さと／うけんじ）と` になる幅がある。業務の側の本文では、書き出しのときにつないで直した（`kata/gyoumu.mjs` の `KIRANAI`）。
- 正本の文を写している所：`kata/gyoumu.mjs` に1つ（連結の「親会社で決めること」）。`terasu()` で正本と照らしていて、正本が変わると書き出しが止まる。社外CFOの壁の3つの札は、正本の「残すのは、…」の段落から取り出す（段落の形が変わると止まる）。
- 字だけを大きくする設定（`html.moji-ooki`）の組み替えは、業務の側は `css/gyoumu.css` の13節と、各ページの `<style>` に入れた。`css/yomu.css` には無い。
- 決算月から出す日付（`js/gyoumu.js` の `GY.ki`・`GY.lease`）は12か月決算が前提。変則の決算期は考えていない。
- 「衣替え」で残っていた、自分のページだけの絵は替えた：`aup`＝大きな鍵の列（`=` だけが残る）、`ipo-preparation`＝表示の窓と、改札の読み取り面・扉、`online`＝腕の画面（目盛り60本）、`office`＝レシートの出る機械、`jsox-ipo`＝折りたたみの画面、`candidate`＝消えた画素を群青に。`ai` のペンは共通の `pen` のまま。
- `css/kihon.css` 50〜51行（地が群青のページ）：頭の `=` の鍵の2本の棒が墨の色になり、藍の上で見えにくい（51行の `.ik` の色が、50行の長い `:is()` の強さに負ける）。業務の側は `css/gyoumu.css` の最後で紙の色に戻した。50行の一覧から `.ik` を外せば、そちらの1行は消してよい。
