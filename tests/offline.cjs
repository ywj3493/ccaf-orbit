'use strict';
// Execute the shipped inline scripts against a minimal offline DOM and storage stub.
const path = require('node:path');
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const file = process.argv[2] || path.join(__dirname, '..', 'ORBIT_CCA-F.html');
const content = fs.readFileSync(file, 'utf8');
const scripts = Array.from(content.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi), ([,attrs,js])=>{
  assert.doesNotMatch(attrs,/\bsrc\s*=/i);
  return /application\/json/i.test(attrs) ? '' : js;
});
function checkAssets(markup) {
  for (const [tag] of markup.matchAll(/<(?:img|video|audio|iframe|embed|source|link|script|track|input|object|base)\b[^>]*>/gi)) {
    for (const [,path] of tag.matchAll(/\s(?:src|href|poster|srcset|data)\s*=\s*["']?([^"'\s>]+)/gi))
      assert.ok(/^(data:|blob:|#)/i.test(path),'External or unpacked resource '+path.slice(0,80));
  }
  for (const [,url] of markup.matchAll(/\burl\(\s*["']?([^"')\s]+)/gi))
    assert.ok(/^(data:|blob:|#)/i.test(url),'External CSS resource '+url.slice(0,80));
  assert.doesNotMatch(markup, /@import\s*(?:url\(|["'])/i);
}
{
  assert.equal(scripts.length,3);
  checkAssets(content.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi,''));
  assert.match(content,/name=["']viewport["']/i);
}
const noop = ()=>{}, denied=()=>{throw Error('Disabled storage')};
let count=0;
const nodes=new Map(), storage=new Map();
function elem(k){
 if(!nodes.has(k)) nodes.set(k, {
  dataset:{}, value:'',style:{getPropertyValue:()=> '16%',setProperty:noop},classList:{add:noop,remove:noop,toggle:noop},
  focus:noop,scrollIntoView:noop,showModal:noop,close:noop,addEventListener:noop,removeEventListener:noop,
  remove:noop,appendChild:noop,getBoundingClientRect:()=>({bottom:0}),getContext:()=>({fillRect:noop}),
  toDataURL:()=> 'data:image/png;base64,AAAA',clientWidth:380,clientHeight:440,offsetWidth:65,
  set innerHTML(s){checkAssets(s);this.markup=s}, get innerHTML(){return this.markup||''}
 });
 return nodes.get(k)
}
function launch(block=false){
 const env={assert,console,
 document:{querySelector:elem,getElementById:elem,querySelectorAll:()=>Array.from({length:5},(_,i)=>elem('node'+i)),
  createElement:elem,addEventListener:noop,activeElement:elem('body'),documentElement:elem('html'),body:elem('body')},
 location:{protocol:'file:',href:'file:///ORBIT.html',hash:'',search:''},navigator:{onLine:false},innerHeight:840,innerWidth:390,
 scrollTo:noop,matchMedia:()=>({matches:true,addEventListener:noop,addListener:noop}),addEventListener:noop,requestAnimationFrame:noop,setTimeout:noop,clearTimeout:noop,setInterval:noop,clearInterval:noop,
 localStorage:block?{getItem:denied,setItem:denied,removeItem:denied}:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
 fetch(){count++;throw Error('network blocked')},URL,URLSearchParams,TextEncoder,TextDecoder,atob,btoa,Blob};
 env.window=env;
 const ctx=vm.createContext(env);
 scripts.forEach((s,i)=>vm.runInContext(s,ctx,{filename:'inline-'+i+'.js',timeout:3000}));
 return code=>vm.runInContext(code,ctx,{timeout:15000});
}
const evaluate=launch();
function verify(){
 assert.equal(DATA.questions.length,145);
 assert.equal(topics.length,30);
 assert.equal(labIDs.length,5);
 assert.equal(wordIDs.length,10);
 assert.equal(DATA.words.flatMap(w=>w.items).length,30);
 assert.equal(allIDs.length,190);
 assert.equal(xp(),0);
 assert.equal(total(),0);
 assert.equal(new Set(topics.flatMap(t=>parts(t))).size,175);
 for(const t of topics){assert.ok(cases(t).length);assert.ok(guideText(t).length>50);act('guide:'+t);act('close')}
 for(const action of ['book','gym','help','close','credits','close','wrong','map']) act(action);
 function perms(xs){return xs.length===0?[[]]:xs.flatMap(x=>perms(xs.filter(y=>x!==y)).map(ys=>[x,...ys]))}
 let tests=0,wins=0,misses=0;
 for(const id of allIDs){
  const q=items[id],n=(q.items||q.o).length;
  if(q.a){
   assert.equal(n,4);assert.equal(new Set(q.o).size,4);assert.ok(q.x);
   for(const order of perms(arr(n))){
    let passed=0;
    for(let mask=0;mask<16;mask++){
     const picks=order.filter((_,j)=>mask>>j&1), c={q,order,picks};
     const expected=order.every((k,j)=>!!(mask>>j&1)===q.a.includes('ABCD'[k]));
     assert.equal(correct(c),expected,id);
     if(expected){passed++;assert.equal(rightAnswer(c),'<b>정답 '+order.map((v,j)=>picks.includes(v)?letters[j]:null).filter(Boolean).join(', ')+'</b>')}
     tests++;
    }
    assert.equal(passed,1,id);
   }
  } else {
   let passed=0;
   for(const p of perms(arr(n))){
    const c={q,order:arr(n),picks:p,pairs:Object.fromEntries(p.map((k,i)=>[i,k]))};
    assert.equal(correct(c),p.every((v,i)=>i===v),id);
    if(correct(c))passed++;
    tests++;
   }
   assert.equal(passed,1,id);
  }
 }
 function answer(ok){
  const c=run.card,{q}=c,before=xp(),gain=ok&&!cleared(q.id)?(q.type==='case'?10:20):0;
  assert.equal(ready(c),false);act('check');assert.equal(c.show,false);
  if(q.a){
   const pick=ok?[...q.a].map(s=>letters.indexOf(s)):arr(4).filter(i=>!q.a.includes(letters[i])).slice(0,q.a.length);
   for(const i of pick)act('choose:'+i);
  }else if(q.type==='pair'){
   for(let i=0;i<q.items.length;i++){act('left:'+i);act('right:'+(ok?i:(i+1)%q.items.length))}
  }else {
   const a=arr(q.items.length);if(!ok)a.reverse();a.forEach(i=>act('choose:'+i));
  }
  assert.equal(correct(c),ok,q.id);act('check');act('check');assert.equal(xp(),before+gain,q.id);
  assert.equal(S.rec[q.id].wrong,!ok);assert.equal(c.show,true);
  ok?wins++:misses++;
  act('next');
 }
 function finish(){
  const n=run.size;
  for(let i=0;i<n;i++)answer(false);
  assert.equal(mistakes().length,n);
  for(let i=0;i<n;i++)answer(true);
  assert.equal(run.card,null);assert.equal(run.clears,n);assert.equal(mistakes().length,0);
 }
 for(const t of topics){start(t);finish();assert.equal(completed(t),true)}
 assert.equal(total(),30);assert.equal(xp(),2050);
 act('lab');finish();
 for(let i=0;i<10;i++){act('words');finish()}
 assert.equal(xp(),2350);
 for(const t of topics){start(t);while(run.card)answer(true)}
 for(let i=1;i<=6;i++){act('sc:'+i);assert.equal(run.size,5);while(run.card)answer(true)}
 act('mixed');assert.equal(run.size,10);while(run.card)answer(true);
 start(topics[0]);answer(false);act('wrong');assert.equal(mistakes().length,1);act('review');assert.equal(run.size,1);answer(true);
 assert.equal(xp(),2350);assert.equal(mistakes().length,0);assert.equal(total(),30);
 return {tests,wins,misses,missions:total(),xp:xp(),wrong:mistakes().length};
}
const result=evaluate('('+verify.toString()+')()');
const persisted=launch();persisted('assert.equal(xp(),2350);assert.equal(total(),30);assert.equal(mistakes().length,0)');
const blocked=launch(true);blocked("assert.equal(xp(),0);start('1.1');run.card.q.items.forEach((_,i)=>act('choose:'+i));act('check');assert.equal(xp(),20)");
assert.equal(count,0);
console.log(JSON.stringify({target:path.basename(file),...result,networkCalls:count,autoresume:true,storageBlockedPlay:true}));

// A blocked-storage session uses manual backup and restore.
{
  const evaluate = launch(true);
  evaluate("start('1.1');arr(5).forEach(i=>act('choose:'+i));act('check');act('next');const cur=run.card.q;act('choose:'+arr(4).find(i=>!cur.a.includes(letters[i])));act('check');assert.equal(xp(),20);assert.equal(mistakes().length,1);");
  const code=evaluate('snapshot()');
  const ex=evaluate('S=empty();S=unpack("'+code+'");assert.equal(xp(),20);assert.equal(mistakes().length,1);snapshot()');
  assert.equal(code,ex);
  const blockedSession=launch(true);blockedSession("S=unpack('"+code+"');assert.equal(xp(),20);assert.equal(mistakes().length,1);act('backup')");
  for(const invalid of ['zz','ORBIT1-ZGF0YQ==','ORBIT1-','ORBIT1-dW5kZWZpbmVk',code.slice(0,-4)])assert.throws(()=>evaluate("unpack('"+invalid+"')"))
  console.log('Progress code restored in isolated session. Malformed imports rejected.');
}
