// 名前登録・フレンド追加（Supabaseに保存）・コードなし招待
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let acct=store.get('denki-acct',null),friends=[],requests=[],note='',inviteTimer=null,inviteCh=null,listening=false;
const shown=new Set();
function el(tag,text,parent,fn){const e=document.createElement(tag);e.textContent=text;if(fn)e.onclick=fn;parent.append(e);return e}
async function rpc(name,args={}){
 const auth=acct?{p_id:acct.id,p_secret:acct.secret}:{};
 const {data,error}=await db.rpc('denki_'+name,{...auth,...args});
 if(error)throw error;return data;
}
const offline='サーバーにつながりません。少し待ってから、もう一度ためしてください';

// 名前は最初に一度だけ登録
function askName(){
 const box=el('div','',document.body);box.className='pop';
 el('p','はじめに名前を登録してください（10文字まで）',box);
 const input=el('input','',box);input.maxLength=10;input.value=store.get('denki-name','');
 const err=el('p','',box);
 const btn=el('button','登録する',box,async()=>{
  const name=input.value.trim();if(!name){err.textContent='名前を入力してください';return}
  btn.disabled=true;
  try{acct=await rpc('register',{p_name:name});store.set('denki-acct',acct);box.remove();begin()}
  catch(e){err.textContent=offline;btn.disabled=false}
 });
}
async function rename(){
 const name=(prompt('新しい名前（10文字まで）',acct.name)||'').trim().slice(0,10);
 if(!name)return;
 try{await rpc('rename',{p_name:name});acct.name=name;store.set('denki-acct',acct);begin()}catch(e){note=offline;render()}
}

async function refresh(){
 try{const d=await rpc('list');const changed=JSON.stringify([d.friends,d.requests])!==JSON.stringify([friends,requests]);friends=d.friends;requests=d.requests;if(changed)render()}
 catch(e){note=offline;render()}
}
async function addFriend(code){
 if(!code.trim())return;
 try{
  const r=await rpc('add',{p_code:code});
  note={ok:'フレンドになりました',sent:'申請を送りました。相手が「承認する」を押すとフレンドになります',notfound:'そのフレンドIDは見つかりません',self:'自分のIDは追加できません',already:'すでにフレンドです'}[r];
 }catch(e){note=offline}
 render();refresh();
}
async function act(name,args){try{await rpc(name,args)}catch(e){note=offline}render();refresh()}

function render(){
 const box=$('friends');
 const typed=box.querySelector('input')?.value||'';
 box.innerHTML='';
 el('h3','フレンド',box);
 el('p','あなたのフレンドID：'+acct.code,box);
 el('button','IDをコピー',box,()=>navigator.clipboard.writeText(acct.code));
 const row=el('div','',box),input=el('input','',row);input.placeholder='相手のフレンドID';input.maxLength=6;input.value=typed;
 el('button','フレンド追加',row,()=>{const c=input.value;input.value='';addFriend(c)});
 if(note)el('p',note,box);
 requests.forEach(f=>{const r=el('div',f.name+' さんから申請 ',box);
  el('button','承認する',r,()=>act('answer',{p_from:f.id,p_ok:true}));
  el('button','断る',r,()=>act('answer',{p_from:f.id,p_ok:false}))});
 friends.forEach(f=>{const r=el('div',f.name+' ',box);
  el('button','招待する',r,()=>invite(f));
  el('button','削除',r,()=>{if(confirm(f.name+' さんを削除しますか？'))act('answer',{p_from:f.id,p_ok:false})})});
}

function stopInvite(){clearInterval(inviteTimer);if(inviteCh){db.removeChannel(inviteCh);inviteCh=null}}
function invite(f){
 stopInvite();
 const code=Math.random().toString(36).slice(2,7).toUpperCase();
 open(code,true);
 $('msg').textContent=f.name+' さんを招待しています…（相手がこのゲームを開くと届きます）';
 inviteCh=db.channel('denki-u-'+f.id);
 let tries=0;
 const ping=()=>{
  if(G){stopInvite();return}
  if(++tries>60){stopInvite();$('msg').textContent='応答がありませんでした。再読み込みして、もう一度招待してください';return}
  inviteCh.send({type:'broadcast',event:'invite',payload:{from:acct.id,code}});
 };
 inviteCh.subscribe(s=>{if(s==='SUBSCRIBED'){ping();clearInterval(inviteTimer);inviteTimer=setInterval(ping,2000)}});
}
function onInvite({payload}){
 const f=friends.find(x=>x.id===payload.from);
 const lobby=$('lobby').style.display!=='none';
 if(!f||shown.has(payload.code)||!(lobby||solo||(G&&G.phase==='over')))return;
 shown.add(payload.code);
 const pop=el('div','',document.body);pop.className='pop';
 el('p',f.name+' さんから対戦の招待が届きました',pop);
 el('button','参加する',pop,()=>{pop.remove();if(lobby)open(payload.code,false);else location.href=location.pathname+'?r='+payload.code});
 el('button','あとで',pop,()=>pop.remove());
 navigator.vibrate&&navigator.vibrate(200);
}

function begin(){
 $('name').value=acct.name;$('name').hidden=true;
 let me2=$('who');
 if(!me2){me2=el('div','',$('name').parentNode);me2.id='who'}
 me2.textContent='なまえ：'+acct.name+' ';el('button','名前を変える',me2,rename);
 render();refresh();
 if(!listening){listening=true;
  db.channel('denki-u-'+acct.id).on('broadcast',{event:'invite'},onInvite).subscribe();
  setInterval(()=>{if($('lobby').style.display!=='none')refresh()},5000);
 }
}

const startGame=start;
start=function(){stopInvite();startGame()};
if(acct)begin();else askName();
