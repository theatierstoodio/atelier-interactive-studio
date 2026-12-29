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
  const root=host.current,scene=new THREE.Scene();scene.background=new THREE.Color('#07121c');scene.fog=new THREE.Fog('#07121c',10,27);
  const camera=new THREE.PerspectiveCamera(68,1,.1,80);camera.position.set(0,1.68,6.2);camera.rotation.order='YXZ';
  const renderer=new THREE.WebGLRenderer({antialias:false,alpha:false});renderer.setPixelRatio(1);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;root.appendChild(renderer.domElement);
  const world=new THREE.Group();scene.add(world);
  const mats={wall:new THREE.MeshStandardMaterial({color:'#17232d',roughness:1}),wall2:new THREE.MeshStandardMaterial({color:'#202d38',roughness:1}),floor:new THREE.MeshStandardMaterial({color:'#303a42',roughness:.92}),dark:new THREE.MeshStandardMaterial({color:'#090f17',roughness:.7}),wood:new THREE.MeshStandardMaterial({color:'#49352c',roughness:.8}),metal:new THREE.MeshStandardMaterial({color:'#273542',metalness:.55,roughness:.48}),cyan:new THREE.MeshStandardMaterial({color:'#24bce9',emissive:'#0799ce',emissiveIntensity:2.2}),warm:new THREE.MeshStandardMaterial({color:'#f4bd69',emissive:'#d98d32',emissiveIntensity:1.4}),screen:new THREE.MeshStandardMaterial({color:'#071e30',emissive:'#0878a8',emissiveIntensity:.75}),fabric:new THREE.MeshStandardMaterial({color:'#253746',roughness:1})};
  const add=(geo,mat,x,y,z,parent=world)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);parent.add(o);return o};
  const cube=(x,y,z,w,h,d,mat,parent=world)=>add(new THREE.BoxGeometry(w,h,d),mat,x,y,z,parent);
  const point=(x,y,z,color,intensity,distance)=>{const l=new THREE.PointLight(color,intensity,distance,2);l.position.set(x,y,z);scene.add(l);return l};
  scene.add(new THREE.HemisphereLight('#a8d7eb','#111a24',1.25));const key=new THREE.DirectionalLight('#b8d7e8',1.1);key.position.set(-4,8,5);scene.add(key);
  // One coherent cyan/blue room light. Warm yellow is reserved for the floor lamp.
  point(0,3.55,-4,'#16b8ed',25,15);point(-5,2.7,-1,'#16b8ed',12,9);point(5,2.8,-1,'#16b8ed',13,9);
  // Room shell: 14m x 10m, underground with no exterior windows.
  cube(0,-.16,-1,14,.32,10,mats.floor);cube(0,4.05,-1,14,.22,10,mats.dark);
  cube(0,2,-6,14,4,0.24,mats.wall);cube(-7,2,-1,.24,4,10,mats.wall2);cube(7,2,-1,.24,4,10,mats.wall);
  // Concrete wall panels and ceiling beams
  for(let x=-6.4;x<=6.4;x+=1.25){cube(x,2,-5.84,.045,3.65,.025,mats.metal);cube(x,3.88,-1,.12,.16,9.7,mats.dark)}
  for(let z=-5.4;z<3.8;z+=1.5)cube(0,3.91,z,13.8,.12,.12,mats.metal);
  // Cyan ceiling strips, all in the same ambient family
  for(const x of [-5.2,0,5.2]){cube(x,3.78,-1,.08,.035,3.3,mats.cyan);point(x,3.5,-1,'#18b9ed',5,5)}
  // Vocal booth at back, with dark glass and cyan spill
  cube(0,1.65,-5.45,3.3,3.25,.12,mats.metal);cube(0,1.65,-5.36,2.95,2.9,.05,new THREE.MeshPhysicalMaterial({color:'#123246',transparent:true,opacity:.38,roughness:.18,metalness:.2}));
  cube(0,3.34,-5.3,3.35,.08,.35,mats.dark);cube(0,1.9,-5.25,.08,2.65,.1,mats.metal);cube(-1.35,1.65,-5.22,.04,2.8,.08,mats.metal);cube(1.35,1.65,-5.22,.04,2.8,.08,mats.metal);
  // Mic stand in booth
  cube(0,.85,-4.95,.045,1.5,.045,mats.metal);cube(0,1.58,-4.95,.035,.8,.035,mats.metal);cube(0,1.98,-4.95,.13,.18,.13,mats.dark);
  // Prominent illuminated wall calendar: large header, clear grid, dedicated picture light and interaction frame.
  const calGroup=new THREE.Group();calGroup.position.set(-6.78,2.12,-1.25);calGroup.rotation.y=Math.PI/2;world.add(calGroup);
  cube(0,0,0,1.9,2.05,.16,mats.dark,calGroup);
  cube(0,0,.09,1.78,1.92,.035,new THREE.MeshStandardMaterial({color:'#102b40',roughness:.65}),calGroup);
  cube(0,.76,.13,1.78,.38,.06,new THREE.MeshStandardMaterial({color:'#07516e',emissive:'#087eaa',emissiveIntensity:1.6}),calGroup);
  cube(0,.96,.17,1.45,.035,.025,mats.cyan,calGroup);
  // Calendar title plate and bright date grid.
  cube(0,.59,.16,1.48,.055,.025,mats.cyan,calGroup);
  for(let r=0;r<5;r++)for(let c=0;c<7;c++){
    const cell=cube(-.66+c*.22,.28-r*.17,.16,.145,.115,.035,(r===1&&c===3)?mats.warm:mats.screen,calGroup);
    if((r+c)%4===0)cube(-.66+c*.22,.28-r*.17,.19,.055,.018,.012,mats.cyan,calGroup);
  }
  cube(0,-.68,.15,1.25,.09,.04,mats.cyan,calGroup);
  // Dedicated overhead calendar light, separate from the room's ambient colour.
  cube(0,1.13,.02,1.1,.07,.22,mats.metal,calGroup);cube(0,1.08,.14,.92,.035,.12,mats.warm,calGroup);
  point(-6.05,2.8,-1.25,'#24bce9',11,5);point(-6.05,2.92,-1.25,'#b8e9f7',2.2,2);
  const calendarHit=cube(-6.65,2.12,-1.25,.65,2.15,1.0,mats.screen);calendarHit.userData.panel='calendar';
  // Lounge: couch, pillows, coffee table, rug and plant
  cube(-4.65,.65,1.1,3.2,.65,1.15,mats.fabric);cube(-4.65,1.25,.58,3.2,1.1,.38,mats.fabric);for(const x of [-5.65,-4.65,-3.65])cube(x,1.22,.95,.8,.52,.25,mats.wall2);
  cube(-4.65,.06,1.1,3.5,.12,1.45,mats.dark);cube(-4.5,.35,-.65,2.15,.12,1.15,mats.wood);cube(-4.5,.55,-.65,2.15,.12,1.15,mats.wood);
  // Floor lamp, only warm light source in room
  cube(-6.05,1.1,-.15,.07,2.2,.07,mats.metal);cube(-6.05,2.28,-.15,.72,.48,.65,mats.warm);point(-6.05,2.2,-.15,'#ffc56f',8,5);
  // Vinyl shelf and framed art
  cube(-5.95,1.2,-3.85,1.45,2.25,.5,mats.wood);for(let i=0;i<8;i++)cube(-6.55+i*.16,.75,-3.55,.09,.75,.12,i%2?mats.fabric:mats.metal);
  const poster=cube(-4.3,2.55,-5.78,1.35,1.45,.08,mats.screen);poster.userData.panel='posters';
  // Wall TV: user media screen target
  cube(-2.2,2.45,-5.78,2.15,1.3,.16,mats.dark);const tv=cube(-2.2,2.45,-5.67,1.95,1.1,.035,mats.screen);tv.userData.panel='tv';point(-2.2,2.5,-5.2,'#17b9ee',2,3);
  // Detailed production desk: timber top, front fascia, drawer seams, legs and cable tray.
  cube(3.9,.78,-3.4,5.9,.2,1.9,mats.wood);cube(3.9,.38,-3.4,5.65,.62,1.72,mats.dark);
  for(const x of [1.15,6.55]){cube(x,.4,-3.4,.12,.72,1.65,mats.metal);cube(x,.1,-3.4,.7,.08,1.8,mats.dark)}
  for(let i=0;i<4;i++){cube(2.05+i*.92,.52,-2.52,.72,.035,.025,mats.metal);cube(2.38+i*.92,.52,-2.49,.07,.035,.025,mats.cyan)}
  cube(3.9,.96,-3.95,2.45,.12,.12,mats.metal);
  // Two stacked pairs of nearfield monitors: one vertical pair on each side of the main display.
  const makeMonitor=(x,y,z,scale=1)=>{
    const g=new THREE.Group();g.position.set(x,y,z);world.add(g);
    cube(0,0,0,.78*scale,.98*scale,.52*scale,mats.dark,g);
    cube(0,0,.272*scale,.68*scale,.88*scale,.035*scale,mats.metal,g);
    const woofer=add(new THREE.CylinderGeometry(.205*scale,.205*scale,.045*scale,12),mats.fabric,0,-.13*scale,.305*scale,g);woofer.rotation.x=Math.PI/2;
    const cone=add(new THREE.CylinderGeometry(.13*scale,.13*scale,.05*scale,12),mats.metal,0,-.13*scale,.34*scale,g);cone.rotation.x=Math.PI/2;
    const dust=add(new THREE.CylinderGeometry(.055*scale,.055*scale,.055*scale,10),mats.dark,0,-.13*scale,.375*scale,g);dust.rotation.x=Math.PI/2;
    const tweeter=add(new THREE.CylinderGeometry(.075*scale,.075*scale,.04*scale,10),mats.fabric,0,.29*scale,.31*scale,g);tweeter.rotation.x=Math.PI/2;
    const led=cube(.25*scale,.39*scale,.31*scale,.045*scale,.045*scale,.025*scale,mats.cyan,g);
    cube(0,-.53*scale,0,.86*scale,.07*scale,.58*scale,mats.metal,g);
    return g;
  };
  makeMonitor(1.65,2.25,-4.35,.92);makeMonitor(1.65,1.23,-4.35,.92);
  makeMonitor(6.12,2.25,-4.35,.92);makeMonitor(6.12,1.23,-4.35,.92);
  // Main dual-screen workstation with visible DAW lanes and monitor stands.
  for(const x of [3.15,4.55]){
    cube(x,1.78,-4.08,1.28,.92,.13,mats.dark);
    cube(x,1.78,-3.995,1.14,.76,.025,mats.screen);
    for(let i=0;i<5;i++)cube(x-.48+i*.23,1.55,-3.975,.13,.025,.012,[mats.cyan,mats.warm,mats.fabric][i%3]);
    cube(x,1.27,-3.9,.1,.42,.1,mats.metal);cube(x,1.06,-3.9,.62,.05,.35,mats.metal);
  }
  // Audio interface: display, gain knobs, input sockets and signal LEDs.
  cube(3.78,1.02,-3.12,.92,.18,.48,mats.dark);cube(3.78,1.12,-3.08,.35,.08,.025,mats.screen);
  for(let i=0;i<5;i++){const knob=add(new THREE.CylinderGeometry(.045,.045,.045,10),mats.metal,3.48+i*.15,1.12,-2.84);knob.rotation.x=Math.PI/2;cube(3.48+i*.15,1.02,-2.83,.035,.035,.025,i%2?mats.cyan:mats.warm)}
  // Keyboard, mouse, pad controller and faders.
  cube(3.75,.91,-2.68,1.65,.055,.48,mats.dark);
  for(let r=0;r<4;r++)for(let k=0;k<15;k++)cube(3.02+k*.105,.947,-2.84+r*.095,.075,.018,.055,mats.metal);
  cube(5.05,.94,-2.72,.18,.08,.25,mats.metal);cube(5.05,.99,-2.69,.06,.025,.1,mats.cyan);
  cube(2.55,.94,-2.8,.58,.07,.55,mats.dark);
  for(let i=0;i<8;i++){cube(2.35+i*.075,.99,-2.62,.045,.025,.12,mats.metal);cube(2.35+i*.075,1.02,-2.58,.025,.035,.035,mats.cyan)}
  // Headphones hanging from a side hook and a microphone arm.
  const hp=add(new THREE.TorusGeometry(.19,.035,6,12,Math.PI),mats.dark,5.65,1.2,-2.9);hp.rotation.z=Math.PI;
  cube(5.86,1.08,-2.9,.16,.18,.13,mats.fabric);
  cube(5.3,1.18,-3.18,.55,.035,.035,mats.metal);cube(5.05,1.34,-3.18,.035,.34,.035,mats.metal);cube(4.95,1.51,-3.18,.2,.13,.12,mats.dark);
  // Cable runs from the desk down to the equipment rack.
  for(let i=0;i<4;i++){const cable=add(new THREE.TorusGeometry(.18,.012,4,12,Math.PI),mats.dark,2.5+i*.35,.27,-2.45);cable.rotation.x=Math.PI/2}
  // Acoustic treatment: thick fabric panels, framed edges and bass-trap columns.
  for(let x of [-6.65,-5.9,5.8,6.55])for(let y of [1.15,2.25]){
    cube(x,y,-4.9,.48,.86,.16,mats.fabric);cube(x,y,-4.8,.38,.74,.025,mats.wall2);
    for(let k=0;k<5;k++)cube(x-.15+k*.075,y,-4.77,.018,.68,.018,mats.metal);
  }
  // Right-side outboard rack with distinct units, knobs, meters and patch points.
  cube(6.5,1.45,-2.05,.9,2.55,.95,mats.dark);
  for(let i=0;i<5;i++){
    cube(6.5,.48+i*.46,-1.55,.72,.34,.035,mats.metal);
    cube(6.5,.48+i*.46,-1.525,.62,.22,.02,mats.dark);
    for(let j=0;j<4;j++){const x=6.28+j*.14;const k=add(new THREE.CylinderGeometry(.035,.035,.035,8),mats.warm,x,.49+i*.46,-1.49);k.rotation.x=Math.PI/2}
    cube(6.5,.58+i*.46,-1.48,.2,.035,.025,mats.cyan);
  }
  // Door and illuminated signage
  cube(5.8,1.55,-5.78,1.25,3.05,.12,mats.dark);cube(5.8,3.3,-5.68,1.5,.2,.08,mats.cyan);point(5.8,3.15,-5.1,'#16b8ed',3,4);
  // Plants and small environmental details
  for(const [x,z] of [[-6.1,2.8],[-2.8,-4.9],[6.3,2.5]]){cube(x,.25,z,.55,.5,.55,mats.wood);for(let i=0;i<7;i++){const leaf=cube(x+(i%3-.9)*.22,.85+Math.floor(i/3)*.16,z+(i%2-.5)*.2,.12,.75,.12,new THREE.MeshStandardMaterial({color:'#345f50',roughness:1}));leaf.rotation.z=(i-3)*.16}}
  // Interactive object hit volumes
  const hit=(panel,x,y,z,w,h,d)=>{const o=cube(x,y,z,w,h,d,new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));o.userData.panel=panel;return o};
  hit('computer',3.9,1.5,-3.55,3.2,2,1.5);hit('speakers',1.65,1.8,-3.8,1.1,1.5,.8);hit('door',5.8,1.5,-5.4,1.5,3,1);hit('customize',-2.2,2.4,-5.4,2.2,1.5,.6);
  // Low-resolution render for a deliberate 16-bit pixel look
  const resize=()=>{const w=root.clientWidth||900,h=root.clientHeight||540;renderer.setSize(Math.max(320,Math.floor(w*.62)),Math.max(180,Math.floor(h*.62)),false);renderer.domElement.style.width='100%';renderer.domElement.style.height='100%';camera.aspect=w/h;camera.updateProjectionMatrix()};resize();const ro=new ResizeObserver(resize);ro.observe(root);
  const ray=new THREE.Raycaster(),center=new THREE.Vector2(0,0),clock=new THREE.Clock();let yaw=0,pitch=0,drag=null,active=null,raf=0;
  const keys=controls.current;const down=e=>{if(e.target.closest('.arcade-controls'))return;drag={x:e.clientX,y:e.clientY};root.setPointerCapture?.(e.pointerId)};const move=e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag={x:e.clientX,y:e.clientY};yaw-=dx*.0035;pitch=Math.max(-.55,Math.min(.55,pitch-dy*.003));};const up=()=>drag=null;
  root.addEventListener('pointerdown',down);root.addEventListener('pointermove',move);root.addEventListener('pointerup',up);root.addEventListener('pointercancel',up);
  const keydown=e=>{const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].includes(k)){e.preventDefault();keys[k]=true}if(k==='enter'||k===' '){e.preventDefault();interact()}};const keyup=e=>{keys[e.key.toLowerCase()]=false};window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);
  function interact(){ray.setFromCamera(center,camera);const found=ray.intersectObjects(world.children,true).find(v=>v.object.userData.panel);if(found)selectRef.current(found.object.userData.panel)}interactRef.current=interact;
  const animate=()=>{raf=requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);camera.rotation.set(pitch,yaw,0,'YXZ');const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));let f=0,s=0;if(keys.arrowup||keys.w)f++;if(keys.arrowdown||keys.s)f--;if(keys.arrowright||keys.d)s++;if(keys.arrowleft||keys.a)s--;const velocity=3.1*dt;camera.position.addScaledVector(forward,f*velocity);camera.position.addScaledVector(right,s*velocity);camera.position.x=THREE.MathUtils.clamp(camera.position.x,-6.45,6.45);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-5.45,3.45);camera.position.y=1.68;ray.setFromCamera(center,camera);const hitObj=ray.intersectObjects(world.children,true).find(v=>v.object.userData.panel);if(active&&active!==hitObj?.object)active.material.emissiveIntensity=active.userData.oldGlow??0;active=hitObj?.object||null;if(active){if(active.userData.oldGlow===undefined)active.userData.oldGlow=active.material.emissiveIntensity||0;active.material.emissiveIntensity=.9}renderer.render(scene,camera)};animate();
  return()=>{cancelAnimationFrame(raf);ro.disconnect();root.removeEventListener('pointerdown',down);root.removeEventListener('pointermove',move);root.removeEventListener('pointerup',up);root.removeEventListener('pointercancel',up);window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);renderer.dispose();root.innerHTML=''};
 },[]);
 const hold=(dir,on)=>{controls.current[dir]=on};
 return <div className="world-shell"><div className="world-label"><span>ATELIER.EXE</span><span>ROOM 01 // {roomState}</span></div><div className="world-viewport" ref={host}><div className="crosshair"><i/><b/></div><div className="aim-hint">AIM AT AN OBJECT · PRESS A</div></div>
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