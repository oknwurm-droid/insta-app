const $=id=>document.getElementById(id);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const R=new THREE.WebGLRenderer({antialias:true});
document.body.prepend(R.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x14102a);
const cam=new THREE.PerspectiveCamera(45,1,.1,100);
function resize(){R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?75:45;cam.updateProjectionMatrix()}
onresize=resize;resize();
const hemi=new THREE.HemisphereLight(0xffffff,0x221144,.8);scene.add(hemi);
const spot=new THREE.PointLight(0xffe9a0,.8);spot.position.set(0,9,0);scene.add(spot);
const mat=c=>new THREE.MeshStandardMaterial({color:c});
function box(g,w,h,d,m,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o}
const floor=new THREE.Mesh(new THREE.CylinderGeometry(9,9,.3,48),mat(0x2b2350));floor.position.y=-.15;scene.add(floor);
const ring=new THREE.Mesh(new THREE.TorusGeometry(9,.12,8,64),new THREE.MeshBasicMaterial({color:0xffd21e}));ring.rotation.x=Math.PI/2;scene.add(ring);
function label(n){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#ffd21e';x.beginPath();x.arc(64,64,60,0,7);x.fill();x.fillStyle='#14102a';x.font='bold 70px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(n,64,68);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c)}));s.scale.set(.8,.8,1);return s}
const chairs=[];
for(let n=1;n<=12;n++){
 const g=new THREE.Group(),m=mat(0x9a6a3a),a=(n-1)/12*Math.PI*2-Math.PI/2;
 box(g,1.2,.2,1.2,m,0,.9,0);box(g,1.2,1.5,.2,m,0,1.7,-.5);
 for(const x of[-.5,.5])for(const z of[-.5,.5])box(g,.18,.9,.18,m,x,.45,z);
 const l=label(n);l.position.set(0,3.1,-.5);g.add(l);
 g.position.set(Math.cos(a)*6,0,Math.sin(a)*6);g.lookAt(0,0,0);
 g.userData={n,m};g.traverse(o=>o.userData.chair=n);scene.add(g);chairs[n]=g;
}
function person(color){
 const g=new THREE.Group(),m=mat(color),skin=mat(0xf2c49b),dark=mat(0x333355);
 box(g,.8,1,.45,m,0,1.55,0);
 const h=new THREE.Mesh(new THREE.SphereGeometry(.38,20,16),skin);h.position.y=2.45;g.add(h);
 const legs=[],arms=[];
 for(const x of[-.22,.22]){const p=new THREE.Group();p.position.set(x,1.05,0);box(p,.28,1,.3,dark,0,-.5,0);g.add(p);legs.push(p)}
 for(const x of[-.55,.55]){const p=new THREE.Group();p.position.set(x,2,0);box(p,.2,.9,.2,m,0,-.4,0);g.add(p);arms.push(p)}
 g.userData={legs,arms,m,goal:new THREE.Vector3(),seat:false};scene.add(g);return g;
}
const men=[person(0x4de1ff),person(0xff7ac6)];
function home(i){const u=men[i].userData;u.goal.set(i?2:-2,0,0);u.seat=false}
home(0);home(1);men[0].position.x=-2;men[1].position.x=2;
function sitOn(i,n){const c=chairs[n],u=men[i].userData;u.goal.copy(c.position);u.seat=true;u.yaw=Math.atan2(-c.position.x,-c.position.z)}
// 演出
let fxMode='',fxWho=0,fxPos=new THREE.Vector3();
const fxGroup=new THREE.Group();scene.add(fxGroup);
const seg=new THREE.CylinderGeometry(.07,.07,1,5),bit=new THREE.BoxGeometry(.18,.18,.04),up=new THREE.Vector3(0,1,0);
const glow=c=>new THREE.MeshBasicMaterial({color:c});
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
  let swing=0,bend=0,y=0;
  if(dist>.08){p.position.add(d.normalize().multiplyScalar(Math.min(.12,dist)));p.rotation.y=Math.atan2(d.x,d.z);swing=Math.sin(t/90)*.7}
  else if(u.seat){p.rotation.y=u.yaw;bend=-1.5;y=.05}
  else p.rotation.y=0;
  p.position.y=y;u.m.emissive.setHex(0);p.visible=!fxMode||i===fxWho;
  u.legs[0].rotation.x=bend||swing;u.legs[1].rotation.x=bend||-swing;
  u.arms.forEach((a,k)=>{a.rotation.x=k?swing:-swing;a.rotation.z=0});
  if(i===fxWho&&shocking){p.position.y=Math.random()*.9;p.rotation.y+=Math.random()*.6-.3;u.arms.forEach((a,k)=>a.rotation.z=(k?1:-1)*(1.5+Math.random()*1.5));u.legs.forEach(l=>l.rotation.x=Math.random()*2-1.5);u.m.emissive.setHex(Math.random()<.5?0xffee55:0)}
  if(i===fxWho&&fxMode==='safe')u.arms.forEach((a,k)=>{a.rotation.x=0;a.rotation.z=(k?1:-1)*(2.6+Math.sin(t/120)*.3)});
 });
 if(fxMode){camGoal.set(-fxPos.x*.25,4.5,-fxPos.z*.25);lookGoal.set(fxPos.x,2,fxPos.z)}else{camGoal.set(0,11,15);lookGoal.set(0,0,.5)}
 cam.position.lerp(camGoal,.12);look.lerp(lookGoal,.12);cam.lookAt(look);
 if(shocking){if(t-lastBolt>70){drawBolts();lastBolt=t}if(!calm){cam.position.x+=Math.random()*.3-.15;cam.position.y+=Math.random()*.3-.15}}
 if(fxMode==='safe')fxGroup.children.forEach(p=>{if(p!==beam){p.position.y-=.04;p.rotation.x+=.1;p.rotation.z+=.07;if(p.position.y<0)p.position.y=7}});
 const blink=shocking&&!calm&&Math.floor(t/200)%2;
 hemi.intensity=shocking?(blink?1.2:.25):.8;spot.color.setHex(blink?0x66ccff:0xffe9a0);
 R.render(scene,cam);
}
requestAnimationFrame(loop);
// 音
let ac;
function tone(f,dur,type,jitter){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(jitter)for(let i=0;i<dur;i+=.03)o.frequency.setValueAtTime(60+Math.random()*f*6,t+i);g.gain.setValueAtTime(.15,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(ac.destination);o.start();o.stop(t+dur)}
