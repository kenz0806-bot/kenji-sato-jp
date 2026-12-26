// 言葉は、ここ1か所。題・404・印刷・共有の絵・頭・足は、ここから読む。直すときは、ここだけを直して書き出す
export const KAKIDASHI = '佐藤健司がいれば、';                        // 書き出し
export const TSUZUKI = ['板ばさみが、', '終わる。'];                 // 続きの一文（文節ごと）
export const DAI = KAKIDASHI + TSUZUKI.join('');                      // 佐藤健司がいれば、板ばさみが、終わる。
export const NA = '佐藤健司公認会計士事務所', KATA = '公認会計士・税理士';

// 折り返しの切れ目が、語の途中に入った所をつなぐ
const KIRE = [['連結決</span><span class="nb">算の支援', '連結決算の</span><span class="nb">支援'], ['（さと</span><span class="nb">うけんじ）と', '（さとうけんじ）と']];
export const tsunagi = s => KIRE.reduce((t, [a, b]) => t.replaceAll(a, b), s).replace(/(<span class="k-soe">[^<]*?)(連結キャッシュ・フロー計算書)/g, '$1<span style="white-space:nowrap">$2</span>');
