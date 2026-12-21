let playing=false,cleanups=[];
function stopGame(){playing=false;gsel=null;cleanups.forEach(f=>f());cleanups=[]}
const NAMES={flappy:'🐤 フラッピーバード',othello:'⚫ オセロ',ttt:'⭕ 丸バツ'};

const ICON={flappy:'🐤',othello:'⚫',ttt:'⭕'},DESC={flappy:'タップで羽ばたく。友達とスコア勝負',othello:'相手の石をはさんで裏返そう',ttt:'3つ並べたら勝ち'};
let gsel=null;
async function games(){
 const g=gen,k=gsel,since=new Date(Date.now()-600000).toISOString();
 const[rs,inv,sc]=await Promise.all([relations(),
  q(db.from('invites').select('*,h:profiles!invites_host_fkey(*)').eq('guest',me.id).gt('created_at',since).order('created_at',{ascending:false})),
  k=='flappy'?q(db.from('scores').select('score,user_id,profiles(*)').eq('game','flappy').order('score',{ascending:false}).limit(20)):[]]);
 if(g!=gen||playing)return;
 const list=friends(rs),options=list.map(p=>`<option value="${p.id}">${esc(p.display_name)} @${esc(p.username)}</option>`).join('');
 const invHtml=inv.length?'<b>招待がきています</b><div class="card">'+inv.map((i,n)=>who(i.h,`<small>${NAMES[i.game]}</small><button data-join="${n}">参加</button><button class="ghost" data-decline="${n}">拒否</button>`)).join('')+'</div>':'';
 const start=(game,room,host)=>{stopGame();playing=true;gen++;game=='flappy'?flappy(room,host):board(game,room,host)};
 if(!k)frame('ゲーム',invHtml+Object.keys(NAMES).map(x=>`<div class="card cta" data-open="${x}" style="cursor:pointer"><div style="font-size:56px">${ICON[x]}</div><h3>${NAMES[x].slice(2)}</h3><p class="sub">${DESC[x]}</p></div>`).join(''));
 else frame(NAMES[k],`<button class="ghost" id="bk">← ゲーム一覧</button><br><br>`+invHtml
  +(k=='flappy'?'<b>🏆 友達ランキング</b><div class="card">'+(sc.map((s,i)=>who(s.profiles,`<b>${['🥇','🥈','🥉'][i]||i+1+'位'} ${s.score}点</b>`)).join('')||'<p class="pad sub">まだ記録がありません</p>')+'</div>':'')
  +`<div class="card cta"><button class="wide" id="solo">${k=='flappy'?'ひとりで遊ぶ':'1台で2人で遊ぶ'}</button>`
  +(list.length?`<select id="sel" style="width:100%;padding:10px;margin-bottom:10px">${options}</select><button class="wide ghost" id="inv">オンラインで遊ぶ（友達を招待）</button>`:'<p class="sub">友達とつながると、オンラインで遊べます</p>')+'</div>');
 app.querySelectorAll('[data-open]').forEach(c=>c.onclick=()=>{gsel=c.dataset.open;render()});
 if($('bk'))$('bk').onclick=()=>{gsel=null;render()};
 if($('solo'))$('solo').onclick=()=>start(k);
 if($('inv'))$('inv').onclick=async()=>{$('inv').disabled=true;const row=await q(db.from('invites').insert({guest:$('sel').value,game:k}).select().single());start(k,row.id,true)};
 app.querySelectorAll('[data-decline]').forEach(b=>b.onclick=async()=>{await q(db.from('invites').delete().eq('id',inv[b.dataset.decline].id));render()});
 app.querySelectorAll('[data-join]').forEach(b=>b.onclick=async()=>{const i=inv[b.dataset.join];await q(db.from('invites').delete().eq('id',i.id));start(i.game,i.id,false)});
}

function openRoom(id,onStart,onMessage){
 let started=false;
 const ch=db.channel('room-'+id,{config:{presence:{key:me.id}}});
 ch.on('broadcast',{event:'m'},({payload})=>onMessage(payload))
  .on('presence',{event:'sync'},()=>{const n=Object.keys(ch.presenceState()).length;
   if(n>=2&&!started){started=true;onStart()}else if(n<2&&started)toast('相手が退出しました')})
  .subscribe(s=>{if(s=='SUBSCRIBED')ch.track({})});
 cleanups.push(()=>db.removeChannel(ch));
 return payload=>ch.send({type:'broadcast',event:'m',payload});
}

function flappy(room,host){
 frame('フラッピーバード','<p class="sub" id="info"></p><canvas id="cv" width="360" height="520" style="width:100%;max-width:420px;display:block;margin:auto;border-radius:22px;touch-action:none"></canvas><br><button class="wide" id="again">もう一度</button><button class="wide ghost" id="back">ゲーム一覧へ</button>');
 const cv=$('cv'),c=cv.getContext('2d');
 let y,v,tick,score,state,seed,other=null,raf,last,acc,send;
 const gap=i=>{const x=Math.sin((seed+i)*12.9898)*43758.5453;return 90+(x-Math.floor(x))*230};
 const reset=s=>{seed=s;y=260;v=0;tick=0;score=0;acc=0;state='ready';if(other)other={y:260,score:0,dead:false}};
 const info=t=>{if($('info'))$('info').textContent=t};
 const flap=()=>{if(state=='ready'&&!room)state='run';if(state=='run')v=-6};
 const die=async()=>{state='over';if(send)send({y,score,dead:true});
  if(score>0){const{data}=await db.from('scores').select('score').eq('user_id',me.id).eq('game','flappy').maybeSingle();
   if(!data||score>data.score)await q(db.from('scores').upsert({user_id:me.id,game:'flappy',score}))}};
 const step=()=>{tick++;v+=.3;y+=v;let passed=0;
  for(let i=0;;i++){const x=400+i*190-tick*2.3;if(x>360)break;if(x+60<80)passed++;
   else if(x<94&&x+60>66&&(y-12<gap(i)||y+12>gap(i)+140))return die()}
  score=passed;if(y>508||y<0)return die();
  if(send&&tick%6==0)send({y,score,dead:false})};
 const draw=()=>{c.fillStyle='#8fd3ff';c.fillRect(0,0,360,520);c.fillStyle='#3cb371';
  for(let i=0;;i++){const x=400+i*190-tick*2.3;if(x>360)break;c.fillRect(x,0,60,gap(i));c.fillRect(x,gap(i)+140,60,520)}
  c.font='30px sans-serif';c.textAlign='center';
  if(other){c.globalAlpha=.5;c.fillText('🐥',80,other.y+10);c.globalAlpha=1}
  c.fillText('🐤',80,y+10);c.fillStyle='#fff';c.fillText(score,180,50);
  if(state=='ready')c.fillText(room?'相手を待っています':'タップ / スペースで開始',180,200);
  if(state=='over')c.fillText('ゲームオーバー '+score+'点',180,240);
  if(other)info(`相手：${other.score}点${other.dead?'（終了）':''}`)};
 const loop=t=>{acc+=Math.min(100,t-(last||t));last=t;while(acc>=16.7){if(state=='run')step();acc-=16.7}draw();raf=requestAnimationFrame(loop)};
 const countdown=s=>{reset(s);state='wait';let n=3;info('3秒後にスタート');const t=setInterval(()=>{if(--n<=0){clearInterval(t);state='run'}},1000);cleanups.push(()=>clearInterval(t))};
 const newSeed=()=>Math.floor(Math.random()*1e5);
 reset(newSeed());
 cv.onpointerdown=flap;
 const key=e=>{if(e.code=='Space'){e.preventDefault();if(!e.repeat)flap()}};
 addEventListener('keydown',key);
 cleanups.push(()=>{removeEventListener('keydown',key);cancelAnimationFrame(raf)});
 $('back').onclick=()=>go('game');
 $('again').onclick=()=>{$('again').blur();if(!room)reset(newSeed());else if(host){const s=newSeed();send({seed:s});countdown(s)}else toast('招待した人が「もう一度」を押すと始まります')};
 if(room){other={y:260,score:0,dead:false};
  send=openRoom(room,()=>{if(host){const s=newSeed();send({seed:s});countdown(s)}},m=>{if(m.seed!==undefined)countdown(m.seed);else other=m})}
 raf=requestAnimationFrame(loop);
}

function board(kind,room,host){
 const N=kind=='othello'?8:3,mine=host?1:2;
 let b,turn,ready=!room,send;
 const reset=()=>{b=Array(N*N).fill(0);turn=1;if(N==8){b[27]=b[36]=2;b[28]=b[35]=1}};
 const flips=(i,p)=>{if(b[i])return[];const out=[];
  for(const dx of[-1,0,1])for(const dy of[-1,0,1]){if(!dx&&!dy)continue;let x=i%8+dx,y=(i/8|0)+dy;const line=[];
   while(x>=0&&x<8&&y>=0&&y<8&&b[y*8+x]==3-p){line.push(y*8+x);x+=dx;y+=dy}
   if(line.length&&x>=0&&x<8&&y>=0&&y<8&&b[y*8+x]==p)out.push(...line)}
  return out};
 const legal=(i,p)=>N==8?flips(i,p).length>0:!b[i]&&!winner();
 const winner=()=>{for(const l of['012','345','678','036','147','258','048','246']){const[x,y,z]=[...l].map(Number);if(b[x]&&b[x]==b[y]&&b[x]==b[z])return b[x]}return 0};
 const any=p=>b.some((_,i)=>legal(i,p));
 const play=i=>{if(!legal(i,turn))return false;
  if(N==8)for(const j of flips(i,turn))b[j]=turn;b[i]=turn;
  if(N==3||any(3-turn))turn=3-turn;draw();return true};
 const mark=p=>p?(N==8?(p==1?'⚫':'⚪'):(p==1?'⭕':'❌')):'';
 const status=()=>{if(!ready)return'相手の参加を待っています…';
  const one=b.filter(x=>x==1).length,two=b.filter(x=>x==2).length;
  const over=N==8?!any(1)&&!any(2):winner()||b.every(x=>x);
  if(over){const w=N==8?(one>two?1:two>one?2:0):winner();return(w?mark(w)+' の勝ち！':'引き分け')+(N==8?`（⚫${one} ⚪${two}）`:'')}
  return mark(turn)+' の番'+(room?(turn==mine?'（あなた）':'（相手）'):'')+(N==8?` ⚫${one} ⚪${two}`:'')};
 const draw=()=>{if(!$('bd'))return;$('st').textContent=status();
  $('bd').innerHTML=b.map((p,i)=>`<button data-i="${i}" style="aspect-ratio:1;padding:0;border-radius:6px;background:${N==8?'#1f8a5b':'var(--card)'};font-size:${N==8?'min(7vw,34px)':'56px'}">${mark(p)||(N==8&&ready&&(!room||turn==mine)&&legal(i,turn)?'·':'')}</button>`).join('');
  $('bd').querySelectorAll('button').forEach(x=>x.onclick=()=>{const i=+x.dataset.i;if(!ready||(room&&turn!=mine))return;if(play(i)&&send)send({i})})};
 frame(NAMES[kind],`<p id="st" style="text-align:center;font-weight:700"></p><div id="bd" style="display:grid;grid-template-columns:repeat(${N},1fr);gap:4px;max-width:480px;margin:12px auto"></div><button class="wide" id="again">もう一度</button><button class="wide ghost" id="back">ゲーム一覧へ</button>`);
 $('back').onclick=()=>go('game');
 $('again').onclick=()=>{reset();draw();if(send)send({reset:true})};
 reset();
 if(room)send=openRoom(room,()=>{ready=true;draw()},m=>{if(m.reset){reset();draw()}else if(turn!=mine)play(m.i)});
 draw();
}

document.head.insertAdjacentHTML('beforeend','<style>@media(min-width:800px){body{padding-left:0}body:has(nav){padding-left:240px}}</style>');
addEventListener('DOMContentLoaded',()=>{
 let pw='',pwFor=null;
 window.call=async body=>{const{data,error}=await db.functions.invoke('admin',{body:{...body,password:pw}});
  if(error||data.error){toast(data?.error||'操作できませんでした');throw error||data.error}return data};
 window.admin=async()=>{
  if(pwFor!=me.id){pw='';pwFor=me.id}
  const g=++gen;
  if(!pw){frame('管理者ページ','<p class="sub">管理者パスワードを入力してください</p><input id="apw" type="password" placeholder="パスワード" autocomplete="off"><button class="wide" id="aok">開く</button>');
   const open=async()=>{pw=$('apw').value;try{await call({action:'list'});admin()}catch(e){pw=''}};
   $('aok').onclick=open;$('apw').onkeydown=e=>{if(e.key=='Enter'&&!e.isComposing)open()};return}
  let users,scores;
  try{[{users},{scores}]=await Promise.all([call({action:'list'}),call({action:'scores'})])}catch(e){pw='';return}
  if(g!=gen)return;
  frame('管理者ページ',`<p class="sub">登録ユーザー ${users.length}人</p><b>🏆 フラッピーバード 全体ランキング</b><div class="card">${scores.map((s,i)=>`<div class="row"><div class="grow"><b>${['🥇','🥈','🥉'][i]||i+1+'位'} @${esc(s.username)}</b><small>${esc(s.name)}</small></div><b>${s.score}点</b></div>`).join('')||'<p class="pad sub">まだ記録がありません</p>'}</div><input id="f" placeholder="ユーザーを絞り込む"><div id="list"></div>`);
  const draw=()=>{$('list').innerHTML=users.filter(u=>u.username.includes($('f').value.toLowerCase())).map(u=>`<div class="card"><div class="row"><div class="grow"><b>@${esc(u.username)}</b><small>${esc(u.name)}${u.admin?'（管理者）':u.banned?'（BAN中）':''}</small></div><button class="ghost" data-d="${u.id}" data-n="${esc(u.username)}">詳細</button>${u.admin?'':`<button class="ghost" data-a="${u.banned?'unban':'ban'}" data-id="${u.id}">${u.banned?'BAN解除':'BAN'}</button><button data-a="delete" data-id="${u.id}">削除</button>`}</div></div>`).join('');
   $('list').querySelectorAll('[data-a]').forEach(b=>b.onclick=async()=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent='本当に？';return}b.disabled=true;await call({action:b.dataset.a,id:b.dataset.id});toast('完了しました');admin()});
   $('list').querySelectorAll('[data-d]').forEach(b=>b.onclick=async()=>{const d=await call({action:'detail',id:b.dataset.d});if(g!=gen)return;
    frame('@'+b.dataset.n,`<button class="ghost" id="bk">← 戻る</button><br><br><div class="card cta"><p>投稿 ${d.posts}件・フラッピーバード最高 ${d.score==null?'記録なし':d.score+'点'}・申請中 ${d.pending}件</p></div><b>つながっている友達（${d.friends.length}人）</b><div class="card">${d.friends.map(f=>`<div class="row"><div class="grow"><b>@${esc(f.username)}</b><small>${esc(f.name)}</small></div></div>`).join('')||'<p class="pad sub">まだいません</p>'}</div>`);
    $('bk').onclick=()=>admin()})};
  $('f').oninput=draw;draw()};
});
document.head.append(Object.assign(document.createElement('script'),{src:'settings.js'}));
