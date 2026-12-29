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
 const [art,setArt]=useState(null);
 useEffect(()=>{let url=null,alive=true;Promise.all([0,1,2,3].map(i=>fetch('/room-part-'+i+'.txt').then(r=>{if(!r.ok)throw Error('Room image part missing');return r.text()}))).then(parts=>{if(!alive)return;const raw=atob(parts.join('').trim()),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);url=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));setArt(url)}).catch(err=>console.error('Atelier room image failed:',err));return()=>{alive=false;if(url)URL.revokeObjectURL(url)}},[]);
 const [pan,setPan]=useState({x:0,y:0});
 const move=(dx,dy)=>setPan(p=>({x:Math.max(-1.5,Math.min(1.5,p.x+dx)),y:Math.max(-1,Math.min(1,p.y+dy))}));
 const menu=[['EXPLORE',null],['CUSTOMIZE','customize'],['SERVICES','computer'],['CALENDAR','calendar'],['WORKS','posters'],['EXIT',null]];
 return <div className="world-shell reference-room"><div className="reference-art">{art?<img src={art} alt="Atelier underground recording studio" style={{transform:`scale(1.015) translate(${pan.x}% , ${pan.y}%)`}}/>:<div className="room-loading">LOADING ATELIER ROOM...</div>}</div><div className="reference-hotspots">
 <div className="reference-menu">{menu.map(([label,panel],i)=><button key={label} className={i===0?'active':''} onClick={()=>onSelect(panel)}>{i===0?'› ':''}{label}</button>)}</div>
 <button className="ref-dpad up" aria-label="Look up" onClick={()=>move(0,0.5)}/><button className="ref-dpad left" aria-label="Look left" onClick={()=>move(.5,0)}/><button className="ref-dpad right" aria-label="Look right" onClick={()=>move(-.5,0)}/><button className="ref-dpad down" aria-label="Look down" onClick={()=>move(0,-.5)}/>
 <button className="ref-button ref-b" aria-label="Back" onClick={()=>onSelect(null)}>B</button><button className="ref-button ref-a" aria-label="Interact" onClick={()=>onSelect('door')}>A</button>
 </div></div>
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