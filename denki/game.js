let G,me=0,solo=false,ch=null,names=['',''],secret=null,myName='';
const att=()=>G.n%2, def=()=>1-G.n%2;
const left=()=>[1,2,3,4,5,6,7,8,9,10,11,12].filter(n=>!G.gone.has(n));
const rand=a=>a[Math.floor(Math.random()*a.length)];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function hash(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
function send(type,data={}){if(ch)ch.send({type:'broadcast',event:'g',payload:{type,k:G?G.n:0,...data}});on({type,...data})}
function banner(cls,title,sub){const f=$('fx');f.className='big '+cls;f.innerHTML='';if(!title)return;const b=document.createElement('b'),s=document.createElement('span');b.textContent=title;s.textContent=sub||'';f.append(b,s)}

// 中央の黄色いボタン（3D台座と画面中央の押しボタン）
const base=new THREE.Mesh(new THREE.CylinderGeometry(1,1.2,.6,32),mat(0x333355));base.position.y=.3;scene.add(base);
const dome=new THREE.Mesh(new THREE.CylinderGeometry(.7,.75,.5,32),mat(0xffd21e));dome.position.y=.8;scene.add(dome);
const wave=new THREE.Mesh(new THREE.TorusGeometry(1,.09,8,48),glow(0xffee33));wave.rotation.x=Math.PI/2;wave.position.y=.2;wave.visible=false;scene.add(wave);
const wire=new THREE.Group();scene.add(wire);
const big=document.createElement('button');big.hidden=true;
big.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:150px;height:150px;border-radius:50%;border:10px solid #7a5c00;font-size:22px;z-index:3;color:#14102a';
document.body.append(big);
big.onclick=()=>{if(G.phase!=='switch'||def()!==me)return;big.disabled=true;send('zap',secret)};
let charge=0,chargeChair=0,lastWire=0;
function buttonLoop(t){
 requestAnimationFrame(buttonLoop);
 const ready=G&&G.phase==='switch';
 dome.position.y=G&&G.phase==='anim'?.62:.8;
 dome.material.emissive.setHex(ready&&Math.floor(t/400)%2?0x996600:0);
 if(!big.hidden&&!big.disabled&&!calm)big.style.boxShadow='0 0 '+(30+Math.sin(t/150)*20)+'px 12px #ffd21e';else big.style.boxShadow='0 8px 0 #000';
 const p=charge?(t-charge)/2400:1;
 if(p>=1){charge=0;wave.visible=false;wire.clear();return}
 wave.visible=true;const s=1+(p*3%1)*6;wave.scale.set(s,s,1);
 if(t-lastWire<60)return;lastWire=t;wire.clear();
 const end=chairs[chargeChair].position;let a=new THREE.Vector3(0,1,0);
 for(let j=1;j<=12&&j/12<=p+.1;j++){const q=new THREE.Vector3(end.x*j/12+Math.random()*.6-.3,.5+Math.random()*.9,end.z*j/12+Math.random()*.6-.3),d=q.clone().sub(a),o=new THREE.Mesh(seg,boltMats[j%3]);
  o.position.copy(a).addScaledVector(d,.5);o.scale.y=d.length();o.quaternion.setFromUnitVectors(up,d.normalize());wire.add(o);a=q}
}
requestAnimationFrame(buttonLoop);

function start(){
 G={n:0,pts:[0,0],sh:[0,0],gone:new Set(),phase:'trap',pick:0,h:'',over:'',log:[[],[]],show:0,last:'',tbl:false};secret=null;charge=0;
 chairs.forEach(c=>c&&(c.visible=true));home(0);home(1);stopFx();banner('');draw();cpu();
}
function on(e){
 if(e.type==='again')return start();
 if(!G)return;
 if(e.k>G.n){const g=G;setTimeout(()=>G===g&&on(e),400);return}
 if(e.k!==undefined&&e.k!==G.n)return;
 if(e.type==='trap'&&G.phase==='trap'){G.h=e.h;G.phase='sit';G.pick=0;tone(220,.3,'triangle')}
 else if(e.type==='peek'&&G.phase==='sit'&&!G.gone.has(e.c)){G.pick=e.c;sitOn(att(),e.c);tone(330,.15,'triangle')}
 else if(e.type==='unpeek'&&G.phase==='sit'){G.pick=0;home(att())}
 else if(e.type==='sit'&&G.phase==='sit'&&!G.gone.has(e.c)){G.pick=e.c;G.phase='switch';sitOn(att(),e.c);thunder()}
 else if(e.type==='zap'&&G.phase==='switch'){reveal(e);return}
 draw();cpu();
}
function thunder(){
 banner('end','ファイナルサンダー！',names[att()]+'は'+G.pick+'番で決定');
 tone(70,1.4,'sawtooth',true);tone(50,1.6,'sine');
 if(!calm)$('fx').animate([{background:'#fff8'},{background:'transparent'}],{duration:700});
 const g=G,n=G.n;setTimeout(()=>{if(G===g&&G.n===n&&G.phase==='switch')banner('')},1800);
}
async function reveal(e){
 const game=G;G.phase='anim';banner('');draw();
 if(await hash(e.c+':'+e.salt)!==G.h){$('msg').textContent='仕掛けの確認に失敗しました。部屋を作り直してください';return}
 const a=att(),d=def();
 chargeChair=G.pick;charge=performance.now();tone(200,.15,'square');navigator.vibrate&&navigator.vibrate(100);
 for(const n of[3,2,1]){banner('wait',String(n),'スイッチオン…');tone(70,.25,'sine');await wait(800);if(G!==game)return}
 const hit=e.c===G.pick,before=G.pts[a];
 startFx(hit?'shock':'safe',a,G.pick);
 if(hit){G.sh[a]++;G.pts[a]=0;banner('shock','⚡ビリビリ!!⚡',names[a]+' '+before+'点 → 0点');tone(300,3,'sawtooth',true);tone(90,3,'square',true);navigator.vibrate&&navigator.vibrate([300,50,300,50,800])}
 else{G.pts[a]+=G.pick;G.gone.add(G.pick);banner('safe','セーフ！','+'+G.pick+'点（'+before+'点 → '+G.pts[a]+'点）');[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,.5,'square'),i*130))}
 G.show=e.c;G.log[a].push(hit?'⚡':G.pick);G.last='電流は'+e.c+'番のイスに仕掛けられていました';
 draw();
 await wait(3800);if(G!==game)return;
 stopFx();banner('');G.tbl=true;if(!hit)chairs[G.pick].visible=false;
 draw();
 await wait(4500);if(G!==game)return;
 home(a);G.show=0;
 let w=null;
 if(G.pts[a]>=40)w=a;else if(G.sh[a]>=3)w=d;else if(left().length<=1||G.n>=15)w=G.pts[0]===G.pts[1]?-1:(G.pts[0]>G.pts[1]?0:1);
 if(w!==null){G.phase='over';G.over=w<0?'引き分け':names[w]+' の勝ち！';banner('end',G.over)}
 else{G.n++;G.phase='trap';G.pick=0;G.tbl=false;secret=null}
 draw();cpu();
}
async function trap(c){const salt=Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2);const s={c,salt};const h=await hash(c+':'+salt);secret=s;send('trap',{h})}
function cpu(){
 if(!solo||G.phase==='over'||G.phase==='anim')return;
 const game=G,n=G.n,ph=G.phase;
 setTimeout(()=>{if(G!==game||G.n!==n||G.phase!==ph)return;
  if(ph==='trap'&&def()===1)trap(rand(left()));
  else if(ph==='sit'&&att()===1)send('sit',{c:rand(left())});
  else if(ph==='switch'&&def()===1)send('zap',secret)},ph==='switch'?2500:1500);
}
function button(text,fn){const b=document.createElement('button');b.textContent=text;b.onclick=fn;$('btns').append(b);return b}
function choose(c){
 if(!G||G.gone.has(c))return;
 if(G.phase==='trap'&&def()===me){G.pick=c;draw()}
 else if(G.phase==='sit'&&att()===me&&!G.pick)send('peek',{c});
}
function table(){
 const t=$('tbl');t.hidden=!G.tbl;t.innerHTML='';
 const i=[0,1,2,3,4,5,6,7];
 const row=(tag,cells,mark)=>{const r=t.insertRow();cells.forEach((v,k)=>{const c=document.createElement(tag);c.textContent=v;if(v==='⚡')c.className='z';if(k===mark)c.classList.add('new');r.append(c)})};
 row('th',['回',...i.map(k=>k+1),'計']);
 [0,1].forEach(p=>row('td',[(p?'後攻 ':'先攻 ')+names[p],...i.map(k=>G.log[p][k]??''),G.pts[p]],p===att()?G.log[p].length:-1));
}
function draw(){
 [0,1].forEach(i=>{$('p'+i).innerHTML='<span></span><b class="big">'+G.pts[i]+'点</b>'+'⚡'.repeat(G.sh[i])+'・'.repeat(3-G.sh[i]);$('p'+i).querySelector('span').textContent=names[i]+(i===me?'（あなた）':'')});
 $('mid').textContent=(Math.floor(G.n/2)+1)+'回'+(G.n%2?'裏':'表');
 table();
 chairs.forEach((c,n)=>c&&c.userData.m.emissive.setHex(G.show===n?0xff0022:(G.phase==='trap'&&def()===me&&G.pick===n?0xaa0022:0)));
 $('btns').innerHTML='';
 const A=att()===me,p=G.phase;let m='';
 big.hidden=!(p==='sit'||p==='switch');
 big.disabled=!(p==='switch'&&!A);
 big.style.background=big.disabled?'#a8912f':'#ffd21e';big.style.pointerEvents=big.disabled?'none':'auto';
 big.textContent=big.disabled?'待機中':'⚡押す⚡';
 const list=()=>left().forEach(n=>{const b=button(n,()=>choose(n));if(G.pick===n)b.className='sel'});
 if(p==='trap'){if(A)m=names[def()]+' が電流を仕掛けています…';else{m='相手に見えないように、電流を仕掛けるイスを選んでください';list();if(G.pick)button(G.pick+'番に仕掛ける',()=>{const c=G.pick;$('btns').innerHTML='';trap(c)})}}
 if(p==='sit'){
  if(!A)m='仕掛けは'+(secret?secret.c:'?')+'番。'+names[att()]+(G.pick?' が'+G.pick+'番に座って迷っています…':' がイスを選んでいます…');
  else if(!G.pick){m='座るイスを選んでください';list()}
  else{m=G.pick+'番に座っています。これでいいですか？';
   button('⚡ファイナルサンダー',()=>{const c=G.pick;$('btns').innerHTML='';send('sit',{c})});
   button('変更する',()=>send('unpeek'))}
 }
 if(p==='switch')m=A?'相手がボタンを押すのを待っています…':'真ん中の黄色いボタンを押してください';
 if(p==='anim'&&G.show)m=G.last;
 if(p==='over'){m=G.over+'　最後の'+G.last;button('もう一度対戦',()=>send('again'))}
 $('msg').textContent=m;
}
const ray=new THREE.Raycaster();
R.domElement.onclick=e=>{ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);const h=ray.intersectObjects(chairs.filter(c=>c&&c.visible),true)[0];if(h&&h.object.userData.chair)choose(h.object.userData.chair)};
const db=window.supabase.createClient('https://qrrfugnbydfbhttpksmy.supabase.co','sb_publishable_8Hnr3lplJDO4hPcN5vAMBw_q2PKmt9p');
function ready(){myName=$('name').value.trim()||'ゲスト';ac=ac||new(window.AudioContext||window.webkitAudioContext)()}
function open(code,host){
 ready();me=host?0:1;let began=false;const joined=Date.now();
 $('lobby').style.display='none';
 const url=location.origin+location.pathname+'?r='+code;
 $('msg').textContent=host?'部屋コード '+code+' を友達に伝えてください':'接続中…';
 $('btns').innerHTML='';if(host)button('招待リンクをコピー',()=>navigator.clipboard.writeText(url));
 const key=Math.random().toString(36).slice(2);
 ch=db.channel('denki-'+code,{config:{presence:{key}}});
 ch.on('broadcast',{event:'g'},({payload})=>on(payload));
 ch.on('presence',{event:'sync'},()=>{
  const all=Object.values(ch.presenceState()).map(a=>a[0]).sort((a,b)=>a.t-b.t);
  if(!began){
   const h=all.find(p=>p.host),g=all.find(p=>!p.host);
   if(!host&&g&&g.id!==key){alert('この部屋は満員です');location.href=location.pathname;return}
   if(h&&g){began=true;names=[h.name,g.name];start()}
  }else if(all.filter(p=>p.id===key||p.host!==host).length<2)$('msg').textContent='相手の接続が切れました。再読み込みして部屋を作り直してください';
 });
 ch.subscribe(s=>{if(s==='SUBSCRIBED')ch.track({id:key,name:myName,host,t:joined});else if(s==='CHANNEL_ERROR'||s==='TIMED_OUT')$('msg').textContent='接続できません。少し待って再読み込みしてください'});
}
$('make').onclick=()=>open(Math.random().toString(36).slice(2,7).toUpperCase(),true);
$('join').onclick=()=>{const c=$('code').value.trim().toUpperCase();if(c)open(c,false)};
$('cpu').onclick=()=>{ready();solo=true;me=0;names=[myName,'CPU'];$('lobby').style.display='none';start()};
$('code').value=new URLSearchParams(location.search).get('r')||'';
