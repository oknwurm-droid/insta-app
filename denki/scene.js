const $=id=>document.getElementById(id);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const R=new THREE.WebGLRenderer({antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.25;
document.body.prepend(R.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x07060d);scene.fog=new THREE.Fog(0x07060d,24,55);
const cam=new THREE.PerspectiveCamera(45,1,.1,100);
function resize(){R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?75:45;cam.updateProjectionMatrix()}
onresize=resize;resize();
const hemi=new THREE.HemisphereLight(0xaab8ff,0x120a14,.55);scene.add(hemi);
const spot=new THREE.SpotLight(0xffe9c0,1.2,50,.75,.6);spot.position.set(2,16,5);spot.castShadow=true;spot.shadow.mapSize.set(1024,1024);scene.add(spot);
for(const[c,x]of[[0x3355ff,-14],[0xff3366,14]]){const l=new THREE.PointLight(c,.7,40);l.position.set(x,6,-6);scene.add(l)}
const mat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.6,...o});
function put(g,geo,m,x,y,z){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o}
const box=(g,w,h,d,m,x,y,z)=>put(g,new THREE.BoxGeometry(w,h,d),m,x,y,z);
const cyl=(g,a,b,h,m,x,y,z,s=16)=>put(g,new THREE.CylinderGeometry(a,b,h,s),m,x,y,z);
const ball=(g,r,m,x,y,z)=>put(g,new THREE.SphereGeometry(r,20,14),m,x,y,z);
const glow=c=>new THREE.MeshBasicMaterial({color:c});
function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));return new THREE.CanvasTexture(c)}

// スタジオ
cyl(scene,9,9.4,.4,mat(0x17141f,{metalness:.7,roughness:.28}),0,-.2,0,64);
cyl(scene,30,30,.2,mat(0x0c0a12),0,-.55,0,48);
for(const[r,c]of[[9,0xffd21e],[7.6,0x5a4a9a],[2.2,0x5a4a9a]]){const t=put(scene,new THREE.TorusGeometry(r,.06,8,96),glow(c),0,.03,0);t.rotation.x=Math.PI/2}
const wallTex=tex(512,256,x=>{x.fillStyle='#0d0a18';x.fillRect(0,0,512,256);for(let i=0;i<16;i++){const g=x.createLinearGradient(0,256,0,0);g.addColorStop(0,i%2?'#3a2a8a':'#7a1f45');g.addColorStop(1,'#0d0a18');x.fillStyle=g;x.fillRect(i*32+8,20,10,236)}});
wallTex.wrapS=THREE.RepeatWrapping;wallTex.repeat.x=3;
scene.add(new THREE.Mesh(new THREE.CylinderGeometry(24,24,16,64,1,true),new THREE.MeshBasicMaterial({map:wallTex,side:THREE.BackSide})));
const steel=mat(0x8a8f99,{metalness:.9,roughness:.35});
const truss=put(scene,new THREE.TorusGeometry(11,.18,6,48),steel,0,10,-2);truss.rotation.x=Math.PI/2;truss.castShadow=false;
const coneMat=new THREE.MeshBasicMaterial({color:0xfff0c8,transparent:true,opacity:.035,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
for(let i=0;i<7;i++){const a=Math.PI+i*Math.PI/6,x=Math.cos(a)*11,z=Math.sin(a)*11-2;ball(scene,.3,glow(0xfff3d0),x,9.7,z);
 const c=new THREE.Mesh(new THREE.CylinderGeometry(.2,1.8,10,20,1,true),coneMat);c.position.set(x*.85,5,z*.85);c.lookAt(x,10,z);c.rotateX(Math.PI/2);scene.add(c)}

// イス
const grain=tex(128,128,x=>{x.fillStyle='#b98550';x.fillRect(0,0,128,128);for(let i=0;i<70;i++){x.fillStyle='rgba(60,30,10,'+Math.random()*.35+')';x.fillRect(Math.random()*128,0,1+Math.random()*3,128)}});
const leather=mat(0x2a1a14,{roughness:.45}),cable=mat(0x111114,{roughness:.4});
function label(n){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex(128,128,x=>{x.fillStyle='#14102a';x.beginPath();x.arc(64,64,60,0,7);x.fill();x.strokeStyle='#ffd21e';x.lineWidth=8;x.stroke();x.fillStyle='#ffd21e';x.font='bold 66px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(n,64,68)})}));s.scale.set(.85,.85,1);return s}
const chairs=[];
for(let n=1;n<=12;n++){
 const g=new THREE.Group(),m=mat(0xffffff,{map:grain,roughness:.5}),a=(n-1)/12*Math.PI*2-Math.PI/2;
 box(g,1.3,.18,1.2,m,0,.92,0);box(g,1.1,.08,1,leather,0,1.03,.02);
 for(const x of[-.56,.56]){box(g,.18,.9,.18,m,x,.45,.48);box(g,.18,2.7,.18,m,x,1.35,-.52);box(g,.2,.14,1.15,m,x,1.55,0);box(g,.14,.55,.14,m,x,1.25,.48);box(g,.24,.1,.22,leather,x,1.66,.25);ball(g,.09,steel,x,1.66,.56)}
 for(const y of[1.45,1.9,2.35])box(g,1,.28,.1,m,0,y,-.52);
 box(g,1.34,.2,.22,m,0,2.72,-.52);cyl(g,.2,.2,.08,steel,0,2.45,-.44).rotation.x=Math.PI/2;
 cyl(g,.06,.06,.3,steel,0,2.95,-.52);ball(g,.12,mat(0xaa2222,{emissive:0x440000}),0,3.12,-.52);
 const l=label(n);l.position.set(0,3.65,-.5);g.add(l);
 g.position.set(Math.cos(a)*6,0,Math.sin(a)*6);g.lookAt(0,0,0);
 g.userData={n,m};g.traverse(o=>o.userData.chair=n);scene.add(g);chairs[n]=g;
 const w=box(scene,.09,.05,4.6,cable,Math.cos(a)*3.4,.03,Math.sin(a)*3.4);w.rotation.y=Math.PI/2-a;
}

// 人物
function person(color){
 const g=new THREE.Group(),m=mat(color,{roughness:.8}),skin=mat(0xe8b48c),hair=mat(0x1c120c,{roughness:.9}),pants=mat(0x22242e),shoe=mat(0x0c0c0e,{roughness:.25}),white=mat(0xf4f4f4);
 cyl(g,.42,.32,1,m,0,1.6,0).scale.z=.65;ball(g,.42,m,0,2.05,0).scale.set(1,.45,.65);
 box(g,.24,.45,.04,white,0,1.85,.26);box(g,.07,.42,.04,mat(0xaa1830),0,1.82,.285);
 cyl(g,.12,.13,.22,skin,0,2.27,0);ball(g,.34,skin,0,2.6,0).scale.y=1.12;
 const h=put(g,new THREE.SphereGeometry(.37,20,14,0,Math.PI*2,0,1.75),hair,0,2.66,-.03);h.rotation.x=-.4;
 for(const x of[-.12,.12]){ball(g,.038,shoe,x,2.63,.32);box(g,.13,.028,.03,hair,x,2.73,.32);ball(g,.07,skin,x*2.85,2.6,0)}
 ball(g,.05,skin,0,2.53,.35);box(g,.14,.03,.02,mat(0x8a3a3a),0,2.41,.32);
 const legs=[],arms=[];
 for(const x of[-.2,.2]){const p=new THREE.Group();p.position.set(x,1.12,0);cyl(p,.15,.12,.56,pants,0,-.28,0);
  const s=new THREE.Group();s.position.y=-.54;cyl(s,.12,.1,.54,pants,0,-.27,0);box(s,.22,.14,.42,shoe,0,-.52,.09);p.add(s);p.userData.shin=s;g.add(p);legs.push(p)}
 for(const x of[-.5,.5]){const p=new THREE.Group();p.position.set(x,2.03,0);cyl(p,.12,.09,.82,m,0,-.4,0);ball(p,.11,skin,0,-.88,0);g.add(p);arms.push(p)}
 g.userData={legs,arms,m,goal:new THREE.Vector3(),seat:false};scene.add(g);return g;
}
const men=[person(0x1f7fa8),person(0xb03a78)];
function home(i){const u=men[i].userData;u.goal.set(i?2:-2,0,0);u.seat=false}
home(0);home(1);men[0].position.x=-2;men[1].position.x=2;
function sitOn(i,n){const c=chairs[n],u=men[i].userData;u.goal.copy(c.position);u.seat=true;u.yaw=Math.atan2(-c.position.x,-c.position.z)}

// 演出
let fxMode='',fxWho=0,fxPos=new THREE.Vector3();
const fxGroup=new THREE.Group();scene.add(fxGroup);
const seg=new THREE.CylinderGeometry(.07,.07,1,5),bit=new THREE.BoxGeometry(.18,.18,.04),up=new THREE.Vector3(0,1,0);
const boltMats=[glow(0xffee33),glow(0x99f0ff),glow(0xffffff)];
const bitMats=[glow(0xffd21e),glow(0x6dffb0),glow(0x4de1ff),glow(0xff7ac6)];
const beam=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,9,32,1,true),new THREE.MeshBasicMaterial({color:0x6dffb0,transparent:true,opacity:.25,side:THREE.DoubleSide,depthWrite:false}));
function startFx(mode,who,n){
 fxMode=mode;fxWho=who;fxPos.copy(chairs[n].position);fxGroup.clear();
 if(mode==='safe'){beam.position.set(fxPos.x,4.5,fxPos.z);fxGroup.add(beam);
  for(let i=0;i<90;i++){const p=new THREE.Mesh(bit,bitMats[i%4]);p.position.set(fxPos.x+Math.random()*5-2.5,3+Math.random()*5,fxPos.z+Math.random()*5-2.5);fxGroup.add(p)}}
}
function stopFx(){fxMode='';fxGroup.clear()}
let lastBolt=0;
function drawBolts(){
 fxGroup.clear();
 for(let k=0;k<12;k++){const a=k/12*7+Math.random();let p=new THREE.Vector3(fxPos.x,1.5,fxPos.z);
  for(let j=1;j<6;j++){const q=new THREE.Vector3(fxPos.x+Math.cos(a)*j*.4+Math.random()*.6-.3,1.5+Math.random()*2-.7,fxPos.z+Math.sin(a)*j*.4+Math.random()*.6-.3),d=q.clone().sub(p),o=new THREE.Mesh(seg,boltMats[k%3]);
   o.position.copy(p).addScaledVector(d,.5);o.scale.y=d.length();o.quaternion.setFromUnitVectors(up,d.normalize());fxGroup.add(o);p=q}}
}
const look=new THREE.Vector3(0,0,.5),camGoal=new THREE.Vector3(),lookGoal=new THREE.Vector3();
cam.position.set(0,11,15);
function loop(t){
 requestAnimationFrame(loop);
 const shocking=fxMode==='shock';
 men.forEach((p,i)=>{const u=p.userData,d=u.goal.clone().sub(p.position);d.y=0;const dist=d.length();
  let swing=0,sit=false,y=0;
  if(dist>.08){p.position.add(d.normalize().multiplyScalar(Math.min(.12,dist)));p.rotation.y=Math.atan2(d.x,d.z);swing=Math.sin(t/90)*.7}
  else if(u.seat){p.rotation.y=u.yaw;sit=true;y=.06}
  else{p.rotation.y=0;y=Math.sin(t/600+i*2)*.015}
  p.position.y=y;u.m.emissive.setHex(0);p.visible=!fxMode||i===fxWho;
  u.legs.forEach((l,k)=>{l.rotation.x=sit?-1.55:(k?-swing:swing);l.userData.shin.rotation.x=sit?1.55:Math.max(0,k?swing:-swing)});
  u.arms.forEach((a,k)=>{a.rotation.x=sit?-.45:(k?swing:-swing);a.rotation.z=(k?1:-1)*.08});
  if(i===fxWho&&shocking){p.position.y=Math.random()*.9;p.rotation.y+=Math.random()*.6-.3;u.arms.forEach((a,k)=>a.rotation.z=(k?1:-1)*(1.5+Math.random()*1.5));u.legs.forEach(l=>l.rotation.x=Math.random()*2-1.5);u.m.emissive.setHex(Math.random()<.5?0xffee55:0)}
  if(i===fxWho&&fxMode==='safe')u.arms.forEach((a,k)=>{a.rotation.x=0;a.rotation.z=(k?1:-1)*(2.6+Math.sin(t/120)*.3)});
 });
 if(fxMode){camGoal.set(-fxPos.x*.25,4.5,-fxPos.z*.25);lookGoal.set(fxPos.x,2,fxPos.z)}else{camGoal.set(Math.sin(t/7000)*(calm?0:.8),11,15);lookGoal.set(0,0,.5)}
 cam.position.lerp(camGoal,.12);look.lerp(lookGoal,.12);cam.lookAt(look);
 if(shocking){if(t-lastBolt>70){drawBolts();lastBolt=t}if(!calm){cam.position.x+=Math.random()*.3-.15;cam.position.y+=Math.random()*.3-.15}}
 if(fxMode==='safe')fxGroup.children.forEach(p=>{if(p!==beam){p.position.y-=.04;p.rotation.x+=.1;p.rotation.z+=.07;if(p.position.y<0)p.position.y=7}});
 const blink=shocking&&!calm&&Math.floor(t/200)%2;
 hemi.intensity=shocking?(blink?1.2:.15):.55;spot.intensity=shocking?.3:1.2;spot.color.setHex(blink?0x66ccff:0xffe9c0);
 R.render(scene,cam);
}
requestAnimationFrame(loop);
// 音
let ac;
function tone(f,dur,type,jitter){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(jitter)for(let i=0;i<dur;i+=.03)o.frequency.setValueAtTime(60+Math.random()*f*6,t+i);g.gain.setValueAtTime(.15,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(ac.destination);o.start();o.stop(t+dur)}

// フレンドのオンライン表示（他のスクリプトの読み込み後に開始）
addEventListener('load',()=>{
 const online=new Set(),draw0=render;
 function mark(){
  const rows=[...$('friends').querySelectorAll(':scope>div')].filter(r=>[...r.querySelectorAll('button')].some(b=>b.textContent==='招待する'));
  rows.forEach((r,i)=>{if(!friends[i])return;let s=r.querySelector('.st');if(!s){s=document.createElement('span');s.className='st';r.prepend(s)}
   const on=online.has(friends[i].id);s.textContent=on?'● オンライン':'○ オフライン';s.style.cssText='font-size:12px;color:'+(on?'#6dffb0':'#9a93bd')});
 }
 render=function(){draw0();mark()};
 const timer=setInterval(()=>{
  if(!acct)return;clearInterval(timer);
  const c=db.channel('denki-online',{config:{presence:{key:acct.id}}});
  c.on('presence',{event:'sync'},()=>{online.clear();Object.keys(c.presenceState()).forEach(k=>online.add(k));mark()})
   .subscribe(s=>{if(s==='SUBSCRIBED')c.track({})});
 },500);
});
