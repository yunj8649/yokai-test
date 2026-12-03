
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
let actx;
function audio() {
  if (!soundOn) return null;
  const A = window.AudioContext || window.webkitAudioContext;
  if (!A) return null;
  try { actx = actx || new A(); actx.resume().catch(() => {}); return actx; } catch (_) { return null; }
}
function knockSound() {
  const c=audio();if(!c)return;
  const t=c.currentTime;
  // Short, damped wooden resonances rather than a loud bass sweep.
  [[155,.24],[310,.07],[465,.025]].forEach(([hz,volume])=>{
    const o=c.createOscillator(),g=c.createGain();o.frequency.value=hz;
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.003);
    g.gain.exponentialRampToValueAtTime(.0001,t+.13);
    o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+.16);
  });
}
function creak() {
  const c=audio();if(!c)return;
  const t=c.currentTime,o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain();
  o.type='triangle';o.frequency.setValueAtTime(105,t);o.frequency.linearRampToValueAtTime(72,t+1.4);
  f.type='lowpass';f.frequency.value=420;
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.035,t+.3);
  g.gain.linearRampToValueAtTime(.015,t+1);g.gain.linearRampToValueAtTime(0,t+1.6);
  o.connect(f);f.connect(g);g.connect(c.destination);o.start(t);o.stop(t+1.65);
}
let entranceTimers=[];
function clearEntranceTimers(){entranceTimers.forEach(clearTimeout);entranceTimers=[];}
function entranceLater(fn,ms){entranceTimers.push(setTimeout(fn,ms));}
function setScene(scene) {
  clearEntranceTimers();
  document.body.dataset.scene=scene;
  window.scrollTo(0,0);
}
function intro() {
  setScene('intro');entering=false;
  app.innerHTML=`<section class="intro scene">
    <svg class="gate-art" viewBox="0 0 1024 1536" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><clipPath id="portal"><polygon points="270,900 552,800 792,714 994,1395 538,1450 57,1418"/></clipPath>
      <clipPath id="leaf-left"><polygon points="270,900 553,800 539,1451 57,1418"/></clipPath>
      <clipPath id="leaf-right"><polygon points="551,800 792,714 994,1395 537,1451"/></clipPath>
      <radialGradient id="passage"><stop stop-color="#534c3e"/><stop offset=".48" stop-color="#20231f"/><stop offset="1" stop-color="#090c0d"/></radialGradient></defs>
      <image href="assets/a/gate.png" width="1024" height="1536"/>
      <g clip-path="url(#portal)"><rect x="0" y="700" width="1024" height="836" fill="url(#passage)"/>
      <g class="door-leaf left"><image href="assets/a/gate.png" width="1024" height="1536" clip-path="url(#leaf-left)"/></g>
      <g class="door-leaf right"><image href="assets/a/gate.png" width="1024" height="1536" clip-path="url(#leaf-right)"/></g></g>
    </svg>
    <div class="intro-copy"><h1>문 너머,<br>잠든 나를 깨우다</h1><p>${partner?'친구가 보낸 초대장, 당신의 신수를 만나보세요.':'열 가지 질문으로 만나는 나의 신수'}</p></div>
    <button id="knock-door" class="knock-target" aria-label="문 두드리기. 세 번 두드리면 열립니다"></button>
    <div class="intro-bottom"><p class="metadata">약 1분 · 10문항 · 32가지 신수와 요괴</p><p class="knock-hint" aria-live="polite">문을 세 번 두드려 보세요</p><div class="knock-count" aria-hidden="true"><i></i><i></i><i></i></div><button id="skip" class="quiet">바로 시작하기</button></div></section>`;
  const scene=document.querySelector('.intro'),hint=scene.querySelector('.knock-hint'),target=document.getElementById('knock-door');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let knocks=0,lastKnock=-Infinity,finished=false;
  const finish=()=>{if(finished)return;finished=true;entering=false;quiz();};
  document.getElementById('skip').onclick=finish;
  target.onclick=()=>{
    const now=performance.now();if(entering||now-lastKnock<230)return;lastKnock=now;
    knocks++;knockSound();scene.querySelectorAll('.knock-count i')[knocks-1].classList.add('done');
    if(!reduced){scene.classList.remove('knocked');void scene.offsetWidth;scene.classList.add('knocked');}
    if(knocks<3){hint.textContent=knocks===1?'한 번 더, 천천히':'마지막으로 한 번 더';return;}
    entering=true;target.disabled=true;hint.textContent='문 너머의 기척을 기다립니다';
    if(reduced){finish();return;}
    entranceLater(()=>{
      if(finished)return;scene.classList.remove('knocked');scene.classList.add('opening');creak();
      // Crossfade only after the heavy leaves have nearly finished moving.
      entranceLater(()=>scene.classList.add('entered'),1650);
      entranceLater(finish,2100);
    },480);
  };
}
let answers=Array(10).fill(null),questionIndex=0,advanceTimer;
function quiz() {
  clearTimeout(advanceTimer);setScene('quiz');
  const i=questionIndex;
  app.innerHTML=`<section class="quiz scene"><div class="quiz-top"><button id="prev" class="quiet" ${i===0?'disabled':''}>이전</button><span class="step">${String(i+1).padStart(2,'0')} / 10</span></div>
  <div class="progress" role="progressbar" aria-label="질문 진행" aria-valuenow="${i+1}" aria-valuemin="0" aria-valuemax="10">${ITEMS.map((_,n)=>`<span class="${n<=i?'done':''}"></span>`).join('')}</div>
  <form id="f"><fieldset class="question story-question"><legend tabindex="-1">${JOURNEY[i].prompt}</legend>
  <div class="story-visual ${JOURNEY[i].motion}" aria-hidden="true"><img src="assets/story/${JOURNEY[i].image}.png" alt="" onerror="this.closest('.story-visual').hidden=true"><div class="scene-motion"></div></div>
  <p class="story-narrative" id="story-context">${STORY[i]}</p>
  <div class="story-choices" aria-describedby="story-context">${JOURNEY[i].choices.map(({text,value})=>`<label><input type="radio" name="answer" value="${value}" ${answers[i]===value?'checked':''} required><span><span class="choice-text">${text}</span><span class="choice-mark" aria-hidden="true"></span></span></label>`).join('')}</div></fieldset>
  <div class="quiz-actions"><p class="metadata">이야기 속 당신의 행동을 골라주세요</p></div></form></section>`;
  document.querySelector('legend').focus({preventScroll:true});
  const f=document.getElementById('f');let submitted=false;
  f.onchange=()=>{answers[i]=Number(new FormData(f).get('answer'));clearTimeout(advanceTimer);advanceTimer=setTimeout(()=>{if(questionIndex===i&&document.body.dataset.scene==='quiz')f.requestSubmit();},500);};
  document.getElementById('prev').onclick=()=>{questionIndex--;quiz();};
  f.onsubmit=e=>{e.preventDefault();if(submitted||answers[i]===null)return;submitted=true;clearTimeout(advanceTimer);if(i===9)result(score(answers));else{questionIndex++;quiz();}};
}
function character(name) {
  const idx=Object.values(TYPES).findIndex(t=>t[0]===name),cell=idx%8;
  const group=Math.floor(idx/8), split=(group===1||group===3)?480:512;
  const size=1024/(cell<4?split:1024-split)*100;
  return `<div class="character" role="img" aria-label="${name} 신수 그림" style="--atlas:url('assets/a/characters-${Math.floor(idx/8)}.png');--height:${size}%;--x:${cell%4*100/3}%;--y:${cell<4?0:100}%"></div>`;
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
  clearTimeout(advanceTimer);setScene('result');
  const name=typeOf(me)[0],link=`${location.href.split('#')[0]}#p=${encode(me)}`;
  const tags=me.map((v,i)=>({i,d:Math.abs(v-4),label:DESC[i][v>=4?1:0]})).sort((a,b)=>b.d-a.d).slice(0,2);
  app.innerHTML=`<section class="result-hero"><div class="result-art">${character(name)}</div><div class="result-copy"><p class="eyebrow">산신령이 알려 준 당신의 신수</p><h1 class="big" tabindex="-1">${name}<span class="seal" aria-hidden="true">설화</span></h1><p class="description">${typeOf(me)[1]}</p><div class="tags">${tags.map(t=>`<span>${t.label}</span>`).join('')}</div></div><div class="result-actions"><button class="primary" id="share">내 결과 공유하기</button><button class="secondary" id="details-button">상세 풀이 보기</button><p id="share-status" role="status"></p></div></section>
  <section class="result-details" id="details" hidden tabindex="-1"><p class="eyebrow">당신을 이루는 다섯 가지 결</p><h2>신수의 마음을 읽다</h2>
  ${partner?`<div class="pair"><b>${name} × ${typeOf(partner)[0]}</b><p>성격 닮은 정도 <strong>${similarity(me,partner)}%</strong></p></div>`:''}
  ${TRAITS.map((t,i)=>`<div class="trait"><p><b>${t}</b><span>${DESC[i][me[i]>=4?1:0]}</span></p>${bar(me[i])}${partner?bar(partner[i],'p'):''}</div>`).join('')}
  ${partner?'<p class="metadata">아이보리 = 나 · 붉은색 = 친구</p>':''}
  <div class="reading">${mySection(me)}</div>${partner?`<div class="reading">${compatSection(me)}</div>`:''}
  <p class="disclaimer">TIPI (Gosling et al., 2003) 문항을 설화 여정으로 각색 · 재미용 결과이며 진단이 아닙니다.</p><button class="quiet" id="restart">다시 만나보기</button></section>`;
  document.querySelector('.big').focus({preventScroll:true});
  document.getElementById('details-button').onclick=()=>{const details=document.getElementById('details');details.hidden=false;details.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});details.focus({preventScroll:true});};
  document.getElementById('restart').onclick=()=>{answers=Array(10).fill(null);questionIndex=0;quiz();};
  document.querySelectorAll('.unlock').forEach(b=>b.onclick=()=>alert('곧 열려요! 조금만 기다려 주세요.'));
  document.getElementById('share').onclick=async()=>{
    if(navigator.share){try{await navigator.share({title:`나는 ${name} · 먹빛 설화`,url:link});return;}catch(e){if(e.name==='AbortError')return;}}
    try{await navigator.clipboard.writeText(link);document.getElementById('share-status').textContent='궁합 링크를 복사했어요. 친구에게 보내보세요.';}catch{prompt('이 링크를 복사해서 보내세요',link);}
  };
}
document.getElementById('sound').onclick=e=>{soundOn=!soundOn;e.currentTarget.setAttribute('aria-pressed',String(soundOn));e.currentTarget.setAttribute('aria-label',soundOn?'소리 끄기':'소리 켜기');e.currentTarget.dataset.muted=String(!soundOn);};

addEventListener('hashchange', () => location.reload());
intro();
