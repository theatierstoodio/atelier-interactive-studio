import React,{useEffect,useRef,useState} from 'react';
import {startRoom} from './room.js';
import './game.css';

const panels={
 calendar:['STUDIO CALENDAR','Choose a date and request a session. Live availability and studio approval will be connected in the booking-system phase.'],
 tv:['ARTIST SCREEN','Your room screen will be able to play an optional YouTube video or an embeddable Instagram post or Reel.'],
 computer:['ATELIER SERVICES','Recording, production, mixing, mastering and visual content.'],
 speakers:['MUSIC / BEATS','Browse Atelier productions, available beats and released projects.'],
 posters:['YOUR WORK','Your portfolio, releases and selected artwork can live on these walls.'],
 door:['FIND ATELIER','Studio location, directions and direct contact details.'],
 customize:['ROOM CUSTOMIZATION','Choose the room lighting colour and screen content. Purple is the default, and the ceiling strips can be changed independently of the warm-white spotlights.'],
 book:['ATELIER FIELD GUIDE','Browse production techniques, recording tips, mixing notes and artist resources. This is the interactive guide and future digital shop destination.'],
 cv:['ABOUT THE PRODUCER','Professional biography, studio experience, selected credits, achievements and the Atelier story.'],
 arcade:['ATELIER ARCADE','A retro arcade corner. The cabinet is a playable-style interactive destination in the room.'],
 gecko:['TERRARIUM DISPLAY','A decorative glass terrarium with a softly glowing neon-green gecko and restrained purple accent lighting.'],
 mic:['RECORDING BOOTH','A separate recording room with a condenser microphone, shock mount, pop filter, boom stand and clear glass viewing window.'],
 booth:['RECORDING BOOTH WINDOW','The clear viewing window connects the artist booth visually to the engineer workstation.']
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

function FurniturePlanner({room,onClose}){
 const [items,setItems]=useState([]),[selected,setSelected]=useState(null),[dragging,setDragging]=useState(null),[category,setCategory]=useState('ALL');
 const board=useRef(null);
 const refresh=()=>{if(room.current)setItems(room.current.getFurnitureLayout())};
 useEffect(()=>{refresh()},[]);
 const current=items.find(i=>i.id===selected);
 const move=(e,id)=>{if(!dragging||dragging.id!==id||!board.current)return;const r=board.current.getBoundingClientRect();const x=Math.max(-4.65,Math.min(4.65,((e.clientX-r.left)/r.width)*10-5));const z=Math.max(-4.65,Math.min(4.65,((e.clientY-r.top)/r.height)*10-5));room.current.setFurnitureLayout(id,{x,z});refresh()};
 const visible=items.filter(i=>category==='ALL'||i.panel===category);
 const cats=[['ALL','All items'],['computer','Workstation'],['speakers','Monitors'],['book','Table / book'],['calendar','Booking'],['posters','Portfolio'],['cv','CV shelf'],['tv','TV'],['arcade','Arcade'],['gecko','Terrarium'],['mic','Booth']];
 const edit=(patch)=>{if(!current)return;room.current.setFurnitureLayout(current.id,patch);refresh()};
 return <div className="planner-backdrop"><section className="planner-window"><header className="planner-head"><div><small>ATELIER // SPACE PLANNING</small><h2>FURNITURE CALIBRATION</h2><p>10 × 10 m room · Studio 10 × 8 m · Booth 10 × 2 m</p></div><button onClick={onClose}>CLOSE ×</button></header>
 <div className="planner-toolbar">{cats.map(([id,label])=><button key={id} className={category===id?'active':''} onClick={()=>setCategory(id)}>{label}</button>)}</div>
 <div className="planner-body"><div className="planner-board-wrap"><div className="planner-axis top">10 METRES · X AXIS</div><div className="planner-board" ref={board}>
 <div className="planner-booth"><b>RECORDING BOOTH · 10 × 2 m</b><span>BACK WALL · z = -5 m</span></div><div className="planner-main"><b>MAIN STUDIO · 10 × 8 m</b><span>PARTITION / VIEWING WINDOW · z = -3 m</span></div><div className="planner-entrance">MAIN ENTRANCE · z = +5 m</div>
 {visible.map(it=><button key={it.id} className={'planner-object'+(selected===it.id?' selected':'')+(dragging?.id===it.id?' dragging':'')} style={{left:((it.x+5)*10)+'%',top:((it.z+5)*10)+'%',transform:'translate(-50%,-50%) rotate('+it.rotation+'rad) scale('+it.scale+')'}} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);setSelected(it.id);setDragging({id:it.id})}} onPointerMove={e=>move(e,it.id)} onPointerUp={()=>{setDragging(null);refresh()}} title={it.name}>{it.name}</button>)}
 </div><div className="planner-legend"><span>● Furniture / equipment</span><span>Drag an item to move it. Select it to edit.</span></div></div>
 <aside className="planner-inspector"><small>SELECTED OBJECT</small>{current?<><h3>{current.name}</h3><p className="planner-coords">X {current.x.toFixed(2)} m<br/>Z {current.z.toFixed(2)} m<br/>Rotation {Math.round(current.rotation*180/Math.PI)}°</p><label>Move X <input type="range" min="-4.6" max="4.6" step=".05" value={current.x} onChange={e=>edit({x:Number(e.target.value)})}/></label><label>Move Z <input type="range" min="-4.6" max="4.6" step=".05" value={current.z} onChange={e=>edit({z:Number(e.target.value)})}/></label><div className="planner-actions"><button onClick={()=>edit({rotation:current.rotation-Math.PI/4})}>↶ ROTATE</button><button onClick={()=>edit({rotation:current.rotation+Math.PI/4})}>ROTATE ↷</button></div><label>Size <input type="range" min=".5" max="1.8" step=".05" value={current.scale} onChange={e=>edit({scale:Number(e.target.value)})}/></label></>:<p>Select a piece of furniture on the plan to inspect and adjust its position, angle and size.</p>}<div className="planner-summary"><b>{items.length} movable objects</b><span>Changes apply directly to the 3D room and are saved in this browser.</span></div></aside></div>
 <footer className="planner-foot">GRID: 0.5 m · DRAG TO MOVE · USE INSPECTOR FOR PRECISE POSITIONING</footer></section></div>
}
function StudioWorld({onSelect,roomState,onState}){
 const host=useRef(null),hint=useRef(null),room=useRef(null),state=useRef(roomState);
 state.current=roomState;
 useEffect(()=>{room.current=startRoom(host.current,hint.current,onSelect,state);window.__atelierRoom=room;return()=>{room.current.dispose();window.__atelierRoom=null}},[]);
 const hold=k=>({onPointerDown:e=>{e.currentTarget.setPointerCapture(e.pointerId);room.current.keys[k]=true},onPointerUp:e=>{room.current.keys[k]=false;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)},onPointerCancel:()=>{room.current.keys[k]=false}});
 const states=['AVAILABLE','LIVE SESSION','AFTER HOURS'];
 return <div className="world-shell"><div className="world-viewport" ref={host}><div className="crosshair"><i/><b/></div><div className="aim-hint" ref={hint}/></div>
 <div className="hud"><button onClick={()=>onState(states[(states.indexOf(roomState)+1)%3])}>{roomState}</button><div>{['#2ed3dd','#4d7cff','#a066ff','#ff4d5e','#e8eef2'].map(c=><button key={c} aria-label={'Room colour '+c} className="dot" style={{background:c}} onClick={()=>room.current.setColor(c)}/>)}</div></div>
 <div className="arcade-controls"><div className="dpad"><button className="up" {...hold('arrowup')}>▲</button><button className="left" {...hold('arrowleft')}>◀</button><span className="dpad-core"/><button className="right" {...hold('arrowright')}>▶</button><button className="down" {...hold('arrowdown')}>▼</button></div><div className="ab-buttons"><button className="arcade-b" onClick={()=>onSelect(null)}>B</button><button className="arcade-a" onClick={()=>room.current.interact()}>A</button></div></div></div>
}
export default function App(){
 const[panel,setPanel]=useState(null),[roomState,setRoomState]=useState('AVAILABLE'),[intro,setIntro]=useState(!sessionStorage.getItem('atelier-intro-seen'));
 const closeIntro=()=>{sessionStorage.setItem('atelier-intro-seen','1');setIntro(false)};
 const[zoom,setZoom]=useState(false),[planner,setPlanner]=useState(false);
 const enter=()=>{setZoom(true);window.setTimeout(closeIntro,1700)};
 useEffect(()=>{if(!intro)return;const timer=window.setTimeout(enter,6000);return()=>window.clearTimeout(timer)},[intro]);
 return <main className="shell"><header><div className="brand">ATELIER<span> / INTERACTIVE STUDIO</span></div><div className={`status ${roomState.toLowerCase().replaceAll(' ','-')}`}><i/>{roomState}</div></header>
 <section className="intro-copy"><p className="eyebrow">A PLACE TO MAKE SOMETHING</p><h1>ENTER THE ROOM.</h1><p>Explore your room. Use the D-pad to move and A to interact.</p></section>
 <section className="state-switch"><span>ROOM STATUS</span>{['LIVE SESSION','AVAILABLE','AFTER HOURS'].map(s=><button key={s} className={roomState===s?'selected':''} onClick={()=>setRoomState(s)}>{s}</button>)}</section>
 <StudioWorld onSelect={setPanel} roomState={roomState} onState={setRoomState}/><button className='open-planner' onClick={()=>setPlanner(true)}>OPEN FURNITURE PLANNER ↗</button>{planner&&<FurniturePlanner room={window.__atelierRoom||{current:null}} onClose={()=>setPlanner(false)}/>} 
 <footer><span>ATELIER · CREATE WHAT'S NEXT</span><span>FIRST-PERSON PROTOTYPE / 002</span></footer>
 {panel&&<div className="modal-backdrop" onClick={()=>setPanel(null)}><section className={`modal ${panel==='calendar'?'calendar-modal':''}`} onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setPanel(null)}>×</button>{panel==='calendar'?<BookingCalendar/>:<><p className="eyebrow">INTERACTIVE OBJECT</p><h2>{panels[panel]?.[0]||'ATELIER'}</h2><p>{panels[panel]?.[1]||''}</p><button className="action" onClick={()=>setPanel(null)}>BACK TO ROOM · B</button></>}</section></div>}
 {intro&&<div className={zoom?'tv go':'tv'}><div className="hole"/><button onClick={enter}>PRESS START</button><button onClick={closeIntro}>Skip intro</button></div>}
 </main>
}