(()=>{
let curGroup=null,roomCh=null,roomFor=null,gch=null,gchFor=null;
const leave=()=>{curGroup=null;if(roomCh){db.removeChannel(roomCh);roomCh=null;roomFor=null}};

async function decorate(){
 const g=gen;
 const gs=await q(db.from('chat_groups').select('id,name,created_by,group_members(count)').order('created_at',{ascending:false}));
 if(g!=gen||tab!='chat'||peer||curGroup)return;
 const h=app.querySelector('header');
 h.style.cssText='display:flex;justify-content:space-between;align-items:center';
 h.insertAdjacentHTML('beforeend','<button id="newgrp" title="グループ作成" aria-label="グループ作成" style="font-size:18px;padding:8px 14px">👥＋</button>');
 $('newgrp').onclick=newGroup;
 if(gs.length){
  h.insertAdjacentHTML('afterend','<b>グループ</b><div class="card">'+gs.map(x=>`<div class="row" data-g="${x.id}" style="cursor:pointer"><span class="av"><i>👥</i></span><div class="grow"><b>${esc(x.name)}</b><small>${x.group_members[0].count}人</small></div></div>`).join('')+'</div>');
  app.querySelectorAll('[data-g]').forEach(r=>r.onclick=()=>groupRoom(gs.find(x=>x.id==r.dataset.g)))}
}

async function newGroup(){
 leave();const g=++gen;
 const list=friends(await relations());if(g!=gen)return;
 frame('グループ作成',`<button class="ghost" id="gb">← チャット</button><br><br><input id="gn" maxlength="30" placeholder="グループ名"><b>メンバーを選ぶ</b><div class="card">${list.map(p=>`<label class="row">${av(p)}<div class="grow"><b>${esc(p.display_name)}</b><small>@${esc(p.username)}</small></div><input type="checkbox" class="sw" data-m="${p.id}"></label>`).join('')||'<p class="pad sub">つながった友達がいません</p>'}</div><button class="wide" id="gmk">作成する</button>`);
 $('gb').onclick=()=>go('chat');
 $('gmk').onclick=async()=>{
  const name=$('gn').value.trim(),ids=[...app.querySelectorAll('[data-m]:checked')].map(x=>x.dataset.m);
  if(!name)return toast('グループ名を入力してください');
  if(!ids.length)return toast('メンバーを1人以上選んでください');
  if(ids.length>19)return toast('メンバーは19人までです');
  $('gmk').disabled=true;
  try{const grp=await q(db.from('chat_groups').insert({name}).select().single());
   await q(db.from('group_members').insert([me.id,...ids].map(user_id=>({group_id:grp.id,user_id}))));groupRoom(grp)}
  catch(e){$('gmk').disabled=false}};
}

async function groupRoom(g){
 const id=++gen;curGroup=g.id;
 const[ms,mem]=await Promise.all([
  q(db.from('group_messages').select('*,p:profiles!group_messages_sender_fkey(display_name)').eq('group_id',g.id).order('id',{ascending:false}).limit(100)),
  q(db.from('group_members').select('profiles(display_name)').eq('group_id',g.id))]);
 if(id!=gen||curGroup!=g.id)return;
 const draft=$('gm')?.value||'';
 if(ms.length)localStorage.setItem(me.id+'g'+g.id,ms[0].id);
 frame(esc(g.name),`<button class="ghost" id="gb">← 一覧</button> <button class="ghost" id="gx">${g.created_by==me.id?'グループを削除':'退出'}</button><p class="sub">メンバー：${esc(mem.map(m=>m.profiles?.display_name).filter(Boolean).join('、'))}</p>`
  +ms.reverse().map(m=>`${m.sender==me.id?'':`<small class="sub">${esc(m.p?.display_name||'')}</small>`}<div class="msg ${m.sender==me.id?'me':''}">${esc(m.body)}</div>`).join('')
  +'<div style="height:70px"></div><div class="send"><input id="gm" placeholder="メッセージ" maxlength="2000"><button id="gs">送信</button></div>');
 $('gm').value=draft;scrollTo(0,document.body.scrollHeight);
 const send=async()=>{const body=$('gm').value.trim();if(!body)return;$('gm').value='';await q(db.from('group_messages').insert({group_id:g.id,body}));groupRoom(g)};
 $('gs').onclick=send;$('gm').onkeydown=e=>{if(e.key=='Enter'&&!e.isComposing)send()};
 $('gb').onclick=()=>go('chat');
 $('gx').onclick=async e=>{const b=e.target;if(!b.dataset.s){b.dataset.s=1;b.textContent='本当に？';return}
  await q(g.created_by==me.id?db.from('chat_groups').delete().eq('id',g.id):db.from('group_members').delete().match({group_id:g.id,user_id:me.id}));go('chat')};
 if(roomFor!=g.id){if(roomCh)db.removeChannel(roomCh);roomFor=g.id;
  roomCh=db.channel('grp-'+g.id).on('postgres_changes',{event:'INSERT',schema:'public',table:'group_messages',filter:'group_id=eq.'+g.id},()=>{if(curGroup==g.id)groupRoom(g)}).subscribe()}
}

const watch=()=>{if(!me||gchFor==me.id)return;if(gch)db.removeChannel(gch);gchFor=me.id;
 gch=db.channel('gm-all').on('postgres_changes',{event:'INSERT',schema:'public',table:'group_messages'},()=>badges()).subscribe()};

const boot=()=>{
 const r0=window.render,b0=window.badges;
 window.render=async function(){
  const keep=tab=='find'?($('s')?.value||''):'';
  leave();
  await r0.apply(this,arguments);
  if(keep&&tab=='find'&&$('s')){$('s').value=keep;$('s').dispatchEvent(new Event('input'))}
  if(tab=='chat'&&!peer)decorate();
  watch();
 };
 window.badges=async function(){
  await b0.apply(this,arguments);if(!me)return;
  try{const{data}=await db.from('group_messages').select('id,group_id').neq('sender',me.id).order('id',{ascending:false}).limit(200);
   const n=(data||[]).filter(m=>m.id>(+localStorage.getItem(me.id+'g'+m.group_id)||0)).length;
   const b=app.querySelector('[data-t=chat]');
   if(n&&b){const i=b.querySelector('i'),t=(i?parseInt(i.textContent)||0:0)+n;i?.remove();b.insertAdjacentHTML('beforeend',`<i>${t>99?'99+':t}</i>`)}}catch(e){}
 };
};
document.readyState=='loading'?addEventListener('DOMContentLoaded',boot):boot();
})();
