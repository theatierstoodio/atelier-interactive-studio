import React, { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
const panels={calendar:['STUDIO CALENDAR','Choose a preferred date and send a session request. Atelier confirms availability personally.'],computer:['ATELIER SERVICES','Recording, production, mixing, mastering and visual content. Explore the studio services and release packages.'],speakers:['MUSIC / BEATS','Listen to Atelier productions, browse available beats and explore released projects.'],posters:['SELECTED WORK','A collection of artist projects, releases, visual campaigns and work made inside Atelier.'],door:['FIND ATELIER','Studio location, directions and direct contact details for enquiries and collaborations.'],vision:['THE VISION','A cinematic look at what can happen when an idea leaves the room.']};

function BookingCalendar(){
 const today=new Date();today.setHours(0,0,0,0);
 const [month,setMonth]=useState(new Date(today.getFullYear(),today.getMonth(),1));
 const [date,setDate]=useState(''),[name,setName]=useState(''),[email,setEmail]=useState(''),[service,setService]=useState('Recording session'),[time,setTime]=useState('Flexible'),[notes,setNotes]=useState(''),[prepared,setPrepared]=useState(false);
 const y=month.getFullYear(),m=month.getMonth(),count=new Date(y,m+1,0).getDate(),offset=new Date(y,m,1).getDay();
 const key=d=>y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
 const monthLabel=month.toLocaleDateString('en-GB',{month:'long',year:'numeric'});
 const goMonth=delta=>setMonth(new Date(y,m+delta,1));
 const times=['Morning','Afternoon','Evening','Flexible'];
 return <div className="booking">
  <div className="booking-heading"><p className="eyebrow">ATELIER // BOOKING TERMINAL</p><h2>RESERVE A SESSION</h2><p>Choose a preferred date and send a request to the studio.</p></div>
  <div className="calendar-shell">
   <div className="calendar-top"><div><span className="calendar-kicker">SELECT DATE</span><h3>{monthLabel}</h3></div><div className="month-nav"><button type="button" aria-label="Previous month" disabled={y===today.getFullYear()&&m===today.getMonth()} onClick={()=>goMonth(-1)}>‹</button><button type="button" aria-label="Next month" onClick={()=>goMonth(1)}>›</button></div></div>
   <div className="calendar-grid">{['SUN','MON','TUE','WED','THU','FRI','SAT'].map(d=><span className="weekday" key={d}>{d}</span>)}{Array.from({length:offset},(_,i)=><span className="calendar-empty" key={'e'+i}/>)}{Array.from({length:count},(_,i)=>{const d=i+1,v=key(d),dayDate=new Date(y,m,d),past=dayDate<today,isToday=dayDate.getTime()===today.getTime();return <button type="button" key={v} disabled={past} aria-label={dayDate.toDateString()} aria-pressed={date===v} className={'calendar-day'+(date===v?' chosen':'')+(isToday?' today':'')} onClick={()=>{setDate(v);setPrepared(false)}}><span>{d}</span>{!past&&<i/>}</button>})}</div>
   <div className="calendar-legend"><span><i className="legend-dot requestable"/>Request a date</span><span><i className="legend-dot selected-dot"/>Selected</span></div>
   <p className="calendar-note"><b>Availability is confirmed by Atelier.</b> The calendar currently accepts preferred dates only; it does not yet read a live studio schedule.</p>
  </div>
  <form className="booking-form" onSubmit={e=>{e.preventDefault();setPrepared(true)}}>
   <div className="selected-date"><span>YOUR PREFERRED DATE</span><strong>{date?new Date(date+'T00:00:00').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'}):'Select a date on the calendar'}</strong></div>
   <div className="time-picker"><span className="field-title">PREFERRED TIME WINDOW</span><div className="time-options">{times.map(t=><button type="button" key={t} className={time===t?'time-option active':'time-option'} onClick={()=>{setTime(t);setPrepared(false)}}>{t}</button>)}</div><small>These are preferences, not confirmed appointment slots.</small></div>
   <label>Your name<input required value={name} onChange={e=>setName(e.target.value)} placeholder="Name"/></label><label>Email address<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@email.com"/></label>
   <label>Session type<select value={service} onChange={e=>setService(e.target.value)}><option>Recording session</option><option>Music production</option><option>Mixing & mastering</option><option>Content / visual session</option><option>Other / discuss</option></select></label>
   <label>Project details <span className="optional">(optional)</span><textarea value={notes} onChange={e=>setNotes(e.target.value)} placeholder="What are we working on? Any details that help us prepare..."/></label>
   <button className="action booking-submit" type="submit" disabled={!date}>SUBMIT BOOKING REQUEST <span>↗</span></button>
   {prepared&&<div className="request-message"><b>REQUEST PREPARED</b><br/>Your preferred date: {date}. Time: {time}. Service: {service}. This prototype does not send or store requests yet. A booking backend and studio notification need to be connected before launch.</div>}
  </form>
 </div>
}


function StudioScene({onSelect,roomState}){
 const host=useRef(null),game=useRef(null);
 useEffect(()=>{
  if(!host.current||game.current)return;
  class Room extends Phaser.Scene{
   constructor(){super('room')}
   create(){
    const scene=this;
    const tex=this.textures.createCanvas('atelier-room-art',600,360);
    const c=tex.getContext();
    const box=(x,y,w,h,fill,stroke=null)=>{c.fillStyle=fill;c.fillRect(x,y,w,h);if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.strokeRect(x+.5,y+.5,w-1,h-1)}};
    const line=(x1,y1,x2,y2,color='#000',width=1)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()};
    const dot=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
    const glow=(x,y,r,color)=>{const gr=c.createRadialGradient(x,y,1,x,y,r);gr.addColorStop(0,color);gr.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gr;c.fillRect(x-r,y-r,r*2,r*2)};
    const label=(x,y,s,color='#e8c99a',size=6)=>{c.fillStyle=color;c.font='bold '+size+'px monospace';c.textAlign='center';c.fillText(s,x,y)};
    // Architectural shell and perspective
    const wall=c.createLinearGradient(0,35,0,270);wall.addColorStop(0,'#1b2635');wall.addColorStop(.58,'#273142');wall.addColorStop(1,'#151e2a');box(0,0,600,360,'#0a111c');box(0,35,600,238,wall);
    const floor=c.createLinearGradient(0,255,0,360);floor.addColorStop(0,'#26242a');floor.addColorStop(1,'#0c121c');box(0,255,600,105,floor);
    // Ceiling, beams, pipes and practical amber light
    box(0,0,600,42,'#0b121d');box(0,31,600,8,'#354052');box(0,39,600,3,'#080d16');
    [55,175,425,545].forEach(x=>{box(x,8,7,30,'#384657');box(x-2,26,11,3,'#667180')});
    box(115,13,370,9,'#303b49');box(125,15,350,2,'#9b6946');box(72,39,456,3,'#d58a45');glow(300,45,95,'rgba(216,139,70,.15)');
    [100,300,500].forEach(x=>{box(x-32,40,64,2,'#e4a65d');glow(x,47,45,'rgba(226,157,83,.12)')});
    // Wall concrete texture
    for(let i=0;i<180;i++){const x=(i*73)%600,y=48+(i*37)%202;box(x,y,1,1,i%3?'#344050':'#111a27')}
    // Acoustic treatment: side bass traps and alternating fabric panels
    box(0,52,30,190,'#101925');box(570,52,30,190,'#101925');
    [35,88,141,194,247,300,353,406,459,512].forEach((x,i)=>{
      box(x,76,40,145,i%2?'#202d3d':'#1b2939','#526072');
      for(let y=82;y<218;y+=5)line(x+4,y,x+36,y,i%2?'#354456':'#2b3b4e');
      line(x+6,80,x+6,216,'#121d2a');
    });
    [8,562].forEach(x=>{box(x,57,24,185,'#111a26','#6a5147');for(let y=65;y<235;y+=9)box(x+4,y,16,2,'#4a3c3b')});
    // Rear shelving with small hardware, records and plants
    box(42,91,103,67,'#0c1420','#75604e');box(42,122,103,4,'#a16c49');box(42,155,103,4,'#a16c49');
    for(let i=0;i<7;i++){box(49+i*13,99,9,21,['#41536a','#70483e','#344e5d'][i%3]);line(51+i*13,101,51+i*13,117,'#b28a64')}
    for(let i=0;i<5;i++){box(48+i*18,130,13,20,'#25384b');box(51+i*18,134,7,2,'#7a8a99')}
    // Wall art / framed release posters
    const poster=(x,y,bg,top,bottom)=>{box(x,y,48,68,'#080e17','#927458');box(x+3,y+3,42,51,bg);box(x+7,y+8,34,2,'#d6a86a');dot(x+24,y+27,10,'#d68c55');box(x+8,y+42,32,2,'#111b29');label(x+24,y+61,top,'#ead3b1',5);label(x+24,y+66,bottom,'#7da9bf',4)};
    poster(164,76,'#30445a','ROOM 01','ATELIER');poster(390,78,'#543b3b','SOUND','IN MOTION');
    // Wall-mounted calendar, legible and visually distinct
    box(47,174,70,65,'#0a121d','#8291a0');box(47,174,70,12,'#29415b');label(82,183,'STUDIO / DATES','#f2d5a5',6);
    for(let i=0;i<7;i++){box(54+(i%7)*8,194,6,6,'#35465b');box(54+(i%7)*8,204,6,6,'#35465b');box(54+(i%7)*8,214,6,6,'#35465b')}
    box(77,205,6,6,'#d98d4f');label(82,233,'BOOKINGS','#75d9ed',5);
    // Door and illuminated Atelier plaque
    box(520,82,61,163,'#080f19','#596879');box(525,87,51,153,'#172536','#3e5062');box(532,96,37,137,'#1d2c3c');
    box(537,108,27,2,'#40556b');dot(566,165,2,'#d9a25d');box(527,69,48,9,'#213d54','#6bd4ef');label(551,76,'ATELIER','#bcecff',6);glow(551,75,25,'rgba(77,196,231,.12)');
    // THE VISION display integrated into wall
    box(250,79,104,66,'#080d16','#718293');box(255,84,94,53,'#172c42');
    const screen=c.createLinearGradient(255,85,349,137);screen.addColorStop(0,'#243f59');screen.addColorStop(1,'#0c1828');box(256,85,92,51,screen);
    glow(302,111,35,'rgba(214,135,72,.25)');dot(302,111,13,'#b77b53');box(267,126,69,2,'#e1b06b');label(302,151,'THE VISION','#eac18a',6);
    // Floorboards, perspective seams and cable runs
    for(let i=0;i<11;i++){const yy=265+i*10;line(0,yy,600,yy,'#3a3437',1);line(300,yy,300+(i-4)*43,360,'#171c25',1)}
    for(let i=0;i<8;i++){line(45+i*72,257,15+i*84,360,'#51413a',1)}
    // Desk: thick timber top, shadow, metal legs and front fascia
    box(124,250,366,12,'#090e16');box(119,242,374,12,'#80583f','#c08a5b');box(125,246,362,3,'#c39468');box(137,254,9,72,'#252b33');box(466,254,9,72,'#252b33');box(142,263,324,49,'#29262a','#5a463d');box(150,269,308,3,'#49362f');
    // Main display, DAW lanes and meter bridge
    box(220,154,180,91,'#080d14','#8291a0');box(225,159,170,80,'#101e2d','#304e68');box(232,166,156,9,'#1c344b');
    label(310,173,'ATELIER  /  SESSION 04','#a9d8e9',5);
    for(let i=0;i<8;i++){const yy=181+i*6;box(233,yy,24,3,'#31465b');for(let j=0;j<5;j++){const ww=7+(i*j*3)%23;box(263+j*23,yy,ww,3,['#5bb9ca','#d99a55','#8299c2'][j%3])}}
    box(233,232,154,2,'#6bcce1');box(298,245,24,8,'#3c4653');box(289,251,42,3,'#6e7781');
    // Studio monitors, cones, stands and small indicator LEDs
    const speaker=x=>{box(x-24,180,48,66,'#101a28','#728091');box(x-20,184,40,58,'#1b2a3b');dot(x,204,15,'#070d15');dot(x,204,10,'#3d6279');dot(x,204,4,'#8da9ad');dot(x,231,6,'#070d15');dot(x,231,3,'#b17850');dot(x+17,189,2,'#7ee2e9');box(x-16,248,32,3,'#46515d')};
    speaker(183);speaker(437);
    // Interface, keyboard, pads, faders, cables
    box(270,244,76,7,'#111a26','#6c7d8e');for(let i=0;i<17;i++)box(275+i*4,246,2,3,i%3?'#c3c4bd':'#6d8396');
    box(357,238,39,12,'#17283a','#6e8193');for(let i=0;i<4;i++){dot(363+i*9,244,2,['#6dd9e7','#d99a55','#8395b1','#d56d4c'][i])}
    box(410,242,40,8,'#182a3a','#637b91');for(let i=0;i<4;i++)box(414+i*9,244,3,4,'#a2b3c2');
    // Outboard rack on right, with knobs and illuminated meters
    box(493,184,25,137,'#0b121d','#69798b');for(let i=0;i<4;i++){box(497,190+i*31,17,25,'#1d2b3b','#45576b');for(let j=0;j<3;j++)dot(501+j*6,198+i*31,1.5,['#d89a55','#78cbd5','#8c9db1'][j]);box(500,207+i*31,11,2,'#72899c')}
    // Chair and producer silhouette, state-aware
    if(roomState!=='AVAILABLE'&&roomState!=='AFTER HOURS'){
      box(267,291,67,7,'#080d16');box(278,260,46,31,'#263b53','#8d6650');box(283,264,36,22,'#334d69');box(298,291,5,28,'#6a5147');box(277,316,47,4,'#6a5147');dot(301,242,9,'#bd8667');box(293,250,17,22,'#304b68');box(291,232,20,5,'#17202b');dot(292,241,2,'#10151d');dot(310,241,2,'#10151d');
    }else{
      box(277,271,48,7,'#17202b');box(289,278,22,32,'#25394d','#6d574a');line(300,310,300,326,'#9a7354',3);line(300,326,282,332,'#9a7354',2);line(300,326,319,332,'#9a7354',2);
    }
    // Warm desk lamp, mug, loose notes, plant and cable detail
    box(151,219,3,24,'#8c674a');line(153,220,170,211,'#bd8b5a',3);box(164,207,14,5,'#d99c57');glow(170,215,36,'rgba(232,158,78,.22)');
    box(205,235,17,7,'#d7c6a9');line(208,236,218,236,'#9d876f',1);box(370,231,12,10,'#6d4031','#c18b60');box(369,229,14,2,'#e4c49b');
    // cables looping below desk
    for(let i=0;i<5;i++){c.strokeStyle=['#090e16','#5d493c','#1a2c3d'][i%3];c.lineWidth=1;c.beginPath();c.moveTo(180+i*48,258);c.bezierCurveTo(170+i*45,285,210+i*40,296,190+i*45,321);c.stroke()}
    // Side plant and floor crate
    box(555,267,28,29,'#1b2831','#566b5d');for(let i=0;i<7;i++){line(569,271,552+(i%4)*9,244+Math.floor(i/4)*9,'#638a69',2)}
    box(39,278,55,39,'#171f2b','#5d4d40');for(let i=0;i<4;i++)box(44+i*12,285,8,27,'#273b50');
    // Fine details: wall conduit, sockets, acoustic labels, floor light spill
    line(18,45,18,235,'#536071',2);line(22,45,22,235,'#182535',2);box(15,236,12,7,'#47505b');
    box(474,228,20,12,'#111b28','#607184');dot(480,234,2,'#d88b4a');dot(488,234,2,'#73d3e2');
    glow(305,258,120,'rgba(199,122,61,.10)');glow(545,251,55,'rgba(62,135,171,.08)');
    // Restrained pixel grain and vignette
    for(let i=0;i<420;i++){const x=(i*97)%600,y=(i*53)%360;box(x,y,1,1,i%2?'rgba(220,222,224,.08)':'rgba(0,0,0,.12)')}
    const vignette=c.createRadialGradient(300,175,90,300,175,370);vignette.addColorStop(0,'rgba(0,0,0,0)');vignette.addColorStop(1,'rgba(2,7,15,.55)');box(0,0,600,360,vignette);
    if(roomState==='AFTER HOURS'){box(0,0,600,360,'rgba(3,8,17,.42)');glow(302,111,55,'rgba(52,115,157,.12)');glow(170,215,35,'rgba(0,0,0,0)')}
    tex.refresh();
    this.add.image(600,360,'atelier-room-art').setDisplaySize(1200,720).setDepth(0);
    const addHotspot=(id,x,y,w,h,labelText)=>{const z=this.add.zone(x,y,w,h).setInteractive({useHandCursor:true}).setDepth(5);const t=this.add.text(x,y+h/2+12,labelText,{fontFamily:'monospace',fontSize:'12px',color:'#b9eaff',backgroundColor:'#091522cc',padding:{x:7,y:4}}).setOrigin(.5).setDepth(6);z.on('pointerover',()=>t.setColor('#ffd18a'));z.on('pointerout',()=>t.setColor('#b9eaff'));z.on('pointerdown',()=>onSelect(id))};
    addHotspot('calendar',164,405,180,160,'OPEN CALENDAR ↗');
    addHotspot('computer',620,500,370,240,'SERVICES / BOOKING');
    addHotspot('speakers',365,405,190,190,'MUSIC & BEATS');
    addHotspot('speakers',875,405,190,190,'MUSIC & BEATS');
    addHotspot('posters',420,205,150,150,'SELECTED WORK');
    addHotspot('posters',780,205,150,150,'SELECTED WORK');
    addHotspot('door',1100,330,160,360,'CONTACT / LOCATION');
    addHotspot('vision',600,220,220,150,'THE VISION ↗');
    // Live-session signal: restrained moving meter and status lamp
    if(roomState==='LIVE SESSION'){
      const signal=this.add.circle(774,326,4,0x78e0d7).setDepth(7);
      this.tweens.add({targets:signal,alpha:{from:1,to:.18},scale:{from:1,to:1.8},duration:620,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
      const meter=this.add.rectangle(0,0,3,14,0x69d9ff).setOrigin(.5,1).setPosition(755,456).setDepth(7);
      this.tweens.add({targets:meter,scaleY:{from:.35,to:1.4},duration:260,yoyo:true,repeat:-1,repeatDelay:110,ease:'Sine.easeInOut'});
    }
    this.add.text(28,22,'ATELIER  /  THE UNDERGROUND ROOM',{fontFamily:'monospace',fontSize:'16px',color:'#e6d5bd',stroke:'#080d18',strokeThickness:4}).setDepth(8);
    this.add.text(1172,22,roomState,{fontFamily:'monospace',fontSize:'12px',color:'#ffc56a',stroke:'#080d18',strokeThickness:4}).setOrigin(1,0).setDepth(8);
    this.add.text(600,692,'EXPLORE THE ROOM  ·  SELECT AN OBJECT',{fontFamily:'monospace',fontSize:'10px',color:'#9db0c8',stroke:'#080d18',strokeThickness:3}).setOrigin(.5).setDepth(8);
   }
  }
  game.current=new Phaser.Game({type:Phaser.CANVAS,width:1200,height:720,parent:host.current,backgroundColor:'#0a111c',pixelArt:true,antialias:false,scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:[Room]});
  return()=>{game.current?.destroy(true);game.current=null};
 },[onSelect,roomState]);
 return <div className="game-frame"><div ref={host} className="game-host"/></div>
}
export default function App(){const[panel,setPanel]=useState(null),[roomState,setRoomState]=useState('AVAILABLE'),[intro,setIntro]=useState(!sessionStorage.getItem('atelier-intro-seen'));const closeIntro=()=>{sessionStorage.setItem('atelier-intro-seen','1');setIntro(false)};useEffect(()=>{if(!intro)return;const timer=window.setTimeout(closeIntro,10000);return()=>window.clearTimeout(timer)},[intro]);return <main className="shell"><header><div className="brand">ATELIER<span> / INTERACTIVE STUDIO</span></div><div className={`status ${roomState.toLowerCase().replaceAll(' ','-')}`}><i/>{roomState}</div></header><section className="intro-copy"><p className="eyebrow">A PLACE TO MAKE SOMETHING</p><h1>ENTER THE ROOM.</h1><p>Explore the studio. Click the objects to discover what happens here.</p></section><section className="state-switch"><span>ROOM STATUS</span>{['LIVE SESSION','AVAILABLE','AFTER HOURS'].map(s=><button key={s} className={roomState===s?'selected':''} onClick={()=>setRoomState(s)}>{s}</button>)}</section><StudioScene onSelect={setPanel} roomState={roomState}/><footer><span>ATELIER · CREATE WHAT'S NEXT</span><span>PROTOTYPE / 001</span></footer>{panel&&<div className="modal-backdrop" onClick={()=>setPanel(null)}><section className={"modal "+(panel==="calendar"?"calendar-modal":"")} onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setPanel(null)}>×</button>{panel==="calendar"?<BookingCalendar/>:<><p className="eyebrow">INTERACTIVE OBJECT</p><h2>{panels[panel][0]}</h2><p>{panels[panel][1]}</p><button className="action" onClick={()=>setPanel(null)}>BACK TO STUDIO</button></>}</section></div>}{intro&&<div className="intro"><div className="intro-logo">ATELIER</div><p>IT STARTS IN A ROOM.</p><button onClick={closeIntro}>SKIP INTRO ↗</button><small>10-SECOND INTRO CONCEPT</small></div>}</main>}
