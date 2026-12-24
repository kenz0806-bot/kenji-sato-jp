// 景色の表（keshiki.json）を書く。順番は、東（右）から西（左）。 node data/tsukuru.mjs
// 値の意味は kata/kimari.md の「景色の値」
import fs from 'node:fs';
const o = {};
const k = (na, no, e, v) => { o[na] = { no, e, jikoku: .35, sumi: .75, kumo: .3, kisetsu: 'fuyu', chimen: 'karita', mizu: null, naka: ['ie', 'hayashi'], yama: .45, temae: ['kusa'], fuji: 0, muki: 1, tane: no * 7 + 3, ...v }; };
// トップの1枚目だけは、家も木も1軒ずつ置き場所を決めてある。[名前, 何番目, 富士からの横の位置, 距離 m, 裏返し, 倍率]
const OKI = [
  ['hayashi',0,-0.6995,700], ['hayashi',3,-0.666,720,1], ['hayashi',5,-0.6282,690], ['ie',1,-0.7168,610],
  ['ie',4,-0.6909,560], ['kareki',2,-0.6757,545], ['ie',2,-0.6628,590], ['ie',7,-0.6434,530],
  ['ie',0,-0.6175,575], ['hayashi',1,-0.598,560,1], ['ie',5,-0.5851,640], ['hayashi',2,-0.4404,760],
  ['hayashi',6,-0.4124,740,1], ['ie',9,-0.4577,640], ['ie',3,-0.435,590], ['kura',0,-0.4145,560],
  ['ie',6,-0.3951,600], ['kareki',1,-0.3789,560], ['hayashi',4,-0.3627,620], ['ie',8,-0.3443,690],
  ['hayashi',5,0.1079,1000], ['ie',5,0.1457,960], ['ie',2,0.1608,980], ['kouba',1,0.2105,900],
  ['entotsu',0,0.244,920], ['hayashi',0,0.2828,880], ['ie',3,0.3076,840]];
k('index', 0, '刈田と低い町並み。鉄骨の橋を抜けて、川へ', { jikoku: .25, sumi: .9, kumo: .22, kumoTane: 3, kawa: [24, 78, 24], mukau: 1, naka: ['ie', 'hayashi', 'kouba'], yama: .24, temae: ['denchu', 'saku', 'kusa'], denchuNashi: [-1, 0], fuji: 1, oki: OKI });
k('_dougu', .5, '雪をかぶった田。畝だけが見える', { jikoku: .55, sumi: .9, kumo: .16, chimen: 'yuki', mukau: 1, naka: ['ie', 'hayashi'], yama: .26, temae: [], fuji: 1, oki: [['hayashi',0,-0.7125,820],['hayashi',4,-0.6909,860,1],['ie',1,-0.6995,760],['ie',4,-0.6758,740],['ie',7,-0.6563,790],['hayashi',2,-0.6391,850],['hayashi',6,-0.4318,1300],['hayashi',1,-0.4124,1340,1],['hayashi',3,-0.2483,1700],['hayashi',5,-0.231,1740],['hayashi',5,0.108,900],['ie',2,0.1274,820],['ie',6,0.1468,800],['ie',0,0.1684,840],['kareki',1,0.1857,780],['hayashi',3,0.2008,880,1],['hayashi',0,0.2267,920],['ie',9,0.2483,800],['hayashi',2,0.2785,860]] });
k('_susumekata', 28.5, '奥へ並ぶ電柱', { jikoku: 1.2, sumi: .9, kumo: .3, chimen: 'karita', naka: ['hayashi'], yama: .34, temae: ['narabi'], vx: 1.02, dx: .05 });
k('services', 1, '見渡す刈田。畦が遠くまで続く', { jikoku: .5, vx: .5, naka: ['ie', 'hayashi'], yama: .3, temae: ['kusa'] });
k('closing-improvement', 2, '広い川。向こう岸の堤と林', { jikoku: .4, sumi: .88, mizu: { kara: 60, made: 420, na: 'kawa' }, naka: ['teibou', 'hayashi', 'ie'], yama: .3, temae: ['kusa'], fuji: 1, kiwa: [.86, 1.02], oki: [['hayashi',0,-0.7179,520],['hayashi',3,-0.6887,560,1],['ie',1,-0.7017,470],['ie',4,-0.6714,455],['kareki',2,-0.6499,450],['ie',6,-0.6347,480],['hayashi',5,-0.6132,540],['ie',0,-0.5937,500],['hayashi',2,-0.5635,600,1],['hayashi',1,-0.4318,900],['hayashi',4,-0.3994,940,1],['hayashi',6,-0.3757,980],['hayashi',0,-0.3023,1300],['hayashi',2,-0.2807,1340,1],['hayashi',5,-0.1511,1500],['hayashi',3,-0.1317,1560],['hayashi',6,0.1565,760],['hayashi',1,0.1857,720,1],['ie',8,0.1749,600],['ie',3,0.2008,620],['kareki',0,0.2213,560],['hayashi',4,0.2429,680],['ie',5,0.2645,640],['hayashi',0,0.2893,700,1]] });
k('consolidated-closing', 3, '二つの川が合わさる所。中洲に葦', { jikoku: .55, sora: 'aki', mizu: { kara: 45, made: 520, na: 'kawa', su: 150 }, naka: ['teibou', 'hayashi', 'hashi'], yama: .34, temae: ['ashi'] });
k('close-faster', 4, '早苗のそろった朝の田', { jikoku: .12, vx: .8, dx: .3, kisetsu: 'haru', chimen: 'sanae', naka: ['ie', 'hayashi'], yama: .36, temae: ['denchu', 'kusa'] });
k('closing-outsourcing', 5, '刈り入れの後。稲架が並ぶ', { jikoku: 1.35, sora: 'aki', vx: .38, kisetsu: 'aki', chika: .8, naka: ['haza', 'ie', 'hayashi'], yama: .4, temae: ['kusa'] });
k('sample-closing', 6, '区画のそろった畑', { jikoku: .7, kisetsu: 'haru', chimen: 'hatake', vx: .66, naka: ['ie', 'hausu'], yama: .3, temae: ['saku'] });
k('consolidation-package', 7, '同じ形の蔵が並ぶ集落', { jikoku: .6, vx: .08, dx: .6, chika: .72, naka: ['kura', 'hayashi'], yama: .42, temae: ['denchu', 'kusa'] });
k('intercompany-balances', 8, '水の張った田に、並木が映る', { jikoku: .3, kisetsu: 'haru', chimen: 'mizuta', mizu: { kara: 40, made: 360, na: 'ta' }, naka: ['sugi', 'ie'], yama: .4, temae: ['kusa'] });
k('subsidiary-closing', 9, '離れ離れの、小さな集落', { jikoku: .8, sora: 'kumori', vx: .9, dx: .14, naka: ['ie', 'hayashi'], yama: .5, temae: ['denchu'] });
k('accounting-changes-2027', 10, '水を入れる前の、春の田', { jikoku: .5, vx: .58, kisetsu: 'haru', kumo: .55, chimen: 'hatake', naka: ['hayashi', 'ie'], yama: .46, temae: ['kusa'] });
k('lease-accounting', 11, 'ビニールハウスの列', { jikoku: .9, vx: .3, dx: .76, chika: .75, naka: ['hausu', 'ie'], yama: .4, temae: ['denchu'] });
k('journal', 12, '茶畑の畝', { jikoku: .45, sora: 'natsu', vx: .76, kisetsu: 'natsu', chimen: 'cha', naka: ['hayashi', 'ie'], yama: .55, temae: [] });
k('jsox-ipo', 13, '静かな湖。向こう岸の低い山', { jikoku: .3, sumi: .92, mizu: { kara: 70, made: 3600, na: 'mizuumi' }, naka: ['hayashi'], yama: .32, temae: ['ashi'], fuji: 1, kiwa: [-.04, .16], oki: [['hayashi',2,-0.7233,3700],['hayashi',5,-0.706,3750,1],['hayashi',0,-0.6909,3800],['hayashi',3,-0.5937,3900],['hayashi',6,-0.5743,3850],['hayashi',1,-0.3023,4300],['hayashi',4,-0.285,4300,1],['hayashi',2,0.2159,3900],['hayashi',5,0.231,3800],['hayashi',0,0.2504,3850,1]] });
k('jsox-guide', 14, '湖のほとりの杉並木', { jikoku: .6, mizu: { kara: 160, made: 2400, na: 'mizuumi' }, naka: ['hayashi'], yama: .4, temae: ['ki', 'kusa'], kiwa: [.58, 1.04] });
k('jsox-outsourcing', 15, '葦原と、岸の境', { jikoku: 1.2, sora: 'aki', kisetsu: 'aki', mizu: { kara: 120, made: 1800, na: 'mizuumi' }, naka: ['hayashi', 'ie'], yama: .36, temae: ['ashi'] });
k('sample-jsox', 16, '湖に、杭の列', { jikoku: .55, mizu: { kara: 50, made: 3000, na: 'mizuumi' }, naka: ['kui'], yama: .3, temae: [] });
k('internal-audit', 17, '堤と水門', { jikoku: .7, mizu: { kara: 70, made: 300, na: 'kawa' }, naka: ['suimon', 'teibou'], yama: .34, temae: ['kusa'] });
k('auditor', 18, '反対側の窓。朝の海', { jikoku: .25, sumi: .95, chimen: 'suna', mizu: { kara: 180, made: 60000, na: 'umi' }, naka: [], yama: 0, temae: ['kusa'], muki: -1 });
k('outside-auditor', 19, '反対側の窓。昼の海と、薄い雲', { jikoku: .9, kumo: .6, chimen: 'kusa', mizu: { kara: 140, made: 60000, na: 'umi' }, naka: [], yama: 0, temae: ['kusa'], muki: -1 });
k('candidate', 20, '反対側の窓。日の傾いた海', { jikoku: 1.6, kumo: .4, chimen: 'suna', mizu: { kara: 120, made: 60000, na: 'umi' }, naka: [], yama: 0, temae: ['kusa'], muki: -1 });
k('aup', 21, '砂地の防風垣', { jikoku: .8, sora: 'kumori', vx: .34, chimen: 'suna', chika: .8, naka: ['kaki', 'hayashi'], yama: .22, temae: ['kusa'] });
k('ai', 22, '平野に、等しい間の鉄塔', { jikoku: .5, sora: 'natsu', vx: .7, naka: ['tettou', 'ie'], yama: .26, temae: ['kusa'] });
k('outside-cfo', 23, '町工場の屋根と、煙突', { jikoku: .65, vx: .12, dx: .34, chimen: 'kusa', chika: .5, naka: ['kouba', 'ie'], yama: .24, temae: ['denchu', 'saku'] });
k('fraud-investigation', 24, '靄の残る畑', { jikoku: .3, sora: 'kiri', sumi: .3, kumo: .3, vx: .46, chimen: 'hatake', naka: ['hayashi', 'ie'], yama: .42, temae: ['kusa'] });
k('ipo-preparation', 25, '山あい。両側から尾根が寄る', { jikoku: .45, sumi: .85, chimen: 'kusa', naka: ['sugi', 'hayashi'], yama: .6, tani: 1, temae: ['ki'], fuji: 1, kiwa: [.02, .40], oki: [['sugi',0,-0.7233,360],['sugi',2,-0.6887,400,1],['sugi',1,-0.6499,430],['hayashi',3,-0.6153,470],['ie',2,-0.5937,410],['ie',7,-0.57,430],['kareki',1,-0.5527,400],['ie',0,-0.5354,450],['hayashi',0,-0.5117,480,1],['sugi',3,-0.4858,520],['sugi',1,-0.3131,820],['sugi',0,-0.2893,860,1],['hayashi',5,-0.2634,900],['ie',4,-0.244,760],['ie',9,-0.2289,800],['hayashi',2,-0.2073,880],['sugi',2,0.1511,700],['sugi',3,0.1792,640,1],['hayashi',6,0.2051,600],['sugi',0,0.2483,520],['sugi',1,0.2893,480,1]] });
k('ipo-audit-prep', 26, '山のふもとの杉林', { jikoku: .7, chimen: 'kusa', vx: .62, naka: ['sugi', 'ie'], yama: .85, temae: ['ki', 'kusa'], kiwa: [-.02, .3] });
k('ipo-internal-control', 27, '谷の棚田', { jikoku: .9, sora: 'aki', vx: .4, kisetsu: 'aki', chimen: 'tanada', naka: ['ie', 'hayashi'], yama: .75, temae: ['kusa'] });
k('news', 28, '雪の田と、渡る鳥', { jikoku: .4, sora: 'yuki', kumo: .45, vx: .7, dx: .5, chimen: 'yuki', naka: ['ie', 'hayashi'], yama: .5, temae: ['denchu'], tori: 1 });
k('online', 29, '空の広い平野', { jikoku: .6, sora: 'natsu', sumi: .95, kumo: .2, vx: .16, kisetsu: 'haru', chimen: 'sanae', naka: ['ie', 'hayashi', 'tettou'], yama: .2, temae: ['kusa'] });
k('osaka', 30, '川の向こうに、大きな町', { jikoku: 1.1, mizu: { kara: 70, made: 380, na: 'kawa' }, naka: ['biru', 'hashi'], yama: .26, temae: ['saku'] });
k('about', 31, '雪の残る村の、低い光', { jikoku: .08, sumi: .85, vx: .3, chimen: 'yuki', naka: ['ie', 'hayashi'], yama: .5, temae: [] });
k('profile', 32, '畑の中の、一本の木', { jikoku: .2, vx: .86, chimen: 'hatake', naka: ['ippongi', 'ie'], yama: .44, temae: ['kusa'] });
k('office', 33, '町の外れの、瓦屋根', { jikoku: .4, sora: 'aki', dx: .8, chimen: 'hatake', naka: ['machi', 'take'], yama: .4, temae: ['denchu'], shiten: 1.45 });
k('sitemap', 34, '高い所からの眺め', { jikoku: .7, sumi: .95, naka: ['ie', 'hayashi', 'teibou'], yama: .5, temae: [], shiten: 3 });
k('contact', 35, '低い屋根の並ぶ町。静かな朝', { jikoku: .15, sumi: .9, chimen: 'machi', naka: ['machi', 'take'], yama: .36, temae: [], fuji: 1, shiten: 2.2 });
k('404', 26.5, 'トンネルの中。左から、出口が近づく', { jikoku: .4, sumi: .8, naka: ['ie', 'hayashi'], yama: .4, temae: [], ana: 1 });
fs.writeFileSync(new URL('./keshiki.json', import.meta.url), '{\n' + Object.entries(o).map(([n, v]) => ` ${JSON.stringify(n)}: ${JSON.stringify(v)}`).join(',\n') + '\n}\n');
console.log(Object.keys(o).length + '枚', '富士：' + Object.keys(o).filter(n => o[n].fuji && n[0] !== '_').join('・'));
