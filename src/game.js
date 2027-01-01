
'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s)), app=$('#app'),panel=$('#panel');
const safe=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const md=v=>safe(v).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\n/g,'<br>');
const pad=n=>String(n).padStart(2,'0'), arr=n=>Array.from({length:n},(_,i)=>i), sum=(list,f)=>list.reduce((a,b)=>a+f(b),0);
const shuffle=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[j],b[i]]=[b[i],b[j]]}return b};
function mix(n){let a=arr(n),b=shuffle(a);if(n>1&&String(a)==String(b))b.push(b.shift());return b}
const paths={
loop:'M5 4h14v6H5z M5 14h14v6H5z M12 10v4 M19 17h3V7h-3',
pause:'M8 5v14M16 5v14',
map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15',
book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
train:'M7 7h10q3 0 4 5l1 5q0 4-3 3l-4-4H9l-4 4q-3 1-3-3l1-5q1-5 4-5z M6 12h4 M8 10v4 M15 13h.1M18 11h.1 M12 7V4h3',
refresh:'M3 4v6h6M3 10a9 9 0 1 1 2 8',
audio:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8m3-11q7 7 0 14',
mute:'M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6',
help:'M21.8 12a9.8 9.8 0 1 1-19.6 0 9.8 9.8 0 1 1 19.6 0 M9 9a3 3 0 1 1 5 2.2q-2 1.4-2 2.8 M12 17h.01',
flag:'M5 21V4c5-4 9 4 15 0v10c-6 4-10-4-15 0',
list:'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
close:'M6 6l12 12M6 18 18 6',
ok:'m4 12 5 5L20 6',search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0 M16 16l5 5',
code:'m8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18',
play:'M6 4l13 8-13 8z',bolt:'M13 2 4 14h7l-1 8 10-13h-8z',
cup:'M7 3h10v5q0 7-5 7T7 8zM7 5H3q0 7 5 7m9-7h4q0 7-5 7M12 15v5m-5 1h10',
globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M2 12h20M12 2q-9 10 0 20 9-10 0-20',
eye:'M2 12q10-16 20 0-10 16-20 0zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
light:'M9 18v-2a7 7 0 1 1 6 0v2zM10 21h4',
};
const icon=(n,w=21)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="${n==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[n]}"/></svg>`;
const btn=(act,label,cl='',symbol='',disabled=false)=>`<button class="btn ${cl}" data-action="${act}" ${disabled?'disabled':''}>${symbol?icon(symbol,19):''}${label}</button>`;
const ico=(act,label,symbol)=>`<button class="icon" type="button" data-action="${act}" aria-label="${label}" title="${label}">${icon(symbol,22)}</button>`;
const zones=['','에이전트 설계','도구와 MCP','Claude Code','구조화 출력','컨텍스트 관리'];
const domains=['','에이전트 아키텍처와 오케스트레이션','도구 설계와 MCP 통합','Claude Code 설정과 워크플로','프롬프트 엔지니어링과 구조화 출력','컨텍스트 관리와 신뢰성'];
const colors=['','#68daff','#ff9651','#d8a4ff','#58f0ba','#ff88b8'],weights=[0,27,18,20,20,15];
const worlds=[1,2,3,4,5],topics=Object.keys(DATA.topics), subject=t=>DATA.topics[t], belong=d=>topics.filter(t=>+t[0]===+d), cases=t=>DATA.questions.filter(x=>x.t===t);
const items={};
topics.forEach(t=>{items[t]={id:t,t,...subject(t).game}});
DATA.questions.forEach(q=>{items[q.id]={...q,type:'case'}});
DATA.labs.forEach(q=>items[q.id]={...q,type:'code'});
DATA.words.forEach((w,i)=>items[w.id]={...w,type:'pair',vocab:true});
const parts=t=>[t,...cases(t).map(q=>q.id)], labIDs=DATA.labs.map(q=>q.id),wordIDs=DATA.words.map(q=>q.id);
const allIDs=Object.keys(items), value=id=>items[id].type==='case'?10:20;
let storageOK=true;
const key='orbit.ccaf.1.1';
const empty=()=>({d:1,rec:{},next:{},sound:false,chain:0,best:0});
let S=empty();
try{let saved=JSON.parse(localStorage.getItem(key));if(saved?.rec&&worlds.includes(saved.d))S={...S,...saved}
 localStorage.setItem(key+'.test','1');localStorage.removeItem(key+'.test')
}catch{storageOK=false}

function snapshot(state=S){
 const attempts=allIDs.flatMap((id,i)=>{
  const a=state.rec[id];if(!a)return [];
  return [[i,(a.cleared?2:0)+(a.wrong?1:0),a.tries,a.at]]
 });
 const data=[state.d,worlds.map(d=>belong(d).indexOf(state.next[d])),state.best,state.chain,attempts];
 return 'ORBIT1-'+btoa(JSON.stringify(data))
}
function unpack(text){
 let raw=text.replace(/\s+/g,'');
 if(!/^ORBIT1-[A-Za-z0-9+/]+=*$/.test(raw)||raw.length>40000)throw Error('code');
 const val=JSON.parse(atob(raw.slice(7)));
 if(!Array.isArray(val)||val.length!==5)throw Error('version');
 const [d,selection,best,chain,hits]=val;
 const num=n=>Number.isSafeInteger(n)&&n>=0;
 if(!worlds.includes(d)||!Array.isArray(selection)||selection.length!==5||!num(best)||!num(chain)||chain>best||!Array.isArray(hits)||hits.length>allIDs.length)throw Error('data');
 const save={...empty(),d,best,chain,sound:S.sound};
 worlds.forEach(w=>{let index=selection[w-1];if(index===-1)return;if(!num(index)||!belong(w)[index])throw Error('topic');save.next[w]=belong(w)[index]});
 let n=0;
 for(const row of hits){
  if(!Array.isArray(row)||row.length!==4)throw Error('item');
  let [i,f,tries,at]=row;
  if(!num(i)||i>=allIDs.length||save.rec[allIDs[i]]||![1,2,3].includes(f)||!num(tries)||tries<1||tries>10000000||!num(at))throw Error('record');
  save.rec[allIDs[i]]={cleared:!!(f&2),wrong:!!(f&1),tries,at};n+=tries;
 }
 if(best>n)throw Error('streak');
 return save;
}
let pendingImport=null;
function backup(){
 pendingImport=null;
 modal('진행 기록 옮기기',`<div class="rules"><p>${storageOK?'이 브라우저에 기록을 자동 저장합니다.':'이 화면에서는 기록이 자동 저장되지 않습니다.'} 파일을 옮기거나 기기를 바꾸기 전에 아래 코드를 메모 앱에 보관하세요.</p>
 <label for="outCode">내 저장 코드 · ${total()}개 미션 완료 · ${xp().toLocaleString()} XP</label>
 <textarea id="outCode" aria-label="내 저장 코드" spellcheck="false" readonly>${snapshot()}</textarea>
 <div class="between"><span class="muted" id="copyInfo" role="status"></span>${btn('copySave','코드 복사','small')}</div>
 <label for="inCode"><b>다른 기기에서 이어하기</b></label>
 <textarea id="inCode" autocomplete="off" autocorrect="off" autocapitalize="off" placeholder="ORBIT1-로 시작하는 코드를 붙여 넣으세요." spellcheck="false" maxlength="40000"></textarea>
 <p id="importInfo" role="alert" class="bad"></p></div>
 <div class="actions">${btn('close','돌아가기','soft')}${btn('loadSave','기록 확인','primary')}</div>`);
}
async function copySave(){
 const box=$('#outCode'), msg=$('#copyInfo');
 box.focus();box.select();box.setSelectionRange(0,box.value.length);
 try{
  if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(box.value);
  else if(!document.execCommand('copy'))throw Error();
  msg.textContent='복사했어요.'
 }catch{msg.textContent='선택된 코드를 길게 눌러 복사하세요.'}
}
function previewImport(){
 let v;
 try{v=unpack($('#inCode').value)}
 catch{ $('#importInfo').textContent='올바른 저장 코드를 끝까지 붙여 넣어 주세요.';return }
 pendingImport=v;
 const earned=sum(allIDs,id=>v.rec[id]?.cleared?value(id):0),done=topics.filter(t=>parts(t).every(id=>v.rec[id]?.cleared)).length;
 modal('불러올 기록 확인',`<div class="rules"><p>지금 기록은 <b>${total()}개 미션 완료 · ${xp().toLocaleString()} XP</b>입니다.</p>
 <p>저장 코드의 <b class="yellow">${done}개 미션 완료 · ${earned.toLocaleString()} XP</b>로 덮어쓸까요? 진행 중인 라운드는 종료됩니다.</p></div>
 <div class="actions">${btn('backup','취소')}${btn('importSave','불러오기','primary')}</div>`)
}
function importSave(){
 if(!pendingImport)return;
 loopLab.clear();S=pendingImport;pendingImport=null;store();closePanel();map();note(storageOK?'기록을 불러왔어요.':'기록을 불러왔어요. 종료 전에 저장 코드를 복사하세요.')
}


const store=()=>{try{localStorage.setItem(key,JSON.stringify(S))}catch{storageOK=false}};
const cleared=id=>!!S.rec[id]?.cleared, completed=t=>parts(t).every(cleared), count=t=>parts(t).filter(cleared).length, progress=d=>belong(d).filter(completed).length;
const total=()=>topics.filter(completed).length, xp=()=>sum(allIDs,i=>cleared(i)?value(i):0);
const mistakes=()=>allIDs.filter(id=>S.rec[id]?.wrong).sort((a,b)=>S.rec[b].at-S.rec[a].at);
const current=d=>{let p=S.next[d],ts=belong(d);return (ts.includes(p)&&!completed(p)?p:ts.find(t=>!completed(t)))||ts[0]};
const bar=(n,m)=>`<div class="track" aria-hidden="true">${arr(m).map(i=>`<i class="${i<n?'hit':''}"></i>`).join('')}</div>`;
const line=(x='')=>`<span class="muted">${x}</span>`;
let timer,ctx;
function note(text){clearTimeout(timer);$('#notice').textContent=text;$('#notice').classList.add('show');timer=setTimeout(()=>$('#notice').classList.remove('show'),2700)}
function beep(kind='tap'){
 if(!S.sound)return;
 try{ctx??=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume();
 const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;
 const [f0,f1,l]=({tap:[540,760,.055],yes:[590,1190,.13],win:[480,1690,.28],no:[250,135,.19]})[kind];
 o.type='triangle';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+l);
 g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.001,t+l);
 o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+l+.01)}catch{}
}
function sparks(big=false){
 let root=$('#burst');root.innerHTML=arr(big?70:24).map((_,i)=>`<i style="--dx:${Math.random()*110-55}vw;--dy:${Math.random()*95-70}vh;background:${[...colors.slice(1),'#ffdc58','#fff'][i%7]};animation-delay:${Math.random()*.14}s"></i>`).join('');
}
let view='map',run=null,domainFilter=0,query='';
const wordmark=`<svg viewBox="0 0 107 19" class="word" aria-label="ORBIT"><g fill="#f8f8ff" fill-rule="evenodd"><path d="M3 0H17V2H20V17H17V19H3V17H0V2H3ZM6 4V15H14V4Z"/><path d="M24 0H41V2H44V10H41V13H44V19H38V15H36V12H30V19H24ZM30 4V8H38V4Z"/><path d="M48 0H65V2H68V8H65V11H68V17H65V19H48ZM54 4V8H62V4ZM54 11V15H62V11Z"/><path d="M72 0H84V4H81V15H84V19H72V15H75V4H72Z M88 0H107V5H101V19H94V5H88Z"/></g></svg>`;
function header(){
 const tabs=[['loop','루프 실습','loop'],['map','탐사 지도','map'],['book','개념 도감','book'],['gym','훈련소','train'],['wrong','오답 노트','refresh']];
 $('#hud').innerHTML=`<div class="bar"><button class="brand" data-action="loop" aria-label="ORBIT 루프 실습">${sprite('rocket')}${wordmark}<span class="chip">CCA-F</span></button>
 <nav aria-label="주요 메뉴">${tabs.map(([v,t,i])=>`<button data-action="${v}" class="${view===v?'on':''}" ${view===v?'aria-current="page"':''}>${icon(i,19)}${t}${v==='wrong'&&mistakes().length?`<b class="num">${mistakes().length}</b>`:''}</button>`).join('')}</nav>
 <div class="stats"><span class="xp">${sprite('star')}${xp().toLocaleString()} XP</span>${ico('sound',S.sound?'효과음 끄기':'효과음 켜기',S.sound?'audio':'mute')}${ico('help','게임 안내','help')}</div></div>`
}
function render(v,html){loopLab.pause();view=v;header();app.innerHTML=html;window.scrollTo(0,0);app.focus({preventScroll:true})}
function modal(name,body){
 if(view==='loop')loopLab.pause(true);
 panel.innerHTML=`<div class="modalHeading between"><h2 id="panelTitle">${name}</h2>${ico('close','닫기','close')}</div><div class="modalBody">${body}</div>`;
 if(!panel.open){if(typeof panel.showModal==='function')panel.showModal();else panel.setAttribute('open','')}panel.scrollTop=0;
}
function closePanel(){if(typeof panel.close==='function')panel.close();else panel.removeAttribute('open')}
function map(){
 run=null;
 render('map',`<section class="map"><div class="mapHead"><div><h1>은하 탐사 지도</h1><p>${total()===30?'모든 행성 탐사 완료! 훈련소에서 실력을 확인하세요.':'행성을 선택하고 30개의 미션을 완수하세요.'}</p></div>
 <div class="total"><div class="between"><span>전체 진행도</span><strong><b>${total()}</b> / 30</strong></div>${bar(total(),30)}</div></div>
 <div class="space"></div><div class="dock"></div></section>`);
 plot();
 if(!storageOK)note('자동 저장이 꺼져 있어요. 종료 전 ? 메뉴에서 저장 코드를 복사하세요.')
}
const narrow=window.matchMedia('(max-width: 720px)');
function plot(){
 if(view!=='map')return;
 const mobile=narrow.matches,d=S.d,t=current(d),ts=belong(d),clearedAll=ts.every(completed);
 const coords=mobile?[[21,16],[73,22],[34,48],[77,62],[25,80]]:[[10,51],[30,26],[50,53],[70,25],[90,49]];
 $('.space').innerHTML=`<svg class="route" aria-hidden="true"></svg>`+coords.map(([x,y],i)=>{
 let k=i+1,p=progress(k),n=belong(k).length;
 return `<button class="node ${d===k?'chosen':''}" data-action="zone:${k}" aria-pressed="${d===k}" aria-label="${k}번 행성 ${domains[k]}, 미션 ${p}/${n} 완료" style="--x:${x}%;--y:${y}%;--c:${colors[k]};--delay:${-i*.85}s">
 <span class="orb">${sprite('p'+k)}</span>${d===k?'<span class="target"></span>':''}
 <span class="nodeName"><b><em>${pad(k)}</em>${zones[k]}</b><span class="ncount ${p===n?'done':''}">${icon(p===n?'cup':'flag',15)} ${p}/${n}</span></span></button>`
 }).join('')+sprite('rocket','ship');
 $('.dock').innerHTML=`<div class="pilot">${sprite('pilot')}</div>
 <div class="dockInfo"><div class="kicker"><span class="mono">MISSION ${pad(d)}-${pad(+t[2])}</span>${clearedAll?'· 행성 탐사 완료':count(t)?'· 진행 중':''}</div><h2>${md(subject(t).title)}</h2><p>${md(DATA.hints[t])}</p></div>
 <div class="actions">${btn('list:'+d,'미션 목록','','list')}${btn('start:'+t,clearedAll?'다시 도전':count(t)?'이어서 탐사':'탐사 시작','primary','play')}</div>`;
 drawRoute();
}
function drawRoute(){
 if(view!=='map'||!$('.space'))return;
 let el=$('.space'),w=el.clientWidth,h=el.clientHeight,phone=narrow.matches;
 let pts=$$('.node').map(b=>[w*parseFloat(b.style.getPropertyValue('--x'))/100,h*parseFloat(b.style.getPropertyValue('--y'))/100]);
 let paths='';
 for(let i=1;i<pts.length;i++){
 let [x,y]=pts[i-1],[u,v]=pts[i],mid=(x+u)/2,high=(y+v)/2-(phone?15:Math.min(55,h*.17));
 if(phone)high=(y+v)/2+(i===1?-h*.14:-h*.06);
 paths+=`<path class="${progress(i)===belong(i).length?'traveled':''}" d="M${x},${y} Q${mid},${high} ${u},${v}"/>`;
 }
 $('.route').innerHTML=paths;
 let [x,y]=pts[S.d-1],r=$('.node').offsetWidth,ship=$('.ship'),left=S.d===5&&!phone;
 ship.style.left=(x+(left?-1.18:phone?(S.d===5?.72:.61):.6)*r)+'px';
 ship.style.top=(y-(phone?(S.d===1?.91:1.02):.99)*r)+'px';ship.style.scale=left?'-1 1':'1';
}
window.addEventListener('resize',drawRoute);if(narrow.addEventListener)narrow.addEventListener('change',plot);else narrow.addListener(plot);
function missions(d){
 const ts=belong(d);
 modal(`행성 ${pad(d)} · 미션 목록`,`<div class="domainIntro flex">${sprite('p'+d)}<div><h3>${domains[d]}</h3><p class="muted">출제 비중 ${weights[d]}% · 미션 ${progress(d)}/${ts.length} 완료</p></div></div><div class="rows">${ts.map(t=>`<button class="line" data-action="start:${t}"><span class="mono yellow">${t}</span><span>${md(subject(t).title)}</span><small class="${completed(t)?'good':''}">${completed(t)?'완료':count(t)+' / '+parts(t).length}</small></button>`).join('')}</div><p class="sub">각 미션은 실습 1개와 사례 문제로 구성됩니다. 숫자는 해결한 과제 수와 전체 과제 수입니다. 원하는 순서로 도전하세요.</p>`);
}


function openRun(ids,name,mode,t=null){
 closePanel();
 if(!ids.length){note('남은 문제가 없어요.');return}
 run={name,mode,t,queue:ids.slice(),size:ids.length,clears:0,first:0,tried:{},gain:0,initial:ids.slice(),before:total()};
 nextCard()
}
function start(t){
 S.d=+t[0];S.next[S.d]=t;store();
 let ids=parts(t);if(!completed(t))ids=ids.filter(i=>!cleared(i));
 openRun(ids,`${t} ${subject(t).title}`,'mission',t)
}
function nextCard(){
 const r=run;
 if(!r.queue.length){summary();return}
 const id=r.queue.shift(),q=items[id],type=q.type,len=(q.items||q.o).length;
 let order=type==='order'?mix(len):shuffle(arr(len));
 const right=type==='pair'?mix(len).map(i=>order[i]):[];
 r.card={q,order,right,picks:[],pairs:{},active:null,show:false};
 showCard()
}
const aText=(q)=>q.vocab?'영어 표현 '+q.id.slice(1):q.type==='code'?q.title:subject(q.t).title;
function showCard(){
 const r=run,{q,order,right}=r.card,n=order.length,isPair=q.type==='pair',isOrder=q.type==='order',retry=!!r.tried[q.id];
 let type=isOrder?'순서 조립':isPair?'짝 맞추기':q.type==='code'?'코드 분석':q.a.length>1?'복수 선택':'단일 선택';
 let head=isOrder?'먼저 실행할 단계부터 차례로 누르세요.':isPair?'왼쪽 항목을 누른 뒤 오른쪽 짝을 고르세요.':`보기 ${q.a.length}개를 선택하세요.`;
 let d=q.t?+q.t[0]:0;
 render(r.mode==='mission'?'map':r.mode==='review'?'wrong':'gym',`<section class="page play">
 <div class="between topLine"><div class="flex">${d?sprite('p'+d):sprite('star','smallStar')}<h2>${md(r.name)}</h2></div>${ico('leave','나가기','close')}</div>
 <div class="between runProgress"><div class="flex"><b class="mono">${r.clears} / ${r.size}</b>${bar(r.clears,r.size)}</div><span class="flex yellow">${icon('bolt',17)}${S.chain} 연속 정답</span></div>
 <div class="card">
 <div class="between"><div class="kicker"><span class="tag ${retry?'retry':''}">${retry?'재도전 · ':''}${type}</span>${q.t?`<span class="muted">${q.t} ${md(subject(q.t).title)}</span>`:''}</div>${q.t?btn('guide:'+q.t,'개념 보기','small soft','book'):''}</div>
 <div class="question">${q.items?`<h3>${md(q.ask)}</h3>`:`<p>${md(q.s)}</p>${q.code?`<pre>${safe(q.code)}</pre>`:''}${q.q?`<h3>${md(q.q)}</h3>`:''}`}</div>
 <div class="instruction between"><span>${head}</span>${!isPair&&!isOrder?'':`<button data-action="undo">${icon('refresh',16)}다시 놓기</button>`}</div>
 <div id="board"></div>
 <div id="feedback" aria-live="polite"></div>
 <div class="between submit"><span id="remaining" class="muted"></span>${btn('check','정답 확인','primary','ok',true)}</div>
 </div></section>`);
 paintBoard()
}
function ready(c){
 const {q,picks,pairs,order}=c;
 return q.type==='pair'?Object.keys(pairs).length===order.length:picks.length===(q.a?.length||order.length)
}
const letters='ABCD';
function correct(c){
 const {q,picks,pairs}=c;
 if(!ready(c))return false;
 if(q.type==='pair')return Object.entries(pairs).every(([x,y])=>+x===y);
 if(q.type==='order')return picks.every((p,i)=>p===i);
 return picks.slice().sort((a,b)=>a-b).map(i=>letters[i]).join('')===q.a;
}
function boardHTML(c){
 const {q,order,right,picks,pairs,active,show}=c;
 const badge=(ok)=>ok?icon('ok',21):icon('close',21);
 if(q.type==='pair'){
  function side(isLeft){
   return `<div>${(isLeft?order:right).map(i=>{
    let k=isLeft?i:order.find(k=>pairs[k]===i),matched=pairs[k]!==undefined,sel=isLeft&&active===i;
    let cls=show?(k===pairs[k]?'correct':'incorrect'):sel?'selected':matched?'matched':'';
    return `<button class="tile ${cls}" data-action="${isLeft?'left':'right'}:${i}" aria-pressed="${matched||sel}" ${show?'disabled':''}><i class="peg ${matched||sel?'h'+order.indexOf(k):''}">${matched||sel?order.indexOf(k)+1:''}</i><span>${md(q.items[i][isLeft?0:1])}</span>${show?badge(k===pairs[k]):''}</button>`
   }).join('')}</div>`
  }
  return `<div class="pairs" style="--rows:${order.length}">${side(true)}${side(false)}</div>`;
 }
 if(q.type==='order'){
  return `<div class="sort">${[...picks,...order.filter(k=>!picks.includes(k))].map(i=>{
   let j=picks.indexOf(i),ok=j===i;
   return `<button data-action="choose:${i}" class="tile ${show?(ok?'correct':'incorrect'):j>=0?'selected':''}" aria-pressed="${j>=0}" ${show?'disabled':''}><i class="index">${j===-1?'·':j+1}</i><span>${md(q.items[i])}</span>${show?badge(ok):''}</button>`
  }).join('')}</div>`
 }
 return `<div class="choices">${order.map((i,j)=>{
  let sel=picks.includes(i),ok=q.a.includes(letters[i]),cls=show?(ok?'correct':sel?'incorrect':''):sel?'selected':'';
  return `<button data-action="choose:${i}" class="tile ${cls}" aria-pressed="${sel}" ${show?'disabled':''}><i class="index">${letters[j]}</i><span>${md(q.o[i])}</span>${show?(ok||sel?badge(ok):''):sel?icon('ok',20):''}</button>`
 }).join('')}</div>`
}
function paintBoard(){
 let c=run.card,{q,order,picks,pairs,show}=c;
 let focused=document.activeElement?.dataset.action;
 $('#board').innerHTML=boardHTML(c);
 if(focused)$('#board [data-action="'+focused+'"]')?.focus({preventScroll:true});
 if(show)return;
 const n=q.type==='pair'?Object.keys(pairs).length:picks.length;
 $('#remaining').textContent=`${n} / ${q.a?.length||order.length} ${q.type==='pair'?'연결':'선택'}`;
 $('[data-action="check"]').disabled=!ready(c)
}
function selectTile(kind,i){
 let c=run?.card;if(!c||c.show)return;
 let {q,pairs,picks,active,order}=c;
 if(kind==='undo'){c.picks=[];c.pairs={};c.active=null}
 if(kind==='left'){
  delete pairs[i];c.active=active===i?null:i;
 }
 if(kind==='right'){
  const linked=order.find(k=>pairs[k]===i);
  if(active===null){
   if(linked==null){note('먼저 왼쪽 항목을 선택하세요.');return}
   delete pairs[linked];c.active=linked
  }else{
   if(linked!==undefined)delete pairs[linked];
   pairs[active]=i;c.active=null
  }
 }
 if(kind==='choose'){
  if(picks.includes(i))c.picks=picks.filter(v=>v!==i);
  else if(q.a?.length===1)c.picks=[i];
  else if(!q.a||picks.length<q.a.length)picks.push(i);
  else{note('기존 선택을 누르면 취소할 수 있어요.');return}
 }
 beep();paintBoard()
}
function rightAnswer(c){
 const {q,order}=c;
 if(q.type==='pair')return `<ul>${q.items.map(([a,b])=>`<li>${md(a)} <b>· ${md(b)}</b></li>`).join('')}</ul>`;
 if(q.type==='order')return `<ol>${q.items.map(a=>`<li>${md(a)}</li>`).join('')}</ol>`;
 return `<b>정답 ${order.map((v,i)=>q.a.includes(letters[v])?letters[i]:'').filter(Boolean).join(', ')}</b>`;
}
function check(){
 const r=run,c=r?.card;if(!c||c.show||!ready(c))return;
 const {q}=c,id=q.id,ok=correct(c),gain=ok&&!cleared(id)?value(id):0;
 const old=S.rec[id]||{};
 c.show=true;
 S.rec[id]={cleared:ok||!!old.cleared,wrong:!ok,tries:(old.tries||0)+1,at:Date.now()};
 S.chain=ok?S.chain+1:0;S.best=Math.max(S.best,S.chain);
 if(ok){r.clears++;if(!r.tried[id])r.first++;r.gain+=gain}else r.queue.push(id);
 r.tried[id]=true;const storedBefore=storageOK;store();header();paintBoard();if(storedBefore&&!storageOK)note('자동 저장을 할 수 없어요. ? 메뉴에서 진행 기록을 복사하세요.');
 let b=$('[data-action=undo]');if(b)b.hidden=true;
 $('.runProgress').innerHTML=`<div class="flex"><b class="mono">${r.clears} / ${r.size}</b>${bar(r.clears,r.size)}</div><span class="flex yellow">${icon('bolt',17)}${S.chain} 연속 정답</span>`;
 $('#feedback').innerHTML=`<section class="feedback ${ok?'yes':'no'}"><div class="between"><h3>${ok?'정답입니다!':'다시 한번 확인해 보세요.'}</h3>${gain?`<b class="mono yellow">+${gain} XP</b>`:''}</div>
 ${!ok||q.a?`<div class="solution">${rightAnswer(c)}</div>`:''}<p>${md(q.x||q.why)}</p>${ok?'':'<p class="retryNotice">이 문제는 이번 라운드 끝에 다시 나옵니다.</p>'}
 ${q.t?`<details><summary>판단 근거와 참고 자료</summary>${guideText(q.t)}</details>`:''}</section>`;
 $('.submit').innerHTML=`<span class="muted">${!ok?'오답 노트에 저장됨':gain?'최초 정답 보상':'복습 완료'}</span>${btn('next',!r.queue.length?'결과 보기':!ok&&r.queue[0]===id?'다시 도전':'다음 문제','primary','play')}`;
 beep(ok?'yes':'no');if(ok)sparks();
 requestAnimationFrame(()=>{const b=$('[data-action=next]');if(b&&b.getBoundingClientRect().bottom>innerHeight-28)b.scrollIntoView({block:'end',behavior:'instant'});})
}
function summary(){
 let r=run,d=r.t&&+r.t[0],planet=r.t&&belong(d).every(completed),all=r.t&&total()===30,linkT=topics.find(t=>!completed(t)&&t>r.t)||topics.find(t=>!completed(t));
 let title=all?'은하 탐사 완료!':planet?'행성 탐사 완료!':r.t?'미션 완료!':'훈련 완료!';
 let label=r.t&&linkT?`다음 미션 ${linkT}`:r.mode==='words'&&wordIDs.some(i=>!cleared(i))?'다음 표현':'';
 let act=r.t?'start:'+linkT:'words';
 r.card=null;
 render(r.t?'map':r.mode==='review'?'wrong':'gym',`<section class="page result"><div class="card"><div class="win">${sprite('star')}${sprite(d?'p'+d:'rocket')}${sprite('star')}</div>
 <h1>${title}</h1><p class="sub">${md(r.name)}</p>
 <div class="metrics"><div><b>${r.first}/${r.size}</b>첫 시도 정답</div><div><b class="yellow">+${r.gain}</b>획득 XP</div><div><b>${S.best}</b>최고 연속 정답</div></div>
 <p>${r.first===r.size?'이번 라운드에서 모두 한 번에 맞혔어요.':`${r.size-r.first}개를 다시 풀어 모두 해결했어요.`}</p>
 ${planet?`<p class="yellow">${domains[d]} 배지 획득</p>`:''}
 <div class="actions">${btn(r.t?'map':'gym',r.t?'탐사 지도':'훈련소','','map')}${btn('again','한 번 더','','refresh')}${label?btn(act,label,'primary','play'):btn(r.t?'gym':'map',r.t?'훈련소':'탐사 지도','primary','play')}</div></div></section>`);
 beep('win');sparks(true)
}


const refLink=(name,url)=>`<a href="${safe(url)}" rel="noopener noreferrer" target="_blank">${safe(name)}</a>`;
const official=()=>refLink('공식 시험 가이드 v1.1',DATA.guide);
const noticeVersions=()=>`<div class="rules">
 <h3>시험 표기와 실제 설정</h3>
 <p>${official()}의 1.3은 위임 도구를 <code>Task</code>로 표기하고 <code>allowedTools</code>에 포함하는 예를 다룹니다. 현재 ${refLink('Agent SDK','https://code.claude.com/docs/en/agent-sdk/subagents')}의 호출 이름은 <code>Agent</code>입니다. 도구가 제공되는지와 자동 승인되는지는 따로 확인하세요.</p>
 <p>가이드 3.2에서는 <code>allowed-tools</code>를 제한과 연결하지만 ${refLink('Claude Code 스킬 문서','https://code.claude.com/docs/en/skills')}에서 이 필드는 사전 승인을 뜻합니다. 다른 도구를 차단하려면 <code>disallowed-tools</code>나 권한 거부 규칙을 검토하세요.</p>
 <p>기존 <code>.claude/commands/</code> 명령 파일도 동작합니다. 새 절차는 <code>.claude/skills/이름/SKILL.md</code>로 작성할 수 있습니다.</p>
 <p>이 게임의 제품 동작 문항은 해당 문항의 조건과 제품 문서를 기준으로 채점합니다. 모델과 버전에 따라 지원 범위가 달라질 수 있습니다.</p></div>`;
function guideText(t){
 const g=subject(t),[title,desc,sample]=g.example;
 return `<div class="guideText"><ol class="rules">${g.rules.map(x=>`<li>${md(x)}</li>`).join('')}</ol>
 <section class="sample"><b>예시 · ${md(title)}</b><p>${md(desc)}</p>${sample?`<pre>${safe(sample)}</pre>`:''}</section>
 ${g.signals?`<div class="signals"><b>지문에서 만날 표현</b>${g.signals.map(x=>`<div lang="en">${safe(x)}</div>`).join('')}</div>`:''}
 ${['1.3','3.2'].includes(t)?`<details><summary>시험 가이드와 다른 표기</summary>${noticeVersions()}</details>`:''}
 <div class="refs"><b>더 읽기</b>${[...g.refs.map(([a,b])=>refLink(a,b)),official()].join(' · ')}</div></div>`;
}
function guide(t){
 modal(`${t} ${md(subject(t).title)}`,guideText(t)+`<div class="actions">${view==='loop'?btn('close','실습으로 돌아가기','primary'):run?.card?btn('close','문제로 돌아가기','primary'):btn('start:'+t,completed(t)?'다시 도전':'미션 도전','primary','play')}</div>`)
}
function credits(){
 modal('학습 범위와 출처',`<div class="rules">
 <p>첨부한 CCA-F 학습 노트의 5개 영역과 30개 과제를 기반으로 제작한 개인 학습용 게임입니다. 실제 시험 문항이나 Anthropic의 공식 게임이 아닙니다.</p>
 <p>${official()}(2026년 11월, CCAR-F) 기준으로 본시험은 6가지 시나리오 중 4가지에서 단일·복수 선택 60문항을 120분 동안 풉니다. 합격선은 100~1,000점 척도의 720점입니다. 게임의 XP와 정답률을 환산 점수로 해석할 수 없습니다.</p>
 <p>연습문제 145개 중 120개는 ${refLink('paullarionov/claude-certified-architect','https://github.com/paullarionov/claude-certified-architect')}의 공개 연습문제에 기반합니다. 원저작물은 ${refLink('CC BY-NC 4.0','https://creativecommons.org/licenses/by-nc/4.0/')}으로 배포됩니다. 비상업적 학습용으로 이용하세요.</p>
 <p>나머지 25개는 첨부 자료의 자체 제작 문항입니다. 한국어 지문과 보기, 해설 및 일부 판정 조건을 수정했습니다. 별도로 순서 조립, 짝 맞추기, 코드 분석 훈련을 구성했습니다.</p>
 <p>실전 코드 훈련은 ${refLink('Anthropic Agent SDK 데모','https://github.com/anthropics/claude-agent-sdk-demos')}를 다룬 첨부 노트의 다섯 패턴을 참고했습니다. 훈련의 코드는 핵심 조건을 보여 주는 축약 예시입니다.</p></div>${noticeVersions()}`)
}
function help(){
 modal('탐사 안내',`<div class="rules"><div class="between helpActions"><span class="tag">오프라인 플레이</span>${btn('backup','진행 기록 옮기기','small','refresh')}</div><p>로그인 없이 플레이할 수 있습니다. 공식 참고 문서를 열 때만 인터넷 연결이 필요합니다.</p><p>행성 하나가 CCA-F 한 영역입니다. 행성을 선택한 뒤 <b class="yellow">탐사 시작</b>을 누르세요. 미션 목록에서 원하는 주제로 바로 이동할 수도 있습니다.</p>
 <h3>루프 실습</h3>
 <p>+ 버튼으로 조회 도구, 결과 반환 경로, 최종 답변을 연결하세요. 실행 중 연결이 빠진 곳에서는 멈춥니다. 빈자리 수와 조회 방식을 바꾸고 실행 기록을 비교해 보세요. 모의 데이터를 사용하며 실제 API를 호출하지 않습니다.</p>
 <p>정상 조회 후 승객에게 답을 보내면 1.1 실습을 완료합니다. 사례 연습을 마치면 미션 전체가 완료됩니다. 처음부터 조립 버튼은 실습 화면만 초기화합니다.</p>
 <h3>다른 미션을 완료하는 방법</h3>
 <p>먼저 순서를 조립하거나 서로 맞는 항목을 연결하세요. 막히면 <b>개념 보기</b>에서 판단 기준을 확인하세요. 이어지는 사례 문제까지 모두 한 번씩 맞히면 미션을 완료합니다.</p>
 <p>처음 성공한 실습은 20 XP, 사례는 10 XP입니다. 틀린 문제는 라운드 끝에 다시 나오고, 정답을 맞히면 오답 노트에서 사라집니다. 한 번 얻은 XP와 완료 기록은 유지됩니다.</p>
 <p>사례 문제에서는 키보드 A~D 또는 1~4, 제출과 진행은 Enter를 쓸 수 있습니다. 짝 맞추기는 양쪽을 하나씩 누르세요. 연결을 바꾸려면 왼쪽을 다시 누르세요.</p>
 <p>${storageOK?'진행 기록은 이 브라우저에 자동 저장됩니다. 파일 이름이나 위치가 달라지면 기록을 찾지 못할 수 있어요. 기기를 옮기기 전에 저장 코드를 복사하세요.':'자동 저장을 사용할 수 없습니다. 닫기 전에 ‘진행 기록 옮기기’에서 저장 코드를 복사하세요.'}</p>
 <div class="metrics"><div><b>${total()}/30</b>완료 미션</div><div><b>${allIDs.filter(cleared).length}/${allIDs.length}</b>해결 과제</div><div><b>${S.best}</b>최고 연속 정답</div></div>
 <div class="actions">${btn('credits','학습 범위와 출처','','book')}${btn('resetAsk','기록 초기화','soft danger')}</div></div>`)
}
function book(){
 run=null;
 render('book',`<section class="page"><div class="between sectionTitle"><div><h1>개념 도감</h1><p class="sub">30개 주제의 판단 기준과 공식 문서를 찾아보세요.</p></div>${btn('credits','학습 범위와 출처','small','book')}</div>
 <div class="card guide"><label class="search">${icon('search')}<input id="query" type="search" autocomplete="off" value="${safe(query)}" placeholder="개념, 코드, 영어 표현 검색" aria-label="도감 검색"></label>
 <div class="tabs" id="filters"></div><div id="catalog"></div>
 <details><summary>헷갈리는 선택지 구별하기</summary><ul class="rules"><li>반드시 지켜야 할 선행 조건은 실제 실행 지점의 코드나 권한 정책으로 검증하세요. 표현과 판단을 유도하려면 예시도 유용합니다.</li><li>먼저 고쳐야 할 원인을 지문에서 찾으세요. 도구 설명이 이미 충분하다면 충돌하는 시스템 지시를 점검할 수 있습니다.</li><li>조사 실패, 정상적인 빈 결과, 출처 간 충돌을 구분해 보고하세요. 근거를 없애는 선택은 판단을 방해합니다.</li><li>설정 이름이 그럴듯해도 지원 여부를 문서로 확인하세요. 예를 들어 비대화형 CLI 실행에는 <code>-p</code>를 씁니다.</li></ul></details>
 <details><summary>시험 가이드와 제품 문서의 차이</summary>${noticeVersions()}</details></div></section>`);
 $('#query').addEventListener('input',e=>{query=e.target.value;catalog()});catalog()
}
function catalog(){
 let f=domainFilter,needle=query.toLowerCase().trim(),match=a=>a.join(' ').toLowerCase().includes(needle);
 $('#filters').innerHTML=['전체',...zones.slice(1),'영어 표현'].map((x,i)=>`<button data-action="filter:${i}" aria-pressed="${i===f}">${x}</button>`).join('');
 let list=worlds.map(d=>{
 if(f&&d!==f)return '';
 let ls=belong(d).filter(t=>{let g=subject(t);return match([domains[d],t,g.title,...g.rules,...g.example,...(g.signals||[]),g.game.items.flat().join(' ')])});
 if(!ls.length)return '';
 return `<section class="group"><div class="flex"><span class="mini">${sprite('p'+d)}</span><h3>${domains[d]}</h3><span class="weight">${weights[d]}%</span></div>${ls.map(t=>`<button class="line" data-action="guide:${t}"><span class="mono" style="color:${colors[d]}">${t}</span><span>${md(subject(t).title)}</span><small class="${completed(t)?'good':''}">${completed(t)?'완료':'개념 보기'}</small></button>`).join('')}</section>`
 }).join('');
 const words=DATA.words.flatMap(w=>w.items).filter(match);
 if((f===6||!f)&&words.length)list+=`<section class="group"><div class="between"><h3>영어 표현 ${words.length}개</h3>${btn('words','짝 맞추기','small','play')}</div>${words.map(([word,meaning])=>`<div class="wordrow"><b lang="en">${safe(word)}</b><span>${safe(meaning)}</span></div>`).join('')}</section>`;
 $('#catalog').innerHTML=list||'<p class="sub">이 범위에 일치하는 항목이 없습니다. 검색어나 영역을 바꿔 보세요.</p>'
}
const scenarios=['','고객 지원','코드 생성','멀티 에이전트 리서치','개발 생산성','지속적 통합(CI)','구조화 데이터 추출'];
const scenarioIDs=i=>DATA.questions.filter(x=>i===4?(!x.sc&&['2.4','2.5','3.3','5.4'].includes(x.t)):i===6?(!x.sc&&['4.3','4.4','4.5','5.5'].includes(x.t)):x.sc===i).map(x=>x.id);
function gym(){
 run=null;
 const tally=ids=>ids.filter(cleared).length+'/'+ids.length;
 render('gym',`<section class="page"><h1>훈련소</h1><p class="sub">짧은 보너스 훈련과 시나리오별 실전 연습을 진행하세요.</p>
 <div class="training">${[
 ['lab','code','코드 수리실','다중 에이전트의 설계 오류를 찾아 고치는 코드 분석 5문제',tally(labIDs)],
 ['words','globe','영어 통신 해독','지문에 자주 등장하는 표현 30개를 세 쌍씩 연결하는 훈련',tally(wordIDs)],
 ['mixed','bolt','혼합 훈련','다섯 행성에서 두 문제씩, 10문제로 점검하는 종합 라운드','10문제']
 ].map(([act,ic,name,desc,status])=>`<button class="trainingTile" data-action="${act}"><div class="between">${icon(ic,27)}<span class="mono">${status}</span></div><h3>${name}</h3><span>${desc}</span><b>${icon('play',15)} 도전하기</b></button>`).join('')}</div>
 <div class="card"><h2>시나리오별 훈련</h2><p class="sub">주제에 맞는 사례를 섞어 최대 5개씩 출제합니다. 아직 풀지 않은 문제가 먼저 나옵니다. 숫자는 해결한 문제 수와 전체 문제 수입니다.</p>
 <div class="rows">${arr(6).map(k=>`<button class="line" data-action="sc:${k+1}"><span class="mono yellow">${pad(k+1)}</span><span>${scenarios[k+1]}</span><small>${tally(scenarioIDs(k+1))}</small></button>`).join('')}</div></div>
 <div class="card"><h2>행성 배지</h2><p class="sub">한 행성의 모든 미션을 완료하면 배지가 빛납니다.</p>
 <div class="badges">${worlds.map(d=>`<button data-action="list:${d}" class="${progress(d)===belong(d).length?'lit':''}">${sprite('p'+d)}${zones[d]}<small>${progress(d)}/${belong(d).length}</small></button>`).join('')}</div></div></section>`)
}
function wrong(){
 run=null;let m=mistakes();
 render('wrong',`<section class="page"><div class="between sectionTitle"><div><h1>오답 노트</h1><p class="sub">다시 풀어 맞힌 문제는 목록에서 사라집니다.</p></div>${m.length?btn('review',m.length+'개 다시 풀기','primary','refresh'):''}</div>
 <div class="card">${m.length?`<div class="rows">${m.map(id=>{let q=items[id];return `<button class="line" data-action="redo:${id}"><span class="mono yellow">${q.t||'EN'}</span><span>${md(aText(q))}<span class="cut">${md(q.s||q.ask)}</span></span><small>재도전</small></button>`}).join('')}</div>`:`<div class="empty">${sprite('pilot')}<h2>다시 풀 문제가 없어요.</h2><p class="sub">탐사 중 틀린 문제를 여기에서 이어서 풀 수 있습니다.</p>${btn('map','탐사 지도','primary','map')}</div>`}</div></section>`)
}
function prioritise(ids){return shuffle(ids).sort((a,b)=>(S.rec[a]?.tries||0)-(S.rec[b]?.tries||0))}
function act(key){
 let [kind,par]=key.split(':'),i=+par;
 if(['left','right','choose','undo'].includes(kind)){selectTile(kind,i);return}
 if(kind==='check'){check();return}
 if(kind!=='sound')beep();
 switch(kind){
  case 'map':case 'book':case 'gym':case 'wrong':closePanel();({map,book,gym,wrong})[kind]();break;
  case 'zone':if(i===S.d){missions(i);break}S.d=i;store();plot();$('.node.chosen').focus({preventScroll:true});break;
  case 'list':missions(i);break;
  case 'loop':if(par)loopLab.handle(par);else loopLab.open();break;
  case 'start':
    if(par==='1.1' && (!cleared(par) || completed(par)))loopLab.open();
    else start(par);
    break;
  case 'sound':S.sound=!S.sound;store();header();beep('yes');note(S.sound?'효과음을 켰어요.':'효과음을 껐어요.');break;
  case 'help':help();break;
  case 'backup':backup();break;
  case 'loadSave':previewImport();break;
  case 'importSave':importSave();break;
  case 'copySave':copySave();break;
  case 'credits':credits();break;
  case 'resetAsk':modal('기록을 초기화할까요?',`<p>이 브라우저의 XP, 미션 진행도와 오답 기록이 모두 지워집니다. 이 작업은 되돌릴 수 없습니다.</p><div class="actions">${btn('close','취소')}${btn('reset','모두 초기화','danger')}</div>`);break;
  case 'reset':loopLab.clear();S=empty();store();closePanel();map();break;
  case 'close':closePanel();break;
  case 'next':if(run?.card?.show)nextCard();break;
  case 'again':openRun(run.initial,run.name,run.mode,run.t);break;
  case 'guide':guide(par);break;
  case 'filter':domainFilter=i;catalog();break;
  case 'lab':openRun(labIDs,'코드 수리실','bonus');break;
  case 'words':{let ws=wordIDs.filter(i=>!cleared(i));openRun([ws[0]||shuffle(wordIDs)[0]],'영어 통신 해독','words');break}
  case 'mixed':openRun(shuffle(worlds.flatMap(d=>prioritise(belong(d).flatMap(t=>cases(t).map(q=>q.id))).slice(0,2))),'혼합 훈련','bonus');break;
  case 'sc':openRun(prioritise(scenarioIDs(i)).slice(0,5),scenarios[i],'bonus');break;
  case 'review':openRun(mistakes(),'오답 훈련','review');break;
  case 'redo':openRun([par],'오답 훈련','review');break;
  case 'leave':closePanel();if(run?.mode==='review')wrong();else if(run?.t)map();else gym();break;
 }
}
document.addEventListener('click',e=>{let b=e.target.closest('button[data-action]');if(b&&!b.disabled)act(b.dataset.action)});
document.addEventListener('keydown',e=>{
 if(panel.open||e.metaKey||e.altKey||e.ctrlKey||e.repeat||!run?.card||e.target.tagName==='INPUT')return;
 const c=run.card,k=e.key.toUpperCase();
 if(k==='ESCAPE'){act('leave');return}
 if(k==='ENTER'&&!['SUMMARY','A'].includes(e.target.tagName)&&(!e.target.closest('button')||e.target.closest('#board'))){
  e.preventDefault();act(c.show?'next':'check');return
 }
 if(!c.show&&c.q.a&&/^[A-D1-4]$/.test(k)){let idx=Number(k)-1;if(isNaN(idx))idx=letters.indexOf(k);selectTile('choose',c.order[idx])}
});
panel.addEventListener('click',e=>{if(e.target===panel){let b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closePanel()}});
$('#glints').innerHTML=arr(68).map(i=>`<i class="${i<14?'cross':''}" style="top:${Math.random()*85+7}%;left:${Math.random()*100}%;animation-delay:-${Math.random()*4}s;animation-duration:${Math.random()*3+2}s"></i>`).join('');
loopLab.open()
