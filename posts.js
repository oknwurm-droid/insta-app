(()=>{
const open=new Set();
const URL_RE=/https?:\/\/[A-Za-z0-9\-._~:\/?#@!$&()*+,;=%]+/g;
const linkify=el=>{
 const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),nodes=[];let n;
 while(n=w.nextNode())nodes.push(n);
 for(const t of nodes){const s=t.nodeValue;if(!/https?:\/\//.test(s))continue;
  const f=document.createDocumentFragment();let last=0,m;URL_RE.lastIndex=0;
  while(m=URL_RE.exec(s)){let url=m[0],tail='';const mm=url.match(/[.,!?;:)]+$/);if(mm){tail=mm[0];url=url.slice(0,-tail.length)}
   f.append(s.slice(last,m.index));
   const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer nofollow';a.textContent=url.length>42?url.slice(0,40)+'…':url;
   a.style.cssText='color:#4a7dff;text-decoration:underline;word-break:break-all';f.append(a,tail);last=m.index+m[0].length}
  f.append(s.slice(last));t.replaceWith(f)}};

async function load(card,id){
 const box=card.querySelector('[data-box]'),own=!!card.querySelector('[data-del]');
 const cs=await q(db.from('comments').select('*,p:profiles!comments_user_id_fkey(display_name)').eq('post_id',id).order('id'));
 if(!box.isConnected)return;
 card.querySelector('[data-cm]').textContent='💬 '+cs.length;
 box.innerHTML=cs.map(c=>`<div class="row" style="padding:6px 0;align-items:flex-start"><div class="grow" style="cursor:default"><b>${esc(c.p?.display_name||'（不明）')}</b><div class="cmt" style="overflow-wrap:anywhere;white-space:pre-wrap">${esc(c.body)}</div></div>${c.user_id==me.id||own?`<button class="ghost" data-xc="${c.id}" style="padding:4px 10px">削除</button>`:''}</div>`).join('')
  +`<div style="display:flex;gap:8px;margin-top:8px"><input maxlength="500" placeholder="コメントを書く" style="margin:0"><button data-send>送信</button></div>`;
 box.querySelectorAll('.cmt').forEach(linkify);
 const inp=box.querySelector('input');
 const send=async()=>{const body=inp.value.trim();if(!body)return;inp.disabled=true;
  try{await q(db.from('comments').insert({post_id:id,body}))}catch(e){inp.disabled=false;return}
  await load(card,id)};
 box.querySelector('[data-send]').onclick=send;
 inp.onkeydown=e=>{if(e.key=='Enter'&&!e.isComposing)send()};
 box.querySelectorAll('[data-xc]').forEach(b=>b.onclick=async()=>{await q(db.from('comments').delete().eq('id',b.dataset.xc));load(card,id)});
}

const toggle=async(card,id,force)=>{
 const box=card.querySelector('[data-box]');
 if(!force&&!box.hidden){box.hidden=true;open.delete(id);return}
 open.add(id);box.hidden=false;await load(card,id)};

async function feed(){
 const g=gen,cards=[...app.querySelectorAll('article.card')].filter(c=>c.querySelector('[data-like]'));
 if(!cards.length)return;
 cards.forEach(c=>{const p=c.querySelector('.pad p');if(p)linkify(p)});
 const ids=cards.map(c=>+c.querySelector('[data-like]').dataset.like);
 const{data}=await db.from('comments').select('post_id').in('post_id',ids);
 if(g!=gen||tab!='home')return;
 const cnt={};(data||[]).forEach(r=>cnt[r.post_id]=(cnt[r.post_id]||0)+1);
 for(const c of cards){const id=+c.querySelector('[data-like]').dataset.like;
  c.querySelector('[data-like]').insertAdjacentHTML('afterend',`<button class="ghost" data-cm="${id}" style="margin-left:8px">💬 ${cnt[id]||0}</button>`);
  c.querySelector('.pad').insertAdjacentHTML('beforeend','<div data-box hidden style="margin-top:10px;border-top:1px solid var(--line);padding-top:8px"></div>');
  c.querySelector('[data-cm]').onclick=()=>toggle(c,id);
  if(open.has(id))toggle(c,id,true)}
}

const requested=new Set(),cache=new Map();let prev=[];
async function suggest(){
 const g=gen;if(!$('res')||$('sug'))return;
 const{data,error}=await db.rpc('suggest_people');
 if(g!=gen||tab!='find'||error||!$('res')||$('sug'))return;
 data.forEach(r=>cache.set(r.id,r));
 const ids=[...new Set([...prev.filter(i=>requested.has(i)||data.some(r=>r.id==i)),...data.map(r=>r.id)])].slice(0,20);
 prev=ids;
 if(!ids.length)return;
 const row=r=>`<div class="row">${av(r)}<div class="grow"><b>${esc(r.display_name)}</b><small>@${esc(r.username)}</small><small>${r.mutual>1?`${esc(r.via)}さんなど共通の友達${r.mutual}人`:r.mutual==1?`${esc(r.via)}さんの友達`:'新しいユーザー'}</small></div>${requested.has(r.id)?'<button class="ghost" disabled>申請中</button>':`<button data-sf="${r.id}">フォロー</button>`}</div>`;
 $('res').insertAdjacentHTML('afterend',`<div id="sug"${$('s').value.trim()?' hidden':''}><b>おすすめのユーザー</b><div class="card">${ids.map(i=>row(cache.get(i))).join('')}</div></div>`);
 $('s').addEventListener('input',()=>{const e=$('sug');if(e)e.hidden=!!$('s').value.trim()});
 app.querySelectorAll('[data-sf]').forEach(b=>b.onclick=async()=>{b.disabled=true;
  try{await q(db.from('follows').insert({follower:me.id,following:b.dataset.sf}));requested.add(b.dataset.sf);b.className='ghost';b.textContent='申請中'}
  catch(e){b.disabled=false}});
}

const boot=()=>{
 const r0=window.render;
 window.render=async function(){await r0.apply(this,arguments);
  if(tab!='find'){prev=[];requested.clear()}
  if(tab=='find')suggest();
  if(tab=='home')feed();
  if(tab=='post'&&$('cap')&&!$('plink'))$('cap').insertAdjacentHTML('afterend','<input id="plink" type="url" inputmode="url" placeholder="🔗 リンクを追加（任意）" maxlength="300">')};
 app.addEventListener('click',e=>{
  if(e.target.id!=='share')return;const l=($('plink')?.value||'').trim();if(!l)return;
  let u;try{u=new URL(/^https?:\/\//i.test(l)?l:'https://'+l)}catch(x){}
  if(!u||!/^https?:$/.test(u.protocol)||!u.hostname.includes('.')){e.stopPropagation();e.preventDefault();return toast('リンクの形式が正しくありません')}
  const cap=$('cap'),t=cap.value.trim();cap.value=(t?t+'\n':'')+u.href;$('plink').value='';
 },true);
};
document.readyState=='loading'?addEventListener('DOMContentLoaded',boot):boot();
})();
