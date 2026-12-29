import * as THREE from 'three';

const mount = document.querySelector('#game');
const shell = document.querySelector('.game-shell');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x090d15);
scene.fog = new THREE.FogExp2(0x090d15, 0.022);
const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 160);
camera.position.set(0, 5.2, 14.6);
camera.lookAt(0, 2.15, 0);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xa4c9dc, 0x17151c, 1.15));
const keyLight = new THREE.DirectionalLight(0xe1f1ff, 3.2);
keyLight.position.set(-5, 12, 8); keyLight.castShadow = true; keyLight.shadow.mapSize.set(1024, 1024); scene.add(keyLight);
const rimLight = new THREE.PointLight(0x61dfe8, 40, 24); rimLight.position.set(2, 5, -3); scene.add(rimLight);
const warmLight = new THREE.PointLight(0xff7748, 18, 15); warmLight.position.set(-6, 3, -2); scene.add(warmLight);

const mat = (color, roughness = .65, metalness = .12, emissive = 0x000000, power = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness, emissive, emissiveIntensity: power });
const mats = {
  floor: mat(0x131b24, .86, .25), dark: mat(0x10141c, .5, .48), black: mat(0x080b12, .34, .54), gun: mat(0x202833, .4, .68), steel: mat(0x566675, .36, .72), silver: mat(0xb4c6ce, .32, .72), cyan: mat(0x4de0e6, .28, .4, 0x1bb5c4, 2), red: mat(0xff4d43, .35, .2, 0xc71916, 2.4), orange: mat(0xff9858, .38, .25, 0xc3461b, 1.8), speaker: mat(0x181722, .38, .48), purple: mat(0x9b63ff, .32, .2, 0x592bd1, 2), white: mat(0xdde7e7, .38, .1)
};
const group = (parent, x=0,y=0,z=0) => {const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g;};
function box(parent, material, pos, size, radius=0){
  let geo;
  if(radius){ geo=new THREE.BoxGeometry(...size); }
  else geo=new THREE.BoxGeometry(...size);
  const mesh=new THREE.Mesh(geo,material);mesh.position.set(...pos);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
function sphere(parent, material, pos, scale, detail=20){const m=new THREE.Mesh(new THREE.SphereGeometry(1,detail,Math.max(8,Math.floor(detail*.7))),material);m.position.set(...pos);m.scale.set(...scale);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function cylinder(parent, material, pos, rTop, rBottom, h, seg=16, rotation=null){const m=new THREE.Mesh(new THREE.CylinderGeometry(rTop,rBottom,h,seg),material);m.position.set(...pos);if(rotation)m.rotation.set(...rotation);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function torus(parent, material, pos, r, tube, rotation=[Math.PI/2,0,0]){const m=new THREE.Mesh(new THREE.TorusGeometry(r,tube,8,36),material);m.position.set(...pos);m.rotation.set(...rotation);parent.add(m);return m;}

// Arena floor and luminous industrial markings
const floor= new THREE.Mesh(new THREE.PlaneGeometry(100,100),mats.floor);floor.rotation.x=-Math.PI/2;floor.position.y=-.08;floor.receiveShadow=true;scene.add(floor);
const grid=new THREE.GridHelper(100,60,0x28717a,0x27333d);grid.position.y=-.055;grid.material.transparent=true;grid.material.opacity=.2;scene.add(grid);
for(let i=0;i<3;i++){const ring=torus(scene,new THREE.MeshBasicMaterial({color:i===0?0x32aeb2:0x34505d,transparent:true,opacity:i===0?.33:.2}),[0,.01+i*.004,0],5.3+i*.48,.012);ring.rotation.x=0;}
for(let i=0;i<32;i++){const a=(i/32)*Math.PI*2;const p=box(scene, i%4===0?mats.cyan:mats.steel,[Math.cos(a)*5.2,.008,Math.sin(a)*5.2],[.28,.015,.045]);p.rotation.y=-a;}
// Distant silhouette city
for(let i=0;i<44;i++){const x=(i-22)*1.25+(Math.random()-.5)*.3;const h=1+Math.random()*5;const b=box(scene,i%5===0?mats.black:mats.dark,[x,h/2-0.05,-15-Math.random()*9],[.6+Math.random()*.8,h,.8]);b.castShadow=false;for(let w=0;w<3;w++){const win=new THREE.Mesh(new THREE.BoxGeometry(.035,.08,.02),new THREE.MeshBasicMaterial({color:Math.random()>.5?0x61dce2:0xffaa6c,transparent:true,opacity:.55}));win.position.set(x-.12+w*.12,.25+Math.random()*h*.7,-14.55-Math.random()*9);scene.add(win);}}
// Stars and drifting embers
const starGeo=new THREE.BufferGeometry(),starPos=[];for(let i=0;i<260;i++)starPos.push((Math.random()-.5)*60,Math.random()*24+2,-24-Math.random()*35);starGeo.setAttribute('position',new THREE.Float32BufferAttribute(starPos,3));const stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xa2d9dd,size:.055,transparent:true,opacity:.7}));scene.add(stars);

const skins={orbital:{body:0x168d9c,trim:0x9af5ef,glass:0xb6fcff,light:0x49e2e8},toxic:{body:0x72a934,trim:0xdcff98,glass:0xe1ffae,light:0xafff45},chrome:{body:0x9aaeb9,trim:0xf0ffff,glass:0xc5f7ff,light:0x8be9ff}};
const skinMats={};
function getSkinMaterials(name){if(!skinMats[name]){const s=skins[name];skinMats[name]={body:mat(s.body,.34,.55),trim:mat(s.trim,.28,.65),glass:mat(s.glass,.14,.32),glow:mat(s.light,.25,.2,s.light,2.5)};}return skinMats[name];}

function makeAstro(){
 const root=group(scene,-3.35,0,.45);root.rotation.y=Math.PI/2;root.userData={};
 const body=group(root,0,0,0);root.userData.body=body;
 body.userData.skinBits=[];
 const add=(obj,kind)=>{body.userData.skinBits.push([obj,kind]);return obj;};
 add(cylinder(body,mats.steel,[0,.34,0],.31,.34,.65,24),'metal');
 const bowl=add(cylinder(body,mats.white,[0,.72,0],.39,.32,.18,24),'porcelain');
 add(torus(body,mats.silver,[0,.82,0],.34,.045),'trim');
 add(box(body,mats.steel,[0,.91,-.04],[.3,.11,.26]),'metal');
 add(cylinder(body,mats.white,[0,1.05,-.12],.29,.31,.32,24),'porcelain');
 add(torus(body,mats.silver,[0,1.19,-.12],.27,.035),'trim');
 const dome=add(sphere(body,mats.cyan,[0,1.42,-.1],[.32,.3,.32]),'glass');
 add(torus(body,mats.silver,[0,1.38,-.1],.31,.035,[0,0,0]),'metal');
 add(sphere(body,mats.cyan,[0,1.43,.206],[.075,.075,.035]),'glow');
 const porthole=add(sphere(body,mats.white,[0,1.43,.23],[.035,.035,.025]),'trim');
 // tiny backpack and side thrusters
 add(box(body,mats.dark,[0,.99,-.34],[.34,.4,.2]),'metal');
 for(const s of [-1,1]){add(cylinder(body,mats.steel,[s*.29,.4,0],.07,.1,.25,12,[0,0,s*.15]),'metal');add(sphere(body,mats.orange,[s*.3,.26,0],[.07,.09,.07]),'glow');}
 root.userData.skinBits=body.userData.skinBits;
 applySkinTo(root,'orbital'); return root;
}
function applySkinTo(root,name){const sm=getSkinMaterials(name);for(const [obj,kind] of root.userData.skinBits||[]){obj.material=kind==='porcelain'?mats.white:kind==='metal'?mats.steel:kind==='trim'?sm.trim:kind==='glass'?sm.glass:kind==='glow'?sm.glow:sm.body;}root.userData.skin=name;}
const player=makeAstro();

// Build Titans as articulated miniatures; detachable pieces become rigid-body debris.
function buildTitan(kind){
 const isSpeaker=kind==='speaker',root=group(scene,isSpeaker?5.4:2.35,0,isSpeaker?-.9:0);
 root.rotation.y=-Math.PI/2;
 const parts={};
 const torso=group(root,0,2.17,0);parts.torso=torso;
 box(torso,isSpeaker?mats.speaker:mats.black,[0,0,0],[1.05,1.65,.58]);
 box(torso,isSpeaker?mats.purple:mats.gun,[0,.2,.31],[.77,.67,.1]);
 // chest reactor
 const reactorMat=isSpeaker?mats.purple:mats.cyan;
 cylinder(torso,mats.black,[0,.22,.4],.25,.25,.13,24,[Math.PI/2,0,0]);
 sphere(torso,reactorMat,[0,.22,.48],[.18,.18,.065]);torus(torso,isSpeaker?mats.silver:mats.cyan,[0,.22,.46],.24,.025);
 for(const side of [-1,1]){
   const arm=group(root,side*.76,2.55,0);parts[side<0?'leftArm':'rightArm']=arm;
   sphere(arm,mats.black,[0,0,0],[.2,.24,.23]);box(arm,isSpeaker?mats.speaker:mats.black,[0,-.48,0],[.32,.82,.38]);
   sphere(arm,mats.gun,[0,-.95,.04],[.2,.2,.21]);box(arm,mats.black,[0,-1.18,.08],[.27,.32,.3]);
   // articulated elbow accent
   torus(arm,mats.steel,[0,-.49,.2],.14,.025,[Math.PI/2,0,0]);
   const leg=group(root,side*.3,.92,0);parts[side<0?'leftLeg':'rightLeg']=leg;
   box(leg,mats.black,[0,-.38,0],[.39,.85,.44]);sphere(leg,mats.gun,[0,-.79,.03],[.22,.22,.23]);
   box(leg,mats.black,[0,-1.03,.12],[.48,.22,.67]);
 }
 const neck=cylinder(root,mats.steel,[0,3.15,0],.22,.28,.35,16);parts.neck=neck;
 const head=group(root,0,3.75,0);parts.head=head;
 if(!isSpeaker){
   box(head,mats.dark,[0,0,0],[.83,.94,.69]);
   box(head,mats.steel,[0,-.07,.37],[.73,.62,.09]);
   // camera glass lens, concentric rim
   cylinder(head,mats.black,[0,-.07,.48],.245,.245,.17,28,[Math.PI/2,0,0]);
   cylinder(head,mats.silver,[0,-.07,.585],.192,.192,.08,28,[Math.PI/2,0,0]);
   cylinder(head,mats.red,[0,-.07,.638],.145,.145,.035,28,[Math.PI/2,0,0]);
   sphere(head,mats.white,[0,-.07,.66],[.045,.045,.018]);
   for(const x of [-.29,.29]){box(head,mats.black,[x,.33,0],[.13,.23,.62]);sphere(head,mats.red,[x,.34,.31],[.055,.07,.035]);}
   // twin oversized back cannons, visually mounted behind shoulders
   for(const x of [-.52,.52]){
     const cannon=group(root,x,3.25,-.37);cannon.rotation.x=-.08;
     box(cannon,mats.gun,[0,.12,0],[.34,.42,.48]);cylinder(cannon,mats.black,[0,.5,-.16],.19,.24,1.02,16);
     cylinder(cannon,mats.steel,[0,.97,-.16],.2,.19,.17,16);
     cylinder(cannon,mats.red,[0,1.07,-.16],.125,.15,.055,16);
     box(cannon,mats.black,[0,-.23,.04],[.25,.25,.32]);
   }
 }else{
   // Stacked speaker towers and speaker cones for a silhouette switch
   box(head,mats.speaker,[0,0,0],[1.05,1.05,.62]);
   for(const x of [-.31,.31]){
     cylinder(head,mats.black,[x,.02,.38],.27,.27,.17,24,[Math.PI/2,0,0]);
     cylinder(head,mats.silver,[x,.02,.49],.21,.21,.08,24,[Math.PI/2,0,0]);
     cylinder(head,mats.purple,[x,.02,.545],.16,.16,.05,24,[Math.PI/2,0,0]);
     sphere(head,mats.black,[x,.02,.58],[.075,.075,.025]);
   }
   for(const x of [-.57,.57]){box(head,mats.speaker,[x,.14,0],[.13,.8,.8]);torus(head,mats.purple,[x,.17,.39],.11,.025,[Math.PI/2,0,0]);}
   for(const s of [-1,1]){const stack=group(root,s*.47,4.48,-.04);for(let j=0;j<2;j++){box(stack,mats.black,[0,j*.42,0],[.28,.3,.27]);cylinder(stack,mats.purple,[0,j*.42,.16],.1,.1,.05,16,[Math.PI/2,0,0]);}}
 }
 // bright shoulder armor, collar and waist plate
 for(const s of [-1,1]){sphere(root,isSpeaker?mats.purple:mats.steel,[s*.76,2.57,0],[.29,.27,.32]);}
 box(root,mats.steel,[0,1.32,.05],[.82,.24,.61]);
 root.userData={kind,parts,torso,head,health:100,active:true,phase:0};
 root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
 return root;
}
let cameraTitan=buildTitan('camera');
const debris=[];const effects=[];const projectiles=[];
const clock=new THREE.Clock();
let gamePhase='intro',activeTarget=cameraTitan,selectedSkin='orbital',actionStarted=false,playerJump=0,playerVelocityY=0,launch=null,toastTimer=0,soundOn=true;
const keys={};
const ui={panel:document.querySelector('#attackPanel'),objective:document.querySelector('#objective'),targetName:document.querySelector('#targetName'),healthFill:document.querySelector('#healthFill'),targetStatus:document.querySelector('#targetStatus'),toast:document.querySelector('#toast'),loading:document.querySelector('#loading'),cameraLabel:document.querySelector('#cameraLabel'),speakerLabel:document.querySelector('#speakerLabel'),skinName:document.querySelector('#skinName')};
function toast(text){ui.toast.textContent=text;ui.toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>ui.toast.classList.remove('show'),2300);}
function setHealth(value){ui.healthFill.style.width=`${Math.max(0,value)}%`;}
function setObjective(kicker,title,small){document.querySelector('.objective-kicker').textContent=kicker;document.querySelector('.objective strong').textContent=title;document.querySelector('.objective small').textContent=small;}
function addDebris(mesh,velocity,spin){
 scene.attach(mesh);mesh.userData.velocity=velocity.clone();mesh.userData.spin=spin.clone();mesh.userData.life=10;mesh.userData.bounce=.28;debris.push(mesh);return mesh;
}
function detachPart(titan,key,power=1){
 const piece=titan.userData.parts[key];if(!piece||!piece.parent)return;
 piece.updateMatrixWorld(true);scene.attach(piece);
 const center=new THREE.Vector3();piece.getWorldPosition(center);
 const direction=new THREE.Vector3(center.x-titan.position.x,.6,center.z-titan.position.z).normalize();
 addDebris(piece,direction.multiplyScalar(3.1*power).add(new THREE.Vector3((Math.random()-.5)*1.3,2.6*power,(Math.random()-.5)*1.4)),new THREE.Vector3((Math.random()-.5)*7,(Math.random()-.5)*7,(Math.random()-.5)*7));
 piece.userData.detached=true;delete titan.userData.parts[key];
}
function burst(position,color=0x55edf0,power=1){
 const flash=new THREE.Mesh(new THREE.SphereGeometry(.22,16,12),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.92}));flash.position.copy(position);scene.add(flash);effects.push({mesh:flash,age:0,duration:.48,kind:'flash',scale:power*5});
 const light=new THREE.PointLight(color,70*power,8*power);light.position.copy(position);scene.add(light);effects.push({mesh:light,age:0,duration:.42,kind:'light'});
 for(let i=0;i<30*power;i++){
  const p=new THREE.Mesh(new THREE.IcosahedronGeometry(.035+Math.random()*.045,0),i%4===0?mats.orange:mat(color,.3,.2,color,1.4));p.position.copy(position);scene.add(p);
  const v=new THREE.Vector3((Math.random()-.5)*7,Math.random()*6,(Math.random()-.5)*6);effects.push({mesh:p,age:0,duration:.8+Math.random()*.7,kind:'spark',velocity:v});
 }
}
function beam(from,to,color=0x6cf9ff){
 const delta=to.clone().sub(from);const geometry=new THREE.CylinderGeometry(.035,.035,delta.length(),8);const material=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.95});const mesh=new THREE.Mesh(geometry,material);mesh.position.copy(from).add(to).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());scene.add(mesh);effects.push({mesh,age:0,duration:.3,kind:'beam'});
}
function impactAttack(type,titan,first){
 const center=new THREE.Vector3();titan.userData.torso.getWorldPosition(center);center.y+=.25;
 if(type==='laser'){
  const from=player.position.clone();from.y+=1.35;const aim=center.clone();aim.y+=.35;beam(from,aim,first?0x7efff4:0xc583ff);burst(aim,first?0x56fff1:0xaa70ff,1.1);
 }else if(type==='head'){
  const headPos=new THREE.Vector3();titan.userData.head.getWorldPosition(headPos);headPos.z+=.5;burst(headPos,first?0xff795a:0xb46cff,1.35);
 }else{const core=center.clone();core.z+=.52;burst(core,first?0x6bfff0:0xb76bff,1.45);}
 if(first){
   if(type==='head'){detachPart(titan,'head',1.25);detachPart(titan,'neck',.75);}
   else if(type==='core'){detachPart(titan,'leftArm',1.15);detachPart(titan,'rightLeg',1.1);}
   else{detachPart(titan,'leftArm',.95);detachPart(titan,'leftLeg',.95);}
   // Break an extra armor plate and stagger the black titan.
   detachPart(titan,type==='head'?'rightArm':'leftLeg',.78);titan.userData.active=false;
 }else{
   if(type==='head'){detachPart(titan,'head',1.55);detachPart(titan,'leftArm',1.15);detachPart(titan,'rightArm',1.15);}
   else if(type==='core'){detachPart(titan,'torso',1.35);detachPart(titan,'leftLeg',1.1);detachPart(titan,'rightLeg',1.1);}
   else{detachPart(titan,'leftArm',1.15);detachPart(titan,'rightLeg',1.2);detachPart(titan,'torso',1.1);}
   titan.userData.active=false;
 }
 titan.userData.health=0;setHealth(0);ui.targetStatus.textContent='КРИТИЧЕСКИЙ УРОН';
}
function launchAstro(type){
 if(gamePhase!=='intro'&&gamePhase!=='speaker-ready')return;
 const first=gamePhase==='intro';gamePhase=first?'camera-attack':'speaker-attack';actionStarted=true;ui.panel.classList.add('hidden');shell.classList.add('combat');
 const label=type==='core'?'АСТРО В ЯДРО':type==='head'?'ТАРАН ПО ГОЛОВЕ':'ЛАЗЕРНЫЙ УДАР';toast(label);
 const target=first?cameraTitan:activeTarget;
 launch={type,target,first,start:player.position.clone(),time:0,duration:type==='laser'?.82:1.18};
 if(type==='laser')player.userData.laserCharge=true;
}
document.querySelectorAll('.attack-card').forEach(card=>card.addEventListener('click',()=>launchAstro(card.dataset.attack)));
document.querySelectorAll('.skin-chip').forEach(chip=>chip.addEventListener('click',()=>{
 selectedSkin=chip.dataset.skin;applySkinTo(player,selectedSkin);ui.skinName.textContent=selectedSkin.toUpperCase();
 document.querySelectorAll('.skin-chip').forEach(c=>c.classList.toggle('selected',c===chip));toast(`СКИН ${selectedSkin.toUpperCase()} ЭКИПИРОВАН`);
}));
window.addEventListener('keydown',e=>{keys[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.repeat)return;if(e.code==='Space')jump();if(e.code==='KeyQ')launchAstro('core');if(e.code==='KeyE')launchAstro('head');if(e.code==='KeyR')launchAstro('laser');});
window.addEventListener('keyup',e=>keys[e.code]=false);
function jump(){if(playerJump<.02&&gamePhase==='intro')playerVelocityY=5.2;}
document.querySelector('#jumpBtn').addEventListener('click',jump);
document.querySelectorAll('[data-move]').forEach(b=>{const code={forward:'KeyW',back:'KeyS',left:'KeyA',right:'KeyD'}[b.dataset.move];b.addEventListener('pointerdown',e=>{e.preventDefault();keys[code]=true;});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>keys[code]=false));});
document.querySelector('#soundBtn').addEventListener('click',e=>{soundOn=!soundOn;e.currentTarget.style.opacity=soundOn?'1':'.45';toast(soundOn?'ЗВУК ВКЛЮЧЁН':'ЗВУК ВЫКЛЮЧЕН');});

function beginSpeakerArrival(){
 gamePhase='speaker-arrival';cameraTitan.position.x=4.8;cameraTitan.rotation.y=Math.PI/2; // left in the background, facing the newcomer
 const speaker=buildTitan('speaker');speaker.position.x=6.3;speaker.position.z=-.5;speaker.rotation.y=-Math.PI/2;activeTarget=speaker;
 speaker.userData.arrival=true;ui.targetName.textContent='УЛУЧШЕННЫЙ СПИКЕР ТИТАН';ui.targetStatus.textContent='ПРИБЫВАЕТ';setHealth(100);
 ui.cameraLabel.classList.add('hidden');ui.speakerLabel.classList.remove('hidden');setObjective('НОВЫЙ СОПЕРНИК','СПИКЕР НА СЦЕНЕ','Он уже что-то говорит…');
 toast('ВНИМАНИЕ: СПИКЕР ТИТАН ВХОДИТ В АРЕНУ');
}
function finishFirstAttack(){
 gamePhase='speaker-arrival';cameraTitan.position.x=4.8;cameraTitan.rotation.y=Math.PI/2;player.position.set(-3.35,0,.45);player.rotation.y=Math.PI/2;beginSpeakerArrival();
}
function finishPlayerAttack(first){
 player.position.set(-3.35,0,.45);player.rotation.y=Math.PI/2;player.userData.laserCharge=false;
 if(first){finishFirstAttack();}
 else{
  gamePhase='victory';ui.targetStatus.textContent='ПОБЕЖДЁН';setObjective('МИССИЯ ВЫПОЛНЕНА','АРЕНА ТВОЯ','Нажми любую атаку для реванша');toast('ТИТАНЫ ОТСТУПИЛИ. КРАСИВО!');
  ui.panel.classList.remove('hidden');document.querySelector('.panel-kicker').textContent='ПОСЛЕДНИЙ ШАНС';document.querySelector('.panel-top h2').textContent='ЕЩЁ ОДИН РАУНД?';
 }
}
function restartRound(){
 if(gamePhase!=='victory')return;
 scene.remove(activeTarget);activeTarget=buildTitan('camera');cameraTitan=activeTarget;cameraTitan.position.x=2.35;cameraTitan.rotation.y=-Math.PI/2;
 // Keep old wreckage tumbling in the background; reset only the mission UI.
 ui.targetName.textContent='КАМЕРМЕН ТИТАН 3.0';ui.targetStatus.textContent='АКТИВЕН';ui.cameraLabel.classList.remove('hidden');ui.speakerLabel.classList.add('hidden');setHealth(100);setObjective('ТВОЙ ХОД','ВЫБЕРИ АТАКУ','Подкрадись или сразу в бой');
 document.querySelector('.panel-kicker').textContent='АРСЕНАЛ АСТРО';document.querySelector('.panel-top h2').textContent='КАК АТАКУЕМ?';gamePhase='intro';ui.panel.classList.remove('hidden');toast('НОВАЯ ВОЛНА');
}
// Attack cards after victory start a fresh run.
document.querySelectorAll('.attack-card').forEach(card=>card.addEventListener('click',()=>{if(gamePhase==='victory')restartRound();}));

const clockStart=performance.now();
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04),t=(performance.now()-clockStart)*.001;
 // Walk the little astronaut around the arena while the titans loom overhead.
 if(gamePhase==='intro'){
  let dx=0,dz=0;if(keys.KeyW||keys.ArrowUp)dz-=1;if(keys.KeyS||keys.ArrowDown)dz+=1;if(keys.KeyA||keys.ArrowLeft)dx-=1;if(keys.KeyD||keys.ArrowRight)dx+=1;
  const len=Math.hypot(dx,dz);if(len){dx/=len;dz/=len;player.position.x+=dx*dt*2.2;player.position.z+=dz*dt*2.2;player.rotation.y=Math.atan2(dx,dz);}
  player.position.x=THREE.MathUtils.clamp(player.position.x,-4.4,-2.35);player.position.z=THREE.MathUtils.clamp(player.position.z,-2.6,2.4);
  playerVelocityY-=dt*12;playerJump=Math.max(0,playerJump+playerVelocityY*dt);if(playerJump===0)playerVelocityY=0;
  player.position.y=playerJump;
  player.userData.body.position.y=Math.sin(t*7)*.025+(len?.035:0);
  player.userData.body.rotation.z=len?Math.sin(t*12)*.045:Math.sin(t*1.7)*.025;
 }else if(gamePhase==='speaker-ready'||gamePhase==='camera-attack'||gamePhase==='speaker-attack'){
  player.userData.body.position.y=Math.sin(t*2.7)*.025;player.userData.body.rotation.z=Math.sin(t*1.5)*.02;
 }
 // Launch trajectory, ending in a forceful impact.
 if(launch){
  launch.time+=dt;const p=Math.min(launch.time/launch.duration,1),ease=p*p*(3-2*p);
  const target=launch.target;const destination=new THREE.Vector3(target.position.x-.44,0,target.position.z+.35);
  if(launch.type==='laser'){
   player.position.x=launch.start.x+(destination.x-launch.start.x)*ease*.15;player.position.z=launch.start.z;player.rotation.y=Math.PI/2;
  }else{
   player.position.x=THREE.MathUtils.lerp(launch.start.x,destination.x,ease);player.position.z=THREE.MathUtils.lerp(launch.start.z,destination.z,ease);
   player.position.y=Math.sin(p*Math.PI)*1.7;player.rotation.y=Math.PI/2;player.rotation.z=(launch.type==='head'?-.15:.35)*Math.sin(p*Math.PI);
  }
  if(p>=1){const current=launch;launch=null;impactAttack(current.type,current.target,current.first);if(current.first){
    toast('КРИТИЧЕСКИЙ УДАР! КАМЕРМЕН 3.0 СЛОМАН');setObjective('ПОПАДАНИЕ','ТИТАН ПОВРЕЖДЁН','Но это ещё не конец…');
    setTimeout(()=>finishPlayerAttack(true),1150);
   }else{toast('ПОПАДАНИЕ! СПИКЕР ТИТАН ПОВЕРЖЕН');setTimeout(()=>finishPlayerAttack(false),900);}
  }
 }
 // Big Speaker titan strides into the scene, pauses, and makes his entrance.
 if(gamePhase==='speaker-arrival'&&activeTarget.userData.arrival){
  const goal=2.15;activeTarget.position.x=THREE.MathUtils.damp(activeTarget.position.x,goal,1.65,dt);
  activeTarget.position.y=Math.sin(t*3)*.035;
  if(Math.abs(activeTarget.position.x-goal)<.09){activeTarget.position.x=goal;activeTarget.userData.arrival=false;gamePhase='speaker-taunt';activeTarget.userData.tauntAt=t+.8;}
 }
 if(gamePhase==='speaker-taunt'&&t>activeTarget.userData.tauntAt){
  gamePhase='speaker-ready';ui.targetStatus.textContent='АКТИВЕН';setObjective('ОН ТЕБЯ ДРАЗНИТ','ЗАТКНИ ЕГО','Запусти астро в Спикер Титана');ui.panel.classList.remove('hidden');
  document.querySelector('.panel-kicker').textContent='РАУНД 02 // ОТВЕТНЫЙ УДАР';document.querySelector('.panel-top h2').textContent='КТО ТУТ БУЛЛИТ?';
  toast('«ЭЙ, КАМЕРА! ТЫ УЖЕ НА ПЕНСИИ!»');
 }
 // Cinematic idle movement: cannons twitch and titan sways slightly until damaged.
 for(const titan of [cameraTitan,activeTarget])if(titan&&titan.parent&&titan.userData.active){
  if(titan.userData.kind==='camera'){
   titan.rotation.z=Math.sin(t*1.2)*.012;
   titan.userData.parts.head.rotation.y=Math.sin(t*.7)*.035;
  }else if(titan.userData.kind==='speaker'){
   titan.userData.torso.rotation.z=Math.sin(t*1.8)*.012;
   if(gamePhase==='speaker-taunt')titan.userData.torso.rotation.x=Math.sin(t*8)*.035;
  }
 }
 // Physics for detached limbs and armor: gravity, angular momentum, and ground bounce.
 for(let i=debris.length-1;i>=0;i--){const d=debris[i];d.userData.life-=dt;d.userData.velocity.y-=9.8*dt;d.position.addScaledVector(d.userData.velocity,dt);d.rotation.x+=d.userData.spin.x*dt;d.rotation.y+=d.userData.spin.y*dt;d.rotation.z+=d.userData.spin.z*dt;
  if(d.position.y<.16){d.position.y=.16;d.userData.velocity.y=Math.abs(d.userData.velocity.y)*d.userData.bounce;d.userData.velocity.x*=.76;d.userData.velocity.z*=.76;d.userData.spin.multiplyScalar(.78);if(d.userData.velocity.y<.55)d.userData.velocity.y=0;}
  if(d.userData.life<1){d.traverse(o=>{if(o.material&&o.material!==mats.black&&o.material!==mats.gun&&o.material!==mats.steel&&o.material!==mats.speaker){o.material.transparent=true;o.material.opacity=Math.max(0,d.userData.life);}});}
  if(d.userData.life<=0){scene.remove(d);debris.splice(i,1);}
 }
 for(let i=effects.length-1;i>=0;i--){const e=effects[i];e.age+=dt;const p=e.age/e.duration;
  if(e.kind==='flash'){e.mesh.scale.setScalar(1+p*e.scale);e.mesh.material.opacity=Math.max(0,1-p);}
  if(e.kind==='light')e.mesh.intensity=Math.max(0,70*(1-p));
  if(e.kind==='spark'){e.velocity.y-=7*dt;e.mesh.position.addScaledVector(e.velocity,dt);e.mesh.scale.multiplyScalar(Math.max(.1,1-dt*1.4));}
  if(e.kind==='beam'){e.mesh.material.opacity=Math.max(0,1-p);e.mesh.scale.x=e.mesh.scale.z=Math.max(.1,1-p);}
  if(p>=1){scene.remove(e.mesh);if(e.mesh.material&&e.kind!=='light')e.mesh.material.dispose();effects.splice(i,1);}
 }
 // Slight cinematic camera drift and target follow; keep the HUD composition clear.
 const wantedX=gamePhase==='speaker-arrival'||gamePhase==='speaker-ready'||gamePhase==='speaker-attack'||gamePhase==='speaker-taunt'?0.75:0;
 camera.position.x=THREE.MathUtils.damp(camera.position.x,wantedX,.45,dt);camera.position.y=5.2+Math.sin(t*.25)*.035;camera.lookAt(wantedX*.35,2.2,0);
 renderer.render(scene,camera);
}
animate();
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));});
setTimeout(()=>ui.loading.classList.add('done'),650);
setTimeout(()=>ui.loading.remove(),1400);
