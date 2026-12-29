import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
const V=(x,y)=>new THREE.Vector2(x,y), PI=Math.PI;

export function startRoom(root,hint,onSelect,stateRef){
 let accent=new THREE.Color(localStorage.getItem('atelier-color')||'#2ed3dd');
 const scene=new THREE.Scene(); scene.background=new THREE.Color('#06080b');
 const cam=new THREE.PerspectiveCamera(65,1,.1,40); cam.rotation.order='YXZ'; cam.position.set(0,1.6,3);
 const ren=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
 root.appendChild(ren.domElement);
 ren.domElement.style.cssText='width:100%;height:100%;display:block;touch-action:none';
 ren.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
 ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
 ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.08;
 const composer=new EffectComposer(ren);
 composer.addPass(new RenderPass(scene,cam));
 const bloom=new UnrealBloomPass(new THREE.Vector2(800,600),.78,.72,.76);
 composer.addPass(bloom);
 composer.addPass(new OutputPass());

 // pixel textures
 const canvas=(w,h,draw,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h,0);const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);return {t,redraw:n=>{draw(g,w,h,n);t.needsUpdate=true}}};
 const noise=(base,rx,ry,lines=0)=>canvas(64,64,g=>{g.fillStyle=base;g.fillRect(0,0,64,64);for(let i=0;i<700;i++){g.fillStyle=i%2?'#ffffff12':'#00000030';g.fillRect(Math.random()*64|0,Math.random()*64|0,lines?14:2,lines?1:2)}},rx,ry).t;
 const M=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.8,...o});
 const concrete=M('#fff',{map:noise('#3a3e44',4,2)}), floor=new THREE.MeshPhysicalMaterial({color:'#fff',map:noise('#4a362a',5,5,1),roughness:.24,metalness:.16,clearcoat:.92,clearcoatRoughness:.2}),
  wood=M('#fff',{map:noise('#6d4a33',2,1,1),roughness:.5}), fabric=M('#fff',{map:noise('#2b3442',3,3)}), cushion=M('#fff',{map:noise('#39465a',2,2)}),
  black=M('#0d1015',{roughness:.45}), metal=M('#8a929c',{metalness:.7,roughness:.35}), white=M('#d8d5cc'), leaf=M('#3f7048'), skin=M('#b98768'),
  glow=M('#111',{emissive:accent,emissiveIntensity:1.8}), red=M('#300',{emissive:'#ff2a20',emissiveIntensity:2}),
  warm=M('#ffd48a',{emissive:'#ffb347',emissiveIntensity:1.3,side:THREE.DoubleSide});

 const add=(geo,mat,x,y,z,p=scene)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
 const box=(w,h,d,mat,x,y,z,p,r=.04)=>add(new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.1,h/2.1,d/2.1)),mat,x,y,z,p);
 const cyl=(r1,r2,h,mat,x,y,z,p)=>add(new THREE.CylinderGeometry(r1,r2,h,20),mat,x,y,z,p);
 const ball=(r,mat,x,y,z,p)=>add(new THREE.SphereGeometry(r,16,12),mat,x,y,z,p);
 const tube=(pts,r,mat,p)=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a=>new THREE.Vector3(...a))),40,r,8),mat,0,0,0,p);
 const group=(x,y,z,ry=0,panel)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.userData.panel=panel;scene.add(g);return g};
 const screen=(w,h,tex,x,y,z,p)=>add(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex}),x,y,z,p);
 const tinted=[];
 const light=(color,i,dist,x,y,z)=>{const l=new THREE.PointLight(color||accent,i,dist,1.6);l.position.set(x,y,z);scene.add(l);if(!color)tinted.push(l);return l};

 // shell: 9 x 7 m (63 m2), underground
 box(9,.2,7,floor,0,-.1,0); box(9,.2,7,black,0,3.2,0);
 box(9,3.2,.2,concrete,0,1.6,-3.6); box(9,3.2,.2,concrete,0,1.6,3.6); box(.2,3.2,7,concrete,-4.6,1.6,0); box(.2,3.2,7,concrete,4.6,1.6,0);
 for(const z of [-2,0,2]) box(9,.16,.2,wood,0,3.05,z);
 for(const x of [-3.2,3.3]){const p=cyl(.1,.1,7,metal,x,2.9,0);p.rotation.x=PI/2}
 for(const [w,d,x,z] of [[8.9,.04,0,-3.47],[.04,6.9,-4.47,0],[.04,6.9,4.47,0]]){box(w,.03,d,glow,x,.05,z);box(w,.03,d,glow,x,2.96,z)}
 // foam wedges
 const foam=new THREE.InstancedMesh(new THREE.ConeGeometry(.13,.1,4),M('#20242c'),160),d=new THREE.Object3D();let n=0;
 for(const side of [-1,1])for(let i=0;i<12;i++)for(let j=0;j<5;j++){d.position.set(side*4.45,1.85+j*.19,(side<0?1.1:-3.1)+i*.19);d.rotation.set(0,PI/4,side*PI/2,'ZXY');d.updateMatrix();foam.setMatrixAt(n++,d.matrix)}
 foam.count=n;scene.add(foam);
 for(const x of [-4.25,4.25]) cyl(.28,.28,3,fabric,x,1.5,-3.25);

 // vocal booth + sign
 const booth=group(0,0,-3.42);
 for(const x of [-1.25,0,1.25]) box(.09,2.3,.14,wood,x,1.15,.04,booth);
 box(2.6,.1,.16,wood,0,2.33,.04,booth);
 add(new THREE.PlaneGeometry(2.45,2.25),M('#0b1822',{roughness:.1,metalness:.5}),0,1.15,-.02,booth);
 cyl(.18,.2,.04,black,.55,.02,.25,booth); cyl(.015,.015,1.45,metal,.55,.74,.25,booth);
 add(new THREE.CapsuleGeometry(.07,.13,4,12),metal,.55,1.55,.25,booth);
 const pop=add(new THREE.TorusGeometry(.11,.012,8,24),black,.55,1.55,.4,booth);
 const sign=canvas(128,32,g=>{g.clearRect(0,0,128,32);g.fillStyle='#fff';g.font='bold 24px monospace';g.textAlign='center';g.fillText('ATELIER',64,24)});
 const signMat=new THREE.MeshBasicMaterial({map:sign.t,transparent:true,color:accent});
 add(new THREE.PlaneGeometry(2,.5),signMat,0,2.7,.1,booth);

 // calendar with its own lamp
 const cal=group(-2.25,1.7,-3.44,0,'calendar');
 box(1.15,1.2,.08,wood,0,0,0,cal);
 const now=new Date();
 const calTex=canvas(128,128,g=>{g.fillStyle='#eee9da';g.fillRect(0,0,128,128);g.fillStyle='#14171c';g.fillRect(0,0,128,30);g.fillStyle='#fff';g.font='bold 15px monospace';g.textAlign='center';g.fillText('BOOK '+now.toLocaleString('en',{month:'short'}).toUpperCase(),64,21);const first=new Date(now.getFullYear(),now.getMonth(),1).getDay(),len=new Date(now.getFullYear(),now.getMonth()+1,0).getDate();for(let i=0;i<len;i++){const c=(i+first)%7,r=(i+first)/7|0;g.fillStyle=i+1===now.getDate()?'#d8342c':'#59606b';g.fillRect(8+c*16,38+r*14,13,11)}});
 screen(1.03,1.08,calTex.t,0,0,.05,cal);
 box(.6,.06,.16,black,0,.75,.12,cal); box(.5,.02,.1,white,0,.71,.14,cal); light('#fff4e0',2,2,-2.25,2.35,-3.1);

 // lounge: sofa, rug, table, lamp, TV
 const sofa=group(-3.95,0,0,PI/2);
 box(2.5,.34,.95,fabric,0,.27,0,sofa,.12); box(2.5,.7,.25,fabric,0,.72,-.36,sofa,.12);
 for(const x of [-1.27,1.27]) box(.25,.55,.95,fabric,x,.5,0,sofa,.12);
 for(const x of [-.76,0,.76]){box(.74,.18,.68,cushion,x,.52,.1,sofa,.09);box(.7,.45,.2,cushion,x,.82,-.18,sofa,.1).rotation.x=-.18}
 box(.42,.4,.14,white,-.9,.8,.02,sofa,.07).rotation.z=.3;
 const rug=canvas(64,48,g=>{for(let i=0;i<6;i++){g.fillStyle=i%2?'#c9b8948c':'#56232a';g.fillRect(i*4,i*4,64-i*8,48-i*8)}g.fillStyle='#c9b894';for(let x=14;x<52;x+=8){g.fillRect(x,22,4,4);g.fillRect(x+1,19,2,10)}});
 const r=add(new THREE.PlaneGeometry(2.8,2.1),M('#aaa',{map:rug.t}),-2.7,.006,0);r.rotation.set(-PI/2,0,PI/2);
 const table=group(-2.6,0,0);
 box(.7,.08,1.2,wood,0,.4,0,table);for(const x of [-.27,.27])for(const z of [-.5,.5])cyl(.035,.025,.38,black,x,.19,z,table);
 for(const z of [-.3,.35]){cyl(.06,.05,.12,white,.1,.5,z,table);add(new THREE.TorusGeometry(.04,.01,6,12),white,.17,.5,z,table)}
 for(let i=0;i<3;i++) box(.3,.015,.38,i%2?white:fabric,-.1,.45+i*.016,0,table).rotation.y=i*.2;
 cyl(.02,.02,1.5,metal,-4.1,.75,1.7); cyl(.2,.2,.04,black,-4.1,.02,1.7); cyl(.16,.28,.35,warm,-4.1,1.6,1.7); light('#ffb95e',5,4,-3.9,1.6,1.7);
 const tv=group(-4.42,1.9,0,PI/2,'tv');
 box(1.8,1.08,.1,black,0,0,0,tv);
 const tvTex=canvas(96,56,(g,w,h,t)=>{g.fillStyle='#0a0d14';g.fillRect(0,0,w,h);g.fillStyle='#'+accent.getHexString();for(let i=0;i<24;i++){const a=4+Math.abs(Math.sin(t*2+i*.7))*22;g.fillRect(i*4,44-a,3,a)}g.fillStyle='#fff';g.font='9px monospace';g.fillText('NOW PLAYING',4,10)});
 screen(1.68,.96,tvTex.t,0,0,.06,tv);

 // desk
 const desk=group(2.85,0,-2.95);
 box(2.5,.09,.85,wood,0,.78,0,desk);for(const x of [-1.05,1.05])box(.4,.73,.75,black,x,.37,0,desk,.08);
 box(2.3,.08,.3,wood,0,1,-.25,desk);
 const daw=canvas(96,56,(g,w,h,t)=>{g.fillStyle='#10151e';g.fillRect(0,0,w,h);for(let i=0;i<6;i++){g.fillStyle='#'+accent.clone().multiplyScalar(.45+i*.11).getHexString();g.fillRect(14+i*5%20,4+i*8,40+i*13%35,6);g.fillStyle='#444c5a';g.fillRect(2,4+i*8,10,6)}g.fillStyle='#fff';g.fillRect(14+(t*9)%80,0,1,h)});
 for(const x of [-.43,.43]){const m=group(2.85+x,1.42,-3.18,-x*.35,'computer');box(.82,.52,.05,black,0,0,0,m);screen(.77,.46,daw.t,0,0,.03,m);cyl(.025,.025,.2,metal,0,-.3,-.03,m);box(.3,.025,.2,metal,0,-.39,0,m)}
 box(.95,.035,.24,black,-.05,.84,.02,desk); for(let i=0;i<22;i++){box(.038,.02,.17,white,-.47+i*.04,.865,.03,desk,.005);if(i%7!==2&&i%7!==6)box(.022,.025,.1,black,-.45+i*.04,.877,-.01,desk,.005)}
 box(.45,.025,.16,black,-.1,.84,.29,desk); ball(.055,black,.3,.84,.29,desk).scale.set(1,.55,1.4);
 box(.34,.11,.24,metal,.66,.88,.05,desk); for(let i=0;i<3;i++){const k=cyl(.025,.025,.03,black,.56+i*.09,.89,.18,desk);k.rotation.x=PI/2}
 const hp=add(new THREE.TorusGeometry(.12,.022,8,24,PI),black,-.8,.95,.15,desk); for(const x of [-.92,-.68]) cyl(.06,.06,.06,cushion,x,.93,.15,desk).rotation.z=PI/2;
 tube([[3.5,.8,-3.3],[3.7,.3,-3.4],[3.4,.03,-3.1],[4.2,.03,-2.4]],.012,black);

 // speakers: two stacked pairs, flared cones
 const driver=(g,y,r)=>{const c=add(new THREE.LatheGeometry([V(0,0),V(r*.3,.004),V(r*.75,.03),V(r,.06)],24),M('#2a2f37',{side:THREE.DoubleSide}),0,y,.19,g);c.rotation.x=PI/2;add(new THREE.TorusGeometry(r,.016,8,28),black,0,y,.25,g);ball(r*.3,metal,0,y,.19,g).scale.z=.5};
 for(const x of [1.6,4.1]){cyl(.04,.04,.9,metal,x,.45,-2.85);cyl(.22,.22,.04,black,x,.02,-2.85);
  for(const y of [1.15,1.75]){const s=group(x,y,-2.9,x<2.8?.25:-.25,'speakers');box(.42,.58,.36,black,0,0,0,s,.07);box(.37,.53,.03,cushion,0,0,.18,s,.015);driver(s,-.09,.13);driver(s,.17,.055);ball(.012,glow,.13,.23,.21,s)}}

 // chair + producer
 const chair=group(2.85,0,-2.1);
 box(.55,.11,.55,fabric,0,.52,0,chair,.06);box(.52,.66,.1,fabric,0,.95,.28,chair,.05);cyl(.03,.03,.4,metal,0,.27,0,chair);
 for(let i=0;i<5;i++){const a=i*PI*.4;tube([[0,.12,0],[Math.sin(a)*.32,.06,Math.cos(a)*.32]],.025,black,chair);ball(.04,black,Math.sin(a)*.32,.04,Math.cos(a)*.32,chair)}
 const me=new THREE.Group();chair.add(me);
 add(new THREE.CapsuleGeometry(.2,.35,6,14),black,0,.92,.02,me);const head=ball(.15,skin,0,1.42,-.02,me);ball(.155,black,0,1.47,.01,me);
 for(const x of [-.2,.2]) tube([[x,1.08,0],[x*1.3,.86,-.2],[x*.6,.88,-.55]],.055,black,me);

 // rack with clipping lights
 const rack=group(4.1,0,-1.2,-PI/2);const leds=[];
 box(.65,1.3,.55,black,0,.65,0,rack,.06);
 for(let i=0;i<5;i++){box(.57,.18,.03,i%2?metal:cushion,0,.22+i*.22,.28,rack,.01);for(let j=0;j<3;j++)cyl(.028,.028,.04,white,-.18+j*.1,.22+i*.22,.31,rack).rotation.x=PI/2;leds.push(ball(.016,red,.2,.22+i*.22,.31,rack))}

 // vinyl shelf, records, guitar, art, door, plants
 const shelf=group(4.25,0,.6,-PI/2,'speakers');
 box(1.6,.06,.4,wood,0,.1,0,shelf);box(1.6,.06,.4,wood,0,.65,0,shelf);for(const x of [-.78,0,.78])box(.05,.6,.4,wood,x,.37,0,shelf);
 for(let i=0;i<28;i++)box(.035,.38+(i%3)*.02,.34,[fabric,white,black,wood,cushion][i%5],-.72+i*.052+(i>13?.04:0),.34,0,shelf,.006);
 box(.55,.1,.38,black,-.3,.73,0,shelf);cyl(.15,.15,.02,metal,-.35,.8,0,shelf);const disc=cyl(.14,.14,.015,black,-.35,.82,0,shelf);box(.05,.017,.02,white,.07,0,0,disc,.004);
 for(let i=0;i<3;i++){const rec=cyl(.23,.23,.02,black,4.48,2.1,.05+i*.55);rec.rotation.z=PI/2;cyl(.07,.07,.025,i===1?white:metal,4.47,2.1,.05+i*.55).rotation.z=PI/2}
 const gt=group(4.4,1.3,2.3,-PI/2);for(const [rr,y] of [[.22,-.2],[.16,.08]]){const b=cyl(rr,rr,.08,wood,0,y,0,gt);b.rotation.x=PI/2}box(.07,.75,.04,black,0,.5,.03,gt);box(.12,.18,.04,wood,0,.95,.03,gt);cyl(.055,.055,.01,black,0,-.1,.05,gt).rotation.x=PI/2;
 const art=group(-3.6,2,-3.45,0,'posters');box(.8,1,.06,black,0,0,0,art);
 screen(.7,.9,canvas(32,40,g=>{g.fillStyle='#e6e0cf';g.fillRect(0,0,32,40);g.fillStyle='#14171c';g.beginPath();g.arc(16,16,10,0,7);g.fill();g.fillRect(5,31,22,3)}).t,0,0,.04,art);
 const door=group(-1.6,0,3.46,PI,'door');box(1.1,2.3,.08,wood,0,1.15,0,door);ball(.05,metal,.4,1.1,.08,door);box(.5,.14,.04,glow,0,2.5,.02,door);
 const plants=[];for(const [x,z] of [[-3.9,-2.6],[-1.65,-3.1],[3.9,2.9]]){cyl(.2,.14,.35,white,x,.18,z);const g=group(x,.35,z);for(let i=0;i<12;i++){const a=i*2.4,h=.25+(i%5)*.12;tube([[0,0,0],[Math.cos(a)*.06,h*.7,Math.sin(a)*.06],[Math.cos(a)*.2,h,Math.sin(a)*.2]],.008,leaf,g);const l=ball(.09,leaf,Math.cos(a)*.22,h,Math.sin(a)*.22,g);l.scale.set(1,.18,.55);l.rotation.y=-a}plants.push(g)}

 // EXTRA SET DRESSING // layered acoustic treatment, hardware and lived-in studio details
 const trim=M('#b58a58',{metalness:.55,roughness:.38}),darkWood=M('#30251f',{roughness:.65}),panelMat=M('#202a35',{roughness:.92}),ledBlue=M('#6acfe5',{emissive:'#2389b5',emissiveIntensity:1.25}),paper=M('#d8d0bc'),rubber=M('#11151a');
 // Floating ceiling acoustic clouds with timber edging and suspension rods.
 for(const [x,z,w,d] of [[-2.1,-.8,1.45,.82],[0,-.8,1.45,.82],[2.1,-.8,1.45,.82],[-1.05,1.15,1.45,.82],[1.05,1.15,1.45,.82]]){
  box(w,.09,d,darkWood,x,2.88,z,scene,.035);box(w-.1,.07,d-.1,panelMat,x,2.82,z,scene,.025);
  for(const xx of [x-w*.38,x+w*.38]){cyl(.012,.012,.22,metal,xx,3.01,z);cyl(.025,.025,.018,trim,xx,2.9,z)}
 }
 // Diffuser blocks and framed fabric panels on the back wall.
 for(const [x,y,w,h] of [[-3.55,2.05,.72,1.05],[-2.65,2.05,.72,1.05],[1.55,2.05,.78,1.05],[2.5,2.05,.78,1.05],[3.45,2.05,.72,1.05]]){
  box(w+.08,h+.08,.075,darkWood,x,y,-3.47);
  box(w,h,.035,panelMat,x,y,-3.415);
  for(let k=0;k<5;k++)box(.035,h-.12,.018,k%2?trim:metal,x-w*.38+k*w*.19,y,-3.386);
  for(const yy of [y-h*.42,y+h*.42])for(const xx of [x-w*.42,x+w*.42])ball(.018,metal,xx,yy,-3.36);
 }
 // Framed acoustic treatment and a small wall-mounted instrument shelf on the right wall.
 for(const z of [-.25,1.05,2.35]){
  box(.08,.92,.82,darkWood,4.48,2.02,z);
  box(.035,.82,.72,panelMat,4.425,2.02,z);
  for(let j=0;j<7;j++)box(.018,.72,.035,j%2?trim:metal,4.398,2.02,z-.29+j*.095);
 }
 // Detailed desk surface: large leather mat, interface controls, monitor stands and cable ports.
 box(1.75,.018,.58,rubber,2.85,.835,-2.91,scene,.015);
 box(.48,.045,.32,black,2.15,.88,-2.82,scene,.025);
 for(let i=0;i<8;i++){
  const x=1.96+(i%4)*.105,z=-2.91+Math.floor(i/4)*.16;
  cyl(.032,.032,.035,metal,x,.923,z);cyl(.014,.014,.038,black,x,.946,z);
  ball(.009,ledBlue,x-.018,.948,z-.012);
 }
 for(const x of [2.28,3.42]){
  box(.12,.018,.08,metal,x,.86,-3.28,scene,.008);
  for(let j=0;j<3;j++)ball(.012,j===1?ledBlue:trim,x-.035+j*.035,.875,-3.28);
 }
 // Studio rack faceplates, rotary knobs and patch points.
 for(let row=0;row<4;row++){
  const y=.32+row*.23;
  box(.58,.17,.025,darkWood,4.1,y,-.905,scene,.012);
  box(.54,.13,.018,black,4.1,y,-.886,scene,.008);
  for(let j=0;j<5;j++){
   const x=3.91+j*.095;
   cyl(.025,.025,.025,metal,x,y,-.866,scene).rotation.x=PI/2;
   ball(.008,j%2?ledBlue:trim,x,y+.035,-.85);
  }
  for(let j=0;j<3;j++)cyl(.012,.012,.02,trim,4.38+j*.045,y,-.86,scene).rotation.x=PI/2;
 }
 // Headphone hook and a second pair of headphones near the desk edge.
 const hook=group(3.82,1.03,-2.42);
 cyl(.018,.018,.18,metal,0,0,0,hook);cyl(.055,.055,.025,black,0,-.1,0,hook);
 const spareHp=add(new THREE.TorusGeometry(.105,.018,8,24,PI),black,.12,-.12,.02,hook);
 for(const x of [.02,.22])box(.075,.12,.045,cushion,x,-.19,.02,hook,.025);
 // Cable runs with visible plugs, kept tight to the desk perimeter.
 tube([[2.35,.8,-3.2],[2.25,.55,-3.28],[2.18,.08,-3.15],[2.5,.025,-2.6],[3.4,.025,-2.35],[4.05,.08,-1.95]],.014,black,scene);
 tube([[3.5,.8,-3.22],[3.7,.48,-3.35],[3.8,.08,-3.32],[3.95,.025,-2.9],[4.15,.025,-2.2]],.01,trim,scene);
 for(const [x,z] of [[2.5,-2.6],[3.95,-2.9]]){cyl(.035,.035,.07,metal,x,.045,z);ball(.018,black,x,.085,z)}
 // Booth interior: absorption tiles, door handle and small status lamp.
 for(const x of [-.98,-.49,0,.49,.98])for(const y of [.48,1.02,1.56,2.08]){
  box(.34,.38,.025,panelMat,x,y,.095,booth,.018);
  box(.025,.3,.012,trim,x-.14,y,.111,booth,.006);
 }
 box(.075,.28,.035,metal,1.12,1.15,.13,booth,.012);
 ball(.035,trim,1.12,1.15,.16,booth);
 box(.16,.09,.04,ledBlue,-1.05,2.42,.12,booth,.012);
 // Sofa stitching, throw pillows and a folded blanket.
 for(const x of [-.78,0,.78]){
  box(.48,.018,.018,trim,x,.625,.36,sofa,.006);
  box(.16,.22,.12,paper,x+.18,.79,-.08,sofa,.035).rotation.z=-.16;
 }
 box(.7,.055,.48,darkWood,-.55,.67,.16,sofa,.045);
 for(let i=0;i<5;i++)box(.08,.012,.42,trim,-.82+i*.13,.704,.16,sofa,.004);
 // Coffee table accessories: coaster, cup, sleeve and a tiny plant.
 cyl(.13,.13,.018,trim,-2.48,.455,-.3,table);
 cyl(.055,.045,.12,white,-2.48,.52,-.3,table);
 cyl(.065,.065,.018,metal,-2.48,.585,-.3,table);
 tube([[-2.38,.54,-.3],[-2.32,.56,-.3],[-2.32,.49,-.3],[-2.39,.49,-.3]],.012,white,scene);
 // Vinyl jackets with printed labels and colored spines.
 for(let i=0;i<7;i++){
  const x=-.68+i*.19;
  box(.145,.3,.018,[paper,fabric,cushion,darkWood][i%4],x,.34,-.185,shelf,.006);
  box(.11,.11,.008,i%2?trim:ledBlue,x,.37,-.172,shelf,.002);
  box(.11,.018,.008,black,x,.22,-.172,shelf,.002);
 }
 // Guitar strings, pickups, bridge and tuning pegs.
 for(let i=0;i<6;i++){
  const x=-.025+i*.01;
  tube([[x,-.32,.075],[x,.78,.075],[x,.99,.075]],.0025,metal,gt);
  cyl(.012,.012,.012,black,x,-.2,.09,gt);
  ball(.014,trim,x,.99,.08,gt);
 }
 box(.12,.035,.018,black,0,-.18,.09,gt,.006);
 box(.09,.025,.018,metal,0,.12,.09,gt,.004);
 // Framed art details, small gallery plaque and a secondary poster.
 const plaque=group(-3.6,1.2,-3.44,0,'posters');
 box(.46,.3,.045,darkWood,0,0,0,plaque);
 box(.4,.24,.012,paper,0,0,.028,plaque);
 box(.3,.018,.008,black,0,.035,.038,plaque,.002);
 box(.22,.012,.008,trim,0,-.025,.038,plaque,.002);
 const poster2=group(-.55,2.05,-3.46,0,'posters');
 box(.58,.82,.06,darkWood,0,0,0,poster2);
 box(.5,.74,.018,paper,0,0,.04,poster2);
 for(let i=0;i<5;i++)box(.32-i*.035,.025,.01,i%2?trim:black,0,.24-i*.1,.055,poster2,.002);
 // Entry door hardware, kick plate and warning light.
 box(.78,.22,.025,metal,0,.16,.065,door,.012);
 box(.12,.12,.035,black,.4,1.1,.1,door,.018);
 ball(.035,trim,.4,1.1,.13,door);
 box(.14,.045,.025,red,0,2.38,.07,door,.008);
 // Plant pot rims, soil and decorative stones.
 for(const [x,z] of [[-3.9,-2.6],[-1.65,-3.1],[3.9,2.9]]){
  cyl(.205,.205,.035,trim,x,.365,z);
  cyl(.155,.155,.018,darkWood,x,.385,z);
  for(let k=0;k<5;k++)ball(.018,k%2?metal:paper,x+Math.sin(k*2.1)*.09,.4,z+Math.cos(k*2.1)*.09);
 }
 // Extra practical lighting: warm desk task lamp and restrained accent strips.
 const taskLamp=group(1.72,0,-2.78);
 cyl(.035,.025,.48,metal,0,.24,0,taskLamp);
 cyl(.16,.12,.08,black,0,.48,0,taskLamp);
 const shade=add(new THREE.ConeGeometry(.18,.16,16,1,true),warm,0,.55,0,taskLamp);shade.rotation.x=PI;
 light('#e7c58d',1.1,1.8,1.72,.62,-2.78);

 // LIGHTING PASS // softer fill, sharper contact shadows and layered practical LEDs
 const amb=new THREE.HemisphereLight('#b9c9df','#17131a',1.05);scene.add(amb);
 const sun=new THREE.DirectionalLight('#d9e5ff',1.05);
 sun.position.set(-2.5,5.8,4.2);sun.castShadow=true;
 sun.shadow.mapSize.set(2048,2048);
 sun.shadow.camera.left=-6;sun.shadow.camera.right=6;sun.shadow.camera.top=5;sun.shadow.camera.bottom=-5;
 sun.shadow.camera.near=.5;sun.shadow.camera.far=18;
 sun.shadow.bias=-.00018;sun.shadow.normalBias=.025;sun.shadow.radius=4;
 sun.target.position.set(0,1,0);scene.add(sun,sun.target);
 light(null,3.8,5.5,0,2.55,-2.55);light(null,3.2,5,2.9,2,-2.35);light(null,2.8,4.5,-3.8,2.5,0);
 // LED tape helper: luminous diffuser plus a subtle reflected glow.
 const ledTape=(parent,x,y,z,w,axis='x',color=accent)=>{
  const mat=new THREE.MeshStandardMaterial({color:0xffffff,emissive:color,emissiveIntensity:2.1,roughness:.28});
  const geo=axis==='x'?new THREE.BoxGeometry(w,.018,.025):new THREE.BoxGeometry(.025,.018,w);
  const strip=add(geo,mat,x,y,z,parent);
  const capMat=new THREE.MeshStandardMaterial({color:color,emissive:color,emissiveIntensity:2.8});
  const count=Math.max(2,Math.floor(w/.16));
  for(let i=0;i<=count;i++){
   const p=i/count-.5;
   if(axis==='x')box(.018,.021,.032,capMat,x+p*w,y,z,parent,.003);
   else box(.032,.021,.018,capMat,x,y,z+p*w,parent,.003);
  }
  return strip;
 };
 // Continuous ceiling perimeter accents and suspended acoustic-cloud edge lights.
 ledTape(scene,0,2.91,-3.38,7.9,'x');ledTape(scene,0,2.91,3.38,7.9,'x');
 ledTape(scene,-4.38,2.91,0,6.45,'z');ledTape(scene,4.38,2.91,0,6.45,'z');
 for(const [x,z,w,d] of [[-2.1,-.8,1.45,.82],[0,-.8,1.45,.82],[2.1,-.8,1.45,.82],[-1.05,1.15,1.45,.82],[1.05,1.15,1.45,.82]]){
  ledTape(scene,x,2.765,z,w-.16,'x');
  ledTape(scene,x,2.765,z,d-.12,'z');
 }
 // Warm under-desk task glow, cool equipment shelf strips and booth status lighting.
 ledTape(scene,2.85,.72,-2.95,1.95,'x',new THREE.Color('#77cde8'));
 ledTape(scene,4.39,.18,-1.2,1.02,'z',new THREE.Color('#42bfe1'));
 ledTape(booth,0,.18,.13,1.9,'x',new THREE.Color('#4abbd5'));
 ledTape(sofa,0,.09,.43,1.8,'x',new THREE.Color('#79b8c8'));
 // Separate low-intensity sources create pools of light instead of washing out the room.
 const spot=(color,intensity,distance,x,y,z,tx,ty,tz)=>{
  const s=new THREE.SpotLight(color,intensity,distance,Math.PI/5,.55,1.5);
  s.position.set(x,y,z);s.target.position.set(tx,ty,tz);s.castShadow=true;
  s.shadow.mapSize.set(1024,1024);s.shadow.bias=-.0002;s.shadow.normalBias=.02;
  scene.add(s,s.target);return s;
 };
 spot('#d8e8ff',34,8,2.5,2.75,-1.65,2.8,.7,-2.8);
 spot('#c8e8ff',24,7,-.5,2.65,-1.9,0,1,-3.1);
 // Colored bounce lights are restrained and remain subordinate to the warm practical lamps.
 light('#36b9df',1.35,3.2,0,2.45,-1.4);
 light('#398fc4',1.05,3,3.7,1.65,-1.5);
 light('#397fbd',.85,3.2,-2.9,1.8,.25);

 // movement, aiming
 const solid=[[-4.6,-3.4,-1.5,1.5],[-3,-2.2,-.65,.65],[1.3,4.5,-3.6,-2.4],[3.7,4.6,-1.6,-.8],[3.9,4.6,-.25,1.45]];
 const free=(x,z)=>Math.abs(x)<4.2&&Math.abs(z)<3.2&&!solid.some(([a,b,c,e])=>x>a-.2&&x<b+.2&&z>c-.2&&z<e+.2);
 const keys={},ray=new THREE.Raycaster();ray.far=4.5;let yaw=0,pitch=-.05,drag,target,last=0,raf;
 const names={calendar:'Calendar',tv:'TV screen',computer:'Studio computer',speakers:'Music',posters:'Artwork',door:'Studio door'};
 const el=ren.domElement;
 el.onpointerdown=e=>{drag=[e.clientX,e.clientY];el.setPointerCapture(e.pointerId)};
 el.onpointermove=e=>{if(!drag)return;yaw-=(e.clientX-drag[0])*.005;pitch=Math.max(-.7,Math.min(.6,pitch-(e.clientY-drag[1])*.004));drag=[e.clientX,e.clientY]};
 el.onpointerup=el.onpointercancel=()=>drag=null;
 const interact=()=>target&&onSelect(target);
 const key=e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const k=e.key.toLowerCase(),on=e.type==='keydown';if(/^(arrow|[wasd]$)/.test(k)){keys[k]=on;e.preventDefault()}else if(on&&(k==='enter'||k===' ')&&e.target.tagName!=='BUTTON'){e.preventDefault();interact()}};
 addEventListener('keydown',key);addEventListener('keyup',key);
 const size=()=>{const w=root.clientWidth||800,h=root.clientHeight||600;ren.setSize(w,h,false);composer.setSize(w,h);cam.aspect=w/h;cam.fov=w<h?80:62;cam.updateProjectionMatrix()};
 const ro=new ResizeObserver(size);ro.observe(root);size();
 const clock=new THREE.Clock();
 // Smooth, continuous movement with a little delayed weight and gentle sway.
 const velocity=new THREE.Vector2(),moveInput=new THREE.Vector2();
 const moveSpeed=2.65,acceleration=7.2,friction=5.8;
 let bobPhase=0,bobAmount=0,lean=0;
 const loop=()=>{raf=requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime,s=stateRef.current;
  const f=Number(!!(keys.arrowup||keys.w))-Number(!!(keys.arrowdown||keys.s));
  const side=Number(!!(keys.arrowright||keys.d))-Number(!!(keys.arrowleft||keys.a));
  moveInput.set(side,f);
  if(moveInput.lengthSq()>1)moveInput.normalize();
  const wishX=(-Math.sin(yaw)*moveInput.y+Math.cos(yaw)*moveInput.x)*moveSpeed;
  const wishZ=(-Math.cos(yaw)*moveInput.y-Math.sin(yaw)*moveInput.x)*moveSpeed;
  const blend=1-Math.exp(-(moveInput.lengthSq()>0?acceleration:friction)*dt);
  velocity.x+=(wishX-velocity.x)*blend;
  velocity.y+=(wishZ-velocity.y)*blend;
  const dx=velocity.x*dt,dz=velocity.y*dt;
  if(free(cam.position.x+dx,cam.position.z))cam.position.x+=dx;else velocity.x=0;
  if(free(cam.position.x,cam.position.z+dz))cam.position.z+=dz;else velocity.y=0;
  if(velocity.lengthSq()<.0001&&moveInput.lengthSq()===0)velocity.set(0,0);
  const speed=Math.min(velocity.length()/moveSpeed,1);
  bobAmount+=(speed-bobAmount)*(1-Math.exp(-5*dt));
  bobPhase+=dt*(6.5+speed*2.5);
  lean+=(side*.035-lean)*(1-Math.exp(-4.5*dt));
  cam.position.y=1.6+Math.sin(bobPhase)*.018*bobAmount;
  cam.rotation.set(pitch,yaw,lean+Math.sin(bobPhase*.5)*.006*bobAmount);
  const live=s==='LIVE SESSION',late=s==='AFTER HOURS';
  me.visible=live;chair.position.set(live?2.85:2.45,0,live?-2.25:-1.7);chair.rotation.y=live?0:.8;head.position.y=1.42+Math.sin(t*4)*.012;
  amb.intensity=late?.48:1.12;sun.intensity=late?.18:.62;
  plants.forEach((p,i)=>p.rotation.z=Math.sin(t*.8+i)*.03);leds.forEach((l,i)=>l.visible=Math.sin(t*(live?9:2)+i*2.3)>.3);disc.rotation.y=t*2;
  if(t-last>.1){last=t;tvTex.redraw(t);daw.redraw(live?t:0)}
  ray.setFromCamera(V(0,0),cam);let o=ray.intersectObjects(scene.children,true)[0]?.object;while(o&&!o.userData.panel)o=o.parent;
  target=o?.userData.panel||null;hint.textContent=target?'A: '+names[target]:'';
  composer.render()};
 loop();
 return {keys,interact,setColor:c=>{accent.set(c);glow.emissive.set(c);signMat.color.set(c);tinted.forEach(l=>l.color.set(c));localStorage.setItem('atelier-color',c)},
  dispose(){cancelAnimationFrame(raf);ro.disconnect();removeEventListener('keydown',key);removeEventListener('keyup',key);composer.dispose();ren.dispose();el.remove()}};
}
