// フレンド：一度対戦した相手を端末に保存し、個人チャンネルで招待を送る
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const myId=store.get('denki-id',null)||Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>x.toString(16).padStart(2,'0')).join('');
store.set('denki-id',myId);
let friends=store.get('denki-friends',[]);
$('name').value=store.get('denki-name','');
$('name').oninput=()=>store.set('denki-name',$('name').value.trim());
const shown=new Set();
let inviteTimer=null,inviteCh=null;

function el(tag,text,parent,fn){const e=document.createElement(tag);e.textContent=text;if(fn)e.onclick=fn;parent.append(e);return e}
function renderFriends(){
 const box=$('friends');box.innerHTML='';
 el('h3','フレンド',box);
 if(!friends.length){el('p','一度オンライン対戦すると、相手がここに登録されます',box);return}
 friends.forEach(f=>{const row=el('div','',box);el('strong',f.name+' ',row);
  el('button','招待する',row,()=>invite(f));
  el('button','削除',row,()=>{friends=friends.filter(x=>x.id!==f.id);store.set('denki-friends',friends);renderFriends()})});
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
  inviteCh.send({type:'broadcast',event:'invite',payload:{from:myId,code}});
 };
 inviteCh.subscribe(s=>{if(s==='SUBSCRIBED'){ping();clearInterval(inviteTimer);inviteTimer=setInterval(ping,2000)}});
}

// 招待の受け取り
db.channel('denki-u-'+myId).on('broadcast',{event:'invite'},({payload})=>{
 const f=friends.find(x=>x.id===payload.from);
 const lobby=$('lobby').style.display!=='none';
 if(!f||shown.has(payload.code)||!(lobby||solo||(G&&G.phase==='over')))return;
 shown.add(payload.code);
 const pop=el('div','',document.body);pop.className='pop';
 el('p',f.name+' さんから対戦の招待が届きました',pop);
 el('button','参加する',pop,()=>{pop.remove();if(lobby)open(payload.code,false);else location.href=location.pathname+'?r='+payload.code});
 el('button','あとで',pop,()=>pop.remove());
 navigator.vibrate&&navigator.vibrate(200);
}).subscribe();

// 対戦がつながったら、お互いをフレンド登録
const openRoom=open;
open=function(code,host){
 openRoom(code,host);
 ch.on('broadcast',{event:'friend'},({payload})=>{
  friends=[{id:payload.id,name:String(payload.name).slice(0,10)},...friends.filter(x=>x.id!==payload.id)];
  store.set('denki-friends',friends);renderFriends();
 });
};
const startGame=start;
start=function(){
 startGame();
 if(ch&&!solo){stopInvite();ch.send({type:'broadcast',event:'friend',payload:{id:myId,name:myName}})}
};
renderFriends();
