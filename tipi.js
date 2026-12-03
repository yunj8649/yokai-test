// TIPI (Gosling, Rentfrow & Swann, 2003) — public domain. 문항은 하룻밤 설화 여정으로 각색.
// 원문 의미(성향·방향)는 유지: 1 외향적·열정적 / 2 비판적·잘 다툼(R) / 3 믿음직·자기관리 / 4 불안·쉽게 속상(R)
// 5 새 경험에 열림 / 6 내성적·조용(R) / 7 공감·따뜻 / 8 덜렁댐(R) / 9 차분·안정 / 10 관습적(R)
const STORY = [
  '문을 넘자 달빛 아래 마을 잔치가 한창이다.',
  '잔치 자리에서 한 노인이 앞뒤 안 맞는 무용담을 늘어놓는다.',
  '노인이 말한다. "새벽에 산을 넘어야 신수를 만날 수 있다네."',
  '깊은 산길, 어디선가 나뭇가지 부러지는 소리가 난다.',
  '길이 둘로 갈라진다. 한쪽은 닦인 길, 한쪽은 안개 낀 처음 보는 길.',
  '산중 주막이 사람들로 북적인다. 구석에 빈방이 하나 보인다.',
  '주막 앞에서 길 잃은 아이가 울고 있다.',
  '아이를 데려다주고 나니, 무엇을 어디에 두고 왔는지 가물가물하다.',
  '고갯마루에 오르자 갑자기 큰비가 쏟아진다.',
  '비가 그치자 산신령이 나타나 묻는다. "새 길과 익숙한 길, 무엇을 주랴?"',
];
const ITEMS = [
  '나는 망설임 없이 무리 속으로 들어가 흥을 돋운다.',
  '나는 그냥 넘어가지 않고 그 자리에서 짚고 따진다.',
  '나는 떠나기 전에 짐과 갈 길을 꼼꼼히 챙겨 둔다.',
  '이런 순간, 내 마음은 쉽게 덜컥 내려앉는다.',
  '나는 가 보지 않은 안개 쪽이 더 궁금하다.',
  '나는 북적이는 마루보다 조용한 빈방이 더 끌린다.',
  '나는 지나치지 못하고 먼저 다가가 손을 내민다.',
  '나는 평소에도 물건을 흘리거나 할 일을 깜빡하는 일이 잦다.',
  '나는 당황하지 않고 차분히 비 피할 곳을 찾는다.',
  '나는 늘 해 오던 익숙한 방식이 마음 편하다.',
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
if (typeof module !== 'undefined') module.exports = { TYPES, typeOf, STORY, ITEMS, TRAITS, score, similarity, encode, decode };
