# 申し送り（業務の側と、読む側・トップの両方に要る変更）

1行に1つ。業務の側では、下の全部を `css/gyoumu.css`・`js/gyoumu.js`・`kata/gyoumu.mjs` で直してある。kihon に入れば、こちらの行は外せる。

- 札の言葉にもう「PDF」とあるリンクに、`a[data-pdf]::after` がもう一度「（PDF）」を足す。言葉に PDF があるものには付けない（業務の側は class `pdf-ari` で外した。読む側にも8枚ある）。
- `a .nb{text-decoration:inherit}` を kihon に。リンクの中の `.nb` は inline-block なので、下線が伝わらず、1文字も線が引かれない。
- 結びの節の「資料がそろう前でもご相談いただけます。一文でも構いません。」は、スマホで文の途中で折れる。1文ずつ `.nb` か改行に（`kata/tsumi.mjs` の `T.cta`）。
- 本文の折れは `word-break:auto-phrase` の判定なので、専門の語（J-SOX、連結精算表、第38条、約9年 など）の途中で割れる。語を `<span class="tsu">`（`white-space:nowrap`）で包むと、文字を変えずに守れる（`kata/gyoumu.mjs` の `tsunagu`）。
- 質問の壁（`MA.kabe`）は、見えたときに1つ目を1度だけ開く動きを業務の側に入れた。閉じた黒い行だけが並ぶと、押せると分かりにくいため。読む側でも同じにするなら、`js/gyoumu.js` の `mietara` をそのまま使える。
