/* 공통: 저장, 설정 화면, 새 게임, 점수판. 각 게임은 GAME = {key,title,sub,rules,defaults,extraSetup,start,view,act} 를 정의 */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
let S,msg='',arm=false;
const fresh=()=>({screen:'setup',cfg:Object.assign({n:4,names:Array(8).fill('')},GAME.defaults),players:[]});
try{S=JSON.parse(localStorage.getItem(GAME.key))||fresh()}catch(e){S=fresh()}
const save=()=>{try{localStorage.setItem(GAME.key,JSON.stringify(S))}catch(e){}};
const nm=i=>esc(S.players[i].name);
function go(scr){if(scr)S.screen=scr;save();render()}
function scoreboard(label,val,extra){
  const v=val||(p=>p.score),ord=S.players.map((p,i)=>i).sort((a,b)=>v(S.players[b])-v(S.players[a]));
  return `<div class="card"><h2>${label||'점수판'}</h2><ul class="score">${ord.map(i=>`<li><span>${nm(i)}</span><b>${extra?extra(S.players[i]):v(S.players[i])}</b></li>`).join('')}</ul></div>`;
}
const passView=(who,line,btn,act)=>`<div class="card c"><p class="mute">${line}</p><h2>${nm(who)} 차례</h2><p>다른 사람은 화면에서 눈을 돌려 주세요.</p><button class="wide" data-act="${act}">${btn}</button></div>`;
function render(){
  const c=S.cfg;let h=`<div class="top"><div><h1>${GAME.title}</h1><p class="sub">${GAME.sub}</p></div>${S.screen!=='setup'?'<button class="ghost" data-act="reset">새 게임</button>':''}</div>`;
  if(S.screen==='setup'){
    const n=Math.max(GAME.min||2,Math.min(GAME.max||8,c.n|0));
    h+=`<div class="card"><h2>설정</h2>
    <div class="row"><span>인원</span><input type="number" min="${GAME.min||2}" max="${GAME.max||8}" value="${c.n}" data-cfg="n"></div>
    <div class="names">${Array.from({length:n},(_,i)=>`<input placeholder="플레이어 ${i+1}" maxlength="10" value="${esc(c.names[i])}" data-name="${i}">`).join('')}</div>
    ${(GAME.setup||[]).map(([k,label,min,max])=>`<div class="row"><span>${label}</span><input type="number" min="${min}" max="${max}" value="${c[k]}" data-cfg="${k}"></div>`).join('')}
    <button class="wide" data-act="start">게임 시작</button></div>`;
  }else h+=GAME.view();
  h+=`<div class="msg">${msg}</div><details class="card"><summary>규칙</summary><ul class="mute" style="margin-top:8px;display:grid;gap:6px">${GAME.rules.map(r=>`<li>· ${r}</li>`).join('')}</ul></details>
  <p class="mute c">데블스 플랜 게임을 바탕으로 만든 비상업 팬메이드입니다. 방송사·제작진과 무관합니다.</p>`;
  $('#app').innerHTML=h;if(GAME.after)GAME.after();
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;msg='';const a=b.dataset.act;
  if(a==='start'){const c=S.cfg,n=Math.max(GAME.min||2,Math.min(GAME.max||8,c.n|0));c.n=n;
    for(const [k,,min,max] of GAME.setup||[])c[k]=Math.max(min,Math.min(max,+c[k]||min));
    S.players=Array.from({length:n},(_,i)=>({name:(c.names[i]||'').trim()||`플레이어 ${i+1}`}));return GAME.start()}
  if(a==='reset'){if(!arm){arm=true;b.textContent='한 번 더 누르면 초기화';setTimeout(()=>{arm=false;const r=$('[data-act=reset]');if(r)r.textContent='새 게임'},3000);return}
    arm=false;S=Object.assign(fresh(),{cfg:S.cfg});return go()}
  GAME.act(a,b.dataset,b);
});
document.addEventListener('input',e=>{
  const t=e.target;if(t.dataset.cfg){S.cfg[t.dataset.cfg]=+t.value;save();if(t.dataset.cfg==='n'){render();$('[data-cfg=n]').focus()}}
  else if(t.dataset.name!=null){S.cfg.names[+t.dataset.name]=t.value;save()}
  else if(GAME.input)GAME.input(t);
});
render();
