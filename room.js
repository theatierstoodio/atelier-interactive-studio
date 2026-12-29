import * as THREE from 'three';

export function startRoom(root,hint,onSelect,stateRef){
 const scene=new THREE.Scene();scene.background=new THREE.Color('#070711');scene.fog=new THREE.Fog('#070711',13,27);
 const camera=new THREE.PerspectiveCamera(67,1,.08,50);camera.rotation.order='YXZ';camera.position.set(0,1.62,3.15);
 const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.NoToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.BasicShadowMap;
 renderer.domElement.style.cssText='display:block;width:100%;height:100%;touch-action:none;outline:none;image-rendering:pixelated;image-rendering:crisp-edges';
 root.appendChild(renderer.domElement);
 // Hand-built pixel texture atlas: nearest-neighbour texels and clustered shade steps.
 const pixelTextures=new Map();
 const pixelTexture=(hex)=>{
  if(pixelTextures.has(hex))return pixelTextures.get(hex);
  const canvas=document.createElement('canvas');canvas.width=canvas.height=32;
  const ctx=canvas.getContext('2d');const base=new THREE.Color(hex);
  let seed=[...hex].reduce((a,ch)=>a+ch.charCodeAt(0),17);
  const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  for(let y=0;y<32;y+=2)for(let x=0;x<32;x+=2){
   const shade=.52+rand()*.72;const c=base.clone().multiplyScalar(shade);
   const r=Math.min(255,Math.round(c.r*255)),g=Math.min(255,Math.round(c.g*255)),b=Math.min(255,Math.round(c.b*255));
   ctx.fillStyle='rgb('+r+','+g+','+b+')';ctx.fillRect(x,y,2,2);
  }
  // Sparse, deliberate highlight/shadow clusters create visible pixel-art texture.
  for(let i=0;i<20;i++){const x=Math.floor(rand()*16)*2,y=Math.floor(rand()*16)*2;const c=base.clone().multiplyScalar(i%2?1.65:.42);ctx.fillStyle='rgb('+Math.min(255,Math.round(c.r*255))+','+Math.min(255,Math.round(c.g*255))+','+Math.min(255,Math.round(c.b*255))+')';ctx.fillRect(x,y,2,2)}
  const tex=new THREE.CanvasTexture(canvas);tex.magFilter=THREE.NearestFilter;tex.minFilter=THREE.NearestFilter;tex.generateMipmaps=false;tex.colorSpace=THREE.SRGBColorSpace;pixelTextures.set(hex,tex);return tex;
 };
 const mat=(c,r=.85,m=0)=>new THREE.MeshStandardMaterial({color:'#ffffff',map:pixelTexture(c),roughness:r,metalness:m,flatShading:true});
 const navy=mat('#0b0a16'),wall=mat('#171124'),purple=mat('#6824a5'),pink=mat('#ff3f91'),cyan=mat('#00e5ff'),blue=mat('#145bba'),wood=mat('#57253d'),dark=mat('#05050c'),fabric=mat('#202342'),lightmat=mat('#ffbd79'),green=mat('#64875b');
 const glow=(c)=>new THREE.MeshBasicMaterial({color:c});
 const add=(g,m,x,y,z,p=scene)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o};
 const box=(w,h,d,m,x,y,z,p=scene)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,p);
 const cyl=(r,h,m,x,y,z,p=scene,n=12)=>add(new THREE.CylinderGeometry(r,r,h,n),m,x,y,z,p);
 const group=(x,y,z,ry=0,panel=null)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.userData.panel=panel;scene.add(g);return g};
 const point=(x,y,z,c,p)=>{const l=new THREE.PointLight(c,p,8,1.5);l.position.set(x,y,z);scene.add(l);return l};
 // Small underground pixel-art room shell.
 box(10,.25,8,mat('#100d1c'),0,-.14,0);box(10,.18,8,navy,0,3.42,0);
 box(10,3.45,.22,wall,0,1.62,-4.05);box(10,3.45,.22,wall,0,1.62,4.05);box(.22,3.45,8,wall,-5.05,1.62,0);box(.22,3.45,8,wall,5.05,1.62,0);
 // Pixel-tile timber floor with visible block joints.
 for(let z=-3.6;z<3.7;z+=.8)for(let x=-4.5;x<4.8;x+=.8){box(.78,.035,.78,mat(((Math.round(x+z)*3)%2)?'#30162e':'#4a203f'),x,.015,z)}
 // Window moved to the clear front wall, leaving room beside it for the booth entrance.
 const frontWindow=group(-.85,0,3.88,0);
 box(5.35,2.55,.12,mat('#080817'),0,2.05,0,frontWindow);
 box(5.2,2.4,.035,glow('#090c28'),0,2.05,.09,frontWindow);
 for(let i=0;i<14;i++){const x=-2.5+i*.385,h=.5+(i*37%13)*.105;box(.32,h,.08,mat(i%3?'#17102f':'#24113e'),x,.86+h/2,.15,frontWindow);for(let j=0;j<Math.floor(h*5);j++)box(.045,.055,.015,glow((i+j)%3?'#ff4d9d':'#ffc45c'),x-.1+(j%3)*.1,.95+Math.floor(j/3)*.14,.21,frontWindow)}
 for(let i=0;i<11;i++){const x=-2.45+i*.49;box(.025,2.55,.09,wood,x,2.05,.22,frontWindow)}
 box(5.4,.12,.15,pink,0,.78,.28,frontWindow);box(5.4,.12,.15,pink,0,3.32,.28,frontWindow);box(.12,2.55,.15,pink,-2.68,2.05,.28,frontWindow);box(.12,2.55,.15,pink,2.68,2.05,.28,frontWindow);
 // Distant pixel skyline layers and glowing moon.
 cyl(.48,.08,glow('#c5a6ed'),1.55,2.9,3.58,scene,8);
 // Wall acoustic panels: chunky fabric blocks with pixel seams.
 for(const side of [-1])for(let i=0;i<6;i++){const z=-2.9+i*1.08;box(.12,1.55,.82,mat('#17152b'),side*4.82,1.9,z);box(.08,1.38,.68,fabric,side*4.74,1.9,z);for(let j=0;j<5;j++)box(.025,1.2,.035,mat(j%2?'#303b68':'#11172e'),side*4.69,1.9,z-.25+j*.125)}
 // Oversized suspended ceiling absorbers, alternating deep violet and blue.
 for(let i=0;i<5;i++){const x=-3.5+i*1.75;box(1.05,.2,5.7,mat(i%2?'#17132e':'#0d1023'),x,3.13,0);box(.08,.04,5.5,i%2?cyan:pink,x+.44,3.0,0);for(const z of [-2.5,2.5])box(.035,.24,.035,mat('#77718f'),x,3.28,z)}
 // Integrated workstation, all equipment grouped as one interactable.
 const desk=group(0,0,-2.62,0,'computer');
 box(4.5,.2,1.35,wood,0,.82,0,desk);box(4.35,.05,1.22,mat('#090914'),0,.94,0,desk);
 for(const x of [-2,2]){box(.18,.8,1.05,navy,x,.4,0,desk);box(.24,.08,1.1,pink,x,.78,0,desk)}
 // Dual monitors with blocky DAW waveforms.
 for(const x of [-.95,.95]){box(1.55,1.05,.12,mat('#27204b'),x,1.72,-.52,desk);box(1.42,.9,.035,glow('#07091b'),x,1.72,-.44,desk);for(let j=0;j<8;j++)box(.1,.12+(j%4)*.11,.02,j%2?cyan:pink,x-.53+j*.15,1.48,-.41,desk);box(.1,.25,.12,navy,x,1.1,-.5,desk)}
 // Speakers integrated into workstation ends.
 for(const x of [-1.9,1.9]){box(.48,.82,.48,mat('#090b18'),x,1.45,-.55,desk);cyl(.18,.07,mat('#4656a8'),x,1.48,-.28,desk,12);cyl(.085,.06,cyan,x,1.75,-.28,desk,8);box(.38,.035,.02,pink,x,1.98,-.28,desk)}
 // MIDI keyboard, faders, knobs and status lights.
 box(1.55,.1,.34,navy,0,1.02,.37,desk);for(let i=0;i<18;i++){box(.055,.025,.26,i%3?mat('#d7cde0'):mat('#77718f'),-.47+i*.055,1.08,.37,desk);if(i%3===0)box(.035,.02,.12,dark,-.47+i*.055,1.1,.37,desk)}
 for(let i=0;i<12;i++){cyl(.035,.06,cyan,-.8+i*.145,1.04,-.2,desk,8);box(.035,.12,.035,pink,-.8+i*.145,1.08,.04,desk)}
 // Right-side equipment rack with pixel LEDs.
 const rack=group(4.05,0,-.4,-Math.PI/2,'speakers');box(.85,1.8,.7,navy,0,.9,0,rack);for(let i=0;i<6;i++){box(.72,.19,.04,mat('#17142c'),0,.2+i*.25,.38,rack);for(let j=0;j<5;j++)box(.045,.045,.02,j%2?cyan:pink,-.26+j*.12,.2+i*.25,.41,rack)}
 // Lounge sofa, blocky modular silhouette with pixel cushions.
 const sofa=group(-3.2,0,.85,Math.PI/2);box(2.7,.42,1.05,mat('#20203e'),0,.42,0,sofa);box(2.7,.72,.24,mat('#111329'),0,.88,-.4,sofa);for(const x of [-1.32,1.32])box(.24,.7,1.05,mat('#111329'),x,.63,0,sofa);
 for(const x of [-.83,0,.83]){box(.8,.18,.72,mat('#343b73'),x,.68,.1,sofa);box(.7,.35,.2,mat('#8950b8'),x,.94,-.24,sofa)}
 // Pixel rug with stepped border and block motifs.
 box(3.35,.035,2.25,mat('#18102e'),-3.1,.04,.65);box(3.1,.015,2.0,mat('#a52c72'),-3.1,.065,.65);box(2.85,.012,1.75,mat('#123d72'),-3.1,.078,.65);
 for(let i=0;i<11;i++)box(.09,.012,.09,i%2?pink:cyan,-4.35+i*.25,.09,-.13);
 // Low coffee table and little warm lamp.
 box(1.35,.16,.85,mat('#25112f'),-3.1,.55,-.55);box(.12,.42,.12,navy,-3.1,.28,-.55);cyl(.09,.12,lightmat,-3.1,.67,-.55);
 // Art and posters in bright pixel frames.
 for(const [x,y,c] of [[-4.9,2.15,'#ed7891'],[4.9,2.15,'#00e5ff']]){box(.08,1.5,1.2,wood,x,y,-.4);box(.04,1.34,1.05,glow(c),x+(x<0?.05:-.05),y,-.4)}
 // Vinyl shelves, plant blocks, and small CRT screen.
 const shelf=group(4.45,0,1.5,-Math.PI/2,'posters');box(1.15,.12,.55,wood,0,.1,0,shelf);box(1.15,.12,.55,wood,0,1.2,0,shelf);for(let i=0;i<17;i++)box(.045,.85,.4,[purple,pink,cyan,wood][i%4],-.5+i*.06,.65,0,shelf);
 box(.75,.58,.5,blue,-4.1,.45,2.65);box(.62,.44,.04,glow('#17213c'),-4.1,.48,2.92);box(.4,.04,.02,cyan,-4.1,.3,2.95);
 // Suspended warm bulbs and neon strips.
 for(let i=0;i<7;i++){const x=-4.2+i*1.4;box(.035,.42,.035,mat('#241a3e'),x,3.12,-.4);box(.13,.13,.13,lightmat,x,2.88,-.4);point(x,2.8,-.4,i%2?'#ff238f':'#00dfff',1.15)}
 point(0,2.8,-2.8,'#ff168c',2.8);point(-3.5,2.2,1,'#00dfff',2.0);point(3.6,2.2,1,'#9b28ff',2.0);
 const hemi=new THREE.HemisphereLight('#7060c8','#07040e',.72);scene.add(hemi);const key=new THREE.DirectionalLight('#ff9acb',.85);key.position.set(-3,6,3);scene.add(key);
 // Secondary writing table with laptop and a visibly connected hanging charger.
 const sideTable=group(-1.85,0,.85,Math.PI/2);
 box(1.35,.13,.72,mat('#35172f'),0,.78,0,sideTable);
 for(const x of [-.52,.52])for(const z of [-.25,.25])box(.07,.76,.07,navy,x,.38,z,sideTable);
 box(.62,.045,.42,mat('#111426'),-.08,.88,-.02,sideTable);
 box(.58,.018,.38,glow('#111c3c'),-.08,.91,-.02,sideTable);
 box(.38,.012,.018,cyan,-.08,.923,-.18,sideTable);
 // Charger lead drops from laptop to a small wall socket.
 const cableMat=mat('#d7c6df');const cable=new THREE.CatmullRomCurve3([new THREE.Vector3(.2,.91,-.12),new THREE.Vector3(.48,.75,-.12),new THREE.Vector3(.55,.45,-.12),new THREE.Vector3(.55,.2,-.12),new THREE.Vector3(.75,.16,-.12)]);
 add(new THREE.TubeGeometry(cable,16,.018,5,false),cableMat,.0,0,0,sideTable);
 box(.16,.2,.06,mat('#c5b8d0'),.72,.18,-.12,sideTable);box(.035,.05,.025,cyan,.72,.18,-.08,sideTable);
 // Tall sculptural floor lamp, stepped silhouette and glowing shade.
 const lamp=group(-4.15,0,.15);
 cyl(.28,.09,mat('#26162f'),0,.08,0,lamp,8);box(.1,1.8,.1,mat('#7a3f82'),0,1.0,0,lamp);
 box(.18,.12,.18,mat('#d44b9d'),0,1.85,0,lamp);
 const shade=add(new THREE.CylinderGeometry(.24,.42,.55,8,1,true),glow('#ffb0dc'),0,2.18,0,lamp);shade.rotation.z=Math.PI;
 point(-4.15,2.0,.15,'#ff4bb2',1.2);
 // Oversized centered rug: pixelated directly from the user's earlier Atelier rug reference.
 const rugTexture=new THREE.TextureLoader().load('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAUCAIAAABEXSnwAAADVklEQVR42p1WTW/bRhAdUfxYaSV50Yok4vRgIwYSgwUKJOjBhwQ994/31EMPhHPwIQEKAxR12EReisqKVA9PHqxJym1KEMRKM7v7+Oa9WY5enSVElClFRLnWyWROj9dqu+FxMpnzz0ypqbz+xaM/NrflrnHTOIFOX4Uxa2tPRf1nF5o/s9lfLU3ldUy3q+2/IOhcqZRrrU9FR8xQYYznCyJ6//b1x/yOiMpdMzgnjsaIYoCrn4xoYUwqJZ5udJBaIvJc4O2+/v3mZ6B5k11hxTgat/u63deD5ANHuWvafR1HY9yYVRiDZctdA0zvfjrrwAW10Emm1K8vb54wlEqZa83851ovg8DzBdDgFV1iTo07tMXRmKMfXv1odvs///5yiq0joGUQcBiK68sCiEEG0pZBgOeRbV90KuVuCc46hXNBT+X1sWRYcW2tm50/6g7MIyHXul94tsxqu1ltN+Wu4SkuGi5cZ/pqu2E0RORlSqVSMhTXkCwCxpcpBeZSKTOlOHlt7dpajq6t9XzB8nJLCVWcsvZy9pvPfCAAMTGOwarxi3bUxmqNI4Vd40i5lsQzU8pV6kAfOr9Kzym9vyv4Jd5kV/Bap3xra90WwmNXgm5+x1MuVS4mrtdRQ4tofn9XlLsm1/r8KgUaLrZb9WQyx93vda4+MqUAsY8MdeSDAX9W5pYTxioQtX4ojEkmUSLEyxcvwI2xdhaGRPS5qjj7YjaVvlc1h4vZdDQKJqND1bZEVNZ1WdeXiwVnzsLw0DRV2yZCAIf0PSKSvodxIkRZ14gSURDGRFR9++RBK6wY5gb/dExRGFMYE0dj2A3S5pJ1SPV8kUzmj2Iac6hTuOGjw5WC24f6E1wxdto/2hJswYuwVly7cUNi87KYngD631ffMvAd78onAQPyfAF8LqapvPa/a2Ps4dJ2qqH3LcmqB4udwxigK3M7/kHI/w6oattD01wuFmVdu2gKY+AAyJmIEiFwIxP6NdamUsIBZv+trGt3NQj8+wBBZLMwxE7YZvCE6ms2EWIWhoUxl4sFsB6a42ECTKNR8Onhq5cp1e8rz3xbddyXaz2IJtfaRbMMArae61w3B/7wiWjwW2dQuS4Zp3o/LAZ/ubaFpDKl8q2lRxtyv0A+Ef0DgKhm/CGx5WMAAAAASUVORK5CYII=');
 rugTexture.magFilter=THREE.NearestFilter;rugTexture.minFilter=THREE.NearestFilter;rugTexture.generateMipmaps=false;rugTexture.colorSpace=THREE.SRGBColorSpace;
 const rugMat=new THREE.MeshStandardMaterial({map:rugTexture,roughness:1,metalness:0});
 box(8.15,.045,5.85,mat('#100b24'),0,.045,0);
 const rug=add(new THREE.PlaneGeometry(8.0,5.7),rugMat,0,.075,0);rug.rotation.x=-Math.PI/2;
 // Compact TV console, large television and simple game console/controller.
 const media=group(4.82,0,-1.85,-Math.PI/2,'tv');
 box(2.35,.22,.55,mat('#21142d'),0,.52,0,media);box(2.25,.07,.5,mat('#7d3b79'),0,.65,0,media);
 for(const x of [-.85,.85])box(.09,.5,.09,navy,x,.25,0,media);
 box(2.45,1.45,.12,mat('#171124'),0,1.82,-.4,media);box(2.32,1.32,.025,glow('#101b3c'),0,1.82,-.32,media);
 // Colourful abstract pixel display on the TV.
 for(let i=0;i<8;i++)box(.18,.12+(i%3)*.1,.012,[pink,cyan,purple][i%3],-.72+i*.2,1.55,-.29,media);
 box(.42,.1,.25,mat('#11111e'),-.35,.77,.02,media);box(.16,.035,.1,cyan,-.35,.84,.02,media);
 // Controller with unmistakable simple buttons.
 box(.34,.09,.2,mat('#27243c'),.45,.78,.02,media);cyl(.035,.025,pink,.37,.84,.02,media,8);cyl(.025,.025,cyan,.52,.84,.02,media,8);
 // Large vinyl library and turntable, positioned along the back-right wall.
 const library=group(4.55,0,.15,-Math.PI/2,'posters');
 box(1.1,2.25,.48,mat('#25152e'),0,1.12,0,library);
 for(const y of [.42,1.15,1.88])box(1.05,.07,.5,wood,0,y,0,library);
 for(let i=0;i<19;i++){const x=-.48+i*.052;box(.045,.62,.34,[purple,pink,cyan,blue,wood][i%5],x,.78,.02,library);box(.026,.08,.012,lightmat,x,.78,.2,library)}
 const turntable=group(3.25,0,.75,0);
 box(1.05,.14,.82,mat('#21172d'),0,.85,0,turntable);cyl(.31,.045,mat('#151522'),0,.95,0,turntable,16);cyl(.24,.018,mat('#3d315a'),0,.98,0,turntable,16);cyl(.035,.04,pink,0,1.0,0,turntable,8);
 box(.06,.3,.06,mat('#d6b7d8'),.42,1.08,-.24,turntable);
 // Keep the booth door exactly where it is; remove the floating blue panel in front of it.
 const booth=group(3.55,0,3.82,0,'door');
 box(1.18,2.35,.13,mat('#20132d'),0,1.18,0,booth);box(1.02,2.18,.04,mat('#392047'),0,1.18,-.08,booth);
 box(.035,.28,.035,lightmat,.42,1.15,-.14,booth);
 // Slim blue-lit wall window immediately to the right of the door.
 const sideWindow=group(4.48,0,3.86,0);
 box(1.0,1.55,.1,mat('#21172d'),0,2.05,0,sideWindow);
 box(.88,1.4,.035,glow('#14254d'),0,2.05,.07,sideWindow);
 for(let i=0;i<5;i++)box(.025,1.28,.025,i%2?pink:cyan,-.34+i*.17,2.05,.1,sideWindow);
 box(1.08,.06,.12,cyan,0,1.25,.08,sideWindow);box(1.08,.06,.12,pink,0,2.85,.08,sideWindow);
 point(4.45,2.0,3.25,'#00dfff',1.0);
 // Refined nearfield speaker pair and smaller satellite speakers above.
 const near=group(0,0,-2.62,0,'speakers');
 for(const x of [-1.55,1.55]){
  box(.38,.62,.36,mat('#090b18'),x,1.45,-.72,near);
  cyl(.14,.045,mat('#4656a8'),x,1.42,-.52,near,12);
  cyl(.065,.04,cyan,x,1.68,-.52,near,10);
  box(.28,.035,.025,pink,x,1.77,-.52,near);
  box(.27,.38,.26,mat('#111329'),x,2.05,-.72,near);
  cyl(.095,.035,mat('#6a4e9e'),x,2.05,-.56,near,10);
  cyl(.04,.025,pink,x,2.18,-.56,near,8);
 }
 // Thinner wall acoustic panels, visibly 10 cm deep with crisp framed edges.
 for(const side of [-1])for(let i=0;i<5;i++){
  const z=-2.7+i*1.25;
  box(.1,1.65,.72,mat('#101020'),side*4.78,1.95,z);
  box(.035,1.48,.55,mat('#262345'),side*4.72,1.95,z);
  for(let j=0;j<4;j++)box(.018,1.25,.025,j%2?purple:blue,side*4.69,1.95,z-.19+j*.125);
 }
 // Navigation, collisions and interaction.
 const ray=new THREE.Raycaster();ray.far=5.2;const keys={};let yaw=0,pitch=-.04,drag=null,target=null,raf=0;const velocity=new THREE.Vector2(),speed=2.55;
 const free=(x,z)=>Math.abs(x)<4.72&&Math.abs(z)<3.7&&!((x>-4.7&&x<-1.05&&z>-3.75&&z<-.95)||(x>1.3&&x<4.75&&z>-3.65&&z<-2));
 const down=e=>{drag=[e.clientX,e.clientY];renderer.domElement.setPointerCapture(e.pointerId)};const move=e=>{if(!drag)return;yaw-=(e.clientX-drag[0])*.0044;pitch=THREE.MathUtils.clamp(pitch-(e.clientY-drag[1])*.0038,-.72,.58);drag=[e.clientX,e.clientY]};const up=()=>drag=null;
 const interact=()=>target&&onSelect(target);const handleKey=e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){keys[k]=e.type==='keydown';e.preventDefault()}else if(e.type==='keydown'&&(k==='enter'||k===' '))interact()};
 renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('pointerup',up);renderer.domElement.addEventListener('pointercancel',up);addEventListener('keydown',handleKey);addEventListener('keyup',handleKey);
 const resize=()=>{const w=Math.max(1,root.clientWidth),h=Math.max(1,root.clientHeight);const scale=.68;renderer.setSize(Math.max(320,Math.floor(w*scale)),Math.max(180,Math.floor(h*scale)),false);camera.aspect=w/h;camera.updateProjectionMatrix()};const observer=new ResizeObserver(resize);observer.observe(root);resize();
 const clock=new THREE.Clock();const loop=()=>{raf=requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;const f=Number(!!(keys.w||keys.arrowup))-Number(!!(keys.s||keys.arrowdown)),s=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft));const wish=new THREE.Vector2((-Math.sin(yaw)*f+Math.cos(yaw)*s)*speed,(-Math.cos(yaw)*f-Math.sin(yaw)*s)*speed);if(wish.lengthSq()>speed*speed)wish.normalize().multiplyScalar(speed);velocity.lerp(wish,1-Math.exp(-(wish.lengthSq()?7:5)*dt));const dx=velocity.x*dt,dz=velocity.y*dt;if(free(camera.position.x+dx,camera.position.z))camera.position.x+=dx;else velocity.x=0;if(free(camera.position.x,camera.position.z+dz))camera.position.z+=dz;else velocity.y=0;camera.position.y=1.62+Math.sin(t*7)*Math.min(.012,velocity.length()*.004);camera.rotation.set(pitch,yaw,s*.018);hemi.intensity=stateRef.current==='AFTER HOURS'?.5:1.15;key.intensity=stateRef.current==='AFTER HOURS'?.75:1.4;ray.setFromCamera(new THREE.Vector2(0,0),camera);const hits=ray.intersectObjects(scene.children,true);let hit=hits[0]?.object;while(hit&&!hit.userData.panel)hit=hit.parent;target=hit?.userData.panel||null;hint.textContent=target?'A  /  '+({calendar:'BOOK A SESSION',tv:'STUDIO SCREEN',computer:'ATELIER CONTROL',speakers:'LISTEN / BEATS',posters:'ARTWORK',door:'STUDIO INFO'}[target]||'INTERACT'):'';renderer.render(scene,camera)};loop();
 return {keys,interact,setColor(c){scene.traverse(o=>{if(o.isPointLight&&o.color.getHexString()==='36c9d9')o.color.set(c)});localStorage.setItem('atelier-color',c)},dispose(){cancelAnimationFrame(raf);observer.disconnect();removeEventListener('keydown',handleKey);removeEventListener('keyup',handleKey);renderer.domElement.removeEventListener('pointerdown',down);renderer.domElement.removeEventListener('pointermove',move);renderer.domElement.removeEventListener('pointerup',up);renderer.domElement.removeEventListener('pointercancel',up);renderer.dispose();renderer.domElement.remove()}}
}
