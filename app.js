
const app = document.getElementById('app');
const partner = decode(new URLSearchParams(location.hash.slice(1)).get('p'));
const DESC = [
  ['혼자 있을 때 충전되는 편', '사람들 속에서 에너지가 나는 편'],
  ['솔직하고 할 말은 하는 편', '배려심 깊고 맞춰주는 편'],
  ['즉흥적이고 유연한 편', '계획적이고 꼼꼼한 편'],
  ['감정이 풍부하고 예민한 편', '웬만해선 흔들리지 않는 편'],
  ['익숙한 게 편한 현실주의자', '새로운 것에 끌리는 탐험가'],
];

let soundOn = true;
let entering = false;
function drum() {
  if (!soundOn) return;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  try {
    const ctx = new Audio();
    ctx.resume().catch(() => {});
    [0, .36].forEach((delay, i) => {
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      const t = ctx.currentTime + delay;
      osc.frequency.setValueAtTime(i ? 90 : 115, t);
      osc.frequency.exponentialRampToValueAtTime(38, t + .65);
      gain.gain.setValueAtTime(.001,t);
      gain.gain.exponentialRampToValueAtTime(.5,t+.01);
      gain.gain.exponentialRampToValueAtTime(.001,t+.9);
      osc.connect(gain); gain.connect(ctx.destination);osc.start(t);osc.stop(t+1);
    });
    setTimeout(() => ctx.close().catch(() => {}),1800);
  } catch (_) {}
}
function intro() {
  document.body.classList.add('at-gate');
  app.innerHTML = `<section class="intro"><span class="eyebrow">먹빛 설화 · 나를 찾는 열 가지 질문</span>
  <h1>문 너머,<br>어떤 내가 기다릴까.</h1>
  <p class="sub">${partner ? '친구가 보낸 초대장이 도착했습니다.' : '잠든 설화 속에서 당신을 닮은 존재를 만나보세요.'}</p>
  <div class="gate-stage" aria-label="달밤의 닫힌 한옥 문"><div class="gate-light">이야기가 시작됩니다</div><div class="door left"></div><div class="door right"></div><p class="gate-caption">문 너머의 나를 만나다</p></div>
  <button id="enter" class="primary">문을 열다</button>
  <div class="intro-controls"><button id="sound" class="quiet" aria-pressed="true">소리 켜짐</button><button id="skip" class="quiet">바로 시작하기</button></div>
  <small>약 1분 · 10문항 · 32가지 요괴와 신수</small></section>`;
  document.getElementById('sound').onclick = e => {soundOn=!soundOn;e.currentTarget.textContent=soundOn?'소리 켜짐':'소리 꺼짐';e.currentTarget.setAttribute('aria-pressed',String(soundOn));};
  document.getElementById('skip').onclick = () => {if(!entering) quiz();};
  document.getElementById('enter').onclick = () => {
    if(entering) return; entering=true;drum();
    document.querySelector('.gate-stage').classList.add('opening');
    document.getElementById('enter').disabled=true;
    document.getElementById('skip').disabled=true;
    setTimeout(() => {entering=false;quiz();},matchMedia('(prefers-reduced-motion: reduce)').matches?0:1900);
  };
}
let answers = Array(10).fill(null), questionIndex=0;
function quiz() {
  document.body.classList.remove('at-gate');
  const i=questionIndex;
  app.innerHTML=`<section class="quiz-head"><span class="eyebrow">나를 읽는 시간</span><h1>당신의 이야기를 들려주세요.</h1><p>평소의 나와 얼마나 닮았나요?</p></section>
  <div class="progress" role="progressbar" aria-label="질문 진행" aria-valuenow="${i+1}" aria-valuemin="0" aria-valuemax="10"><span style="width:${(i+1)*10}%"></span></div>
  <p class="notice">${String(i+1).padStart(2,'0')} / 10</p>
  <form id="f"><fieldset class="question"><legend tabindex="-1">나는 ${ITEMS[i]}</legend><div class="opts">${[1,2,3,4,5,6,7].map(v=>`<label><input type="radio" name="answer" value="${v}" ${answers[i]===v?'checked':''} required aria-label="${v}점${v===1?' 전혀 아니다':v===7?' 매우 그렇다':''}"><span>${v}</span></label>`).join('')}</div><div class="scale"><span>전혀 아니다</span><span>매우 그렇다</span></div></fieldset>
  <div class="quiz-actions"><button type="button" class="quiet" id="prev" ${i===0?'disabled':''}>이전 질문</button><button class="primary" id="next" ${answers[i]===null?'disabled':''}>${i===9?'나의 요괴 만나기':'다음 질문'}</button></div></form>`;
  document.querySelector('legend').focus({preventScroll:true});
  const f=document.getElementById('f');
  f.onchange=()=>{answers[i]=Number(new FormData(f).get('answer'));document.getElementById('next').disabled=false;setTimeout(()=>{if(questionIndex===i)f.requestSubmit();},220);};
  document.getElementById('prev').onclick=()=>{questionIndex--;quiz();};
  f.onsubmit=e=>{e.preventDefault();if(answers[i]===null)return;if(i===9){result(score(answers));}else{questionIndex++;quiz();}};
}
function character(name) {
  const idx=Object.values(TYPES).findIndex(t=>t[0]===name), cell=idx%8;
  return `<div class="character" role="img" aria-label="민화풍 ${name} 캐릭터" style="background-image:url('assets/characters-${Math.floor(idx/8)}.png');background-position:${(cell%4)*100/3}% ${cell<4?0:100}%"></div>`;
}

function bar(v, cls = '') { return `<div class="bar ${cls}"><span style="width:${(v - 1) / 6 * 100}%"></span></div>`; }

function mySection(me) {
  const r = myReading(me);
  const p = (k, v) => `<p><b>${k}</b><br>${v}</p>`;
  return `<h2>${typeOf(me)[0]} 상세 풀이</h2>
    <p>${r.intro}</p>
    <div class="locked">
      <h3>성향 해설</h3>
      ${r.traits.map(t => p(t.trait, t.text)).join('')}
      <h3>강점과 약점</h3>
      ${p('강점', r.strengths.join(' · '))}${p('약점', r.weaknesses.join(' · '))}
      <h3>이럴 때 나는 (가장 두드러진 성향: ${r.lifeTrait})</h3>
      ${Object.entries(r.life).map(([k, v]) => p(k, v)).join('')}
    </div>
    <button class="unlock">이어서 보기 990원</button>`;
}

function compatSection(me) {
  const r = compatReading(me, partner);
  const item = it => `<p><b>${it.trait}</b><br>${it.text}</p>`;
  return `<h2>궁합 상세 풀이</h2>
    <p><b>${r.title}</b> · ${r.summary}</p>
    <p>가장 잘 맞는 부분 <b>${r.best}</b>${r.worst ? ` · 가장 부딪히기 쉬운 부분 <b>${r.worst}</b>` : ''}</p>
    ${item(r.items[0])}
    <div class="locked">
      ${r.items.slice(1).map(item).join('')}
      <h3>싸울 때 패턴</h3>
      <p><b>나 · ${r.fight[0][0]}</b><br>${r.fight[0][1]}</p>
      <p><b>친구 · ${r.fight[1][0]}</b><br>${r.fight[1][1]}<br>친구와 싸울 땐: ${r.fight[1][2]}</p>
      <h3>관계별 조언</h3>
      ${Object.entries(r.advice).map(([k, v]) => `<p><b>${k}</b><br>${v}</p>`).join('')}
    </div>
    <button class="unlock">이어서 보기 990원</button>`;
}

function result(me) {
  const link = `${location.href.split('#')[0]}#p=${encode(me)}`;
  app.innerHTML = `
    <section class="result-card"><span class="seal">설화 속 나의 모습</span>${character(typeOf(me)[0])}<h1 class="big" tabindex="-1">${typeOf(me)[0]}</h1><p>${typeOf(me)[1]}</p></section><div class="result-details">
    <button class="primary" id="share">${partner ? '다른 사람과도 해보기' : `친구는 어떤 요괴일까? 궁합 링크 보내기`}</button>

    ${partner ? `<p style="text-align:center"><b>${typeOf(me)[0]} × ${typeOf(partner)[0]}</b> · 성격 닮은 정도 <b>${similarity(me, partner)}%</b></p>` : ''}
    ${TRAITS.map((t, i) => `
      <div class="trait"><p><b>${t}</b> ${DESC[i][me[i] >= 4 ? 1 : 0]}</p>
      ${bar(me[i])}${partner ? bar(partner[i], 'p') : ''}</div>`).join('')}
    ${partner ? '<p><small>먹색 = 나, 붉은색 = 친구</small></p>' : ''}
    ${mySection(me)}
    ${partner ? compatSection(me) : ''}
    <p><small>TIPI (Gosling et al., 2003) 기반 · 재미용 결과이며 진단이 아닙니다.</small></p><button class="quiet" id="restart">다시 만나보기</button><p class="notice" id="share-status" role="status"></p></div>`;
  window.scrollTo(0,0);
  document.querySelector('.big').focus({preventScroll:true});
  document.getElementById('restart').onclick=()=>{answers=Array(10).fill(null);questionIndex=0;quiz();};
  // ponytail: no payment yet — this button only measures interest; add analytics + PG when clicks show up
  document.querySelectorAll('.unlock').forEach(b => b.onclick = () => alert('곧 열려요! 조금만 기다려 주세요.'));
  document.getElementById('share').onclick = async () => {
    if (navigator.share) return navigator.share({ title: '1분 성격 궁합', url: link }).catch(() => {});
    try { await navigator.clipboard.writeText(link); alert('링크를 복사했어요!'); }
    catch { prompt('이 링크를 복사해서 보내세요', link); }
  };
}

addEventListener('hashchange', () => location.reload());
intro();
