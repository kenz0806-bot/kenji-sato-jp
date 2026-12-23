// この案の言葉。書き出し・続き・売り方の文は、ここだけに書く。トップ・404・印刷・共有の絵・下層の頭は、ここから読む。
// 縦の棒は、折ってよい所（見出しを組む時に、語の途中で折れないようにする）

export const kaki = '佐藤健司がいれば、';
export const tsuzuki = '言い|切れる。';
export const mae = 'たぶん。';                                            // 幕開けで、返る前に見えている一言

export const uri = {
  toki: '有価証券報告書の|確認書に、|名前を書く日。',
  kessan: '「合っています」に、|根拠がある。',
  tosei: '「有効です」に、|記録がある。',
  jojo: '「間に合います」に、|逆算がある。',
  naze: '聞く側に、|約9年。', naze2: 'いまは、|答える側に立つ。',
  sasoi: '「たぶん」のままで、|かまいません。',
};

export const hira = s => String(s).replace(/\|/g, '');                     // 続けて読む形
export const oru = s => String(s).split('|').map(t => `<i class="nb${t[0] === '「' ? ' kg' : ''}">${t}</i>`).join('');     // 語の切れ目で折る形（かぎ括弧で始まる行は、半字ぶん左へ出して、頭をそろえる）
export const dai = hira(kaki + tsuzuki);
