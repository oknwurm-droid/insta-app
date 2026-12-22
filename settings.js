(()=>{
const S={get:(k,d)=>localStorage.getItem('s_'+k)??d,set:(k,v)=>localStorage.setItem('s_'+k,v)};
const ACC=[['sunset','linear-gradient(135deg,#ffb457,#ff5e7e 50%,#8a5cf6)'],['ocean','linear-gradient(135deg,#36d1dc,#5b86e5)'],['forest','linear-gradient(135deg,#11998e,#38ef7d)'],['grape','linear-gradient(135deg,#7f5af0,#ff6ec7)'],['mono','linear-gradient(135deg,#555,#111)']];
const CSS=`
html{scroll-behavior:smooth}
#app>*{animation:rise .35s ease both}@keyframes rise{from{opacity:0;transform:translateY(8px)}}
.card{transition:transform .2s,box-shadow .2s}
@media(hover:hover){.card:hover{transform:translateY(-2px);box-shadow:0 12px 34px #0000001a}.card:hover .photo{transform:scale(1.03)}}
.photo{transition:transform .5s}
button{transition:transform .12s,filter .2s,box-shadow .2s}button:hover{filter:brightness(1.07)}button:active{transform:scale(.95)}
input:focus,textarea:focus,select:focus{outline:none;border-color:#ff5e7e;box-shadow:0 0 0 4px #ff5e7e26}
select{padding:9px 12px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:inherit}
header{backdrop-filter:blur(14px);background:color-mix(in srgb,var(--bg) 80%,transparent)}
nav{backdrop-filter:blur(16px)}nav button{transition:background .2s,color .2s}nav button.on{box-shadow:0 6px 18px #ff5e7e55}
.row{transition:background .2s}.row:hover{background:color-mix(in srgb,var(--ink) 4%,transparent)}
#toast{box-shadow:0 10px 30px #0004;animation:rise .3s}
::-webkit-scrollbar{width:10px}::-webkit-scrollbar-thumb{background:var(--line);border-radius:10px}
.auth h1{font-size:56px}@media(min-width:800px){h1{font-size:34px}.auth{max-width:380px;margin:auto}}
.sw{appearance:none;-webkit-appearance:none;width:46px!important;height:26px;border-radius:13px;background:var(--line);position:relative;margin:0!important;padding:0!important;border:0!important;flex:none;cursor:pointer;transition:.2s}
.sw::after{content:'';position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:.2s;box-shadow:0 1px 4px #0003}
.sw:checked{background:var(--g)}.sw:checked::after{left:23px}
html[data-theme=dark]{--bg:#0f0d13;--card:#19161f;--ink:#f4f1f7;--sub:#9a93a6;--line:#2a2633;color-scheme:dark}
html[data-theme=light]{--bg:#faf7f5;--card:#fff;--ink:#1d1a22;--sub:#8b8494;--line:#ece7ea;color-scheme:light}
${ACC.slice(1).map(([k,c])=>`html[data-accent=${k}]{--g:${c}}`).join('')}
html[data-font=s] body{font-size:13px}html[data-font=l] body{font-size:17px}
html[data-calm] *{animation:none!important;transition:none!important}
${['chat','home','find','game'].map(k=>`html[data-nb-${k}=off] nav [data-t=${k}] i{display:none}`).join('')}`;
document.head.insertAdjacentHTML('beforeend','<style>'+CSS+'</style>');

function applyPrefs(){const h=document.documentElement,th=S.get('theme','auto');
 th=='auto'?h.removeAttribute('data-theme'):h.setAttribute('data-theme',th);
 h.setAttribute('data-accent',S.get('accent','sunset'));h.setAttribute('data-font',S.get('font','m'));
 S.get('calm','0')=='1'?h.setAttribute('data-calm',''):h.removeAttribute('data-calm');
 for(const k of['chat','home','find','game'])h.setAttribute('data-nb-'+k,S.get('nb_'+k,'on'))}
applyPrefs();

const EN={'ホーム':'Home','つながる':'Connect','＋投稿':'＋Post','ゲーム':'Games','チャット':'Chat','マイページ':'Profile',
'承認した人だけと、つながる。':'Connect only with people you approve.','ユーザーネーム':'Username','パスワード（6文字以上）':'Password (6+ characters)',
'ログイン':'Log in','新規登録':'Sign up','半角英数字・_・. で3〜30文字。数字だけ、最初と最後の「.」、「..」は使えません。':'3-30 characters: a-z, 0-9, _ and . (not digits only; no leading/trailing "." or "..").',
'プロフィール設定':'Profile setup','名前（任意）':'Name (optional)','自己紹介（任意）':'Bio (optional)','アイコン画像':'Profile picture','保存する':'Save','ログアウト':'Log out',
'編集':'Edit','削除':'Delete','本当に削除':'Really delete','承認':'Approve','拒否':'Decline','参加':'Join','解除':'Remove','フォロー':'Follow','申請中':'Requested','つながり中 ✓':'Connected ✓','承認待ちあり':'Request pending',
'フォローリクエスト':'Follow requests','ユーザーネームで検索':'Search by username','新しい投稿':'New post','キャプション':'Caption','シェアする':'Share','メッセージ':'Message','送信':'Send',
'承認し合った相手とチャットできます。':'You can chat with people you have both approved.','友達の投稿はここに表示されます':"Friends' posts will appear here",
'友達を追加しましょう。承認されると、お互いの写真が見られます。':'Add friends. Once approved, you can see each other\'s photos.','友達とつながる':'Find friends','サンプル':'Sample',
'ここに写真が並びます':'Photos appear here','友達が投稿すると、こんなふうに表示されます。':'This is how friends\' posts will look.','承認したらチャット':'Chat once approved','つながった友達とは、メッセージも送れます。':'You can message connected friends.',
'管理者ページ':'Admin page','設定':'Settings','⚙️ 設定':'⚙️ Settings','← マイページ':'← Profile','招待がきています':'Invitations','もう一度':'Play again','ひとりで遊ぶ':'Play solo','1台で2人で遊ぶ':'2 players, 1 device',
'オンラインで遊ぶ（友達を招待）':'Play online (invite a friend)','友達とつながると、オンラインで遊べます':'Connect with friends to play online','← ゲーム一覧':'← Games','ゲーム一覧へ':'Back to games',
'🏆 友達ランキング':'🏆 Friends ranking','まだ記録がありません':'No records yet','フラッピーバード':'Flappy Bird','オセロ':'Othello','丸バツ':'Tic-tac-toe',
'🐤 フラッピーバード':'🐤 Flappy Bird','⚫ オセロ':'⚫ Othello','⭕ 丸バツ':'⭕ Tic-tac-toe','タップで羽ばたく。友達とスコア勝負':'Tap to flap. Compete for the top score','相手の石をはさんで裏返そう':'Flip your opponent\'s stones','3つ並べたら勝ち':'Get three in a row'};
const RX=[[/(\d+)点/g,'$1 pts'],[/登録ユーザー (\d+)人/,'Registered users: $1'],[/^投稿 (\d+)・つながり (\d+)$/,'Posts $1 · Connections $2']];
const tr=s=>{if(S.get('lang','ja')!='en')return s;const t=s.trim();if(!t)return s;let o=EN[t];
 if(o===undefined){o=t;for(const[r,v]of RX)o=o.replace(r,v);if(o===t)return s}return s.replace(t,o)};
const walk=n=>{if(n.nodeType==3){const v=tr(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v;return}
 if(n.nodeType!=1)return;const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT);let x;
 while(x=w.nextNode()){const v=tr(x.nodeValue);if(v!==x.nodeValue)x.nodeValue=v}
 for(const e of[n,...n.querySelectorAll('[placeholder]')])if(e.placeholder){const v=tr(e.placeholder);if(v!==e.placeholder)e.placeholder=v}};

async function settings(){
 const g=++gen,L=S.get;
 const[rs,cf]=await Promise.all([relations(),q(db.from('close_friends').select('friend_id'))]);
 if(g!=gen)return;
 const list=friends(rs),closeSet=new Set(cf.map(c=>c.friend_id));
 const tg=(id,t,d,on)=>`<label class="row"><div class="grow"><b>${t}</b><small>${d}</small></div><input type="checkbox" class="sw" id="${id}" ${on?'checked':''}></label>`;
 const sel=(id,t,o,val)=>`<div class="row"><div class="grow"><b>${t}</b></div><select id="${id}">${o.map(([v,n])=>`<option value="${v}" ${v==val?'selected':''}>${n}</option>`).join('')}</select></div>`;
 const sec=(t,b)=>`<b>${t}</b><div class="card">${b}</div>`;
 const nb=[['chat','チャット','新着メッセージ'],['home','ホーム','友達の新しい投稿'],['find','つながる','フォローリクエスト'],['game','ゲーム','ゲームの招待']];
 frame('設定',`<button class="ghost" id="sback">← マイページ</button><br><br>`
  +sec('表示',sel('lang','言語 / Language',[['ja','日本語'],['en','English']],L('lang','ja'))
   +sel('theme','テーマ',[['auto','端末に合わせる'],['light','ライト'],['dark','ダーク']],L('theme','auto'))
   +`<div class="row"><div class="grow"><b>アクセントカラー</b></div>${ACC.map(([k,c])=>`<button data-ac="${k}" style="background:${c};width:30px;height:30px;padding:0;border-radius:50%;${L('accent','sunset')==k?'outline:3px solid var(--ink);outline-offset:2px':''}"></button>`).join('')}</div>`
   +sel('font','文字サイズ',[['s','小'],['m','標準'],['l','大']],L('font','m'))
   +tg('calm','アニメーションを減らす','動きを少なくします',L('calm','0')=='1'))
  +sec('通知バッジ（この端末）',nb.map(([k,t,d])=>tg('nb_'+k,t,d+'の数を表示',L('nb_'+k,'on')=='on')).join(''))
  +sec('プライバシー',tg('disc','ユーザー検索に表示する','オフにすると、検索で見つけられません',profile.discoverable!==false)
   +tg('cdef','新しい投稿を親しい友達だけに公開','オンにすると、これからの投稿を選んだ友達だけが見られます',!!profile.close_default))
  +sec('親しい友達',list.map(p=>`<label class="row">${av(p)}<div class="grow"><b>${esc(p.display_name)}</b><small>@${esc(p.username)}</small></div><input type="checkbox" class="sw" data-cf="${p.id}" ${closeSet.has(p.id)?'checked':''}></label>`).join('')||'<p class="pad sub">つながった友達がいません</p>')
  +sec('アカウント',`<div class="pad"><input id="npw" type="password" placeholder="新しいパスワード（6文字以上）" autocomplete="new-password"><button class="wide" id="pwbtn">パスワードを変更</button><button class="wide ghost" id="lo">ログアウト</button><button class="wide ghost" id="del">アカウントを削除</button></div>`));
 const chk=(id,fn)=>$(id).onchange=async e=>{try{await fn(e.target.checked)}catch(x){e.target.checked=!e.target.checked}};
 const setProf=async o=>{await q(db.from('profiles').update(o).eq('id',me.id));profile={...profile,...o}};
 $('sback').onclick=()=>go('me');
 $('lang').onchange=e=>{S.set('lang',e.target.value);settings()};
 $('theme').onchange=e=>{S.set('theme',e.target.value);applyPrefs()};
 $('font').onchange=e=>{S.set('font',e.target.value);applyPrefs()};
 chk('calm',v=>{S.set('calm',v?'1':'0');applyPrefs()});
 app.querySelectorAll('[data-ac]').forEach(b=>b.onclick=()=>{S.set('accent',b.dataset.ac);applyPrefs();settings()});
 nb.forEach(([k])=>chk('nb_'+k,v=>{S.set('nb_'+k,v?'on':'off');applyPrefs()}));
 chk('disc',v=>setProf({discoverable:v}));
 chk('cdef',v=>setProf({close_default:v}));
 app.querySelectorAll('[data-cf]').forEach(c=>c.onchange=async()=>{const id=c.dataset.cf;
  try{await q(c.checked?db.from('close_friends').insert({friend_id:id}):db.from('close_friends').delete().eq('friend_id',id))}catch(e){c.checked=!c.checked}});
 $('pwbtn').onclick=async()=>{const password=$('npw').value;if(password.length<6)return toast('パスワードは6文字以上にしてください');
  await q(db.auth.updateUser({password}));$('npw').value='';toast('パスワードを変更しました')};
 $('lo').onclick=()=>db.auth.signOut();
 $('del').onclick=async()=>{if(!$('del').dataset.sure){$('del').dataset.sure=1;$('del').textContent='本当に削除しますか？元に戻せません';return}
  $('del').disabled=true;const{data,error}=await db.functions.invoke('account');
  if(error||data.error){$('del').disabled=false;return toast(data?.error||'削除できませんでした')}
  await kick('アカウントを削除しました。新規登録から最初に始められます。')};
}

const boot=()=>{
 const r0=window.render;
 window.render=async function(){await r0.apply(this,arguments);
  if(tab=='me'&&$('edit')&&!$('setbtn')){app.querySelector('nav').insertAdjacentHTML('beforebegin','<button class="wide ghost" id="setbtn">⚙️ 設定</button>');$('setbtn').onclick=settings;walk($('setbtn'))}};
 walk(document.body);
 new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(walk))).observe(document.body,{childList:true,subtree:true});
};
document.readyState=='loading'?addEventListener('DOMContentLoaded',boot):boot();
})();
document.head.append(Object.assign(document.createElement('script'),{src:'groups.js'}));
