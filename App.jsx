import React, { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
const panels={calendar:['STUDIO CALENDAR','Booking availability and requests will live here.'],computer:['ATELIER SERVICES','Recording · Production · Mixing · Mastering · Visual content'],speakers:['MUSIC / BEATS','A catalogue for Atelier releases, productions and beats.'],posters:['SELECTED WORK','Artist projects, releases and behind-the-scenes work.'],door:['FIND ATELIER','Contact details, location and booking enquiries.'],vision:['THE VISION','A short cinematic Atelier introduction, around 10 seconds, with a skip button.']};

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
    const g=this,w=1200,h=720;
    const rect=(x,y,ww,hh,color,stroke=null,sw=2)=>{const o=g.add.rectangle(x,y,ww,hh,color);if(stroke!==null)o.setStrokeStyle(sw,stroke);return o};
    const text=(x,y,s,size=12,color='#e7d4b8',origin=.5)=>g.add.text(x,y,s,{fontFamily:'monospace',fontSize:size+'px',color,stroke:'#101827',strokeThickness:3}).setOrigin(origin);
    // Deep underground room: wall, floor and perspective seams
    rect(600,265,1200,530,0x182338);
    g.add.triangle(600,555,0,0,1200,0,1080,165,0x111a2a).setOrigin(.5);
    rect(600,625,1200,190,0x101522);
    g.add.line(0,0,535,1200,535,0x35435a,.9);
    for(let i=0;i<9;i++){g.add.line(0,0,535,120+i*120,720,0x26354a,.35);g.add.line(0,0,535,1080-i*120,720,0x26354a,.35)}
    // Ceiling beams, exposed ventilation and warm practical lighting
    rect(600,32,1200,64,0x0d1523);rect(600,57,1200,8,0x35445a);
    [140,1060].forEach(x=>{rect(x,105,14,100,0x465266);rect(x,155,28,8,0x718095)});
    rect(600,88,540,18,0x27364b,0x59677b,2);rect(600,88,500,5,0xe39a51);
    [245,600,955].forEach(x=>{rect(x,118,180,5,0xe9a75b);rect(x,123,180,18,0xb86e3d).setAlpha(.18)});
    // Acoustic wall treatment, bass traps and dark timber slats
    for(let x=45;x<1160;x+=95){
      rect(x,265,74,260,0x202e43,0x3d4c62,2);
      for(let y=150;y<385;y+=13)g.add.line(0,x-29,y,x+29,y,0x40516a,.48);
    }
    [65,1135].forEach(x=>{rect(x,350,48,350,0x101a2a,0x536178,3);for(let y=190;y<520;y+=20)rect(x,y,34,4,0x35475d)});
    // Back wall shelving and studio gear
    rect(190,340,185,155,0x101725,0x536178,3);
    for(let y of [290,345,400]){rect(190,y,165,5,0x9a6848);for(let i=0;i<5;i++)rect(125+i*30,y-18,18,30,0x273b54,0x64738a,1)}
    // Framed posters and art prints
    const poster=(x,y,c,title,sub)=>{rect(x,y,112,142,0x0c1421,0x9a795d,4);rect(x,y-8,94,105,c,0x4c5c70,2);g.add.circle(x,y-10,23,0xe1a45d,.7);g.add.rectangle(x,y+12,68,8,0x101827,.7);text(x,y+53,title,9,'#f5d6aa');text(x,y+67,sub,7,'#8eb9d1')};
    poster(420,240,0x244766,'ATELIER','VOL. 01');poster(985,250,0x633e3b,'SOUND','IN MOTION');
    // Wall calendar: intentionally prominent and clickable
    rect(170,245,150,155,0x0b1421,0x6e879d,4);rect(170,194,150,34,0x244361,0x6e879d,2);
    text(170,194,'STUDIO CALENDAR',12,'#f8d69e');
    for(let i=0;i<7;i++)rect(120+i%4*30,244+Math.floor(i/4)*34,22,22,0x263c58,0x6786a2,1);
    text(170,310,'BOOK A SESSION',10,'#7fe1ff');
    const calZone=g.add.zone(170,260,180,190).setInteractive({useHandCursor:true});calZone.on('pointerdown',()=>onSelect('calendar'));
    // Main desk and workstation
    rect(600,500,690,36,0x614532,0x9d704d,4);rect(600,521,620,74,0x302a2b,0x71503f,3);
    rect(600,475,480,14,0xb77b50);
    // Computer monitor and DAW screen
    rect(600,360,360,220,0x080d16,0x687d94,8);rect(600,360,334,192,0x12263a,0x294a68,2);
    rect(600,286,300,18,0x1d3b55);text(600,286,'ATELIER  /  SESSION 01',11,'#9be5f4');
    for(let i=0;i<13;i++){const hh=18+(i*29%76);rect(475+i*21,390-hh/2,11,hh,[0x5dc4df,0xe7a454,0x8e9dc4][i%3])}
    rect(600,444,280,2,0x74d9f3);text(600,465,'DAW  •  MIX BUS  •  48 kHz',8,'#9cb6d0');
    // Keyboard, controller, interface, nearfield monitors
    rect(600,493,235,17,0x111827,0x7d8b9b,2);for(let i=0;i<17;i++)rect(505+i*12,490,8,7,0x9aa9b9);
    rect(815,478,76,38,0x172b3d,0x71849a,2);for(let i=0;i<3;i++)g.add.circle(795+i*19,479,4,0xe8a451);
    [345,855].forEach((x,i)=>{rect(x,400,104,178,0x182438,0x71849a,4);rect(x,380,80,10,0x263b55);g.add.circle(x,400,34,0x080e18).setStrokeStyle(5,0xc17b4c);g.add.circle(x,400,13,0x284e6a).setStrokeStyle(3,0x7ed7ed);g.add.circle(x,455,14,0x080e18).setStrokeStyle(3,0x9c6d51);text(x,505,i===0?'LEFT MON':'RIGHT MON',8,'#a5b7c8')});
    // Rack with outboard gear and LED meters
    rect(1000,470,112,220,0x101a29,0x66778d,3);
    for(let y=390;y<555;y+=43){rect(1000,y,88,34,0x202e40,0x465d76,2);for(let i=0;i<5;i++)g.add.circle(972+i*14,y,3,[0x67d5e8,0xe6a45c,0x8a9fbe][i%3]);rect(1020,y,26,4,0x8ca1b7)}
    // Character at desk, chair and headphone silhouette
    rect(600,610,140,20,0x101522,0x536178,3);rect(600,565,100,76,0x26364d,0x8a5e4a,3);
    g.add.circle(600,535,23,0xc88d68);rect(600,570,48,53,0x253d5b);
    g.add.arc(600,534,31,190,350,false,0xd4a15f,1).setStrokeStyle(5,0xd4a15f);
    // Coffee, cables, plant and small lived-in details
    rect(730,480,28,23,0x6b4030,0xb57b50,2);rect(730,467,34,5,0xe0b17a);
    for(let i=0;i<6;i++)g.add.line(0,740+i*12,520,790+i*20,700,0x8d6b52,.55);
    rect(1100,570,48,78,0x26374a,0x65788d,2);for(let i=0;i<5;i++){g.add.line(0,1120,565,1070+i*23,475-i*10,0x5c946d,1.8)}
    // Entrance door and glowing sign
    rect(1100,310,140,390,0x0b1420,0x64778d,5);rect(1100,310,112,360,0x17273b,0x344c67,3);
    rect(1100,180,92,28,0x223d54,0x69d9ff,2);text(1100,180,'ATELIER',12,'#9ceaff');
    g.add.circle(1145,330,5,0xe8b16b);
    // Small cinematic wall screen
    rect(790,220,165,104,0x080e18,0x73859a,4);rect(790,220,145,82,0x1d4260);
    text(790,210,'THE VISION',10,'#f4c27b');g.add.circle(790,220,22,0xd18c52,.5);
    const visionZone=g.add.zone(790,220,175,115).setInteractive({useHandCursor:true});visionZone.on('pointerdown',()=>onSelect('vision'));
    // Room light and mood overlay
    rect(600,350,1200,700,0x172b43).setAlpha(roomState==='AFTER HOURS' ? .28 : .12).setDepth(8);
    if(roomState==='AFTER HOURS')rect(600,350,1200,700,0x050b18).setAlpha(.28).setDepth(9);
    // Hotspots, clear labels and subtle floating markers
    const hotspot=(id,x,y,label)=>{const t=text(x,y,label,11,'#a9eaff');t.setDepth(12);const marker=g.add.circle(x,y-20,4,0x69d9ff).setDepth(12);marker.setStrokeStyle(2,0xd8f6ff);const zone=g.add.zone(x,y,190,70).setInteractive({useHandCursor:true}).setDepth(13);zone.on('pointerover',()=>{t.setColor('#ffe0a6');marker.setScale(1.7)});zone.on('pointerout',()=>{t.setColor('#a9eaff');marker.setScale(1)});zone.on('pointerdown',()=>onSelect(id))};
    hotspot('calendar',170,365,'OPEN CALENDAR  ↗');hotspot('computer',600,610,'SERVICES / BOOKING');hotspot('speakers',345,550,'MUSIC & BEATS');hotspot('posters',420,340,'SELECTED WORK');hotspot('door',1100,650,'CONTACT / LOCATION');
    text(34,30,'ATELIER  /  THE UNDERGROUND ROOM',16,'#e6d5bd',0);text(1165,30,roomState,12,'#ffc56a',1);
    text(600,685,'CLICK THE OBJECTS TO EXPLORE THE STUDIO',9,'#7e9ab8');
   }
  }
  game.current=new Phaser.Game({type:Phaser.AUTO,width:1200,height:720,parent:host.current,backgroundColor:'#101522',pixelArt:true,antialias:false,scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:[Room]});
  return()=>{game.current?.destroy(true);game.current=null};
 },[onSelect,roomState]);
 return <div className="game-frame"><div ref={host} className="game-host"/></div>
}
export default function App(){const[panel,setPanel]=useState(null),[roomState,setRoomState]=useState('AVAILABLE'),[intro,setIntro]=useState(!sessionStorage.getItem('atelier-intro-seen'));const closeIntro=()=>{sessionStorage.setItem('atelier-intro-seen','1');setIntro(false)};useEffect(()=>{if(!intro)return;const timer=window.setTimeout(closeIntro,10000);return()=>window.clearTimeout(timer)},[intro]);return <main className="shell"><header><div className="brand">ATELIER<span> / INTERACTIVE STUDIO</span></div><div className="status"><i/>{roomState}</div></header><section className="intro-copy"><p className="eyebrow">A PLACE TO MAKE SOMETHING</p><h1>ENTER THE ROOM.</h1><p>Explore the studio. Click the objects to discover what happens here.</p></section><section className="state-switch"><span>ROOM STATUS</span>{['LIVE SESSION','AVAILABLE','AFTER HOURS'].map(s=><button key={s} className={roomState===s?'selected':''} onClick={()=>setRoomState(s)}>{s}</button>)}</section><StudioScene onSelect={setPanel} roomState={roomState}/><footer><span>ATELIER · CREATE WHAT'S NEXT</span><span>PROTOTYPE / 001</span></footer>{panel&&<div className="modal-backdrop" onClick={()=>setPanel(null)}><section className={"modal "+(panel==="calendar"?"calendar-modal":"")} onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setPanel(null)}>×</button>{panel==="calendar"?<BookingCalendar/>:<><p className="eyebrow">INTERACTIVE OBJECT</p><h2>{panels[panel][0]}</h2><p>{panels[panel][1]}</p><button className="action" onClick={()=>setPanel(null)}>BACK TO STUDIO</button></>}</section></div>}{intro&&<div className="intro"><div className="intro-logo">ATELIER</div><p>IT STARTS IN A ROOM.</p><button onClick={closeIntro}>SKIP INTRO ↗</button><small>10-SECOND INTRO CONCEPT</small></div>}</main>}
