import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export function startRoom(root,hint,onSelect,stateRef){
 const scene=new THREE.Scene();
 scene.background=new THREE.Color('#090b10');
 scene.fog=new THREE.Fog('#090b10',10,24);
 const camera=new THREE.PerspectiveCamera(68,1,.08,45);
 camera.rotation.order='YXZ';
 camera.position.set(0,1.62,3.05);
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.12;
 renderer.useLegacyLights=false;
 root.appendChild(renderer.domElement);
 renderer.domElement.style.cssText='display:block;width:100%;height:100%;touch-action:none;outline:none';

 const C={
  wall:'#24262b',wall2:'#303137',ceiling:'#14161b',floor:'#3b3029',
  wood:'#5b4030',woodLight:'#876044',black:'#090c11',metal:'#7f8994',
  fabric:'#242832',purple:'#a64cff',violet:'#7936d7',amber:'#ffb45c',
  cyan:'#6ac8dc',paper:'#c9c0ad'
 };
 const mat=(color,rough=.72,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness});
 const wall=mat(C.wall),wall2=mat(C.wall2),ceiling=mat(C.ceiling),wood=mat(C.wood,.42),woodLight=mat(C.woodLight,.4),
  black=mat(C.black,.34,.15),metal=mat(C.metal,.3,.75),fabric=mat(C.fabric,.94),paper=mat(C.paper,.88),
  purple=mat('#fff',.28,.05),amber=mat('#fff',.3),glass=new THREE.MeshPhysicalMaterial({color:'#9cb4c4',metalness:.12,roughness:.08,transparent:true,opacity:.2,transmission:.25,thickness:.04}),
  foam=mat('#171b22',.98),leather=mat('#17191e',.38),rubber=mat('#101216',.95);
 const purpleEm=new THREE.MeshStandardMaterial({color:'#f4d8ff',emissive:'#9d3dff',emissiveIntensity:3.2,roughness:.24});
 const amberEm=new THREE.MeshStandardMaterial({color:'#fff0d3',emissive:'#ff9d38',emissiveIntensity:2.1,roughness:.28});
 const cyanEm=new THREE.MeshStandardMaterial({color:'#d9fbff',emissive:'#39bde0',emissiveIntensity:2.4,roughness:.24});
 const add=(g,m,x,y,z,parent=scene)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o};
 const box=(w,h,d,m,x,y,z,parent=scene,r=.025)=>add(new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.1,h/2.1,d/2.1)),m,x,y,z,parent);
 const cyl=(r1,r2,h,m,x,y,z,parent=scene,n=24)=>add(new THREE.CylinderGeometry(r1,r2,h,n),m,x,y,z,parent);
 const sphere=(r,m,x,y,z,parent=scene)=>add(new THREE.SphereGeometry(r,20,14),m,x,y,z,parent);
 const line=(points,r,m,parent=scene)=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),Math.max(12,points.length*8),r,8,false),m,0,0,0,parent);
 const group=(x,y,z,ry=0,panel=null)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.userData.panel=panel;scene.add(g);return g};
 const panelMat=new THREE.MeshStandardMaterial({color:'#fff',roughness:.8});
 const glow=(x,y,z,color,intensity=2.2,dist=4)=>{const l=new THREE.PointLight(color,intensity,dist,1.7);l.position.set(x,y,z);scene.add(l);return l};
 const strip=(x,y,z,w,axis='x',color='purple',parent=scene)=>{const m=color==='amber'?amberEm:color==='cyan'?cyanEm:purpleEm;return axis==='x'?box(w,.018,.025,m,x,y,z,parent,.006):box(.025,.018,w,m,x,y,z,parent,.006)};
 const flatPanel=(x,y,z,w,h,depth=.06,material=foam)=>box(w,h,depth,material,x,y,z);

 // Architectural shell: warm timber, charcoal acoustic fabric and a clean ceiling.
 box(10,.22,8,mat('#342b26',.34),0,-.12,0);
 box(10,.18,8,ceiling,0,3.42,0);
 box(10,3.4,.22,wall,0,1.62,-4.05);
 box(10,3.4,.22,wall,0,1.62,4.05);
 box(.22,3.4,8,wall,-5.05,1.62,0);
 box(.22,3.4,8,wall,5.05,1.62,0);
 // Walnut floor planks, fine seams and metal perimeter trims.
 for(let z=-3.72;z<=3.73;z+=.42){
  box(9.72,.012,.008,mat('#171719',.8),0,.005,z);
  for(let x=-4.5+(Math.round((z+4)*3)%2)*.7;x<4.7;x+=2.1)box(.012,.012,.4,mat('#171719'),x,.006,z+.2);
 }
 for(const [x,z,w,d] of [[0,-3.91,9.7,.035],[0,3.91,9.7,.035],[-4.91,0,.035,7.8],[4.91,0,.035,7.8]])box(w,.1,d,woodLight,x,.05,z);
 // Acoustic wall panels with real depth and timber battens.
 for(const side of [-1,1]){
  for(let i=0;i<6;i++){
   const z=-3.1+i*1.22;
   box(.09,1.62,.92,wood,side*4.91,1.93,z);
   box(.045,1.48,.78,foam,side*4.85,1.93,z);
   for(let j=0;j<7;j++)box(.025,1.36,.055,j%2?mat('#30343d'):mat('#11151c'),side*4.82,1.93,z-.31+j*.103);
  }
 }
 for(let i=0;i<5;i++){
  const x=-3.8+i*1.9;
  box(1.42,1.18,.09,wood,x,2.1,-3.91);
  box(1.3,1.06,.04,foam,x,2.1,-3.85);
  for(let j=0;j<6;j++)box(.035,.92,.025,mat(j%2?'#30343d':'#11151c'),x-.48+j*.19,2.1,-3.82);
 }
 // Ceiling rafts and purple perimeter coves.
 for(const [x,z,w,d] of [[-2.8,-1.2,1.55,1.05],[-.9,-1.2,1.55,1.05],[1,-1.2,1.55,1.05],[2.9,-1.2,1.55,1.05],[-1.9,1.15,1.55,1.05],[0,1.15,1.55,1.05],[1.9,1.15,1.55,1.05]]){
  box(w,.11,d,wood,x,3.12,z);
  box(w-.1,.08,d-.1,foam,x,3.055,z);
  strip(x,2.99,z,w-.18,'x','purple');
  for(const xx of [x-w*.36,x+w*.36])cyl(.012,.012,.18,metal,xx,3.28,z);
 }
 strip(0,3.26,-3.86,9.25,'x');strip(0,3.26,3.86,9.25,'x');
 strip(-4.86,3.26,0,7.55,'z');strip(4.86,3.26,0,7.55,'z');
 glow(0,3.02,-1.7,'#a13cff',3.2,6);glow(0,3.02,2.4,'#a13cff',2.2,5);

 // Console desk, substantial furniture and a clean widescreen DAW display.
 const desk=group(2.45,0,-2.72,0,'computer');
 box(3.35,.16,1.12,wood,0,.82,0,desk,.055);
 box(3.22,.045,1.02,mat('#151719',.38),0,.92,0,desk,.025);
 for(const x of [-1.35,1.35]){box(.22,.78,.85,black,x,.39,0,desk,.04);box(.28,.08,.9,woodLight,x,.78,0,desk)}
 box(2.65,.045,.58,rubber,0,.96,.08,desk,.018);
 // Control surface, faders, illuminated meters and rotary controls.
 box(2.45,.09,.62,black,0,1.015,-.12,desk,.02);
 for(let i=0;i<16;i++){
  const x=-1.12+i*.149;
  box(.035,.018,.42,mat('#42474d'),x,1.07,-.12,desk,.004);
  box(.025,.09,.04,metal,x,1.11,-.18+(i%4)*.045,desk,.006);
  cyl(.035,.035,.025,metal,x,1.105,.18,desk);
  sphere(.009,i%4===0?amberEm:cyanEm,x,1.125,.18,desk);
  box(.085,.18,.025,i%3===0?amberEm:mat('#3c464f'),x,1.08,-.42,desk,.006);
 }
 for(const x of [-.7,.7]){
  box(.78,.5,.055,black,x,1.75,-.53,desk,.025);
  const screenMat=new THREE.MeshBasicMaterial({color:'#b8d2df'});
  box(.72,.44,.012,mat('#111b28'),x,1.75,-.495,desk,.01);
  for(let j=0;j<7;j++)box(.61,.018,.008,[cyanEm,purpleEm,amberEm][j%3],x,1.89-j*.052,-.485,desk,.002);
 }
 box(.1,.45,.12,metal,0,1.25,-.53,desk);
 box(2.45,.07,.18,black,0,1.98,-.53,desk);
 // Main DAW monitor, no fake blur or pixel scaling.
 const monitor=group(2.45,2.22,-3.19,0,'computer');
 box(2.25,1.22,.09,black,0,0,0,monitor,.04);
 box(2.12,1.08,.018,mat('#0c1622'),0,0,.055,monitor,.006);
 for(let i=0;i<9;i++){
  box(1.92,.025,.01,i%3===0?amberEm:i%3===1?cyanEm:purpleEm,0,.39-i*.095,.07,monitor,.002);
 }
 for(let i=0;i<12;i++)box(.018,.67,.01,mat('#34414c'),-.88+i*.16,-.02,.07,monitor,.002);
 box(.16,.27,.12,metal,0,-.76,0,monitor);
 box(.68,.045,.34,black,0,-.91,0,monitor);
 // Studio monitors, proper enclosures and layered drivers.
 const speaker=(x,z,scale=1)=>{const s=group(x,1.67,z,0,'speakers');box(.66*scale,1.12*scale,.52*scale,black,0,0,0,s,.055);box(.58*scale,1.02*scale,.035*scale,mat('#20262d'),0,0,.275*scale,s,.025);
  for(const [y,r] of [[-.25,.205],[.27,.105]]){cyl(r*scale,r*scale,.035*scale,metal,0,y,.31*scale,s,32).rotation.x=Math.PI/2;cyl(r*.82*scale,r*.82*scale,.04*scale,black,0,y,.335*scale,s,32).rotation.x=Math.PI/2;sphere(r*.45*scale,mat('#313c46',.38,.35),0,y,.36*scale,s)}
  sphere(.018,amberEm,0,.47*scale,.31*scale,s);
 };
 speaker(.25,-3.25,.95);speaker(4.1,-3.18,1.08);speaker(-1.05,-3.18,.72);

 // Vocal booth: floor-to-ceiling glass, thick frames, warm interior and mic.
 const booth=group(-2.2,0,-2.55,0,'calendar');
 box(2.25,.14,2.35,wood,-.0,.07,0,booth);
 for(const x of [-1.1,1.1])box(.12,2.85,.14,black,x,1.48,0,booth);
 box(2.25,.13,.14,black,0,2.92,0,booth);
 box(2.25,2.7,.035,glass,0,1.5,-.05,booth);
 for(const x of [-.72,-.25,.25,.72])box(.055,2.4,.09,metal,x,1.48,.01,booth);
 box(.65,.08,.13,woodLight,.72,1.28,.1,booth);
 // Absorber panels behind microphone.
 for(let i=0;i<5;i++){box(.32,.68,.07,foam,-.78+i*.39,1.9,-1.13,booth);box(.025,.58,.02,woodLight,-.9+i*.39,1.9,-1.08,booth)}
 const mic=group(-2.2,0,-2.5);
 cyl(.018,.018,1.05,metal,-.1,1.65,.48,mic);
 sphere(.085,metal,-.1,2.19,.48,mic);cyl(.11,.11,.24,black,-.1,2.18,.48,mic);
 const pop=add(new THREE.TorusGeometry(.24,.018,10,40),black,.2,2.03,.82,mic);
 line([[-.1,1.8,.48],[.2,1.55,.65],[.2,1.2,.82]],.018,black,mic);
 // Booth amber practical light.
 box(.18,.12,.08,amberEm,-3.08,2.72,-3.54);
 glow(-3.05,2.55,-3.35,'#ff9b43',2.8,3);

 // Lounge area, low sofa, stitched cushions and coffee table.
 const sofa=group(-3.35,0,.75,Math.PI/2);
 box(2.5,.36,.95,leather,0,.38,0,sofa,.12);
 box(2.5,.72,.24,leather,0,.83,-.37,sofa,.12);
 for(const x of [-1.28,1.28])box(.22,.64,.92,leather,x,.62,0,sofa,.09);
 for(const x of [-.78,0,.78]){box(.72,.17,.68,fabric,x,.61,.12,sofa,.08);box(.68,.38,.2,fabric,x,.87,-.17,sofa,.08)}
 for(const x of [-.95,-.7,-.45,.45,.7,.95])box(.018,.018,.68,woodLight,x,.58,.1,sofa,.003);
 const rug=box(2.85,.025,2.1,mat('#24242b',.96),-3.05,.018,.7);
 for(let i=0;i<8;i++)box(2.65,.008,.012,i%2?woodLight:purpleEm,-3.05,.035,.7-.88+i*.25);
 const table=group(-3.05,0,-.5);
 box(1.25,.09,.75,woodLight,0,.55,0,table,.05);
 for(const x of [-.48,.48])for(const z of [-.26,.26])box(.045,.5,.045,black,x,.28,z,table);
 cyl(.13,.13,.02,metal,-.22,.61,-.08,table);cyl(.1,.08,.14,paper,-.22,.69,-.08,table);
 cyl(.07,.07,.018,amberEm,.25,.61,.12,table);
 // Floor standing lamp and wall art.
 const lamp=group(-4.3,0,1.6);
 cyl(.025,.025,1.9,metal,0,.95,0,lamp);cyl(.19,.28,.22,amberEm,0,1.98,0,lamp);
 glow(-4.25,2,1.6,'#ffb35f',3.5,4);
 const art=group(-4.91,2.05,-.3,Math.PI/2,'posters');
 box(1.05,1.3,.09,woodLight,0,0,0,art);
 box(.94,1.18,.025,mat('#10131b'),0,0,.06,art);
 for(let i=0;i<5;i++)box(.62-i*.07,.04,.018,i%2?purpleEm:amberEm,0,.35-i*.16,.08,art);

 // Rack, outboard gear, illuminated VU meters and patch cables.
 const rack=group(4.25,0,-.55,-Math.PI/2,'computer');
 box(.78,1.65,.72,black,0,.83,0,rack,.05);
 for(let i=0;i<6;i++){
  const y=.18+i*.245;
  box(.68,.2,.035,mat('#242b33'),0,y,.38,rack,.012);
  for(let j=0;j<4;j++){cyl(.028,.028,.028,metal,-.24+j*.12,y,.41,rack).rotation.x=Math.PI/2;sphere(.009,j%2?cyanEm:amberEm,-.24+j*.12,y+.055,.43,rack)}
  for(let j=0;j<5;j++)box(.035,.09,.012,j%2?amberEm:mat('#38434d'),.13+j*.075,y,.42,rack,.004);
 }
 for(let i=0;i<5;i++)line([[3.94,.28+i*.1,-.12],[3.75,.2+i*.13,.2],[3.8,.06,.5]],.009,i%2?purpleEm:mat('#444b55'));
 // Guitar, stand and strings.
 const guitar=group(4.25,0,2.4,Math.PI/2);
 sphere(.27,woodLight,0,.42,0,guitar).scale.set(1,.8,.42);
 sphere(.2,wood,0,.68,0,guitar).scale.set(.85,.9,.42);
 box(.085,.95,.07,wood,0,1.22,0,guitar);
 box(.16,.16,.08,black,0,1.72,0,guitar);
 for(let i=0;i<6;i++)line([[-.035+i*.014,.24,.13],[-.035+i*.014,1.75,.13]],.002,metal,guitar);
 box(.3,.06,.06,black,0,.4,.15,guitar);
 // Vinyl storage and record display.
 const vinyl=group(4.45,0,1.1,-Math.PI/2,'speakers');
 box(1.25,.08,.55,wood,0,.08,0,vinyl);box(1.25,.08,.55,wood,0,.78,0,vinyl);
 for(const x of [-.59,0,.59])box(.06,.68,.52,wood,x,.43,0,vinyl);
 for(let i=0;i<20;i++){const x=-.53+i*.055;box(.038,.52,.38,[mat('#292f39'),mat('#513c37'),mat('#c4b79e'),mat('#263e4b')][i%4],x,.43,0,vinyl,.006)}
 for(let i=0;i<3;i++){cyl(.18,.18,.025,black,4.49,1.45,.3+i*.55).rotation.z=Math.PI/2;cyl(.045,.045,.03,amberEm,4.47,1.45,.3+i*.55).rotation.z=Math.PI/2}
 // Door and illuminated signage.
 const door=group(0,0,3.94,Math.PI,'door');
 box(1.15,2.45,.13,wood,0,1.23,0,door,.035);
 box(.95,2.23,.035,mat('#25272b'),0,1.23,.08,door);
 box(.32,.035,.02,amberEm,0,2.52,.11,door);
 sphere(.045,metal,.42,1.2,.12,door);
 const sign=group(0,2.75,-3.88,0,'posters');
 box(2.2,.48,.12,black,0,0,0,sign);
 box(2.05,.34,.025,purpleEm,0,0,.075,sign);
 // Plants with leaf clusters, pots and saucers.
 for(const [x,z] of [[-4,-2.9],[-4,3],[3.8,3]]){
  cyl(.24,.18,.34,wood,x,.18,z);
  cyl(.25,.25,.035,metal,x,.37,z);
  for(let i=0;i<14;i++){const a=i*2.399,h=.35+(i%4)*.12;line([[x,.38,z],[x+Math.cos(a)*.12, .38+h*.7,z+Math.sin(a)*.12],[x+Math.cos(a)*.28,.38+h,z+Math.sin(a)*.28]],.018,mat(i%3?'#3c6649':'#53784b'))}
 }
 // Lighting design: violet coves, warm practical pools, focused key and fill.
 const hemi=new THREE.HemisphereLight('#aab7ca','#171016',.48);scene.add(hemi);
 const key=new THREE.DirectionalLight('#e2d5ff',2.0);key.position.set(-3.5,6,4);key.castShadow=true;
 key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-8;key.shadow.camera.right=8;key.shadow.camera.top=7;key.shadow.camera.bottom=-7;key.shadow.camera.near=.5;key.shadow.camera.far=20;key.shadow.bias=-.00015;key.shadow.normalBias=.018;key.shadow.radius=3;scene.add(key);
 glow(0,2.85,-3.3,'#8e35e9',2.8,5);glow(4.3,2.5,-2.2,'#963dff',2.2,4);glow(-3.7,2.1,.7,'#a33eff',1.8,4);
 glow(1.4,2.5,-1.5,'#ffae5d',1.2,4);glow(-2.8,2.3,-1.2,'#ffad62',1.4,4);
 // Low-level floor grazing lights to create actual pools and readable depth.
 for(const x of [-3.8,-1.5,1.5,3.8]){const l=new THREE.SpotLight('#a34cff',42,6,Math.PI/3,.7,1.5);l.position.set(x,2.9,3.5);l.target.position.set(x,0,1.2);l.castShadow=false;scene.add(l,l.target)}
 // Interaction raycast, smooth movement and mobile controls.
 const ray=new THREE.Raycaster();ray.far=5.2;
 const keys={};let yaw=0,pitch=-.04,drag=null,target=null,raf=0,last=0;
 const blockers=[[-5,-4,-4,4], [4,5,-4,4],[-5,5,-4,-3.85],[-5,5,3.85,4]];
 const free=(x,z)=>Math.abs(x)<4.72&&Math.abs(z)<3.7&&!((x>-4.7&&x<-1.05&&z>-3.75&&z<-.95)||(x>1.3&&x<4.75&&z>-3.65&&z<-2.0));
 const moveSpeed=2.55,velocity=new THREE.Vector2();
 const down=e=>{drag=[e.clientX,e.clientY];renderer.domElement.setPointerCapture(e.pointerId)};
 const move=e=>{if(!drag)return;yaw-=(e.clientX-drag[0])*.0044;pitch=THREE.MathUtils.clamp(pitch-(e.clientY-drag[1])*.0038,-.72,.58);drag=[e.clientX,e.clientY]};
 const up=()=>drag=null;
 const key=e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){keys[k]=e.type==='keydown';e.preventDefault()}else if(e.type==='keydown'&&(k==='enter'||k===' ')){interact()}};
 const interact=()=>target&&onSelect(target);
 renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('pointerup',up);renderer.domElement.addEventListener('pointercancel',up);
 addEventListener('keydown',key);addEventListener('keyup',key);
 const resize=()=>{const w=Math.max(1,root.clientWidth),h=Math.max(1,root.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};
 const observer=new ResizeObserver(resize);observer.observe(root);resize();
 const clock=new THREE.Clock();
 const loop=()=>{raf=requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;
  const forward=Number(!!(keys.w||keys.arrowup))-Number(!!(keys.s||keys.arrowdown));
  const side=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft));
  const wish=new THREE.Vector2((-Math.sin(yaw)*forward+Math.cos(yaw)*side)*moveSpeed,(-Math.cos(yaw)*forward-Math.sin(yaw)*side)*moveSpeed);
  if(wish.lengthSq()>moveSpeed*moveSpeed)wish.normalize().multiplyScalar(moveSpeed);
  const blend=1-Math.exp(-(wish.lengthSq()?7:5)*dt);velocity.lerp(wish,blend);
  const dx=velocity.x*dt,dz=velocity.y*dt;
  if(free(camera.position.x+dx,camera.position.z))camera.position.x+=dx;else velocity.x=0;
  if(free(camera.position.x,camera.position.z+dz))camera.position.z+=dz;else velocity.y=0;
  camera.position.y=1.62+Math.sin(t*7)*Math.min(.012,velocity.length()*.004);
  camera.rotation.set(pitch,yaw,side*.018);
  const mode=stateRef.current;
  hemi.intensity=mode==='AFTER HOURS'?.25:.48;
  key.intensity=mode==='AFTER HOURS'?.65:2.0;
  ray.setFromCamera(new THREE.Vector2(0,0),camera);
  const hits=ray.intersectObjects(scene.children,true);let hit=hits[0]?.object;
  while(hit&&!hit.userData.panel)hit=hit.parent;
  target=hit?.userData.panel||null;
  hint.textContent=target?'A  /  '+({calendar:'BOOK A SESSION',tv:'STUDIO SCREEN',computer:'ATELIER CONTROL',speakers:'LISTEN / BEATS',posters:'ARTWORK',door:'STUDIO INFO'}[target]||'INTERACT'):'';
  renderer.render(scene,camera);
 };
 loop();
 return {keys,interact,setColor(c){purpleEm.emissive.set(c);purpleEm.color.set(c);scene.traverse(o=>{if(o.isPointLight&&o.color.getHexString()==='a34cff')o.color.set(c)});localStorage.setItem('atelier-color',c)},dispose(){cancelAnimationFrame(raf);observer.disconnect();removeEventListener('keydown',key);removeEventListener('keyup',key);renderer.domElement.removeEventListener('pointerdown',down);renderer.domElement.removeEventListener('pointermove',move);renderer.domElement.removeEventListener('pointerup',up);renderer.domElement.removeEventListener('pointercancel',up);renderer.dispose();renderer.domElement.remove()}};
}
