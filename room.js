import * as THREE from 'three';

export function startRoom(root,hint,onSelect,stateRef){
 const scene=new THREE.Scene();scene.background=new THREE.Color('#111022');scene.fog=new THREE.Fog('#111022',13,27);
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
   const shade=.72+rand()*.42;const c=base.clone().multiplyScalar(shade);
   const r=Math.min(255,Math.round(c.r*255)),g=Math.min(255,Math.round(c.g*255)),b=Math.min(255,Math.round(c.b*255));
   ctx.fillStyle='rgb('+r+','+g+','+b+')';ctx.fillRect(x,y,2,2);
  }
  // Sparse, deliberate highlight/shadow clusters create visible pixel-art texture.
  for(let i=0;i<20;i++){const x=Math.floor(rand()*16)*2,y=Math.floor(rand()*16)*2;const c=base.clone().multiplyScalar(i%2?1.32:.55);ctx.fillStyle='rgb('+Math.min(255,Math.round(c.r*255))+','+Math.min(255,Math.round(c.g*255))+','+Math.min(255,Math.round(c.b*255))+')';ctx.fillRect(x,y,2,2)}
  const tex=new THREE.CanvasTexture(canvas);tex.magFilter=THREE.NearestFilter;tex.minFilter=THREE.NearestFilter;tex.generateMipmaps=false;tex.colorSpace=THREE.SRGBColorSpace;pixelTextures.set(hex,tex);return tex;
 };
 const mat=(c,r=.85,m=0)=>new THREE.MeshStandardMaterial({color:'#ffffff',map:pixelTexture(c),roughness:r,metalness:m,flatShading:true});
 const navy=mat('#171629'),wall=mat('#29243d'),purple=mat('#49336b'),pink=mat('#e46c91'),cyan=mat('#39c9d4'),blue=mat('#286c9c'),wood=mat('#854b4c'),dark=mat('#10111d'),fabric=mat('#39445f'),lightmat=mat('#ffbd79'),green=mat('#64875b');
 const glow=(c)=>new THREE.MeshBasicMaterial({color:c});
 const add=(g,m,x,y,z,p=scene)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o};
 const box=(w,h,d,m,x,y,z,p=scene)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,p);
 const cyl=(r,h,m,x,y,z,p=scene,n=12)=>add(new THREE.CylinderGeometry(r,r,h,n),m,x,y,z,p);
 const group=(x,y,z,ry=0,panel=null)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.userData.panel=panel;scene.add(g);return g};
 const point=(x,y,z,c,p)=>{const l=new THREE.PointLight(c,p,8,1.5);l.position.set(x,y,z);scene.add(l);return l};
 // Small underground pixel-art room shell.
 box(10,.25,8,mat('#33283b'),0,-.14,0);box(10,.18,8,navy,0,3.42,0);
 box(10,3.45,.22,wall,0,1.62,-4.05);box(10,3.45,.22,wall,0,1.62,4.05);box(.22,3.45,8,wall,-5.05,1.62,0);box(.22,3.45,8,wall,5.05,1.62,0);
 // Pixel-tile timber floor with visible block joints.
 for(let z=-3.6;z<3.7;z+=.8)for(let x=-4.5;x<4.8;x+=.8){box(.78,.035,.78,mat(((Math.round(x+z)*3)%2)?'#65414a':'#80504d'),x,.015,z)}
 // Large night window and layered city silhouette.
 box(7.7,2.55,.12,mat('#101426'),0,2.05,-3.88);
 box(7.55,2.4,.035,glow('#171b3b'),0,2.05,-3.79);
 for(let i=0;i<19;i++){const x=-3.65+i*.405,h=.5+(i*37%13)*.105;box(.34,h,.08,mat(i%3?'#242341':'#35264a'),x,.86+h/2,-3.73);for(let j=0;j<Math.floor(h*5);j++)box(.045,.055,.015,glow((i+j)%3?'#f18a86':'#f5b96e'),x-.1+(j%3)*.1,.95+Math.floor(j/3)*.14,-3.67)}
 for(let i=0;i<11;i++){const x=-3.5+i*.7;box(.025,2.55,.09,wood,x,2.05,-3.68)}
 box(7.8,.12,.15,pink,0,.78,-3.64);box(7.8,.12,.15,pink,0,3.32,-3.64);box(.12,2.55,.15,pink,-3.85,2.05,-3.64);box(.12,2.55,.15,pink,3.85,2.05,-3.64);
 // Distant pixel skyline layers and glowing moon.
 cyl(.48,.08,glow('#c5a6ed'),2.8,2.9,-3.58,scene,8);
 // Wall acoustic panels: chunky fabric blocks with pixel seams.
 for(const side of [-1,1])for(let i=0;i<6;i++){const z=-2.9+i*1.08;box(.12,1.55,.82,mat('#3b3655'),side*4.82,1.9,z);box(.08,1.38,.68,fabric,side*4.74,1.9,z);for(let j=0;j<5;j++)box(.025,1.2,.035,mat(j%2?'#57627e':'#2c354f'),side*4.69,1.9,z-.25+j*.125)}
 // Oversized suspended ceiling absorbers, alternating deep violet and blue.
 for(let i=0;i<5;i++){const x=-3.5+i*1.75;box(1.05,.2,5.7,mat(i%2?'#35314f':'#25263f'),x,3.13,0);box(.08,.04,5.5,i%2?cyan:pink,x+.44,3.0,0);for(const z of [-2.5,2.5])box(.035,.24,.035,mat('#77718f'),x,3.28,z)}
 // Integrated workstation, all equipment grouped as one interactable.
 const desk=group(0,0,-2.62,0,'computer');
 box(4.5,.2,1.35,wood,0,.82,0,desk);box(4.35,.05,1.22,mat('#171827'),0,.94,0,desk);
 for(const x of [-2,2]){box(.18,.8,1.05,navy,x,.4,0,desk);box(.24,.08,1.1,pink,x,.78,0,desk)}
 // Dual monitors with blocky DAW waveforms.
 for(const x of [-.95,.95]){box(1.55,1.05,.12,mat('#4b4568'),x,1.72,-.52,desk);box(1.42,.9,.035,glow('#10172c'),x,1.72,-.44,desk);for(let j=0;j<8;j++)box(.1,.12+(j%4)*.11,.02,j%2?cyan:pink,x-.53+j*.15,1.48,-.41,desk);box(.1,.25,.12,navy,x,1.1,-.5,desk)}
 // Speakers integrated into workstation ends.
 for(const x of [-1.9,1.9]){box(.48,.82,.48,mat('#171a2a'),x,1.45,-.55,desk);cyl(.18,.07,mat('#596a8a'),x,1.48,-.28,desk,12);cyl(.085,.06,cyan,x,1.75,-.28,desk,8);box(.38,.035,.02,pink,x,1.98,-.28,desk)}
 // MIDI keyboard, faders, knobs and status lights.
 box(2.2,.12,.48,navy,0,1.02,.37,desk);for(let i=0;i<22;i++){box(.075,.035,.38,i%3?mat('#e8d8d0'):mat('#6f7190'),-.99+i*.095,1.1,.38,desk);if(i%3===0)box(.045,.025,.18,dark,-.99+i*.095,1.125,.38,desk)}
 for(let i=0;i<12;i++){cyl(.035,.06,cyan,-.8+i*.145,1.04,-.2,desk,8);box(.035,.12,.035,pink,-.8+i*.145,1.08,.04,desk)}
 // Right-side equipment rack with pixel LEDs.
 const rack=group(4.05,0,-.4,-Math.PI/2,'speakers');box(.85,1.8,.7,navy,0,.9,0,rack);for(let i=0;i<6;i++){box(.72,.19,.04,mat('#34304d'),0,.2+i*.25,.38,rack);for(let j=0;j<5;j++)box(.045,.045,.02,j%2?cyan:pink,-.26+j*.12,.2+i*.25,.41,rack)}
 // Lounge sofa, blocky modular silhouette with pixel cushions.
 const sofa=group(-3.2,0,.85,Math.PI/2);box(2.7,.42,1.05,mat('#343d59'),0,.42,0,sofa);box(2.7,.72,.24,mat('#242b45'),0,.88,-.4,sofa);for(const x of [-1.32,1.32])box(.24,.7,1.05,mat('#242b45'),x,.63,0,sofa);
 for(const x of [-.83,0,.83]){box(.8,.18,.72,mat('#58617c'),x,.68,.1,sofa);box(.7,.35,.2,mat('#6d6689'),x,.94,-.24,sofa)}
 // Pixel rug with stepped border and block motifs.
 box(3.35,.035,2.25,mat('#3e365c'),-3.1,.04,.65);box(3.1,.015,2.0,mat('#76506d'),-3.1,.065,.65);box(2.85,.012,1.75,mat('#2c5470'),-3.1,.078,.65);
 for(let i=0;i<11;i++)box(.09,.012,.09,i%2?pink:cyan,-4.35+i*.25,.09,-.13);
 // Low coffee table and little warm lamp.
 box(1.35,.16,.85,mat('#4a3548'),-3.1,.55,-.55);box(.12,.42,.12,navy,-3.1,.28,-.55);cyl(.09,.12,lightmat,-3.1,.67,-.55);
 // Art and posters in bright pixel frames.
 for(const [x,y,c] of [[-4.9,2.15,'#ed7891'],[4.9,2.15,'#39c9d4']]){box(.08,1.5,1.2,wood,x,y,-.4);box(.04,1.34,1.05,glow(c),x+(x<0?.05:-.05),y,-.4)}
 // Vinyl shelves, plant blocks, and small CRT screen.
 const shelf=group(4.45,0,1.5,-Math.PI/2,'posters');box(1.15,.12,.55,wood,0,.1,0,shelf);box(1.15,.12,.55,wood,0,1.2,0,shelf);for(let i=0;i<17;i++)box(.045,.85,.4,[purple,pink,cyan,wood][i%4],-.5+i*.06,.65,0,shelf);
 box(.75,.58,.5,blue,-4.1,.45,2.65);box(.62,.44,.04,glow('#17213c'),-4.1,.48,2.92);box(.4,.04,.02,cyan,-4.1,.3,2.95);
 // Suspended warm bulbs and neon strips.
 for(let i=0;i<7;i++){const x=-4.2+i*1.4;box(.035,.42,.035,mat('#5a526d'),x,3.12,-.4);box(.13,.13,.13,lightmat,x,2.88,-.4);point(x,2.8,-.4,i%2?'#ff9b80':'#52d7e5',.7)}
 point(0,2.8,-2.8,'#ed6399',1.8);point(-3.5,2.2,1,'#36c9d9',1.1);point(3.6,2.2,1,'#a36bff',1.1);
 const hemi=new THREE.HemisphereLight('#a9a0d4','#171222',1.15);scene.add(hemi);const key=new THREE.DirectionalLight('#f8c5a2',1.4);key.position.set(-3,6,3);scene.add(key);
 // Navigation, collisions and interaction.
 const ray=new THREE.Raycaster();ray.far=5.2;const keys={};let yaw=0,pitch=-.04,drag=null,target=null,raf=0;const velocity=new THREE.Vector2(),speed=2.55;
 const free=(x,z)=>Math.abs(x)<4.72&&Math.abs(z)<3.7&&!((x>-4.7&&x<-1.05&&z>-3.75&&z<-.95)||(x>1.3&&x<4.75&&z>-3.65&&z<-2));
 const down=e=>{drag=[e.clientX,e.clientY];renderer.domElement.setPointerCapture(e.pointerId)};const move=e=>{if(!drag)return;yaw-=(e.clientX-drag[0])*.0044;pitch=THREE.MathUtils.clamp(pitch-(e.clientY-drag[1])*.0038,-.72,.58);drag=[e.clientX,e.clientY]};const up=()=>drag=null;
 const interact=()=>target&&onSelect(target);const handleKey=e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){keys[k]=e.type==='keydown';e.preventDefault()}else if(e.type==='keydown'&&(k==='enter'||k===' '))interact()};
 renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('pointerup',up);renderer.domElement.addEventListener('pointercancel',up);addEventListener('keydown',handleKey);addEventListener('keyup',handleKey);
 const resize=()=>{const w=Math.max(1,root.clientWidth),h=Math.max(1,root.clientHeight);const scale=.58;renderer.setSize(Math.max(320,Math.floor(w*scale)),Math.max(180,Math.floor(h*scale)),false);camera.aspect=w/h;camera.updateProjectionMatrix()};const observer=new ResizeObserver(resize);observer.observe(root);resize();
 const clock=new THREE.Clock();const loop=()=>{raf=requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;const f=Number(!!(keys.w||keys.arrowup))-Number(!!(keys.s||keys.arrowdown)),s=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft));const wish=new THREE.Vector2((-Math.sin(yaw)*f+Math.cos(yaw)*s)*speed,(-Math.cos(yaw)*f-Math.sin(yaw)*s)*speed);if(wish.lengthSq()>speed*speed)wish.normalize().multiplyScalar(speed);velocity.lerp(wish,1-Math.exp(-(wish.lengthSq()?7:5)*dt));const dx=velocity.x*dt,dz=velocity.y*dt;if(free(camera.position.x+dx,camera.position.z))camera.position.x+=dx;else velocity.x=0;if(free(camera.position.x,camera.position.z+dz))camera.position.z+=dz;else velocity.y=0;camera.position.y=1.62+Math.sin(t*7)*Math.min(.012,velocity.length()*.004);camera.rotation.set(pitch,yaw,s*.018);hemi.intensity=stateRef.current==='AFTER HOURS'?.5:1.15;key.intensity=stateRef.current==='AFTER HOURS'?.75:1.4;ray.setFromCamera(new THREE.Vector2(0,0),camera);const hits=ray.intersectObjects(scene.children,true);let hit=hits[0]?.object;while(hit&&!hit.userData.panel)hit=hit.parent;target=hit?.userData.panel||null;hint.textContent=target?'A  /  '+({calendar:'BOOK A SESSION',tv:'STUDIO SCREEN',computer:'ATELIER CONTROL',speakers:'LISTEN / BEATS',posters:'ARTWORK',door:'STUDIO INFO'}[target]||'INTERACT'):'';renderer.render(scene,camera)};loop();
 return {keys,interact,setColor(c){scene.traverse(o=>{if(o.isPointLight&&o.color.getHexString()==='36c9d9')o.color.set(c)});localStorage.setItem('atelier-color',c)},dispose(){cancelAnimationFrame(raf);observer.disconnect();removeEventListener('keydown',handleKey);removeEventListener('keyup',handleKey);renderer.domElement.removeEventListener('pointerdown',down);renderer.domElement.removeEventListener('pointermove',move);renderer.domElement.removeEventListener('pointerup',up);renderer.domElement.removeEventListener('pointercancel',up);renderer.dispose();renderer.domElement.remove()}}
}
