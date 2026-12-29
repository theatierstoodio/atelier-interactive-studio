import React,{useEffect,useRef,useState} from 'react';
import * as THREE from 'three';

const panels={
 calendar:['STUDIO CALENDAR','Choose a date and request a session. Live availability and studio approval will be connected in the booking-system phase.'],
 tv:['ARTIST SCREEN','Your room screen will be able to play an optional YouTube video or an embeddable Instagram post or Reel.'],
 computer:['ATELIER SERVICES','Recording, production, mixing, mastering and visual content.'],
 speakers:['MUSIC / BEATS','Browse Atelier productions, available beats and released projects.'],
 posters:['YOUR WORK','Your portfolio, releases and selected artwork can live on these walls.'],
 door:['FIND ATELIER','Studio location, directions and direct contact details.'],
 customize:['ROOM CUSTOMIZATION','Choose your room lighting and screen content. Your personal room settings will be saved to your profile when accounts are connected.']
};

function BookingCalendar(){
 const today=new Date();today.setHours(0,0,0,0);
 const [month,setMonth]=useState(new Date(today.getFullYear(),today.getMonth(),1));
 const [date,setDate]=useState(''),[name,setName]=useState(''),[email,setEmail]=useState(''),[service,setService]=useState('Recording session'),[time,setTime]=useState('Flexible'),[notes,setNotes]=useState(''),[prepared,setPrepared]=useState(false);
 const y=month.getFullYear(),m=month.getMonth(),count=new Date(y,m+1,0).getDate(),offset=new Date(y,m,1).getDay();
 const key=d=>y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
 return <div className="booking"><div className="booking-heading"><p className="eyebrow">ATELIER // BOOKING TERMINAL</p><h2>RESERVE A SESSION</h2><p>Choose your preferred date and session details.</p></div>
 <div className="calendar-shell"><div className="calendar-top"><div><span className="calendar-kicker">SELECT DATE</span><h3>{month.toLocaleDateString('en-GB',{month:'long',year:'numeric'})}</h3></div><div className="month-nav"><button type="button" disabled={y===today.getFullYear()&&m===today.getMonth()} onClick={()=>setMonth(new Date(y,m-1,1))}>‹</button><button type="button" onClick={()=>setMonth(new Date(y,m+1,1))}>›</button></div></div>
 <div className="calendar-grid">{['SUN','MON','TUE','WED','THU','FRI','SAT'].map(d=><span className="weekday" key={d}>{d}</span>)}{Array.from({length:offset},(_,i)=><span className="calendar-empty" key={'e'+i}/>)}{Array.from({length:count},(_,i)=>{const d=i+1,v=key(d),dt=new Date(y,m,d),past=dt<today;return <button type="button" key={v} disabled={past} className={'calendar-day'+(date===v?' chosen':'')} onClick={()=>{setDate(v);setPrepared(false)}}>{d}</button>})}</div>
 <p className="calendar-note"><b>Booking prototype:</b> dates are selectable, but live availability, slot locking and request delivery are not connected yet. We will not present unverified dates as confirmed availability.</p></div>
 <form className="booking-form" onSubmit={e=>{e.preventDefault();setPrepared(true)}}><div className="selected-date"><span>PREFERRED DATE</span><strong>{date||'Select a date above'}</strong></div>
 <div className="time-picker"><span className="field-title">PREFERRED TIME</span><div className="time-options">{['Morning','Afternoon','Evening','Flexible'].map(t=><button type="button" key={t} className={time===t?'time-option active':'time-option'} onClick={()=>setTime(t)}>{t}</button>)}</div></div>
 <label>Your name<input required value={name} onChange={e=>setName(e.target.value)} placeholder="Name"/></label><label>Email address<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@email.com"/></label>
 <label>Session type<select value={service} onChange={e=>setService(e.target.value)}><option>Recording session</option><option>Music production</option><option>Mixing & mastering</option><option>Content / visual session</option><option>Other / discuss</option></select></label>
 <label>Project details (optional)<textarea value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Tell us what you're working on..."/></label>
 <button className="action booking-submit" type="submit" disabled={!date}>PREVIEW BOOKING REQUEST ↗</button>
 {prepared&&<div className="request-message"><b>LOCAL PREVIEW ONLY</b><br/>Your request details are ready, but this prototype does not send or store bookings. Database, real availability, admin approval and notifications still need implementation.</div>}</form></div>
}

function StudioWorld({onSelect,roomState}){
 const host=useRef(null),controls=useRef({}),selectRef=useRef(onSelect),interactRef=useRef(()=>{});
 useEffect(()=>{selectRef.current=onSelect},[onSelect]);
 useEffect(()=>{
  if(!host.current)return;
  const root=host.current,scene=new THREE.Scene();scene.background=new THREE.Color('#06111b');scene.fog=new THREE.Fog('#06111b',15,34);
  const camera=new THREE.PerspectiveCamera(66,1,.1,90);camera.position.set(0,1.66,6.6);camera.rotation.order='YXZ';
  const renderer=new THREE.WebGLRenderer({antialias:false,alpha:false});renderer.setPixelRatio(1);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;root.appendChild(renderer.domElement);
  const world=new THREE.Group();scene.add(world);
  const mat=(color,roughness=1,metalness=0,emissive=null,power=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness,emissive:emissive||color,emissiveIntensity:power});
  const m={concrete:mat('#17242e'),panel:mat('#202d36'),black:mat('#080e15',.75),steel:mat('#34414a',.48,.55),floor:mat('#26323b',.84),wood:mat('#49372e'),wood2:mat('#302a28'),cyan:mat('#28c9f3',.35,.1,'#08aeea',2.4),cyanDim:mat('#123c52',.45,.1,'#087eae',.8),screen:mat('#071b2b',.25,0,'#087eb7',1.25),gold:mat('#f3c477',.55,0,'#d99a45',1.8),fabric:mat('#263b4c'),fabric2:mat('#344a5a'),leaf:mat('#315c48'),paper:mat('#b4c5c7'),rubber:mat('#111820')};
  const add=(g,ma,x,y,z,p=world)=>{const o=new THREE.Mesh(g,ma);o.position.set(x,y,z);p.add(o);return o};
  const box=(x,y,z,w,h,d,ma,p=world)=>add(new THREE.BoxGeometry(w,h,d),ma,x,y,z,p);
  const light=(x,y,z,color,intensity,distance)=>{const l=new THREE.PointLight(color,intensity,distance,2);l.position.set(x,y,z);scene.add(l)};
  const sphere=(x,y,z,r,ma)=>add(new THREE.SphereGeometry(r,8,6),ma,x,y,z);
  const cyl=(x,y,z,r,h,ma,segments=12)=>add(new THREE.CylinderGeometry(r,r,h,segments),ma,x,y,z);
  scene.add(new THREE.HemisphereLight('#a9d8ee','#101722',1.25));const key=new THREE.DirectionalLight('#a9d9f0',1.15);key.position.set(-3,8,5);scene.add(key);
  light(0,3.3,-2,'#13bafa',32,18);light(-4,2.7,-2,'#159fd7',14,10);light(5,2.8,-2,'#159fd7',15,10);
  // Underground room shell, ceiling grid and ribbed concrete walls.
  box(0,-.16,-1,14,.32,10,m.floor);box(0,4.05,-1,14,.22,10,m.black);
  box(0,2,-6,14,4,.24,m.concrete);box(-7,2,-1,.24,4,10,m.concrete);box(7,2,-1,.24,4,10,m.concrete);
  for(let x=-6.55;x<=6.55;x+=1.05){box(x,2,-5.84,.045,3.72,.035,m.steel);box(x,3.91,-1,.12,.15,9.7,m.black)}
  for(let z=-5.4;z<3.6;z+=1.35)box(0,3.91,z,13.8,.12,.12,m.steel);
  // Long cyan architectural strips, recessed wall light and floor-level guide lighting.
  for(const [x,z,len] of [[-5.2,-2.8,2.9],[0,-1.7,1.4],[5.3,-2.8,3.3]]){box(x,3.78,z,.065,.045,len,m.cyan);light(x,3.45,z,'#16bfff',5,5)}
  box(5.95,2.5,-5.78,.07,2.65,.08,m.cyan);box(5.95,3.85,-5.78,1.8,.055,.08,m.cyan);
  box(-4.3,.12,-4.95,3.1,.07,.08,m.cyan);light(-4.3,.28,-4.9,'#16bfff',3,4);
  // Back wall: centered sound-lock / vocal booth doorway with glass and visible microphone silhouette.
  box(0,1.8,-5.76,3.05,3.15,.18,m.steel);box(0,1.78,-5.64,2.72,2.9,.05,mat('#0b2638',.22,.2,'#0878b4',.35));
  box(-1.36,1.8,-5.58,.075,2.8,.08,m.black);box(1.36,1.8,-5.58,.075,2.8,.08,m.black);box(0,3.24,-5.57,2.85,.1,.16,m.black);
  box(0,1.78,-5.53,.045,2.7,.04,m.steel);box(-.68,1.78,-5.53,.035,2.7,.04,m.steel);
  box(0,3.5,-5.48,2.1,.12,.18,m.black);box(0,3.59,-5.37,1.5,.055,.06,m.cyan);
  // Cyan Atelier sign, built from blocky luminous strokes.
  const signText=(text,x,y,z,scale)=>{const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;const ctx=canvas.getContext('2d');ctx.clearRect(0,0,512,96);ctx.font='bold 64px monospace';ctx.textAlign='center';ctx.fillStyle='#56ddff';ctx.shadowColor='#12bfff';ctx.shadowBlur=22;ctx.fillText(text,256,69);const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;const o=add(new THREE.PlaneGeometry(scale,scale*.19),new THREE.MeshBasicMaterial({map:tex,transparent:true}),x,y,z);return o};
  signText('ATELIER',0,3.35,-5.38,2.25);light(0,3.25,-5.0,'#16bfff',5,5);
  // Mic stand and booth acoustic foam.
  box(0,.82,-4.9,.045,1.45,.045,m.steel);box(0,1.55,-4.9,.035,.8,.035,m.steel);box(0,1.96,-4.9,.16,.22,.13,m.black);box(-.22,.1,-4.9,.48,.035,.42,m.black);
  for(let x=-1.1;x<=1.1;x+=.28)box(x,1.75,-5.48,.16,2.2,.025,m.fabric);
  // Left wall screen, console shelf and record library.
  box(-5.92,2.45,-4.15,2.0,1.48,.18,m.black);const tv=box(-5.8,2.45,-4.04,1.75,1.22,.025,m.screen);tv.userData.panel='tv';
  for(let i=0;i<18;i++)box(-6.58+(i%9)*.18,2.35-Math.floor(i/9)*.17,-4.015,.13,.025,.012,i%3===0?m.cyan:m.paper);
  box(-5.75,.82,-3.65,2.5,.18,.72,m.wood);box(-5.75,.43,-3.65,2.35,.58,.6,m.black);
  for(let i=0;i<12;i++){box(-6.75+i*.18,.95,-3.28,.035,.32,.3,m.steel);box(-6.72+i*.18,.95,-3.26,.012,.27,.25,i%3?m.fabric:m.gold)}
  // Large wall calendar near the entrance sightline, framed and lit.
  const cal=new THREE.Group();cal.position.set(-6.82,2.05,-1.15);cal.rotation.y=Math.PI/2;world.add(cal);
  box(0,0,0,1.45,1.75,.12,m.black,cal);box(0,0,.08,1.34,1.63,.025,m.screen,cal);
  box(0,.61,.12,1.34,.3,.04,m.cyanDim,cal);box(0,.68,.15,1.1,.035,.02,m.cyan,cal);
  for(let r=0;r<5;r++)for(let c=0;c<7;c++){box(-.52+c*.17,.27-r*.16,.13,.12,.105,.025,(r===2&&c===3)?m.gold:m.cyanDim,cal);if((r+c)%3===0)box(-.52+c*.17,.27-r*.16,.15,.035,.018,.012,m.paper,cal)}
  box(0,1.0,.02,.9,.055,.18,m.steel,cal);box(0,.96,.12,.78,.025,.08,m.gold,cal);light(-6.1,2.8,-1.15,'#31caff',8,4);
  const calendarHit=box(-6.68,2.05,-1.15,.55,1.9,.85,m.screen);calendarHit.userData.panel='calendar';
  // Lounge corner: deep sofa, segmented cushions, pillows, rug and coffee table.
  box(-4.8,.55,1.55,3.45,.62,1.2,m.fabric);box(-4.8,1.12,2.0,3.45,1.0,.34,m.fabric);box(-6.43,.95,1.5,.28,1.1,1.25,m.fabric2);box(-3.17,.95,1.5,.28,1.1,1.25,m.fabric2);
  for(const x of [-5.85,-4.8,-3.75]){box(x,.92,1.38,.83,.3,.78,m.fabric2);box(x,1.42,1.91,.7,.56,.18,m.fabric)}
  for(const x of [-6.1,-3.55]){box(x,.1,1.5,.12,.2,.12,m.black)}
  box(-4.75,.035,-.1,4.15,.06,3.2,m.black);
  // Rug pattern with layered border and repeating motifs.
  box(-3.9,.015,-.1,3.5,.025,2.55,m.fabric);box(-3.9,.032,-.1,3.28,.012,2.32,m.steel);
  for(let i=0;i<12;i++){box(-5.42+i*.28,.045,-1.16,.13,.012,.035,m.cyanDim);box(-5.42+i*.28,.045,.96,.13,.012,.035,m.cyanDim)}
  for(let i=0;i<8;i++){box(-5.5,.045,-.95+i*.25,.035,.012,.12,m.cyanDim);box(-2.3,.045,-.95+i*.25,.035,.012,.12,m.cyanDim)}
  box(-4.45,.34,-.1,2.0,.13,.95,m.wood);box(-4.45,.48,-.1,2.0,.12,.95,m.wood2);box(-4.45,.55,-.1,1.86,.035,.82,m.wood);
  cyl(-4.95,.7,-.12,.13,.2,m.black);cyl(-4.95,.81,-.12,.105,.035,m.steel);
  cyl(-3.95,.63,-.12,.17,.035,m.black);cyl(-3.95,.67,-.12,.13,.035,m.gold);
  // Floor lamp with a single warm practical pool, plus large broad-leaf plants.
  cyl(-6.15,1.05,-.35,.045,2.1,m.steel);box(-6.15,2.2,-.35,.75,.48,.68,m.gold);light(-6.15,2.1,-.35,'#ffc875',9,5);
  const plant=(x,z)=>{box(x,.22,z,.5,.42,.5,m.wood);cyl(x,.55,z,.22,.22,m.black);for(let i=0;i<9;i++){const leaf=add(new THREE.BoxGeometry(.14,.72,.08),m.leaf,x+Math.sin(i*2.4)*.24,.98+(i%3)*.1,z+Math.cos(i*2.4)*.2);leaf.rotation.z=(i-4)*.13;leaf.rotation.x=(i%3-1)*.12}};
  plant(-6.3,2.75);plant(-2.8,-5.2);plant(6.2,2.65);
  // Right-side production desk dominates the room, with clear workstation silhouette.
  box(4.05,.78,-2.65,5.55,.18,1.55,m.wood);box(4.05,.65,-2.65,5.35,.08,1.38,m.wood2);
  box(4.05,.37,-2.65,5.3,.5,1.25,m.black);box(1.55,.38,-2.65,.12,.72,1.3,m.steel);box(6.55,.38,-2.65,.12,.72,1.3,m.steel);
  for(let i=0;i<5;i++){box(2.0+i*.93,.53,-1.98,.75,.025,.025,m.steel);box(2.32+i*.93,.54,-1.95,.06,.035,.02,m.cyanDim)}
  // Desk drawers, feet, cable trough, keyboard and illuminated pad controller.
  for(let i=0;i<4;i++){box(2.0+i*.95,.42,-1.99,.78,.18,.025,m.wood);box(2.0+i*.95,.43,-1.96,.14,.025,.025,m.steel)}
  box(4.0,.94,-3.35,3.3,.09,.13,m.steel);
  // Detailed vertical pairs of studio monitors, each with woofer, dust cap and tweeter.
  const speaker=(x,y,z)=>{box(x,y,z,.72,.9,.48,m.black);box(x,y,z+.25,.64,.82,.025,m.steel);const woofer=cyl(x,y-.12,z+.31,.22,.045,m.fabric);woofer.rotation.x=Math.PI/2;const cone=cyl(x,y-.12,z+.345,.145,.05,m.steel);cone.rotation.x=Math.PI/2;const cap=cyl(x,y-.12,z+.38,.055,.052,m.black);cap.rotation.x=Math.PI/2;const tw=cyl(x,y+.27,z+.32,.075,.045,m.fabric);tw.rotation.x=Math.PI/2;box(x+.23,y+.35,z+.34,.035,.035,.025,m.cyan)};
  speaker(1.72,2.45,-3.58);speaker(1.72,1.43,-3.58);speaker(6.15,2.45,-3.58);speaker(6.15,1.43,-3.58);
  // Two DAW monitors with recognizable timelines, tracks, waveforms and stands.
  for(const x of [3.15,4.55]){box(x,1.82,-3.45,1.25,.9,.13,m.black);box(x,1.82,-3.365,1.13,.75,.025,m.screen);for(let r=0;r<5;r++){box(x,1.98-r*.13,-3.345,.98,.018,.012,m.cyanDim);for(let k=0;k<12;k++)box(x-.46+k*.08,1.95-r*.13,-3.33,.025,.035+(k%4)*.025,.012,k%3===0?m.gold:m.cyan)}box(x,1.32,-3.28,.1,.35,.1,m.steel);box(x,1.13,-3.28,.55,.045,.32,m.steel)}
  // Interface, knobs, keyboard, mouse, MIDI controller, faders, headphones and mic arm.
  box(3.78,1.02,-2.55,.92,.17,.42,m.black);box(3.78,1.1,-2.32,.32,.07,.025,m.screen);
  for(let i=0;i<6;i++){cyl(3.45+i*.13,1.12,-2.27,.045,.045,m.steel).rotation.x=Math.PI/2;box(3.45+i*.13,1.02,-2.26,.025,.025,.02,m.cyan)}
  box(3.7,.91,-1.98,1.65,.06,.43,m.black);for(let r=0;r<4;r++)for(let k=0;k<14;k++)box(3.0+k*.105,.95,-2.12+r*.085,.07,.018,.05,m.steel);
  box(5.02,.93,-1.98,.18,.07,.25,m.steel);box(5.02,.98,-1.95,.07,.02,.1,m.cyan);
  box(2.52,.93,-2.0,.58,.07,.52,m.black);for(let i=0;i<8;i++){box(2.3+i*.065,.99,-1.83,.04,.025,.12,m.steel);box(2.3+i*.065,1.02,-1.8,.025,.035,.035,m.cyan)}
  const hp=add(new THREE.TorusGeometry(.18,.035,6,12,Math.PI),m.black,5.65,1.25,-2.1);hp.rotation.z=Math.PI;box(5.83,1.08,-2.1,.16,.18,.13,m.fabric);
  box(5.35,1.2,-2.42,.5,.035,.035,m.steel);box(5.12,1.38,-2.42,.035,.35,.035,m.steel);box(5.0,1.55,-2.42,.2,.13,.12,m.black);
  // Rack hardware at far right, each unit has its own faceplate, meter and knobs.
  box(6.45,1.45,-.95,.82,2.5,.86,m.black);
  for(let i=0;i<5;i++){box(6.45,.48+i*.46,-.49,.68,.34,.035,m.steel);box(6.45,.48+i*.46,-.465,.58,.22,.02,m.black);box(6.45,.57+i*.46,-.44,.2,.035,.025,m.cyan);for(let j=0;j<4;j++)cyl(6.2+j*.15,.49+i*.46,-.43,.035,.035,m.gold).rotation.x=Math.PI/2}
  // Acoustic wall panels, bass traps, framed artwork and record sleeves.
  for(const x of [-6.55,-5.9,5.85,6.5])for(const y of [1.1,2.25]){box(x,y,-5.55,.42,.86,.13,m.fabric);for(let k=0;k<5;k++)box(x-.14+k*.07,y,-5.47,.018,.68,.025,m.steel)}
  const poster=box(-3.45,2.48,-5.79,1.15,1.35,.06,m.screen);poster.userData.panel='posters';
  box(-3.45,2.48,-5.74,1.25,1.45,.08,m.steel);
  // Small wall art and shelves make the space read as a lived-in studio, not empty geometry.
  for(let i=0;i<3;i++){box(-2.2+i*.78,2.8,-5.79,.58,.7,.07,m.wood);box(-2.2+i*.78,2.8,-5.74,.48,.6,.025,i===1?m.gold:m.screen)}
  // Door interaction target is the center booth entrance. Screen and desk have distinct targets.
  const hit=(panel,x,y,z,w,h,d)=>{const o=box(x,y,z,w,h,d,new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));o.userData.panel=panel;return o};
  hit('computer',3.85,1.75,-3.2,2.7,1.8,.9);hit('speakers',1.72,1.85,-3.1,.9,1.8,.8);hit('door',0,1.7,-5.38,2.7,2.8,.28);hit('customize',-3.45,2.48,-5.3,1.2,1.4,.5);
  const resize=()=>{const w=root.clientWidth||900,h=root.clientHeight||540;renderer.setSize(Math.max(320,Math.floor(w*.62)),Math.max(180,Math.floor(h*.62)),false);renderer.domElement.style.width='100%';renderer.domElement.style.height='100%';camera.aspect=w/h;camera.updateProjectionMatrix()};resize();const ro=new ResizeObserver(resize);ro.observe(root);
  const ray=new THREE.Raycaster(),center=new THREE.Vector2(0,0),clock=new THREE.Clock();let yaw=0,pitch=0,drag=null,active=null,raf=0;const keys=controls.current;
  const down=e=>{if(e.target.closest('.arcade-controls'))return;drag={x:e.clientX,y:e.clientY};root.setPointerCapture?.(e.pointerId)};const move=e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag={x:e.clientX,y:e.clientY};yaw-=dx*.0035;pitch=Math.max(-.55,Math.min(.55,pitch-dy*.003))};const up=()=>drag=null;
  root.addEventListener('pointerdown',down);root.addEventListener('pointermove',move);root.addEventListener('pointerup',up);root.addEventListener('pointercancel',up);
  const keydown=e=>{const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].includes(k)){e.preventDefault();keys[k]=true}if(k==='enter'||k===' '){e.preventDefault();interact()}};const keyup=e=>{keys[e.key.toLowerCase()]=false};window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);
  function interact(){ray.setFromCamera(center,camera);const found=ray.intersectObjects(world.children,true).find(v=>v.object.userData.panel);if(found)selectRef.current(found.object.userData.panel)}interactRef.current=interact;
  const animate=()=>{raf=requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);camera.rotation.set(pitch,yaw,0,'YXZ');const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));let f=0,s=0;if(keys.arrowup||keys.w)f++;if(keys.arrowdown||keys.s)f--;if(keys.arrowright||keys.d)s++;if(keys.arrowleft||keys.a)s--;const velocity=3.1*dt;camera.position.addScaledVector(forward,f*velocity);camera.position.addScaledVector(right,s*velocity);camera.position.x=THREE.MathUtils.clamp(camera.position.x,-6.45,6.45);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-5.45,3.45);camera.position.y=1.66;ray.setFromCamera(center,camera);const hitObj=ray.intersectObjects(world.children,true).find(v=>v.object.userData.panel);if(active&&active!==hitObj?.object&&active.material?.emissive)active.material.emissiveIntensity=active.userData.oldGlow??0;active=hitObj?.object||null;if(active&&active.material?.emissive){if(active.userData.oldGlow===undefined)active.userData.oldGlow=active.material.emissiveIntensity||0;active.material.emissiveIntensity=.9}renderer.render(scene,camera)};animate();
  return()=>{cancelAnimationFrame(raf);ro.disconnect();root.removeEventListener('pointerdown',down);root.removeEventListener('pointermove',move);root.removeEventListener('pointerup',up);root.removeEventListener('pointercancel',up);window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);renderer.dispose();root.innerHTML=''};
 },[]);
 const hold=(dir,on)=>{controls.current[dir]=on};
 return <div className="world-shell"><div className="world-label"><span>ATELIER.EXE</span><span>ROOM 01 // {roomState}</span></div><div className="world-viewport" ref={host}><nav className="room-menu"><button className="room-menu-active">› EXPLORE</button><button onClick={()=>onSelect("customize")}>CUSTOMIZE</button><button onClick={()=>onSelect("computer")}>SERVICES</button><button onClick={()=>onSelect("calendar")}>CALENDAR</button><button onClick={()=>onSelect("posters")}>WORKS</button><button onClick={()=>onSelect(null)}>EXIT</button></nav><div className="crosshair"><i/><b/></div><div className="aim-hint">AIM AT AN OBJECT · PRESS A</div></div>
 <div className="arcade-controls"><div className="dpad" aria-label="Movement controls"><button className="up" onPointerDown={()=>hold('arrowup',true)} onPointerUp={()=>hold('arrowup',false)} onPointerLeave={()=>hold('arrowup',false)} onPointerCancel={()=>hold('arrowup',false)}>▲</button><button className="left" onPointerDown={()=>hold('arrowleft',true)} onPointerUp={()=>hold('arrowleft',false)} onPointerLeave={()=>hold('arrowleft',false)} onPointerCancel={()=>hold('arrowleft',false)}>◀</button><span className="dpad-core"/><button className="right" onPointerDown={()=>hold('arrowright',true)} onPointerUp={()=>hold('arrowright',false)} onPointerLeave={()=>hold('arrowright',false)} onPointerCancel={()=>hold('arrowright',false)}>▶</button><button className="down" onPointerDown={()=>hold('arrowdown',true)} onPointerUp={()=>hold('arrowdown',false)} onPointerLeave={()=>hold('arrowdown',false)} onPointerCancel={()=>hold('arrowdown',false)}>▼</button></div><div className="ab-buttons"><button className="arcade-b" onClick={()=>onSelect(null)}>B</button><button className="arcade-a" onClick={()=>interactRef.current()}>A</button></div></div>
 </div>
}
export default function App(){
 const[panel,setPanel]=useState(null),[roomState,setRoomState]=useState('AVAILABLE'),[intro,setIntro]=useState(!sessionStorage.getItem('atelier-intro-seen'));
 const closeIntro=()=>{sessionStorage.setItem('atelier-intro-seen','1');setIntro(false)};
 useEffect(()=>{if(!intro)return;const timer=window.setTimeout(closeIntro,10000);return()=>window.clearTimeout(timer)},[intro]);
 return <main className="shell"><header><div className="brand">ATELIER<span> / INTERACTIVE STUDIO</span></div><div className={`status ${roomState.toLowerCase().replaceAll(' ','-')}`}><i/>{roomState}</div></header>
 <section className="intro-copy"><p className="eyebrow">A PLACE TO MAKE SOMETHING</p><h1>ENTER THE ROOM.</h1><p>Explore your room. Use the D-pad to move and A to interact.</p></section>
 <section className="state-switch"><span>ROOM STATUS</span>{['LIVE SESSION','AVAILABLE','AFTER HOURS'].map(s=><button key={s} className={roomState===s?'selected':''} onClick={()=>setRoomState(s)}>{s}</button>)}</section>
 <StudioWorld onSelect={setPanel} roomState={roomState}/>
 <footer><span>ATELIER · CREATE WHAT'S NEXT</span><span>FIRST-PERSON PROTOTYPE / 002</span></footer>
 {panel&&<div className="modal-backdrop" onClick={()=>setPanel(null)}><section className={`modal ${panel==='calendar'?'calendar-modal':''}`} onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setPanel(null)}>×</button>{panel==='calendar'?<BookingCalendar/>:<><p className="eyebrow">INTERACTIVE OBJECT</p><h2>{panels[panel]?.[0]||'ATELIER'}</h2><p>{panels[panel]?.[1]||''}</p><button className="action" onClick={()=>setPanel(null)}>BACK TO ROOM · B</button></>}</section></div>}
 {intro&&<div className="intro"><div className="intro-logo">ATELIER</div><p>IT STARTS IN A ROOM.</p><button onClick={closeIntro}>SKIP INTRO ↗</button><small>10-SECOND INTRO CONCEPT</small></div>}
 </main>
}