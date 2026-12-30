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

function StudioWorld({onSelect,roomState,onState}){
 const host=useRef(null),hint=useRef(null),room=useRef(null),state=useRef(roomState);
 state.current=roomState;
 useEffect(()=>{room.current=startRoom(host.current,hint.current,onSelect,state);window.__atelierRoom=room;return()=>{room.current.dispose();window.__atelierRoom=null}},[]);
 const hold=k=>({onPointerDown:e=>{e.currentTarget.setPointerCapture(e.pointerId);room.current.keys[k]=true},onPointerUp:e=>{room.current.keys[k]=false;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)},onPointerCancel:()=>{room.current.keys[k]=false}});
 const[sel,setSel]=useState('EXPLORE'),[custom,setCustom]=useState(false);
 const menu={EXPLORE:()=>onSelect(null),CUSTOMIZE:()=>{},SERVICES:()=>onSelect('computer'),CALENDAR:()=>onSelect('calendar'),WORKS:()=>onSelect('posters'),EXIT:()=>{sessionStorage.removeItem('atelier-intro-seen');location.reload()}};
 useEffect(()=>{const names={w:'up',arrowup:'up',s:'down',arrowdown:'down',a:'left',arrowleft:'left',d:'right',arrowright:'right'};const f=e=>{const n=names[e.key.toLowerCase()];if(n)document.querySelector('.dpad .'+n)?.classList.toggle('on',e.type==='keydown')};addEventListener('keydown',f);addEventListener('keyup',f);return()=>{removeEventListener('keydown',f);removeEventListener('keyup',f)}},[]);
 const states=['AVAILABLE','LIVE SESSION','AFTER HOURS'];
 return <div className="world-shell"><div className="world-viewport" ref={host}><div className="crosshair"><i/><b/></div><div className="aim-hint" ref={hint}/></div>
 <div className="title">ATELIER.EXE</div><div className="room-no">ROOM 01</div>
 <nav className="menu">{Object.keys(menu).map(k=><button key={k} className={sel===k?'sel':''} onClick={()=>{setSel(k);setCustom(k==='CUSTOMIZE'&&!custom);menu[k]()}}>{k}</button>)}
 {custom&&<div className="swatches">{['#2ed3ff','#4d7cff','#a066ff','#ff4d5e','#e8eef2'].map(c=><button key={c} aria-label={'Room colour '+c} style={{background:c}} onClick={()=>room.current.setColor(c)}/>)}<button onClick={()=>onState(states[(states.indexOf(roomState)+1)%3])}>{roomState}</button></div>}</nav>
 <div className="arcade-controls"><div className="dpad"><button className="up" {...hold('arrowup')}>▲</button><button className="left" {...hold('arrowleft')}>◀</button><span className="dpad-core"/><button className="right" {...hold('arrowright')}>▶</button><button className="down" {...hold('arrowdown')}>▼</button></div><div className="ab-buttons"><button className="arcade-b" onClick={()=>onSelect(null)}>B</button><button className="arcade-a" onClick={()=>room.current.interact()}>A</button></div></div></div>
}
export default function App(){
 const[panel,setPanel]=useState(null),[roomState,setRoomState]=useState('AVAILABLE'),[intro,setIntro]=useState(!sessionStorage.getItem('atelier-intro-seen'));
 const closeIntro=()=>{sessionStorage.setItem('atelier-intro-seen','1');setIntro(false)};
 const[zoom,setZoom]=useState(false);
 const enter=()=>{setZoom(true);window.setTimeout(closeIntro,1700)};
 useEffect(()=>{if(!intro)return;const timer=window.setTimeout(enter,6000);return()=>window.clearTimeout(timer)},[intro]);
 return <main className="shell"><header><div className="brand">ATELIER<span> / INTERACTIVE STUDIO</span></div><div className={`status ${roomState.toLowerCase().replaceAll(' ','-')}`}><i/>{roomState}</div></header>
 <section className="intro-copy"><p className="eyebrow">A PLACE TO MAKE SOMETHING</p><h1>ENTER THE ROOM.</h1><p>Explore your room. Use the D-pad to move and A to interact.</p></section>
 <section className="state-switch"><span>ROOM STATUS</span>{['LIVE SESSION','AVAILABLE','AFTER HOURS'].map(s=><button key={s} className={roomState===s?'selected':''} onClick={()=>setRoomState(s)}>{s}</button>)}</section>
 <StudioWorld onSelect={setPanel} roomState={roomState} onState={setRoomState}/>
 <footer><span>ATELIER · CREATE WHAT'S NEXT</span><span>FIRST-PERSON PROTOTYPE / 002</span></footer>
 {panel&&<div className="modal-backdrop" onClick={()=>setPanel(null)}><section className={`modal ${panel==='calendar'?'calendar-modal':''}`} onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setPanel(null)}>×</button>{panel==='calendar'?<BookingCalendar/>:<><p className="eyebrow">INTERACTIVE OBJECT</p><h2>{panels[panel]?.[0]||'ATELIER'}</h2><p>{panels[panel]?.[1]||''}</p><button className="action" onClick={()=>setPanel(null)}>BACK TO ROOM · B</button></>}</section></div>}
 {intro&&<div className={zoom?'tv go':'tv'}><div className="hole"/><button onClick={enter}>PRESS START</button><button onClick={closeIntro}>Skip intro</button></div>}
 </main>
}