// 共有の絵 img/ogp.png（1200×630）の版面。言葉は kotoba.mjs から読むので、ここには書かない。
// 最初の画面と同じ形：上が藍、下が紙。言い切った行が、境目に立つ。大事な字は、まんなかの 630×630 の中（正方形に切られても読める）
import { kaki, tsuzuki, hira } from './kotoba.mjs';
const [ue, shita] = tsuzuki.split('|');
export const ogp = `<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@700&family=Zen+Old+Mincho:wght@700&display=block">
<style>*{margin:0}body{width:1200px;height:630px;position:relative;overflow:hidden;background:linear-gradient(#0b3a80 50%,#f1f0ec 50%);font:700 28px/1 "Zen Old Mincho"}
p{position:absolute;white-space:nowrap;left:312px;color:#f1f0ec}.dai{font-size:150px;letter-spacing:-.02em;left:306px}.u{color:#0b3a80}
.sakai{background:linear-gradient(#f1f0ec 50%,#0b3a80 50%);-webkit-background-clip:text;-webkit-text-fill-color:transparent}</style></head>
<body><p style="top:34px;font-size:44px;letter-spacing:-.01em">${hira(kaki)}</p><p class="dai" style="top:90px">${ue}</p><p class="dai sakai" style="top:240px">${shita}</p>
<p class="u" style="top:462px;font-size:40px">佐藤健司公認会計士事務所</p><p class="u" style="top:530px;font:700 26px/1 'Zen Kaku Gothic New'">京都　公認会計士・税理士</p></body></html>`;
