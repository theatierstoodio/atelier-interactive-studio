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
  const root=host.current,scene=new THREE.Scene();scene.background=new THREE.Color('#070b12');scene.fog=new THREE.FogExp2('#070b12',.018);
  const camera=new THREE.PerspectiveCamera(61,1,.1,90);camera.position.set(0,1.66,6.6);camera.rotation.order='YXZ';
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.16;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;root.appendChild(renderer.domElement);
  const world=new THREE.Group();scene.add(world);
  const mat=(color,roughness=.8,metalness=0,emissive=null,power=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness,emissive:emissive||'#000000',emissiveIntensity:power});
  const m={
   concrete:mat('#20252a'),concrete2:mat('#30353a'),black:mat('#090d12',.42),rubber:mat('#10151b',.65),steel:mat('#59616a',.34,.72),
   floor:mat('#202a31',.34,.15),wood:mat('#594334',.55),wood2:mat('#332a26',.62),brass:mat('#a87943',.34,.68),
   cyan:mat('#42d9ff',.28,.1,'#16bfff',2.2),cyanDim:mat('#15516b',.45,.1,'#087eae',.65),
   screen:mat('#07111a',.18,.15,'#0b3950',.8),fabric:mat('#25394b'),fabric2:mat('#34495a'),fabricLight:mat('#526273'),
   leaf:mat('#426b4c'),leaf2:mat('#66845a'),paper:mat('#c5c3b4'),warm:mat('#e7b66e',.4,0,'#e9a74b',1.8),
   red:mat('#e24b43',.3,0,'#f01818',.6),green:mat('#53bb86',.4,0,'#2fd58c',.4)
  };
  const add=(g,ma,x,y,z,p=world)=>{const o=new THREE.Mesh(g,ma);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o};
  const box=(x,y,z,w,h,d,ma,p=world)=>add(new THREE.BoxGeometry(w,h,d),ma,x,y,z,p);
  const rounded=(x,y,z,w,h,d,r,ma,p=world)=>{const s=new THREE.Shape(),a=Math.min(r,w/2-.001,h/2-.001);s.moveTo(-w/2+a,-h/2);s.lineTo(w/2-a,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+a);s.lineTo(w/2,h/2-a);s.quadraticCurveTo(w/2,h/2,w/2-a,h/2);s.lineTo(-w/2+a,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-a);s.lineTo(-w/2,-h/2+a);s.quadraticCurveTo(-w/2,-h/2,-w/2+a,-h/2);const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:Math.min(a*.28,d*.16),bevelThickness:Math.min(a*.28,d*.16),curveSegments:8});g.translate(0,0,-d/2);return add(g,ma,x,y,z,p)};
  const sphere=(x,y,z,r,ma,p=world)=>add(new THREE.SphereGeometry(r,16,12),ma,x,y,z,p);
  const cyl=(x,y,z,r,h,ma,segments=24,p=world)=>add(new THREE.CylinderGeometry(r,r,h,segments),ma,x,y,z,p);
  const torus=(x,y,z,r,t,ma,p=world)=>add(new THREE.TorusGeometry(r,t,10,40),ma,x,y,z,p);
  const light=(x,y,z,color,intensity,distance,decay=2)=>{const l=new THREE.PointLight(color,intensity,distance,decay);l.position.set(x,y,z);scene.add(l);return l};
  const plane=(x,y,z,w,h,ma)=>add(new THREE.PlaneGeometry(w,h),ma,x,y,z);
  const animated=[],meters=[],flickers=[];
  const canvasTexture=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');draw(ctx,w,h,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=renderer.capabilities.getMaxAnisotropy();return {canvas:c,ctx,texture:t,draw};};
  scene.add(new THREE.HemisphereLight('#a9c5d5','#10131a',.9));
  const key=new THREE.DirectionalLight('#b7d9ed',1.45);key.position.set(-4,7,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);scene.add(key);
  light(0,3.3,-2,'#17bfff',24,18);light(-4,2.7,-2,'#118fca',10,11);light(5,2.8,-2,'#168ecb',11,11);
  // Architectural shell: underground concrete room, layered ceiling coffers and exposed services.
  box(0,-.17,-1,14,.34,10,m.floor);box(0,4.05,-1,14,.25,10,m.black);
  box(0,2,-6,14,4,.28,m.concrete);box(-7,2,-1,.28,4,10,m.concrete);box(7,2,-1,.28,4,10,m.concrete);
  for(let x=-6.55;x<=6.55;x+=1.05){box(x,2,-5.82,.045,3.7,.04,m.concrete2);box(x,3.91,-1,.13,.16,9.7,m.black)}
  for(let z=-5.4;z<3.6;z+=1.35)box(0,3.91,z,13.8,.14,.15,m.concrete2);
  // Wall cladding panels, concrete seams, skirting, cable trays and ceiling conduits.
  for(let x=-6.3;x<=6.3;x+=1.55){rounded(x,2,-5.79,1.38,3.52,.045,.06,m.concrete2);box(x,2,-5.75,.018,3.1,.012,m.steel)}
  for(let x=-6.5;x<=6.5;x+=1.3){box(x,.12,-5.78,.035,.16,.05,m.steel);box(x,.12,3.78,.035,.16,.05,m.steel)}
  for(let z=-5.2;z<3.4;z+=2.1){cyl(-3.2,3.78,z,.035,6.8,m.steel,12).rotation.z=Math.PI/2}
  // Cyan architectural strips are diffused into recessed channels, not floating neon bars.
  for(const [x,z,len] of [[-5.2,-2.8,2.9],[0,-1.7,1.4],[5.3,-2.8,3.3]]){rounded(x,3.76,z,.11,.08,len,.04,m.black);rounded(x,3.77,z,.045,.035,len*.94,.016,m.cyan);light(x,3.47,z,'#16bfff',4,5)}
  rounded(5.95,2.5,-5.78,.1,2.7,.12,.04,m.black);rounded(5.95,2.5,-5.7,.045,2.55,.05,.02,m.cyan);
  rounded(-4.3,.14,-4.95,3.2,.09,.13,.04,m.black);rounded(-4.3,.16,-4.9,3.0,.035,.055,.015,m.cyan);
  // Center vocal booth with thick acoustic frame, real glass panes, seals and illuminated lintel.
  rounded(0,1.83,-5.68,3.2,3.22,.25,.13,m.black);rounded(0,1.82,-5.51,2.91,2.98,.08,.08,m.steel);
  rounded(0,1.8,-5.45,2.72,2.79,.035,.08,mat('#0b2638',.12,.25,'#0878b4',.22));
  for(const x of [-1.28,-.45,.45,1.28]){rounded(x,1.8,-5.39,.035,2.72,.035,.014,m.steel)}
  rounded(0,3.25,-5.37,2.78,.08,.06,.025,m.black);
  // Booth interior absorption panels, bass traps and diffusers.
  for(let i=0;i<8;i++){const x=-1.05+i*.3;rounded(x,1.65,-5.31,.2,2.2,.035,.04,i%2?m.fabric:m.black);for(let j=0;j<4;j++)box(x,1.0+j*.42,-5.285,.12,.018,.018,m.steel)}
  for(let i=0;i<5;i++){rounded(-1.1+i*.55,3.1,-5.29,.42,.18,.045,.06,m.fabric2)}
  // Vocal mic: weighted base, adjustable boom, shock mount, grille mesh and cable.
  cyl(0,.1,-4.95,.28,.07,m.black);cyl(0,.15,-4.95,.17,.05,m.steel);cyl(0,.9,-4.95,.025,1.48,m.steel,16);
  const boom=rounded(-.02,1.66,-4.95,.04,.04,.72,.018,m.steel);boom.rotation.z=-.12;
  const mic=sphere(-.34,1.72,-4.95,.105,m.black);rounded(-.34,1.73,-4.95,.12,.16,.14,.05,m.steel);for(let i=0;i<7;i++)box(-.39+i*.016,1.75,-4.875,.006,.09,.008,m.paper);
  // Atelier CRT marquee: glowing phosphor lettering on a physical wall plaque.
  rounded(0,3.53,-5.34,2.42,.43,.13,.12,m.black);const sign=canvasTexture(512,128,(ctx,w,h)=>{ctx.clearRect(0,0,w,h);ctx.font='bold 86px monospace';ctx.textAlign='center';ctx.fillStyle='#56ddff';ctx.shadowColor='#12bfff';ctx.shadowBlur=22;ctx.fillText('ATELIER',w/2,91)});const signMat=new THREE.MeshBasicMaterial({map:sign.texture,transparent:true});add(new THREE.PlaneGeometry(2.15,.34),signMat,0,3.53,-5.255);light(0,3.4,-5.0,'#16bfff',4,5);
  // Left wall CRT television, walnut console, vinyl records, game-like phosphor animation.
  rounded(-5.92,2.47,-4.16,2.15,1.7,.25,.16,m.black);rounded(-5.92,2.47,-4.015,1.98,1.51,.06,.12,m.steel);
  rounded(-5.92,2.47,-3.976,1.84,1.37,.045,.18,m.screen);
  const tvTex=canvasTexture(512,360,(ctx,w,h,t)=>{ctx.fillStyle='#07100f';ctx.fillRect(0,0,w,h);ctx.fillStyle='#b9ff66';ctx.font='bold 38px monospace';ctx.textAlign='center';ctx.fillText('ATELIER',w/2,76);ctx.font='14px monospace';ctx.fillText('NOW PLAYING  /  ROOM SIGNAL',w/2,110);ctx.fillStyle='#8effc1';for(let i=0;i<44;i++){const x=(i*37+t*18)%w,y=145+Math.sin(i*1.7+t*1.2)*24;ctx.fillRect(x,y,3,3)}ctx.strokeStyle='#32d8ff';ctx.lineWidth=3;ctx.beginPath();for(let x=0;x<w;x+=4){const y=270+Math.sin(x*.035+t*2)*16+Math.sin(x*.09-t)*7;if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.stroke();ctx.fillStyle='#f05b83';ctx.fillRect(0,320,w,40);ctx.fillStyle='#06100e';ctx.font='bold 17px monospace';ctx.fillText('STUDIO FEED  •  001',w/2,346)});
  const tvScreen=add(new THREE.PlaneGeometry(1.77,1.28),new THREE.MeshBasicMaterial({map:tvTex.texture}),-5.92,2.47,-3.944);tvScreen.userData.panel='tv';
  rounded(-5.92,1.4,-3.65,2.65,.18,.85,.08,m.wood);rounded(-5.92,1.0,-3.65,2.45,.62,.7,.08,m.wood2);
  for(let i=0;i<12;i++){const x=-7.02+i*.2;rounded(x,1.12,-3.27,.14,.43,.05,.025,i%3===0?m.brass:m.black);box(x,1.12,-3.23,.035,.3,.012,m.paper)}
  for(let i=0;i<4;i++){rounded(-6.75+i*.5,.92,-3.245,.36,.025,.02,.01,m.steel)}
  // Wall calendar is a real lit display with a frame, glass, grid and illuminated date.
  const calGroup=new THREE.Group();calGroup.position.set(-6.82,2.05,-1.15);calGroup.rotation.y=Math.PI/2;world.add(calGroup);
  rounded(0,0,0,1.55,1.86,.16,.1,m.black,calGroup);rounded(0,0,.1,1.43,1.73,.035,.07,m.screen,calGroup);
  rounded(0,.62,.14,1.42,.31,.035,.05,m.cyanDim,calGroup);
  const calText=canvasTexture(512,512,(ctx,w,h)=>{ctx.fillStyle='#071b28';ctx.fillRect(0,0,w,h);ctx.fillStyle='#9cecff';ctx.font='bold 36px monospace';ctx.fillText('JUNE  /  2026',22,50);ctx.strokeStyle='#217d9b';for(let r=0;r<5;r++)for(let c=0;c<7;c++){ctx.strokeRect(22+c*66,90+r*72,56,60);ctx.fillStyle='#9cecff';ctx.font='19px monospace';ctx.fillText(String(r*7+c+1),31+c*66,128+r*72)}ctx.fillStyle='#ffd28c';ctx.fillRect(22+3*66,90+2*72,56,60)});add(new THREE.PlaneGeometry(1.32,1.28),new THREE.MeshBasicMaterial({map:calText.texture}),0,-.04,.135,calGroup);
  rounded(0,1.02,.04,.95,.07,.15,.025,m.steel,calGroup);light(-6.0,2.85,-1.15,'#31caff',7,4);
  const hit=(panel,x,y,z,w,h,d)=>{const o=rounded(x,y,z,w,h,d,.06,new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));o.userData.panel=panel;return o};
  hit('calendar',-6.64,2.05,-1.15,.8,1.9,.8);
  // Lounge: sculpted sofa with rolled arms, piping, separate cushions, back pillows and feet.
  rounded(-4.82,.55,1.55,3.55,.68,1.28,.22,m.fabric);
  rounded(-4.82,1.08,2.02,3.48,1.02,.38,.2,m.fabric2);
  for(const x of [-6.48,-3.16]){rounded(x,.88,1.55,.38,1.02,1.36,.18,m.fabric2);rounded(x,.5,1.55,.43,.18,1.3,.08,m.fabricLight)}
  for(const x of [-5.88,-4.82,-3.76]){rounded(x,.92,1.4,.94,.24,.92,.16,m.fabric2);rounded(x,1.38,1.9,.78,.57,.22,.15,m.fabric);rounded(x,1.39,1.78,.7,.035,.03,.015,m.fabricLight)}
  for(const x of [-6.15,-3.5]){cyl(x,.18,1.48,.065,.32,m.brass,16)}
  // Large hand-woven rug, layered stitched border and repeating medallion pattern.
  rounded(-3.86,.025,-.03,4.15,.045,3.25,.16,m.black);rounded(-3.86,.05,-.03,3.94,.035,3.04,.13,m.fabric);
  rounded(-3.86,.073,-.03,3.7,.018,2.8,.1,m.fabric2);
  for(let i=0;i<15;i++){rounded(-5.57+i*.245,.088,-1.35,.14,.014,.025,.01,m.brass);rounded(-5.57+i*.245,.088,1.29,.14,.014,.025,.01,m.brass)}
  for(let i=0;i<11;i++){rounded(-5.65,.088,-1.18+i*.23,.025,.014,.14,.01,m.brass);rounded(-2.07,.088,-1.18+i*.23,.025,.014,.14,.01,m.brass)}
  const diamond=(x,z,r,ma)=>{const o=rounded(x,.1,z,r,.018,r,.05,ma);o.rotation.y=Math.PI/4;return o};
  for(let i=0;i<5;i++)diamond(-4.9+i*.5,-.05,.17,m.cyanDim);
  // Rounded low coffee table, turned legs, coasters, ceramic mug, ashtray and magazines.
  for(const x of [-5.2,-3.75])for(const z of [-.45,.45])cyl(x,.27,z,.045,.52,m.wood2,16);
  rounded(-4.48,.54,0,1.95,.16,1.13,.14,m.wood);rounded(-4.48,.635,0,1.86,.045,1.04,.12,m.wood2);
  cyl(-5.02,.76,-.1,.15,.19,m.black);cyl(-5.02,.865,-.1,.12,.035,m.steel);torus(-5.02,.88,-.1,.085,.014,m.paper);
  cyl(-3.95,.69,-.12,.2,.04,m.black);torus(-3.95,.72,-.12,.14,.018,m.brass);
  rounded(-4.45,.68,.32,.55,.035,.3,.04,m.paper);rounded(-4.45,.71,.32,.48,.025,.23,.03,m.wood2);
  // Floor lamp: metal stem, warm linen shade, inner diffuser and soft practical light.
  cyl(-6.12,1.05,-.35,.045,2.05,m.brass,20);cyl(-6.12,.08,-.35,.27,.08,m.black);
  const shade=add(new THREE.CylinderGeometry(.42,.27,.48,32,1,true),m.warm,-6.12,2.13,-.35);shade.material.side=THREE.DoubleSide;
  cyl(-6.12,1.88,-.35,.22,.045,m.paper);light(-6.12,2.05,-.35,'#ffc875',10,5);
  // Lush potted plants with curved stems and articulated leaves that gently move.
  const makePlant=(x,z,scale=1)=>{rounded(x,.18,z,.54*scale,.35*scale,.52*scale,.12,m.wood);cyl(x,.42*scale,z,.22*scale,.2*scale,m.black);const pivot=new THREE.Group();pivot.position.set(x,.5*scale,z);world.add(pivot);for(let i=0;i<11;i++){const angle=i*2.399;const leaf=add(new THREE.SphereGeometry(.12*scale,12,8),i%3?m.leaf:m.leaf2,Math.cos(angle)*.23*scale,.28*scale+(i%3)*.06*scale,Math.sin(angle)*.22*scale,pivot);leaf.scale.set(.55,2.8,.35);leaf.rotation.z=Math.cos(angle)*.7;leaf.rotation.x=Math.sin(angle)*.7}animated.push({obj:pivot,kind:'plant',phase:x*.8})};
  makePlant(-6.35,2.78,1.2);makePlant(-2.8,-5.18,.8);makePlant(6.25,2.65,1.1);
  // Workstation: curved walnut desk edge, rounded pedestal cabinets and brushed hardware.
  rounded(4.05,.78,-2.65,5.75,.22,1.68,.14,m.wood);
  rounded(4.05,.65,-2.65,5.48,.08,1.46,.08,m.wood2);
  rounded(4.05,.37,-2.65,5.36,.55,1.3,.11,m.black);
  rounded(1.52,.4,-2.65,.9,.74,1.32,.12,m.black);rounded(6.56,.4,-2.65,.9,.74,1.32,.12,m.black);
  for(let i=0;i<5;i++){rounded(2.05+i*.93,.53,-1.98,.72,.025,.025,.01,m.steel);rounded(2.3+i*.93,.54,-1.95,.05,.035,.02,.01,m.cyanDim)}
  for(let i=0;i<4;i++){rounded(2.0+i*.95,.43,-1.98,.78,.19,.035,.035,m.wood);rounded(2.0+i*.95,.44,-1.94,.15,.025,.025,.01,m.brass)}
  rounded(4.0,.95,-3.35,3.5,.1,.16,.04,m.steel);
  // Speaker design: substantial curved monitor enclosures, recessed baffles, concentric rubber surrounds and domed tweeters.
  const speaker=(x,y,z)=>{rounded(x,y,z,.82,1.02,.64,.14,m.black);rounded(x,y,z+.335,.72,.92,.08,.11,m.steel);rounded(x,y,z+.385,.65,.85,.045,.09,m.black);
   const driver=(cx,cy,r)=>{const ring=torus(cx,cy,z+.432,r,.027,m.rubber);ring.rotation.x=0;const cone=add(new THREE.SphereGeometry(r*.78,24,16),m.fabric,cx,cy,z+.43);cone.scale.z=.18;const dust=sphere(cx,cy,z+.468,r*.22,m.steel);sphere(cx,cy,z+.49,r*.11,m.black)};
   driver(x,y-.13,.235);driver(x,y+.29,.095);rounded(x+.25,y+.42,z+.44,.06,.035,.025,.015,m.cyan);
   rounded(x,y-.48,z+.39,.34,.025,.025,.01,m.rubber);
  };
  speaker(1.72,2.38,-3.62);speaker(1.72,1.22,-3.62);speaker(6.15,2.38,-3.62);speaker(6.15,1.22,-3.62);
  // Dual wide curved displays with detailed DAW track lanes, waveforms and illuminated control bezels.
  const makeDaw=(x)=>{rounded(x,1.88,-3.48,1.42,1.02,.16,.1,m.black);rounded(x,1.88,-3.385,1.32,.91,.035,.08,m.steel);const ui=canvasTexture(512,340,(ctx,w,h,t)=>{ctx.fillStyle='#07121d';ctx.fillRect(0,0,w,h);ctx.fillStyle='#1b3d51';ctx.fillRect(0,0,w,36);ctx.fillStyle='#66dcff';ctx.font='bold 19px monospace';ctx.fillText('ATELIER  /  SESSION',15,24);for(let r=0;r<6;r++){const y=55+r*44;ctx.fillStyle='#102a3a';ctx.fillRect(8,y,w-16,36);ctx.fillStyle=r%2?'#29a8c9':'#7b75d8';ctx.fillRect(78,y+7,80+((r*59)%150),20);ctx.strokeStyle='#68dfff';ctx.beginPath();for(let k=0;k<110;k++){const xx=175+k*2.7,yy=y+18+Math.sin(k*.38+r+t)*6+Math.sin(k*.13)*3;if(k===0)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy)}ctx.stroke()}ctx.fillStyle='#e65b61';ctx.fillRect(250,40,2,h-44)});const scr=add(new THREE.PlaneGeometry(1.24,.82),new THREE.MeshBasicMaterial({map:ui.texture}),x,1.88,-3.36);scr.userData.panel='computer';rounded(x,1.31,-3.26,.14,.42,.14,.05,m.steel);rounded(x,1.1,-3.26,.64,.08,.4,.06,m.black);animated.push({obj:ui,kind:'screen',phase:x})};
  makeDaw(3.12);makeDaw(4.58);
  // Console: metal chassis, glass OLED, rotary encoders, faders, illuminated pads and cable jacks.
  rounded(3.75,1.02,-2.52,1.02,.19,.55,.08,m.black);rounded(3.75,1.11,-2.235,.4,.09,.025,.025,m.screen);
  for(let i=0;i<8;i++){cyl(3.34+i*.115,1.13,-2.18,.045,.04,m.steel,20).rotation.x=Math.PI/2;rounded(3.34+i*.115,1.06,-2.16,.025,.025,.025,.01,m.cyan)}
  rounded(3.62,.92,-1.99,1.75,.075,.46,.045,m.black);
  for(let r=0;r<4;r++)for(let k=0;k<14;k++){rounded(2.92+k*.105,.965,-2.15+r*.09,.065,.02,.05,.012,(r+k)%5===0?m.cyanDim:m.steel)}
  rounded(5.02,.96,-1.98,.2,.08,.3,.04,m.steel);rounded(5.02,1.01,-1.94,.07,.02,.12,.015,m.cyan);
  rounded(2.5,.96,-2.02,.62,.09,.56,.06,m.black);
  for(let i=0;i<8;i++){rounded(2.25+i*.07,1.025,-1.82,.045,.025,.12,.012,m.steel);rounded(2.25+i*.07,1.05,-1.78,.026,.025,.035,.01,i%2?m.cyan:m.red)}
  // Headphones, mic arm, shock-mounted microphone, cables and small desk accessories.
  const hp=torus(5.65,1.25,-2.1,.2,.04,m.black);hp.scale.y=1.2;rounded(5.83,1.08,-2.1,.18,.22,.16,.07,m.fabric);
  rounded(5.35,1.2,-2.42,.56,.05,.05,.02,m.steel);rounded(5.12,1.38,-2.42,.05,.4,.05,.02,m.steel);rounded(5.0,1.58,-2.42,.22,.15,.16,.06,m.black);
  // Outboard rack with rack ears, individual faceplates, VU meters and live clip indicators.
  rounded(6.45,1.46,-.95,.94,2.56,.96,.12,m.black);
  for(let i=0;i<5;i++){rounded(6.45,.49+i*.46,-.42,.76,.35,.08,.04,m.steel);rounded(6.45,.49+i*.46,-.37,.66,.25,.025,.025,m.black);rounded(6.28,.56+i*.46,-.35,.24,.045,.025,.01,m.cyanDim);for(let j=0;j<4;j++){const knob=cyl(6.04+j*.14,.49+i*.46,-.34,.035,.045,m.brass,16);knob.rotation.x=Math.PI/2}const led=rounded(6.73,.58+i*.46,-.34,.035,.035,.02,.012,i===2?m.red:m.green);meters.push(led)}
  // Acoustic wall treatment: alternating absorber panels, slatted diffusers and corner bass traps.
  for(const x of [-6.55,-5.9,5.85,6.5])for(const y of [1.1,2.25]){rounded(x,y,-5.55,.48,.94,.16,.1,m.fabric);for(let k=0;k<7;k++)rounded(x-.18+k*.06,y,-5.455,.022,.76,.025,.01,m.steel)}
  // Wall art and shelves: framed Atelier CRT prints, records, books, small objects.
  rounded(-3.45,2.48,-5.72,1.34,1.58,.15,.1,m.wood);rounded(-3.45,2.48,-5.63,1.2,1.44,.05,.08,m.black);
  const artTex=canvasTexture(400,500,(ctx,w,h)=>{ctx.fillStyle='#090e15';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#c04bff';ctx.lineWidth=7;ctx.strokeRect(15,15,w-30,h-30);ctx.fillStyle='#cb6bff';ctx.font='bold 52px monospace';ctx.textAlign='center';ctx.fillText('ATELIER',w/2,220);ctx.font='18px monospace';ctx.fillText('SOUND / IMAGE / SPACE',w/2,265);ctx.beginPath();ctx.arc(w/2,335,48,0,Math.PI*2);ctx.stroke()});add(new THREE.PlaneGeometry(1.1,1.34),new THREE.MeshBasicMaterial({map:artTex.texture}),-3.45,2.48,-5.59);
  for(let i=0;i<3;i++){rounded(-2.2+i*.78,2.82,-5.72,.62,.78,.1,.04,m.wood);rounded(-2.2+i*.78,2.82,-5.66,.52,.68,.025,.03,i===1?m.warm:m.screen)}
  // Hanging ivy, floor plant pots, stools, side tables and small lived-in details.
  for(let i=0;i<7;i++){const vine=new THREE.Group();vine.position.set(-5.4+i*.22,3.88,-5.45);world.add(vine);for(let j=0;j<6;j++){const leaf=add(new THREE.SphereGeometry(.075,10,8),m.leaf,-.03+Math.sin(j)*.04,-j*.18,0,vine);leaf.scale.set(.65,1.8,.4)}animated.push({obj:vine,kind:'vine',phase:i*.7})}
  // Small side table and a second lounge chair add depth to the social corner.
  rounded(-1.9,.55,1.2,.8,.14,.75,.12,m.wood);cyl(-1.9,.27,1.2,.06,.5,m.brass,16);
  rounded(-1.9,.95,1.55,.78,.18,.82,.16,m.fabric);rounded(-1.9,1.35,1.92,.78,.78,.22,.16,m.fabric2);
  // Power strips and cables: soft curves read as actual studio infrastructure.
  const cable=(points,ma,r=.012)=>{const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));return add(new THREE.TubeGeometry(curve,48,r,8,false),ma,0,0,0)};
  cable([[1.7,.85,-2.1],[1.55,.6,-1.8],[1.4,.12,-1.7],[1.1,.08,-1.4]],m.rubber);
  cable([[5.1,.85,-2.2],[5.3,.5,-2.05],[5.7,.12,-1.9],[6.1,.08,-1.5]],m.rubber);
  cable([[3.5,.95,-2.4],[3.3,.6,-2.9],[3.1,.12,-3.2],[2.8,.08,-3.6]],m.steel);
  // Functional interaction volumes are separate, invisible and non-blocking for the visible scene.
  const hit=(panel,x,y,z,w,h,d)=>{const o=add(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}),x,y,z);o.userData.panel=panel;return o};
  hit('tv',-5.92,2.47,-3.9,2,1.55,.3);hit('calendar',-6.65,2.05,-1.15,.7,1.9,.7);hit('computer',3.85,1.86,-3.22,2.9,2,.75);hit('speakers',1.72,1.8,-3.2,.9,2.1,.75);hit('door',0,1.8,-5.3,2.7,2.8,.45);hit('posters',-3.45,2.48,-5.35,1.5,1.7,.5);hit('customize',-5.9,2.45,-3.9,1.8,1.4,.3);
  const resize=()=>{const w=root.clientWidth||900,h=root.clientHeight||540;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};resize();const ro=new ResizeObserver(resize);ro.observe(root);
  const ray=new THREE.Raycaster(),center=new THREE.Vector2(0,0),clock=new THREE.Clock();let yaw=0,pitch=0,drag=null,active=null,raf=0;const keys=controls.current;
  const down=e=>{if(e.target.closest('.arcade-controls'))return;drag={x:e.clientX,y:e.clientY};root.setPointerCapture?.(e.pointerId)};const move=e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag={x:e.clientX,y:e.clientY};yaw-=dx*.0028;pitch=Math.max(-.48,Math.min(.48,pitch-dy*.0025))};const up=()=>drag=null;
  root.addEventListener('pointerdown',down);root.addEventListener('pointermove',move);root.addEventListener('pointerup',up);root.addEventListener('pointercancel',up);
  const keydown=e=>{const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].includes(k)){e.preventDefault();keys[k]=true}if(k==='enter'||k===' '){e.preventDefault();interact()}};const keyup=e=>{keys[e.key.toLowerCase()]=false};window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);
  function interact(){ray.setFromCamera(center,camera);const found=ray.intersectObjects(world.children,true).find(v=>v.object.userData.panel);if(found)selectRef.current(found.object.userData.panel)}interactRef.current=interact;
  const animate=()=>{raf=requestAnimationFrame(animate);const t=clock.getElapsedTime(),dt=Math.min(clock.getDelta(),.035);camera.rotation.set(pitch,yaw,0,'YXZ');const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));let f=0,s=0;if(keys.arrowup||keys.w)f++;if(keys.arrowdown||keys.s)f--;if(keys.arrowright||keys.d)s++;if(keys.arrowleft||keys.a)s--;const velocity=2.35*dt;camera.position.addScaledVector(forward,f*velocity);camera.position.addScaledVector(right,s*velocity);camera.position.x=THREE.MathUtils.clamp(camera.position.x,-6.45,6.45);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-5.45,3.45);camera.position.y=1.66;
   for(const a of animated){if(a.kind==='plant')a.obj.rotation.z=Math.sin(t*.55+a.phase)*.025;if(a.kind==='vine')a.obj.rotation.z=Math.sin(t*.7+a.phase)*.035;if(a.kind==='screen'&&t-a.last>.08){a.last=t;a.obj.draw(a.obj.ctx,512,340,t);a.obj.texture.needsUpdate=true}}
   if(Math.floor(t*2)%9===0){for(let i=0;i<meters.length;i++)meters[i].material=m.red} else if(Math.floor(t*2)%9===1){for(let i=0;i<meters.length;i++)meters[i].material=i===2?m.red:m.green}
   tvTex.draw(tvTex.ctx,512,360,t);tvTex.texture.needsUpdate=true;
   ray.setFromCamera(center,camera);const hitObj=ray.intersectObjects(world.children,true).find(v=>v.object.userData.panel);active=hitObj?.object||null;renderer.render(scene,camera)};
  animate();
  return()=>{cancelAnimationFrame(raf);ro.disconnect();root.removeEventListener('pointerdown',down);root.removeEventListener('pointermove',move);root.removeEventListener('pointerup',up);root.removeEventListener('pointercancel',up);window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);renderer.dispose();root.innerHTML=''};
 },[]);
 const hold=(dir,on)=>{controls.current[dir]=on};
 return <div className="world-shell"><div className="world-label"><span>ATELIER.EXE</span><span>ROOM 01 // {roomState}</span></div><div className="world-viewport" ref={host}><div className="crosshair"><i/><b/></div><div className="aim-hint">AIM AT AN OBJECT · PRESS A</div></div><div className="arcade-controls"><div className="dpad" aria-label="Movement controls"><button className="up" onPointerDown={()=>hold('arrowup',true)} onPointerUp={()=>hold('arrowup',false)} onPointerLeave={()=>hold('arrowup',false)} onPointerCancel={()=>hold('arrowup',false)}>▲</button><button className="left" onPointerDown={()=>hold('arrowleft',true)} onPointerUp={()=>hold('arrowleft',false)} onPointerLeave={()=>hold('arrowleft',false)} onPointerCancel={()=>hold('arrowleft',false)}>◀</button><span className="dpad-core"/><button className="right" onPointerDown={()=>hold('arrowright',true)} onPointerUp={()=>hold('arrowright',false)} onPointerLeave={()=>hold('arrowright',false)} onPointerCancel={()=>hold('arrowright',false)}>▶</button><button className="down" onPointerDown={()=>hold('arrowdown',true)} onPointerUp={()=>hold('arrowdown',false)} onPointerLeave={()=>hold('arrowdown',false)} onPointerCancel={()=>hold('arrowdown',false)}>▼</button></div><div className="ab-buttons"><button className="arcade-b" onClick={()=>onSelect(null)}>B</button><button className="arcade-a" onClick={()=>interactRef.current()}>A</button></div></div></div>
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
 {intro&&<div className="intro crt-intro"><div className="crt-space"><div className="crt-tv"><div className="crt-shell"><div className="crt-screen"><div className="crt-boot"><span className="crt-small">ATELIER PRESENTS</span><strong>ATELIER</strong><span className="crt-sub">INTERACTIVE STUDIO</span><div className="crt-pixels"><i/><i/><i/><i/><i/><i/><i/></div><span className="crt-start">PRESS START</span></div><div className="crt-room-signal"><span>ROOM 01 // SIGNAL FOUND</span><b>ATELIER</b><i/><i/><i/><i/><em>ENTER THE ROOM</em></div><div className="crt-scanlines"/></div><div className="crt-bezel"><span/><i/><b/></div><div className="crt-grille"><i/><i/><i/><i/><i/></div><div className="crt-foot"/></div></div></div><div className="intro-caption"><p>IT STARTS IN A ROOM.</p><button onClick={closeIntro}>ENTER ATELIER ↗</button><small>PRESS START / ENTER THE ROOM</small></div><button className="intro-skip" onClick={closeIntro}>SKIP INTRO</button></div>}
 </main>
}