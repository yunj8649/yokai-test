// TIPI (Gosling, Rentfrow & Swann, 2003) — public domain. Korean translation is ours.
const ITEMS = [
  '외향적이고 열정적이다',
  '비판적이고 잘 다툰다',
  '믿음직하고 자기관리를 잘한다',
  '불안해하고 쉽게 속상해한다',
  '새로운 경험에 열려 있고 생각이 다채롭다',
  '내성적이고 조용하다',
  '공감을 잘하고 따뜻하다',
  '정리를 잘 못하고 덜렁댄다',
  '차분하고 감정이 안정적이다',
  '관습적이고 창의적이지 않다',
];
const TRAITS = ['외향성', '친화성', '성실성', '정서 안정성', '개방성'];
// [trait, reversed] per item, per the TIPI scoring key
const KEY = [[0,0],[1,1],[2,0],[3,1],[4,0],[0,1],[1,0],[2,1],[3,0],[4,1]];

function score(answers) { // 10 ints in 1..7 -> 5 trait scores in 1..7
  if (answers.length !== 10 || !answers.every(a => Number.isInteger(a) && a >= 1 && a <= 7)) throw new Error('bad answers');
  const s = [0, 0, 0, 0, 0];
  answers.forEach((a, i) => { const [t, r] = KEY[i]; s[t] += r ? 8 - a : a; });
  return s.map(x => x / 2);
}
function similarity(a, b) { // 0..100, mean absolute difference over the 6-point range
  const d = a.reduce((sum, x, i) => sum + Math.abs(x - b[i]), 0) / a.length;
  return Math.round(100 - d / 6 * 100);
}
const encode = s => s.map(x => x * 2).join('.');
function decode(str) { // untrusted URL input: accept only 5 ints in 2..14
  const v = String(str || '').split('.').map(Number);
  return v.length === 5 && v.every(n => Number.isInteger(n) && n >= 2 && n <= 14) ? v.map(n => n / 2) : null;
}
// Key = 외향 친화 성실 정서안정 개방, H = score >= 4 (scale midpoint).
const TYPES = {
  HHHHH: ['봉황', '나타나기만 해도 분위기가 평화로워지는 타고난 리더'],
  HHHHL: ['해태', '옳고 그름이 분명한, 모두가 믿고 기대는 수호자'],
  HHHLH: ['주작', '마음이 뜨겁고 감성이 풍부한 열정의 불새'],
  HHHLL: ['조왕신', '밥은 먹었냐고 챙기는 걱정 많은 살림 지킴이'],
  HHLHH: ['도깨비', '어디서든 판을 벌이는 흥 많은 장난꾸러기'],
  HHLHL: ['까치', '반가운 소식 물고 오는 동네 인싸'],
  HHLLH: ['인면조', '감정이 풍부해 어디서나 화제가 되는 예술가'],
  HHLLL: ['제비', '은혜는 꼭 갚는, 정 많고 마음 여린 다정이'],
  HLHHH: ['용왕', '바다를 다스리듯 큰 판을 굴리는 야망가'],
  HLHHL: ['호랑이', '할 말은 하고 끝까지 책임지는 대장'],
  HLHLH: ['이무기', '언젠가 용이 될 날을 준비하는 집요한 야심가'],
  HLHLL: ['불개', '해를 물었다 뱉어도 또 무는, 포기 모르는 행동대장'],
  HLLHH: ['구미호', '사람 마음을 읽고 홀리는 여유로운 매력가'],
  HLLHL: ['처용', '화날 일도 춤으로 넘기는 쿨한 한량'],
  HLLLH: ['말뚝이', '웃기지만 뼈 있는 말을 하는 풍자가'],
  HLLLL: ['불가사리', '쇠도 먹어치우는 거침없는 폭주기관차'],
  LHHHH: ['학', '조용하지만 깊고 어진 선비'],
  LHHHL: ['현무', '느긋하고 단단하게 오래 가는 버팀목'],
  LHHLH: ['우렁각시', '티 안 내고 조용히 챙겨주는 섬세한 조력자'],
  LHHLL: ['업구렁이', '보이지 않는 곳에서 집안을 지키는 수호신'],
  LHLHH: ['달토끼', '달에서 떡방아 찧으며 상상하는 몽상가'],
  LHLHL: ['진돗개', '한번 정 주면 끝까지 가는 듬직한 친구'],
  LHLLH: ['선녀', '감수성 풍부하고 언제든 훌쩍 떠날 자유로운 영혼'],
  LHLLL: ['도깨비불', '여리고 조용히 깜빡이는 따뜻한 마음'],
  LLHHH: ['삼족오', '혼자 높이 날며 판을 읽는 냉철한 전략가'],
  LLHHL: ['장승', '묵묵히 제자리를 지키는 원칙주의자'],
  LLHLH: ['천마', '홀로 높은 경지를 향해 달리는 예민한 완벽주의자'],
  LLHLL: ['망부석', '한번 정하면 끝까지 가는 고집쟁이'],
  LLLHH: ['산신령', '금도끼 은도끼로 사람을 시험하는 엉뚱한 자유 영혼'],
  LLLHL: ['두꺼비', '남 신경 안 쓰고 느긋하게 제 갈 길 가는 마이웨이'],
  LLLLH: ['저승사자', '속을 알 수 없는 신비주의자'],
  LLLLL: ['반달곰', '동굴 속에서 묵묵히 버티며 충전하는 은둔자'],
};
const typeOf = s => TYPES[s.map(x => x >= 4 ? 'H' : 'L').join('')];
if (typeof module !== 'undefined') module.exports = { TYPES, typeOf, ITEMS, TRAITS, score, similarity, encode, decode };
