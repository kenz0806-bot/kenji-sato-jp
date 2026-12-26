// 色はここの1か所。css/kihon.css の :root と同じ値（絵を書き出すときに使う）
export const IRO = {
  ji: '#33241D',       // 地（焦げ茶）。下の2色の、ちょうどまん中
  koi: '#000000',      // 濃い升
  awai: '#66483A',     // 淡い升
  suna: '#EFE9E0',     // 明るい面
  sunaKoi: '#DDD2C5',  // 明るい面の、濃い升
  sunaAwai: '#FFFFFB', // 明るい面の、淡い升
  shiro: '#F6EEE2',    // 主役の1色（縮図・扉・枠）
};
export const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
