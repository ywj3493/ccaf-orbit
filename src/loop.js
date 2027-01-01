// Offline lab. The model sees the conversation, never the simulated seat inventory.
const loopLab = (() => {
  const flights = ['09:00', '10:30'];
  const request = '두 명이 탈 수 있는 가장 빠른 달행 셔틀을 찾아줘.';
  const concepts = {
    tool_use: ['모델이 앱에 조회를 요청해요', '모델은 어떤 도구에 어떤 값을 보낼지 정합니다. 앱이 요청을 확인하고 실제 조회를 맡아요. 이때 “확인할게요”라는 문장이 있어도 아직 작업은 끝나지 않았어요.', '도구 요청'],
    tool_result: ['조회한 내용을 모델에 돌려줘요', '앱은 모델의 응답 전체를 대화에 남기고, 다음 user 메시지에 조회 결과를 담아요. tool_use_id로 어떤 요청의 결과인지 알려 줍니다. 조회가 실패하면 is_error도 함께 보내요.', '모델에 반환'],
    end_turn: ['모델이 이번 턴을 마쳤어요', '모델이 추가 도구를 요청하지 않고 답변을 보냈어요. 통신 장애로 좌석을 확인하지 못했을 때도 턴은 끝날 수 있어요. 작업 성공 여부는 답변과 도구 결과를 함께 보고 판단하세요.', '판단 완료']
  };
  const labels = {tool:'좌석 조회', result:'결과 반환', answer:'최종 답변'};
  const defaults = () => ({tool:false, result:false, answer:false, batch:false, fault:false, seats:[1,3]});
  let config = defaults(), state, clock;
  const toolName = () => config.batch ? 'list_flights' : 'check_seats';
  function resetRun(){
    pause();
    state = {
      messages:[{role:'user',content:request}], log:[], calls:0, turns:0,
      next:'model', active:'request', wait:'', pending:null, result:null, answer:'', playing:false
    };
  }
  function pause(refresh = false){
    clearTimeout(clock);
    if(state?.playing){
      state.playing = false;
      if(refresh) paint();
    }
  }
  function open(){
    closePanel();
    run = null;
    if(!state) resetRun();
    render('loop','<section class="lab"><div id="labBody"></div></section>');
    paint();
  }
  function model(messages){
    const results = messages.filter(m=>m.role==='user' && Array.isArray(m.content)).map(m=>m.content[0]);
    const rows = results.filter(r=>!r.is_error).flatMap(r=>JSON.parse(r.content));
    const found = rows.find(row=>row.free>=2);
    const say = text=>({stop_reason:'end_turn',content:[{type:'text', text}]});
    if(found) return say(`${found.time} 셔틀에 ${found.free}자리가 남아 있어요.`);
    if(results.some(r=>r.is_error)) return say('좌석을 확인할 수 없어요. 잠시 후 다시 시도해 주세요.');
    if(rows.length===flights.length) return say('오늘은 두 명이 함께 탈 수 있는 편이 없어요.');
    const time = flights[rows.length];
    return {stop_reason:'tool_use',content:[
      {type:'text',text:config.batch?'전체 시간표를 확인할게요.':`${time} 편을 확인할게요.`},
      {type:'tool_use',id:'seat_'+(results.length+1),name:toolName(),input:config.batch?{}:{time}}
    ]};
  }
  function lookup(call){
    const times = config.batch ? flights : [call.input.time];
    if(call.name!==toolName() || !times.every(t=>flights.includes(t))) throw Error('Invalid shuttle request');
    const rows = times.map(time=>({time, free:config.seats[flights.indexOf(time)]}));
    return {type:'tool_result',tool_use_id:call.id,...(config.fault ?
      {is_error:true,content:'시간표 서버 연결 실패'} : {content:JSON.stringify(rows)})};
  }
  const summary = r=>r.is_error?r.content:JSON.parse(r.content).map(row=>row.time+' · '+row.free+'석').join(' / ');
  function advance(){
    const s = state, step = s.next;
    if(!step) return;
    if(step!=='model' && !config[step]){
      s.wait = step;
      s.resume = s.playing;
      pause();
      return;
    }
    s.wait = '';
    s.active = step;
    const record = (title, detail, payload)=>s.log.push({step,title,detail,payload});
    if(step==='model'){
      const reply = model(s.messages);
      s.turns++;
      s.messages.push({role:'assistant',content:reply.content});
      if(reply.stop_reason==='tool_use'){
        s.pending = reply.content.find(b=>b.type==='tool_use');
        s.result = null;
        s.next = 'tool';
        record('도구 요청',reply.content[0].text,reply);
      }else{
        s.pending = null;
        s.next = 'answer';
        record('판단 완료',reply.content[0].text,reply);
      }
    }else if(step==='tool'){
      s.result = lookup(s.pending);
      s.calls++;
      s.next = 'result';
      record('도구 실행',summary(s.result),{call:s.pending,result:s.result});
    }else if(step==='result'){
      const message = {role:'user',content:[s.result]};
      s.messages.push(message);
      s.next = 'model';
      record('모델에 반환',s.pending.id+' · '+(s.result.is_error?'오류 전달':'결과 전달'),message);
    }else{
      s.answer = s.messages.at(-1).content[0].text;
      s.next = null;
      pause();
      record('답변 전송',s.answer,s.messages.at(-1));
      if(!config.fault && (!cleared('1.1') || S.rec['1.1'].wrong)){
        const id = '1.1';
        s.reward = cleared(id)?0:value(id);
        S.rec[id] = {cleared:true,wrong:false,tries:(S.rec[id]?.tries||0)+1,at:Date.now()};
        store(); header(); beep('win'); sparks();
      }
    }
  }
  function tick(){
    if(view!=='loop' || !state.playing) return;
    advance();
    paint();
    if(state.playing) clock = setTimeout(tick,1350);
  }
  function handle(action){
    const s = state;
    if(Object.hasOwn(concepts,action)){
      const [title,description,event] = concepts[action];
      const last = s.log.filter(entry=>entry.title===event).at(-1);
      const detail = last ? `<h3>최근 실행</h3><pre>${safe(JSON.stringify(last.payload,null,2))}</pre>` :
        '<p class="muted">이 경로를 실행하면 여기에 실제로 주고받은 모의 메시지가 표시돼요.</p>';
      modal(action,`<div class="rules"><h3>${title}</h3><p>${description}</p>${detail}</div>`);
      return;
    }
    if(action==='cases'){
      const ids = cases('1.1').map(q=>q.id), remaining = ids.filter(id=>!cleared(id));
      openRun(remaining.length?remaining:ids,'1.1 에이전트 루프 · 사례','mission','1.1');
      return;
    }
    if(action.startsWith('event-')){
      const event = s.log[+action.split('-')[1]];
      modal(event.title,`<p>${event.detail}</p><pre>${safe(JSON.stringify(event.payload,null,2))}</pre>`);
      return;
    }
    if(action==='trace'){
      modal('메시지 기록',`<p class="muted">이번 실행에서 모델과 앱이 주고받은 대화입니다. 도구 요청과 반환 결과의 ID를 비교해 보세요.</p><pre>${safe(JSON.stringify(s.messages,null,2))}</pre>`);
      return;
    }
    if(action==='run' || action==='step'){
      if(action==='run' && s.playing) pause();
      else{
        if(!s.next) resetRun();
        if(action==='run'){state.playing = true; tick(); return}
        pause(); advance();
      }
    }else if(action==='reset'){
      config = defaults(); resetRun();
    }else if(Object.hasOwn(labels,action)){
      config[action] = !config[action];
      if(!config[action]) resetRun();
      else if(s.wait===action){
        s.wait = '';
        if(s.resume){s.playing = true; tick(); return}
        advance();
      }
    }else{
      if(action==='fault') config.fault = !config.fault;
      if(action==='single' || action==='batch'){
        if(config.batch===(action==='batch')) return;
        config.batch = action==='batch';
      }
      if(action.startsWith('seat')){
        const [,flight,seat] = action.split('-').map(Number);
        if(config.seats[flight]===seat) return;
        config.seats[flight] = seat;
      }
      resetRun();
    }
    paint();
  }
  function hint(){
    const s = state;
    if(s.wait) return {
      tool:['조회 요청이 멈췄어요','모델이 요청은 보냈지만 실행할 도구가 없어요. 좌석 조회를 연결하세요.'],
      result:['결과가 앱에 머물러 있어요','결과 반환을 연결해 요청과 같은 ID로 모델에 전달하세요.'],
      answer:['답변이 준비됐어요','최종 답변을 연결해 모델의 말을 승객에게 전달하세요.']
    }[s.wait];
    if(s.answer){
      if(config.fault) return ['조회 실패를 알렸어요','오류도 모델에 돌려줘야 좌석을 추측하지 않아요. 통신 장애를 끄고 다시 실행하세요.'];
      return ['루프 완성'+(s.reward?' · +'+s.reward+' XP':''),config.batch?'한 번에 두 편을 조회했어요. 한 편씩 조회할 때와 호출 횟수를 비교해 보세요.':
        s.calls===1?'첫 편에 자리가 충분해서 바로 답했어요. 첫 편을 1석으로 바꿔 보세요.':'첫 편에 자리가 부족해 두 번째 조회를 요청했어요. 첫 편을 2석으로 바꿔 보세요.'];
    }
    if(s.active==='request'){
      if(!config.tool) return ['좌석 조회를 연결해 보세요','파란색 + 버튼으로 조회 도구를 추가하세요. 연결선의 용어를 누르면 어떤 메시지가 오가는지 볼 수 있어요.'];
      if(!config.result) return ['결과를 모델에 돌려주세요','앱이 조회한 좌석 수를 모델이 읽을 수 있도록 결과 반환을 연결하세요.'];
      if(!config.answer) return ['승객에게 답변을 보내세요','최종 답변을 연결하면 모델이 판단을 마친 뒤 승객에게 결과가 도착해요.'];
      return ['실행 준비 완료','실행을 누르거나 한 단계씩 진행하며 좌석 수에 따라 달라지는 경로를 확인하세요.'];
    }
    if(s.active==='tool') return ['앱이 도구를 실행했어요',summary(s.result)+' · 아직 모델은 이 결과를 받지 못했어요.'];
    if(s.active==='result') return ['도구 결과가 도착했어요',`요청 ID ${s.pending.id}에 결과를 연결했어요. 모델이 대화를 다시 읽고 판단해요.`];
    return s.next==='answer'?['end_turn · 모델 턴 종료',s.log.at(-1).detail]:
      ['tool_use · 모델이 조회를 요청했어요',s.turns>1?'두 자리가 안 돼 다음 편을 확인해요. 새 요청에는 새 ID가 붙어요.':'모델이 도구 이름과 입력을 정했어요. 앱이 요청을 검증하고 실행할 차례예요.'];
  }
  function wires(){
    const s = state;
    const paths = [
      ['request','M230 0 V100','model',s.turns===1],
      ['tool','M400 240 H600','tool',true],
      ['result','M770 420 V580','result',true],
      ['back','M600 740 H526 Q500 740 500 714 V386 Q500 360 474 360 H400','model',s.turns>1],
      ['answer','M230 420 V580','answer',true]
    ];
    return `<svg class="wires" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">${paths.map(([id,path,to,condition])=>{
      const on = id==='request' || (id==='back' || id==='result' ? config.result && config.tool : config[id]);
      const hot = on && condition && s.active===to && !s.wait && !s.answer;
      const color = on?'#77dfcf':'#65739b';
      return `<path d="${path}" stroke="${color}" ${on?'':'stroke-dasharray="4 6"'}/>${hot?`<path class="packet" d="${path}"/>`:''}`;
    }).join('')}</svg>
    <button class="wireLabel use" data-action="loop:tool_use">tool_use</button>
    <button class="wireLabel back" data-action="loop:tool_result">tool_result</button>
    <button class="wireLabel end" data-action="loop:end_turn">end_turn</button><span class="wireArrow">↓</span>`;
  }
  function part(id, symbol, subtitle, body){
    const present = config[id], waiting = state.wait===id;
    const title = labels[id], action = 'data-action="loop:'+id+'"';
    const next = !present && (waiting || (!state.wait && Object.keys(labels).find(k=>!config[k])===id));
    const style = `module m-${id} ${next?'needed':''} ${state.active===id?'lit':''}`;
    if(!present) return `<button class="${style} blank" ${action}><span class="add">+</span><strong>${title} 연결</strong><small>${subtitle}</small></button>`;
    return `<div class="${style}"><div class="moduleTitle">${icon(symbol,20)}${title}<button ${action} aria-label="${title} 연결 해제" title="연결 해제">${icon('close',16)}</button></div>${body}</div>`;
  }
  function canvas(){
    const s = state, called = s.pending;
    const returned = s.result && s.active!=='tool';
    return `<div class="diagram">
    ${wires()}
    <div class="module m-model ${s.active==='model'?'lit':''}">
      <div class="moduleTitle">${icon('light',21)}모델 <small class="mono">${s.turns?'TURN '+pad(s.turns):'LLM'}</small></div>
      <strong>${s.answer || s.next==='answer'?'답변 준비 완료':called?called.name+'('+(called.input.time||'')+')':'다음 행동 판단'}</strong>
      <small>${called?'요청 ID · '+called.id:s.turns?'end_turn':'요청과 도구 결과를 읽어요'}</small>
    </div>
    ${part('tool','search','셔틀의 빈자리 확인',`<div class="labSwitch">${['single','batch'].map((mode,i)=>`<button data-action="loop:${mode}" aria-pressed="${config.batch===!!i}">${i?'전체 조회':'한 편씩'}</button>`).join('')}</div>
    <small>${s.result?summary(s.result):config.batch?'list_flights()':'check_seats(time)'}</small>`)}
    ${part('result','refresh','모델로 돌아가는 길',`<strong>${returned?summary(s.result):'조회 결과 전달'}</strong><small>${returned?'tool_use_id: '+s.result.tool_use_id:'요청 ID와 결과를 함께 전달'}</small>`)}
    ${part('answer','flag','승객에게 응답 전송',s.answer?`<strong>${s.answer}</strong>`:'<strong>답변 대기 중</strong><small>모델이 턴을 마치면 전송</small>')}
    </div>`;
  }
  function timetable(){
    return `<section class="schedule">
      <div class="orbitBanner">${sprite('p1')}${sprite('rocket')}<div><span class="mono">LUNAR EXPRESS</span><h2>달 기지 셔틀</h2></div></div>
      <div class="inventory"><div class="between"><b>남은 좌석</b><button class="fault" data-action="loop:fault" aria-pressed="${config.fault}"><i></i>통신 장애</button></div>
      ${flights.map((time,i)=>`<div class="flight"><b class="mono">${time}</b><div class="labSwitch" role="group" aria-label="${time} 남은 좌석">${arr(4).map(n=>`<button aria-pressed="${config.seats[i]===n}" data-action="loop:seat-${i}-${n}">${n}석</button>`).join('')}</div></div>`).join('')}
      </div></section>`;
  }
  function journal(){
    const s = state;
    return `<section class="journal">
      <div class="between"><h2>실행 기록</h2><button class="trace" data-action="loop:trace">${icon('code',17)}메시지 보기</button></div>
      <div class="counters">모델 <b>${s.turns}회</b><i></i>도구 <b>${s.calls}회</b></div>
      <ol class="events">${s.log.map(({step,title,detail},index)=>`<li class="m-${step}"><button data-action="loop:event-${index}"><span class="mono">${pad(index+1)}</span><span><b>${title}</b><small>${detail}</small></span>${icon('code',16)}</button></li>`).join('') ||
      '<li class="noEvents">'+icon('list',25)+'<p>실행하면 이곳에 요청과<br>응답이 차례로 쌓여요.</p></li>'}</ol>
    </section>`;
  }
  function paint(){
    const s = state, [title,desc] = hint();
    const offerCases = cleared('1.1') && (!s.turns || (s.answer && !config.fault));
    const focus = document.activeElement?.dataset.action;
    const oldLog = $('.events');
    const scroll = oldLog?.scrollTop||0;
    const following = !oldLog || oldLog.scrollHeight-scroll-oldLog.clientHeight<12;
    $('#labBody').innerHTML = `<div class="labHeading">
      <div><div class="kicker mono">MISSION 01–01 <span>· 에이전트 설계</span></div><h1>에이전트 루프 만들기</h1></div>
      <div class="labActions">
        ${ico('loop:reset','처음부터 조립','refresh')}
        ${btn('loop:step','한 단계씩','','',s.playing)}
        ${btn('loop:run',s.playing?'일시 정지':!s.next?'다시 실행':s.turns?'계속 실행':'실행','primary',s.playing?'pause':'play')}
      </div></div>
    <div class="workshop"><section class="workbench">
      <div class="passenger">${sprite('pilot')}<div><b>승객 요청</b><p>${request}</p></div></div>
      ${canvas()}
      <div class="labHint ${s.answer&&!config.fault?'success':''}"><div role="status"><b>${title}</b><p>${desc}</p></div>
      ${offerCases?btn('loop:cases','사례 연습','small','play'):btn('guide:1.1','개념 보기','small soft','book')}</div>
    </section><aside>${timetable()}${journal()}</aside></div>
    <p class="labFoot">오프라인 시뮬레이션 · 좌석 수나 도구 설정을 바꾸면 같은 루프로 다시 실험할 수 있어요.</p>`;
    const list = $('.events');
    list.scrollTop = following?list.scrollHeight:scroll;
    if(focus) $('#labBody [data-action="'+focus+'"]')?.focus({preventScroll:true});
  }
  return {open, pause, handle, clear(){pause(); config = defaults(); state = null}};
})();
