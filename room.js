import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export function startRoom(root,hint,onSelect,stateRef){
 const scene=new THREE.Scene();scene.background=new THREE.Color('#111817');scene.fog=new THREE.Fog('#111817',13,27);
 const camera=new THREE.PerspectiveCamera(67,1,.08,50);camera.rotation.order='YXZ';camera.position.set(0,1.62,3.15);
 const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 root.appendChild(renderer.domElement);renderer.domElement.style.cssText='display:block;width:100%;height:100%;touch-action:none;outline:none';
 const mat=(c,r=.7,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 const plaster=mat('#a79f8c',.92),dark=mat('#1b2422',.8),olive=mat('#465047',.88),clay=mat('#965f45',.82),brass=mat('#a88a56',.3,.78),black=mat('#101414',.4,.15),felt=mat('#343e38',.98),linen=mat('#b4aa96',.94),stone=mat('#77786d',.88),glass=new THREE.MeshPhysicalMaterial({color:'#a9c5bb',roughness:.16,metalness:.1,transparent:true,opacity:.22,transmission:.32,thickness:.08});
 const emiss=(c,e,i)=>new THREE.MeshStandardMaterial({color:c,emissive:e,emissiveIntensity:i,roughness:.3});
 const warm=emiss('#ffe2b2','#ffad58',2.2),greenGlow=emiss('#c8e0b0','#83b76b',1.25),screen=emiss('#a6c4ae','#315e4b',.5);
 const add=(g,m,x,y,z,p=scene)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o};
 const box=(w,h,d,m,x,y,z,p=scene,r=.035)=>add(new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.1,h/2.1,d/2.1)),m,x,y,z,p);
 const cyl=(a,b,h,m,x,y,z,p=scene,n=24)=>add(new THREE.CylinderGeometry(a,b,h,n),m,x,y,z,p);
 const ball=(r,m,x,y,z,p=scene)=>add(new THREE.SphereGeometry(r,20,14),m,x,y,z,p);
 const tube=(pts,r,m,p=scene)=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(v=>new THREE.Vector3(...v))),32,r,8,false),m,0,0,0,p);
 const group=(x,y,z,ry=0,panel=null)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.userData.panel=panel;scene.add(g);return g};
 const light=(x,y,z,c,power,range)=>{const l=new THREE.PointLight(c,power,range,1.7);l.position.set(x,y,z);scene.add(l);return l};
 const floor=mat('#51483b',.38),floorTop=mat('#756c5b',.52);
 // New architectural language: quiet brutalist listening salon, curved plaster, ribbed oak and moss green.
 box(10,.25,8,floor,0,-.14,0);box(10,.18,8,mat('#202824'),0,3.42,0);
 box(10,3.45,.22,plaster,0,1.62,-4.05);box(10,3.45,.22,dark,0,1.62,4.05);box(.22,3.45,8,plaster,-5.05,1.62,0);box(.22,3.45,8,dark,5.05,1.62,0);
 // Large honed-stone floor slabs with offset joints and inset brass lines.
 for(let z=-3.6;z<3.7;z+=1.2)for(let x=-4.5;x<4.8;x+=1.8){box(1.76,.035,1.16,floorTop,x,.015,z);box(1.7,.012,1.1,mat((Math.round(x+z)%2)?'#756d5d':'#827866',.46),x,.039,z)}
 for(const x of [-4.7,4.7])box(.055,.09,7.6,brass,x,.04,0);
 // Ribbed oak feature wall and inset green acoustic fabric bays.
 box(9.7,3.12,.16,mat('#40372d',.56),0,1.68,-3.91);
 for(let i=0;i<47;i++){const x=-4.65+i*.202;box(.055,2.95,.11,i%4===0?brass:mat('#76543a',.58),x,1.68,-3.79)}
 for(const x of [-3.6,-1.2,1.2,3.6]){box(1.85,1.7,.12,olive,x,1.9,-3.68);for(let j=0;j<9;j++)box(.045,1.5,.04,mat(j%2?'#354039':'#566052'),x-.76+j*.19,1.9,-3.59)}
 // Plaster side walls, sculptural vertical acoustic fins and clay inserts.
 for(const side of [-1,1])for(let i=0;i<8;i++){const z=-3.25+i*.92;box(.11,2.5,.58,side<0?clay:olive,side*4.86,1.72,z);box(.06,2.28,.43,felt,side*4.78,1.72,z);for(let j=0;j<5;j++)box(.028,2.1,.035,mat('#697267'),side*4.74,1.72,z-.16+j*.08)}
 // Ceiling: floating acoustic baffles in staggered dark green felt, recessed warm linear slots.
 for(let i=0;i<6;i++){const x=-3.7+i*1.48;box(.88,.16,5.6,felt,x,3.16,0);box(.08,.035,5.2,warm,x+.38,3.06,0);for(const z of [-2.4,2.4])cyl(.014,.014,.16,brass,x,3.3,z)}
 for(const z of [-3.72,3.72])box(9.2,.045,.045,warm,0,3.25,z);
 light(0,3.0,-1,'#ffb96c',2.2,7);light(0,3,2,'#d7c39a',1.5,6);
 // Central listening desk in smoked oak, not a gaming console.
 const desk=group(1.85,0,-2.62,0,'computer');
 box(3.55,.18,1.28,mat('#4b382c',.35),0,.82,0,desk,.07);box(3.34,.045,1.12,black,0,.93,0,desk);
 for(const x of [-1.48,1.48]){box(.18,.78,.9,dark,x,.4,0,desk);box(.28,.08,1,brass,x,.79,0,desk)}
 box(2.65,.06,.55,mat('#252c29',.4),0,1.0,-.18,desk);
 for(let i=0;i<12;i++){const x=-1.05+i*.19;cyl(.042,.042,.035,brass,x,1.055,-.28,desk);box(.028,.13,.035,linen,x,1.08,-.02,desk,.006);box(.09,.015,.045,i%3?greenGlow:warm,x,1.04,.24,desk)}
 // One large monitor with a calm green DAW display and brass frame.
 const mon=group(1.85,2.15,-3.18,0,'computer');box(2.55,1.38,.1,brass,0,0,0,mon,.05);box(2.43,1.26,.035,black,0,0,.07,mon,.025);box(2.31,1.14,.015,mat('#18241f'),0,0,.095,mon,.01);
 for(let i=0;i<8;i++){box(2.05,.022,.008,i%3===0?warm:screen,0,.43-i*.105,.108,mon,.002);for(let j=0;j<7;j++)box(.035,.035+(j%3)*.035,.008,mat('#4c8064'),-.9+j*.29,-.23-i*.001,.11,mon,.002)}
 box(.18,.3,.16,brass,0,-.85,0,mon);box(.8,.055,.38,black,0,-1,0,mon);
 // Studio monitors, wood veneer cabinets and brass driver rings.
 const speaker=(x,z)=>{const s=group(x,1.55,z,0,'speakers');box(.68,1.15,.58,mat('#60442f',.36),0,0,0,s,.055);box(.59,1.04,.04,black,0,0,.31,s);for(const [y,r] of [[-.25,.22],[.27,.12]]){cyl(r,r,.035,brass,0,y,.34,s,32).rotation.x=Math.PI/2;cyl(r*.82,r*.82,.04,black,0,y,.365,s,32).rotation.x=Math.PI/2;ball(r*.43,mat('#555b53',.38,.3),0,y,.39,s)}ball(.018,warm,0,.48,.34,s)};
 speaker(-.45,-3.2);speaker(4.05,-3.1);
 // Vocal booth moved to rear-left: rounded plaster portal, fluted glass, green felt.
 const booth=group(-2.75,0,-2.45,0,'calendar');box(2.05,.16,2.45,clay,0,.08,0,booth);
 for(const x of [-1,1])box(.13,2.95,.16,brass,x,1.5,0,booth);
 box(2.05,.14,.16,brass,0,2.96,0,booth);box(1.78,2.7,.04,glass,0,1.52,-.04,booth);
 for(let i=0;i<6;i++)box(.035,2.5,.06,mat('#a2b9a7',.3,.15),-.72+i*.29,1.5,.02,booth);
 for(let i=0;i<4;i++)box(.36,.8,.08,felt,-.63+i*.42,1.75,-1.12,booth);
 const mic=group(-2.75,0,-2.5);cyl(.018,.018,1.05,brass,-.1,1.55,.5,mic);ball(.09,black,-.1,2.1,.5,mic);add(new THREE.TorusGeometry(.23,.018,10,40),brass,.2,1.95,.83,mic);tube([[-.1,1.8,.5],[.2,1.55,.65],[.2,1.2,.82]],.018,black,mic);
 box(.2,.08,.08,warm,-3.55,2.78,-3.52);light(-3.5,2.55,-3.3,'#ffb15e',2.5,3);
 // Listening lounge: curved modular seating, textured linen and low monolithic stone table.
 const sofa=group(-3.35,0,.9,Math.PI/2);box(2.65,.42,1.05,mat('#344039',.95),0,.42,0,sofa,.16);box(2.65,.7,.25,mat('#26332d',.94),0,.88,-.39,sofa,.13);
 for(const x of [-1.32,1.32])box(.24,.68,1,mat('#26332d',.92),x,.63,0,sofa,.12);
 for(const x of [-.8,0,.8]){box(.78,.2,.72,linen,x,.68,.08,sofa,.1);box(.7,.34,.2,mat('#687263',.96),x,.94,-.24,sofa,.1)}
 const rug=box(3.1,.045,2.15,mat('#8c806c',.98),-3.1,.04,.65);for(let i=0;i<13;i++)box(2.9,.009,.012,i%2?clay:linen,-3.1,.068,.65-.95+i*.15);
 const table=group(-3.1,0,-.55);box(1.5,.18,.95,stone,0,.58,0,table,.13);for(const x of [-.55,.55])box(.12,.48,.12,black,x,.28,0,table);cyl(.14,.14,.03,brass,-.3,.69,-.12,table);cyl(.085,.075,.16,linen,-.3,.78,-.12,table);
 // Sculptural floor lamp, warm paper shade and framed abstract art.
 const lamp=group(-4.3,0,1.8);cyl(.035,.035,1.8,brass,0,.9,0,lamp);cyl(.2,.3,.28,warm,0,1.88,0,lamp);light(-4.3,1.95,1.8,'#ffc47e',3,4);
 const art=group(-4.91,2.0,-.4,Math.PI/2,'posters');box(1.35,1.55,.12,brass,0,0,0,art);box(1.22,1.42,.04,mat('#27352e'),0,0,.08,art);for(let i=0;i<4;i++){const b=box(.12,.9,.03,[clay,linen,olive,brass][i],-.36+i*.24,0,.11,art);b.rotation.z=(i-1.5)*.12}
 // Brass-trim equipment rack and reel-to-reel feature.
 const rack=group(4.3,0,-.35,-Math.PI/2,'computer');box(.8,1.72,.72,black,0,.86,0,rack);
 for(let i=0;i<6;i++){const y=.2+i*.245;box(.7,.2,.035,mat('#303a34'),0,y,.38,rack);for(let j=0;j<4;j++){cyl(.03,.03,.035,brass,-.24+j*.14,y,.42,rack).rotation.x=Math.PI/2;ball(.012,j%2?greenGlow:warm,-.24+j*.14,y+.05,.44,rack)}box(.12,.11,.015,i%2?greenGlow:warm,.22,y,.43,rack)}
 for(const x of [-.22,.22]){cyl(.2,.2,.04,brass,x,1.9,.42,rack).rotation.x=Math.PI/2;cyl(.16,.16,.045,black,x,1.9,.45,rack).rotation.x=Math.PI/2;cyl(.025,.025,.05,brass,x,1.9,.48,rack).rotation.x=Math.PI/2}
 // Vinyl library, record sleeves and a turntable plinth.
 const vinyl=group(4.45,0,1.5,-Math.PI/2,'speakers');box(1.2,.12,.65,mat('#5a4030',.45),0,.1,0,vinyl);box(1.2,.12,.65,mat('#5a4030',.45),0,.9,0,vinyl);
 for(const x of [-.55,0,.55])box(.055,.7,.58,brass,x,.5,0,vinyl);
 for(let i=0;i<18;i++)box(.035,.58,.42,[mat('#4b5a4a'),clay,mat('#252d2a'),linen][i%4],-.48+i*.056,.5,0,vinyl,.006);
 const turn=group(3.95,.95,2.15);box(.75,.1,.62,black,0,0,0,turn);cyl(.23,.23,.025,brass,0,.065,0,turn);cyl(.19,.19,.02,black,0,.085,0,turn);tube([[.27,.13,-.2],[.34,.13,-.1],[.3,.13,.12]],.012,brass,turn);
 // Door and tactile sign, with a quiet green illuminated marker.
 const door=group(0,0,3.94,Math.PI,'door');box(1.35,2.5,.15,clay,0,1.25,0,door);box(1.12,2.25,.04,mat('#3a4139'),0,1.25,.1,door);box(.34,.04,.025,brass,0,2.55,.13,door);ball(.045,brass,.45,1.2,.14,door);
 const sign=group(0,2.78,-3.88,0,'posters');box(2.2,.48,.13,brass,0,0,0,sign);box(2.08,.36,.04,mat('#27372e'),0,0,.08,sign);box(1.55,.035,.02,warm,0,0,.11,sign);
 // Plant life in rough ceramic vessels, broad leaves.
 for(const [x,z] of [[-4,-2.9],[-4,3],[3.8,3]]){cyl(.27,.2,.38,mat('#7d6a53',.88),x,.2,z);cyl(.28,.28,.035,stone,x,.41,z);for(let i=0;i<12;i++){const a=i*2.399,h=.38+(i%4)*.13;tube([[x,.42,z],[x+Math.cos(a)*.12,.42+h*.6,z+Math.sin(a)*.12],[x+Math.cos(a)*.29,.42+h,z+Math.sin(a)*.29]],.022,mat(i%2?'#5e7657':'#82916a'))}}
 // Soft, layered lighting. Warm ceiling wash, brass wall grazing and restrained green accent.
 const hemi=new THREE.HemisphereLight('#e0d9c8','#202a24',.72);scene.add(hemi);
 const key=new THREE.DirectionalLight('#fff0d6',2.1);key.position.set(-3.5,6,3);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-8;key.shadow.camera.right=8;key.shadow.camera.top=7;key.shadow.camera.bottom=-7;key.shadow.camera.near=.5;key.shadow.camera.far=20;key.shadow.bias=-.00015;key.shadow.normalBias=.018;scene.add(key);
 for(const [x,y,z,c,p,d] of [[-3,2.8,-2,'#ffb66d',2.4,5],[2,2.7,-2,'#d8c29a',1.8,5],[3.8,2.5,1,'#91b77c',1.3,4],[-3.8,2,.8,'#d0a879',1.5,4]])light(x,y,z,c,p,d);
 // Grounded wall-wash spots, deliberately restrained to preserve texture detail.
 for(const x of [-3.8,-1.3,1.3,3.8]){const s=new THREE.SpotLight('#d2b88e',22,7,Math.PI/4,.72,1.5);s.position.set(x,3.15,-3.25);s.target.position.set(x,1.1,-3.7);scene.add(s,s.target)}
 // Navigation and interaction.
 const ray=new THREE.Raycaster();ray.far=5.2;const keys={};let yaw=0,pitch=-.04,drag=null,target=null,raf=0;
 const free=(x,z)=>Math.abs(x)<4.72&&Math.abs(z)<3.7&&!((x>-4.7&&x<-1.05&&z>-3.75&&z<-.95)||(x>1.3&&x<4.75&&z>-3.65&&z<-2));
 const velocity=new THREE.Vector2(),speed=2.55;
 const down=e=>{drag=[e.clientX,e.clientY];renderer.domElement.setPointerCapture(e.pointerId)};const move=e=>{if(!drag)return;yaw-=(e.clientX-drag[0])*.0044;pitch=THREE.MathUtils.clamp(pitch-(e.clientY-drag[1])*.0038,-.72,.58);drag=[e.clientX,e.clientY]};const up=()=>drag=null;
 const interact=()=>target&&onSelect(target);
 const handleKey=e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){keys[k]=e.type==='keydown';e.preventDefault()}else if(e.type==='keydown'&&(k==='enter'||k===' '))interact()};
 renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('pointerup',up);renderer.domElement.addEventListener('pointercancel',up);addEventListener('keydown',handleKey);addEventListener('keyup',handleKey);
 const resize=()=>{const w=Math.max(1,root.clientWidth),h=Math.max(1,root.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};const observer=new ResizeObserver(resize);observer.observe(root);resize();
 const clock=new THREE.Clock();const loop=()=>{raf=requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;const f=Number(!!(keys.w||keys.arrowup))-Number(!!(keys.s||keys.arrowdown)),s=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft));const wish=new THREE.Vector2((-Math.sin(yaw)*f+Math.cos(yaw)*s)*speed,(-Math.cos(yaw)*f-Math.sin(yaw)*s)*speed);if(wish.lengthSq()>speed*speed)wish.normalize().multiplyScalar(speed);velocity.lerp(wish,1-Math.exp(-(wish.lengthSq()?7:5)*dt));const dx=velocity.x*dt,dz=velocity.y*dt;if(free(camera.position.x+dx,camera.position.z))camera.position.x+=dx;else velocity.x=0;if(free(camera.position.x,camera.position.z+dz))camera.position.z+=dz;else velocity.y=0;camera.position.y=1.62+Math.sin(t*7)*Math.min(.012,velocity.length()*.004);camera.rotation.set(pitch,yaw,s*.018);const mode=stateRef.current;hemi.intensity=mode==='AFTER HOURS'?.35:.72;key.intensity=mode==='AFTER HOURS'?.8:2.1;ray.setFromCamera(new THREE.Vector2(0,0),camera);const hits=ray.intersectObjects(scene.children,true);let hit=hits[0]?.object;while(hit&&!hit.userData.panel)hit=hit.parent;target=hit?.userData.panel||null;hint.textContent=target?'A  /  '+({calendar:'BOOK A SESSION',tv:'STUDIO SCREEN',computer:'ATELIER CONTROL',speakers:'LISTEN / BEATS',posters:'ARTWORK',door:'STUDIO INFO'}[target]||'INTERACT'):'';renderer.render(scene,camera)};loop();
 return {keys,interact,setColor(c){scene.traverse(o=>{if(o.isPointLight&&o.color.getHexString()==='d0a879')o.color.set(c)});localStorage.setItem('atelier-color',c)},dispose(){cancelAnimationFrame(raf);observer.disconnect();removeEventListener('keydown',handleKey);removeEventListener('keyup',handleKey);renderer.domElement.removeEventListener('pointerdown',down);renderer.domElement.removeEventListener('pointermove',move);renderer.domElement.removeEventListener('pointerup',up);renderer.domElement.removeEventListener('pointercancel',up);renderer.dispose();renderer.domElement.remove()}};
}
