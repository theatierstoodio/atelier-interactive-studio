import * as THREE from 'three';

export function startRoom(root,hint,onSelect,stateRef){
 const scene=new THREE.Scene();
 scene.background=new THREE.Color('#111018');
 scene.fog=new THREE.Fog('#111018',18,34);
 const camera=new THREE.PerspectiveCamera(66,1,.08,60);
 camera.rotation.order='YXZ';
 camera.position.set(0,1.62,4.25);
 let yaw=0,pitch=-.04;
 const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.6;
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.domElement.style.cssText='display:block;width:100%;height:100%;touch-action:none;outline:none;image-rendering:pixelated;image-rendering:crisp-edges';
 root.appendChild(renderer.domElement);

 const mat=(color,roughness=.82,metalness=0,extra={})=>new THREE.MeshStandardMaterial({color,roughness,metalness,...extra});
 const white=mat('#3d4c60'),ceilingMat=mat('#1c2430'),charcoal=mat('#34343b'),panelMat=mat('#45454d'),black=mat('#111116'),blackSoft=mat('#1a1a20'),walnut=mat('#49301f'),walnutLight=mat('#65452c'),woodDark=mat('#342319'),sofaMat=mat('#55545a'),glass= new THREE.MeshPhysicalMaterial({color:'#a9c5d0',metalness:.05,roughness:.08,transparent:true,opacity:.22,transmission:.25,thickness:.04}),warm=mat('#f1c98b'),purple=mat('#8c42e8'),green=mat('#70c84b');
 const glow=(c,intensity=1)=>new THREE.MeshBasicMaterial({color:c,toneMapped:false});
 let furnitureMode=false;const layoutGroups=[];const furnitureRoot=new THREE.Group();furnitureRoot.scale.setScalar(.78);scene.add(furnitureRoot);const add=(geometry,material,x,y,z,parent=null)=>{const o=new THREE.Mesh(geometry,material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;(parent||(furnitureMode?furnitureRoot:scene)).add(o);return o};
 const box=(w,h,d,m,x,y,z,p=null)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,p);
 const cyl=(r,h,m,x,y,z,p=null,segments=16)=>add(new THREE.CylinderGeometry(r,r,h,segments),m,x,y,z,p);
 const sphere=(r,m,x,y,z,p=null)=>add(new THREE.SphereGeometry(r,12,8),m,x,y,z,p);
 const group=(x,y,z,ry=0,panel=null)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.userData.panel=panel;g.userData.layoutId='item-'+(layoutGroups.length+1);g.userData.layoutName=panel?({computer:'Main workstation',speakers:'Studio monitor',book:'Coffee table book',calendar:'Booking laptop',posters:'Vinyl / portfolio',cv:'Personal bookshelf',tv:'Studio TV',arcade:'Arcade machine',gecko:'Terrarium',mic:'Booth microphone',door:'Door'}[panel]||panel):'Furniture item '+(layoutGroups.length+1);(furnitureMode?furnitureRoot:scene).add(g);if(furnitureMode)layoutGroups.push(g);return g};
 const point=(x,y,z,color,intensity,distance=7)=>{const l=new THREE.PointLight(color,intensity,distance,1.5);l.position.set(x,y,z);scene.add(l);return l};
 const interactive=[];
 const tag=(obj,key)=>{obj.userData.panel=key;interactive.push(obj);return obj};

 // ROOM ENVELOPE: 10 x 10 m total, with a 10 x 8 m studio and 10 x 2 m booth.
 const W=10,D=10,H=2.7,front=5,partition=-3,back=-5;
 box(W,.12,D,mat('#2a1b13'),0,-.08,0);
 // Long dark-wood floorboards, with alternating grain strips.
 for(let z=-4.9;z<4.9;z+=.42){
  box(9.96,.035,.405,mat((Math.round((z+4.9)/.42)%3===0)?'#49301f':'#39261b'),0,.005,z);
  for(let x=-4.6;x<4.7;x+=1.55)box(.012,.012,.39,woodDark,x,.026,z);
 }
 box(W,.13,D,ceilingMat,0,H+.065,0);
 // Main studio perimeter walls, white with a walnut main entrance.
 box(W,H,.14,white,0,H/2,front);
 box(.14,H,D,white,-5,H/2,0);
 box(.14,H,D,white,5,H/2,0);
 // Back booth wall and the booth's two outer walls.
 box(W,H,.14,white,0,H/2,back);
 box(.14,H,2,white,-5,H/2,-4);
 box(.14,H,2,white,5,H/2,-4);
 // Booth partition with clear viewing window and separate door.
 box(.08,H,.16,white,-4.96,H/2,partition);
 box(2.2,H,.16,white,-3.9,H/2,partition);
 box(4.0,H,.16,white,3.0,H/2,partition);
 box(1.15,.62,.16,white,-1.875,2.39,partition);
 box(1.15,.5,.16,white,-1.875,.25,partition);
 const boothDoor=group(-2.975,0,partition,0,'door');
 box(.98,2.15,.075,charcoal,0,1.075,0,boothDoor);
 box(.86,2.02,.025,panelMat,0,1.075,-.05,boothDoor);
 sphere(.035,warm,.36,1.08,-.09,boothDoor);
 const windowFrame=box(2.15,1.42,.09,black,0,1.62,partition-.04);
 const viewGlass=box(2.02,1.28,.025,glass,0,1.62,partition-.095);
 tag(viewGlass,'booth');
 for(const x of [-1.02,1.02])box(.045,1.42,.06,charcoal,x,1.62,partition-.11);
 for(const y of [.91,2.33])box(2.1,.045,.06,charcoal,0,y,partition-.11);
 // Main entrance opening is centred on the front wall.
 box(4.3,H,.16,white,-2.85,H/2,front);
 box(4.3,H,.16,white,2.85,H/2,front);
 box(2.76,.42,.16,white,0,H-.21,front);
 const entrance=group(0,0,front,Math.PI,'door');
 box(1.08,2.25,.1,walnut,0,1.125,0,entrance);
 box(.92,2.08,.025,walnutLight,0,1.125,-.065,entrance);
 box(.04,.18,.04,black,.38,1.12,-.1,entrance);
 tag(entrance,'door');

 // WALL ACOUSTICS: four charcoal panels on each of the four main-room walls.
 const panelW=1.12,panelH=.68;
 for(let i=0;i<4;i++){
  const x=-3.2+i*2.13;
  const p=box(panelW,panelH,.10,panelMat,x,1.55,-2.905);box(panelW+.08,panelH+.08,.055,black,x,1.55,-2.98);
  for(let j=0;j<5;j++)box(.018,.58,.012,mat(j%2?'#55555c':'#3c3c43'),x-.42+j*.21,1.55,-2.84);
  const p2=box(panelW,panelH,.10,panelMat,x,1.55,4.905);box(panelW+.08,panelH+.08,.055,black,x,1.55,4.98);
  for(let j=0;j<5;j++)box(.018,.58,.012,mat(j%2?'#55555c':'#3c3c43'),x-.42+j*.21,1.55,4.84);
 }
 for(let i=0;i<4;i++){
  const z=-1.9+i*1.95;
  for(const side of [-1,1]){
   box(.10,panelH,panelW,panelMat,side*4.905,1.55,z);
   box(.055,panelH+.08,panelW+.08,black,side*4.98,1.55,z);
   for(let j=0;j<5;j++)box(.012,.58,.018,mat(j%2?'#55555c':'#3c3c43'),side*4.84,1.55,z-.42+j*.21);
  }
 }
 // Four large square suspended acoustic clouds in a 2 x 2 grid.
 for(const x of [-2.0,2.0])for(const z of [-.7,2.9]){
  box(1.48,.16,1.48,panelMat,x,2.48,z);
  box(1.52,.045,1.52,black,x,2.56,z);
  for(const sx of [-.58,.58])for(const sz of [-.58,.58])box(.025,.25,.025,mat('#77777c'),x+sx,2.72,z+sz);
 }
 // Ceiling perimeter LED strips in both spaces, purple by default.
 const ledMat=glow('#2ed3ff');
 const leds=[];
 const addLed=(w,d,y,z0,x0=0)=>{const a=box(w,.035,d,ledMat,x0,y,z0);leds.push(a);return a};
 // Main room perimeter.
 addLed(9.5,.045,2.655,-2.65);addLed(9.5,.045,2.655,4.65);
 const l1=box(.045, .035,7.25,ledMat,-4.65,2.655,1);const l2=box(.045,.035,7.25,ledMat,4.65,2.655,1);leds.push(l1,l2);
 // Booth perimeter.
 for(const [x,z,w,d] of [[0,-4.68,9.5,.045],[0,-3.32,9.5,.045],[-4.65,-4,.045,1.35],[4.65,-4,.045,1.35]]){const a=box(w,.035,d,ledMat,x,2.655,z);leds.push(a)}
 const stripLights=[];
 for(const [x,z] of [[-4.6,-2.6],[4.6,-2.6],[-4.6,4.6],[4.6,4.6],[0,-4.6],[0,-3.4]])stripLights.push(point(x,2.5,z,'#18bfff',1.4,5));

 // Warm-white ambient spotlights: perimeter ring plus four in a central straight line.
 const spot=(x,z,aimX,aimZ,booth=false)=>{
  const housing=cyl(.105,.07,black,x,2.625,z,scene,12);
  const face=cyl(.072,.018,glow('#ffe0b0'),x,2.58,z,scene,12);
  const light=new THREE.SpotLight('#9fc4ff',booth?.7:.55,7,Math.PI/5,.55,1.2);
  light.position.set(x,2.55,z);light.target.position.set(aimX,0,aimZ);scene.add(light,light.target);light.castShadow=false;
  return light;
 };
 for(const x of [-4,-1.35,1.35,4]){spot(x,-2.65,x*.55,0);spot(x,4.65,x*.55,1.7)}
 for(const z of [-2.1,-.2,1.7,3.6])spot(-4.65,z,-2,z);
 for(const z of [-2.1,-.2,1.7,3.6])spot(4.65,z,2,z);
 for(const z of [-1.8,.0,1.8,3.6])spot(0,z,z<.5?-1.5:1.5,z<.5?-0.5:3.5);
 // Soft warm ambient fill, roughly 60% visual contribution.
 const hemi=new THREE.HemisphereLight('#6f9fe0','#263246',3);scene.add(hemi);
 const fill=new THREE.AmbientLight('#4a6fa8',2.2);scene.add(fill);
 const boothFill=new THREE.PointLight('#1e9bff',3,5);boothFill.position.set(0,2.25,-3.5);scene.add(boothFill);

 const lamp=new THREE.PointLight('#ffab4a',9,6,1.6);lamp.position.set(-3.5,1.5,3.5);scene.add(lamp);
 const sc=document.createElement('canvas');sc.width=256;sc.height=64;const g2=sc.getContext('2d');g2.font='bold 46px monospace';g2.textAlign='center';g2.textBaseline='middle';g2.fillStyle='#5fe6ff';g2.shadowColor='#18bfff';g2.shadowBlur=12;g2.fillText('ATELIER',128,32);
 const st=new THREE.CanvasTexture(sc);st.magFilter=THREE.NearestFilter;st.colorSpace=THREE.SRGBColorSpace;
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.42),new THREE.MeshBasicMaterial({map:st,transparent:true,toneMapped:false}));sign.position.set(0,2.36,-2.82);scene.add(sign);

 // 5.6 x 5.6 m rug, centred in the enlarged 10 x 8 m main studio, using the supplied reference texture.
 box(5.72,.045,5.72,mat('#21172c'),0,.045,1);
 const rugTexture=new THREE.TextureLoader().load('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAUCAIAAABEXSnwAAADVklEQVR42p1WTW/bRhAdUfxYaSV50Yok4vRgIwYSgwUKJOjBhwQ994/31EMPhHPwIQEKAxR12EReisqKVA9PHqxJym1KEMRKM7v7+Oa9WY5enSVElClFRLnWyWROj9dqu+FxMpnzz0ypqbz+xaM/NrflrnHTOIFOX4Uxa2tPRf1nF5o/s9lfLU3ldUy3q+2/IOhcqZRrrU9FR8xQYYznCyJ6//b1x/yOiMpdMzgnjsaIYoCrn4xoYUwqJZ5udJBaIvJc4O2+/v3mZ6B5k11hxTgat/u63deD5ANHuWvafR1HY9yYVRiDZctdA0zvfjrrwAW10Emm1K8vb54wlEqZa83851ovg8DzBdDgFV1iTo07tMXRmKMfXv1odvs///5yiq0joGUQcBiK68sCiEEG0pZBgOeRbV90KuVuCc46hXNBT+X1sWRYcW2tm50/6g7MIyHXul94tsxqu1ltN+Wu4SkuGi5cZ/pqu2E0RORlSqVSMhTXkCwCxpcpBeZSKTOlOHlt7dpajq6t9XzB8nJLCVWcsvZy9pvPfCAAMTGOwarxi3bUxmqNI4Vd40i5lsQzU8pV6kAfOr9Kzym9vyv4Jd5kV/Bap3xra90WwmNXgm5+x1MuVS4mrtdRQ4tofn9XlLsm1/r8KgUaLrZb9WQyx93vda4+MqUAsY8MdeSDAX9W5pYTxioQtX4ojEkmUSLEyxcvwI2xdhaGRPS5qjj7YjaVvlc1h4vZdDQKJqND1bZEVNZ1WdeXiwVnzsLw0DRV2yZCAIf0PSKSvodxIkRZ14gSURDGRFR9++RBK6wY5gb/dExRGFMYE0dj2A3S5pJ1SPV8kUzmj2Iac6hTuOGjw5WC24f6E1wxdto/2hJswYuwVly7cUNi87KYngD631ffMvAd78onAQPyfAF8LqapvPa/a2Ps4dJ2qqH3LcmqB4udwxigK3M7/kHI/w6oattD01wuFmVdu2gKY+AAyJmIEiFwIxP6NdamUsIBZv+trGt3NQj8+wBBZLMwxE7YZvCE6ms2EWIWhoUxl4sFsB6a42ECTKNR8Onhq5cp1e8rz3xbddyXaz2IJtfaRbMMArae61w3B/7wiWjwW2dQuS4Zp3o/LAZ/ubaFpDKl8q2lRxtyv0A+Ef0DgKhm/CGx5WMAAAAASUVORK5CYII=');
 rugTexture.magFilter=THREE.NearestFilter;rugTexture.minFilter=THREE.NearestFilter;rugTexture.generateMipmaps=false;rugTexture.colorSpace=THREE.SRGBColorSpace;
 const rugMat=new THREE.MeshStandardMaterial({map:rugTexture,roughness:1,metalness:0});
 const rug=add(new THREE.PlaneGeometry(5.6,5.6),rugMat,0,.075,1);rug.rotation.x=-Math.PI/2;

 // Furniture and equipment are scaled down together so the larger room reads spacious, not empty.
 furnitureMode=true;
 // Workstation at the centre, facing the booth window.
 const desk=group(0,0,-1.45,0,'computer');
 box(2.65,.12,1.12,black,0,.78,0,desk);
 box(2.55,.045,1.02,mat('#24242b'),0,.86,0,desk);
 for(const x of [-1.12,1.12])box(.12,.75,.9,blackSoft,x,.38,0,desk);
 // Main display with a visible DAW timeline.
 box(1.45,.92,.07,black,-.1,1.55,-.38,desk);
 box(1.34,.81,.018,glow('#101322'),-.1,1.55,-.335,desk);
 for(let i=0;i<8;i++){box(.1,.07+(i%3)*.06,.012,[glow('#9c48e8'),glow('#5dc4d5'),glow('#f0a36d')][i%3],-.66+i*.16,1.37,-.32,desk)}
 box(.62,.42,.035,blackSoft,-.1,1.07,-.32,desk);
 // Compact vertical nearfield monitors with visible woofer, tweeter and front port.
 const soloGroups=[];
 for(const x of [-.98,.98]){
  const sp=group(x,0,-.18,0,'speakers');soloGroups.push(sp);
  box(.38,.56,.34,mat('#111216'),0,1.20,0,sp);
  box(.34,.52,.025,mat('#202127'),0,1.20,.18,sp);
  cyl(.125,.045,mat('#34363b'),0,1.10,.205,sp,24);
  cyl(.083,.025,mat('#9da1a7'),0,1.10,.232,sp,24);
  cyl(.055,.032,mat('#202127'),0,1.10,.249,sp,20);
  cyl(.052,.035,mat('#9da1a7'),0,1.39,.205,sp,20);
  cyl(.025,.025,mat('#202127'),0,1.39,.226,sp,16);
  box(.11,.025,.025,mat('#5a5d63'),0,.91,.205,sp);
  box(.12,.018,.02,glow('#8b35e8'),0,.88,.205,sp);
 }
 // Keyboard and controller.
 box(1.3,.07,.28,blackSoft,0,.94,.34,desk);
 for(let i=0;i<24;i++)box(.035,.018,.22,i%3?mat('#e6e1d9'):black,-.56+i*.048,.985,.34,desk);
 for(let i=0;i<10;i++){cyl(.026,.045,glow(i%2?'#8b35e8':'#e6a8ca'),-.48+i*.105,1.0,-.12,desk,8)}
 // Focal Trio6-style 3-way monitors, deliberately horizontal on independent stands.
 const focalGroups=[],focalStands=[];
 for(const x of [-2.05,2.05]){
  const stand=new THREE.Group();scene.add(stand);focalStands.push(stand);
  cyl(.22,.07,black,0,.045,0,stand,20);
  for(let k=0;k<5;k++){const a=k*Math.PI*2/5;const arm=box(.34,.045,.055,black,Math.cos(a)*.12,.10,Math.sin(a)*.12,stand);arm.rotation.y=-a}
  cyl(.065,1.10,black,0,.66,0,stand,16);
  box(.62,.07,.48,black,0,1.22,0,stand);
  const focal=group(x,0,-1.45,Math.PI/2,'speakers');focalGroups.push(focal);
  box(.98,.54,.58,mat('#101115'),0,1.72,0,focal);
  box(.93,.49,.025,mat('#202127'),0,1.72,.30,focal);
  for(const [px,r] of [[-.31,.145],[.02,.105],[.34,.19]]){
   cyl(r,.045,mat('#555960'),px,1.72,.335,focal,28);
   cyl(r*.78,.025,mat('#24262b'),px,1.72,.365,focal,24);
   cyl(r*.38,.018,mat('#858a91'),px,1.72,.382,focal,20);
  }
  box(.13,.035,.025,mat('#777b82'),-.39,1.98,.32,focal);
  box(.13,.035,.025,glow('#8b35e8'),.39,1.98,.32,focal);
  box(.12,.44,.025,mat('#5a3024'),-.53,1.72,.08,focal);
 }
 // Ergonomic adjustable task chair with five-star caster base, gas lift, arms and contoured back.
 const chair=group(0,0,.25,Math.PI,'computer');
 cyl(.34,.075,black,0,.12,0,chair,24);
 for(let i=0;i<5;i++){const a=i*Math.PI*2/5;const arm=box(.34,.055,.075,black,Math.cos(a)*.19,.10,Math.sin(a)*.19,chair);arm.rotation.y=-a;cyl(.055,.045,black,Math.cos(a)*.38,.055,Math.sin(a)*.38,chair,12)}
 cyl(.075,.52,mat('#555961'),0,.39,0,chair,20);
 cyl(.12,.08,black,0,.64,0,chair,20);
 const seat=sphere(.40,mat('#25262b'),0,.72,.04,chair);seat.scale.set(1.25,.34,1.05);
 const seatPad=sphere(.34,mat('#35363d'),0,.76,.02,chair);seatPad.scale.set(1.20,.20,1.0);
 for(const x of [-.40,.40]){
  box(.065,.34,.075,black,x,.88,-.02,chair);
  box(.09,.07,.34,black,x,.99,.02,chair);
  const pad=sphere(.10,mat('#303139'),x,1.03,.02,chair);pad.scale.set(1.6,.35,1.7);
 }
 const chairBack=sphere(.39,mat('#202127'),0,1.25,-.28,chair);chairBack.scale.set(1.12,1.30,.30);
 const lumbar=sphere(.29,mat('#363840'),0,1.18,-.20,chair);lumbar.scale.set(1.0,.48,.25);
 box(.42,.07,.09,blackSoft,0,1.72,-.28,chair);
 for(const x of [-.16,.16])cyl(.035,.12,black,x,1.78,-.28,chair,12);
 
 // // Lounge: two sofas form an L-shaped seating area along the left/front side, clear of the central walkway.
  const sofa=group(-3.85,0,1.25,Math.PI/2);sofa.userData.layoutName='Main lounge sofa';
  box(2.05,.34,.82,sofaMat,0,.42,0,sofa);box(2.05,.62,.18,sofaMat,0,.83,-.32,sofa);
  for(const x of [-.95,.95])box(.18,.55,.82,sofaMat,x,.68,0,sofa);
  for(const x of [-.58,0,.58])box(.58,.12,.58,mat('#66656c'),x,.66,.02,sofa);
  const sofa2=group(-2.75,0,3.55,0);sofa2.userData.layoutName='Lounge sofa';
  box(1.82,.20,.78,blackSoft,0,.25,0,sofa2);box(1.78,.30,.72,sofaMat,0,.48,.02,sofa2);
  box(1.78,.60,.20,sofaMat,0,.82,-.29,sofa2);
  for(const x of [-.79,.79])box(.22,.48,.78,sofaMat,x,.64,.02,sofa2);
  for(const x of [-.43,.43]){box(.78,.12,.57,mat('#66636a'),x,.67,.06,sofa2);box(.70,.025,.50,mat('#706d74'),x,.74,.06,sofa2)}
  const table=group(-2.55,0,2.25,0,'book');table.userData.layoutName='Tree-log coffee table';
  cyl(.48,.28,walnutLight,0,.48,0,table,10);cyl(.4,.1,woodDark,0,.64,0,table,10);
  for(let i=0;i<10;i++){const a=i*Math.PI/5;const b=box(.16,.18,.12,woodDark,Math.cos(a)*.43,.5,Math.sin(a)*.43,table);b.rotation.y=a}
  // Magical educational book on coffee table.
 const book=group(-1.35,.72,1.15,0,'book');
 box(.48,.07,.34,mat('#322044'),0,0,0,book);
 box(.225,.018,.3,mat('#e3d3a9'),-.115,.045,0,book);
 box(.225,.018,.3,mat('#e3d3a9'),.115,.045,0,book);
 box(.018,.055,.32,glow('#b47bf1'),0,.05,0,book);
 tag(book,'book');
 // Laptop sits beside the field guide on the tree-log coffee table and opens the booking portal.
 const laptop=group(-1.08,.67,1.15,0,'calendar');
 box(.38,.025,.27,black,0,0,0,laptop);
 box(.36,.22,.018,blackSoft,0,.12,-.115,laptop);
 box(.32,.18,.012,glow('#161a2a'),0,.12,-.1,laptop);
 box(.24,.012,.012,glow('#8b35e8'),0,.12,-.087,laptop);
 tag(laptop,'calendar');
 // // Vinyl cabinet, records, turntable and lava lamp are parented together so nothing floats.
  const vinyl=group(4.55,0,-.35,-Math.PI/2,'posters');vinyl.userData.layoutName='Vinyl record cabinet';
  box(.72,1.52,.48,walnut,0,.78,0,vinyl);box(.78,.09,.54,walnutLight,0,1.55,0,vinyl);box(.78,.08,.54,walnutLight,0,.08,0,vinyl);
  for(const y of [.43,.85,1.25])box(.72,.035,.49,woodDark,0,y,0,vinyl);
  for(let i=0;i<15;i++){const x=-.31+i*.044;box(.032,.34,.34,[mat('#342a4b'),mat('#743b5a'),mat('#344e58'),mat('#a18b68')][i%4],x,.64,.02,vinyl)}
  // Turntable and lamp are children of the cabinet, so they cannot drift away from it.
  const deck=new THREE.Group();deck.position.set(0,1.62,0);vinyl.add(deck);
  box(.62,.08,.42,blackSoft,0,0,0,deck);cyl(.15,.018,mat('#2d2d33'),-.05,.055,0,deck,20);cyl(.12,.012,black,0,.07,0,deck,20);cyl(.018,.02,glow('#d6b37a'),0,.085,0,deck,10);
  const arm=box(.018,.16,.018,mat('#c4b8a5'),.2,.11,-.08,deck);arm.rotation.z=-.25;
  tag(vinyl,'posters');
  const lava=new THREE.Group();lava.position.set(.56,.05,0);vinyl.add(lava);lava.userData.layoutName='Purple lava lamp';
  cyl(.14,.08,blackSoft,0,.05,0,lava,12);cyl(.095,.58,glow('#4e257f'),0,.38,0,lava,12);cyl(.11,.06,blackSoft,0,.72,0,lava,12);sphere(.07,glow('#a64cf0'),0,.34,0,lava);
  // Wall-mounted walnut personal bookshelf near entrance.
 const cv=group(2.65,0,3.75,Math.PI,'cv');
 box(1.25,.12,.28,walnut,0,1.25,0,cv);
 box(1.25,.12,.28,walnut,0,.42,0,cv);
 box(.1,.95,.28,walnut,0,.83,0,cv);
 for(let i=0;i<5;i++){box(.16,.48,.05,[mat('#e0d2b4'),mat('#a88460'),mat('#5c496e')][i%3],-.48+i*.22,.83,-.15)}
 tag(cv,'cv');
 // TV on the right wall with purple backlight.
 const tv=group(3.34,0,-.95,Math.PI,'tv');
 box(.1,1.25,2.15,black,0,1.75,0,tv);
 box(.035,1.14,2.04,glow('#111622'),-.07,1.75,0,tv);
 for(let i=0;i<12;i++)box(.012,.08+(i%4)*.06,.015,[glow('#8b35e8'),glow('#5bbed0'),glow('#d878a7')][i%3],-.095,1.4+i*.035,-.72+i*.12,tv);
 point(3.0,1.9,-.95,'#8b35e8',.55,3);
 tag(tv,'tv');
 // Arcade cabinet against the left wall.
 const arcade=group(-3.05,0,-.65,Math.PI/2,'arcade');
 box(.65,1.55,.62,blackSoft,0,.78,0,arcade);
 box(.56,.48,.035,glow('#2a1645'),0,1.35,.33,arcade);
 for(let i=0;i<8;i++)box(.045,.05,.02,[glow('#a94ff0'),glow('#43c9dc'),glow('#ed5d9c')][i%3],-.2+i*.055,1.35,.355,arcade);
 box(.5,.12,.3,mat('#2b2631'),0,.94,.05,arcade);
 for(let i=0;i<3;i++)cyl(.045,.045,[glow('#a94ff0'),glow('#43c9dc'),glow('#ed5d9c')][i],-.13+i*.13,1.03,.22,arcade,10);
 box(.4,.04,.22,black,0,.12,.05,arcade);
 tag(arcade,'arcade');
 // Terrarium display with a subtle neon-green gecko.
 const terr=group(2.95,0,2.25,-Math.PI/2,'gecko');
 box(.95,.72,.5,blackSoft,0,.4,0,terr);
 box(.88,.62,.44,mat('#28332a'),0,.42,.02,terr);
 box(.84,.04,.4,mat('#584631'),0,.12,.02,terr);
 box(.9,.64,.018,glass,0,.42,.255,terr);
 box(.018,.64,.48,glass,-.47,.42,0,terr);box(.018,.64,.48,glass,.47,.42,0,terr);
 box(.92,.018,.48,glass,0,.755,0,terr);
 for(let i=0;i<5;i++){const plant=box(.035,.32+(i%2)*.12,.035,mat('#4c7549'),-.3+i*.15,.35,.08,terr);plant.rotation.z=(i-2)*.15}
 const gecko=new THREE.Group();gecko.position.set(.08,.42,.13);terr.add(gecko);const geckoMat=glow('#75d94c');const geckoBody=sphere(.105,geckoMat,0,0,0,gecko);geckoBody.scale.set(1.45,.62,.72);sphere(.065,glow('#83e65c'),.14,.015,0,gecko);const tail=add(new THREE.TorusGeometry(.105,.018,5,12,Math.PI*1.25),geckoMat,-.16,-.015,0,gecko);tail.rotation.z=Math.PI*.55;for(const [x,z] of [[-.04,-.075],[-.04,.075],[.10,-.075],[.10,.075]]){const leg=box(.12,.025,.035,geckoMat,x,-.045,z,gecko);leg.rotation.y=z<0?-.3:.3;}
 tag(terr,'gecko');
 point(2.95,1.2,2.25,'#78d64d',.25,2);
 // Recording booth: mic, stand, pop filter, shock mount and XLR lead.
 const mic=group(.85,0,-4.15,0,'mic');
 cyl(.035,1.25,black,0,.68,0,mic,10);
 box(.45,.035,.035,black,0,1.28,0,mic);
 cyl(.055,.24,mat('#27272d'),.22,1.28,0,mic,12);
 sphere(.07,mat('#8a8b90'),.22,1.42,0,mic);
 cyl(.16,.018,black,.42,1.35,.03,mic,16);
 const pop=add(new THREE.TorusGeometry(.14,.012,6,16),black,.42,1.35,.04,mic);pop.rotation.y=Math.PI/2;
 const lead=new THREE.CatmullRomCurve3([new THREE.Vector3(.22,1.3,0),new THREE.Vector3(.28,.95,.04),new THREE.Vector3(.4,.25,.12),new THREE.Vector3(.2,.05,.3)]);
 add(new THREE.TubeGeometry(lead,18,.012,5,false),black,0,0,0,mic);
 tag(mic,'mic');
 // Booth side desk and artist stool.
 box(1.0,.08,.48,black,.1,.78,-4.55);
 box(.08,.72,.08,black,-.28,.36,-4.55);box(.08,.72,.08,black,.48,.36,-4.55);
 cyl(.22,.08,black,.1,.45,-4.45,scene,12);
 // // Wall-mounted artwork, with frames placed directly against the room perimeter.
  const logo=group(0,0,4.76,Math.PI,'posters');logo.userData.layoutName='Atelier wall logo';
  box(1.75,.72,.07,blackSoft,0,2.0,0,logo);box(1.58,.55,.025,glow('#241334'),0,2.0,.045,logo);
  for(let i=0;i<7;i++)box(.085,.34,.02,glow('#b27aee'),-.48+i*.16,2.0,.07,logo);tag(logo,'posters');scene.add(logo);logo.position.set(-4.9,0,1);logo.rotation.y=Math.PI/2;
  const wallFrames=[{x:-4.76,z:-1.9,rot:Math.PI/2,color:'#a65ce7'},{x:-4.76,z:.1,rot:Math.PI/2,color:'#5aaec0'},{x:-4.76,z:2.1,rot:Math.PI/2,color:'#d7ad78'},{x:4.76,z:-2.35,rot:-Math.PI/2,color:'#5aaec0'},{x:4.76,z:1.55,rot:-Math.PI/2,color:'#a65ce7'},{x:1.9,z:4.76,rot:Math.PI,color:'#d7ad78'}];
  for(const f of wallFrames){const frame=group(f.x,0,f.z,f.rot,'posters');frame.userData.layoutName='Framed artist release';box(.82,.92,.07,walnut,0,1.85,0,frame);box(.70,.80,.025,blackSoft,0,1.85,.05,frame);box(.62,.72,.018,glow(f.color),0,1.85,.07,frame);box(.46,.045,.02,mat('#d6c6a5'),0,1.48,.09,frame)}
  // Ceiling suspended cords and spot housing details.
 // Add a small plant and a few practical accessories.
 const plant=group(-2.95,0,3.55,0);plant.userData.layoutName='Studio plant';
 cyl(.16,.22,walnut,0,.11,0,plant,10);
 for(let i=0;i<6;i++){const leaf=box(.06,.3,.06,mat('#416d49'),Math.cos(i)*.12,.38,Math.sin(i)*.12,plant);leaf.rotation.z=Math.cos(i)*.3}
 // Additional calibrated pieces that were previously recorded but never built.
  // Second sofa is already constructed in the lounge section above.
   const synth=group(-1.45,0,-.77,Math.PI*1.5,'computer');synth.userData.layoutName='Analog synthesizer';
 box(1.15,.16,.55,blackSoft,0,.88,0,synth);
 for(let i=0;i<18;i++)box(.045,.025,.32,i%3?mat('#ddd8ce'):black,-.48+i*.056,.975,.02,synth);
 for(let i=0;i<8;i++){cyl(.035,.05,mat('#b9a58a'),-.42+i*.12,1.02,-.20,synth,10);cyl(.025,.04,purple,-.42+i*.12,1.02,.22,synth,10)}
 const rack=group(4.53,0,-1.80,0);rack.userData.layoutName='Studio equipment rack';
 box(.62,1.42,.58,blackSoft,0,.72,0,rack);
 for(let i=0;i<5;i++){box(.53,.19,.035,black,0,.22+i*.24,.31,rack);for(let j=0;j<4;j++)cyl(.018,.018,[purple,green,warm][j%3],-.18+j*.12,.22+i*.24,.34,rack,8)}
 const guitar=group(3.66,0,-2.66,0);guitar.userData.layoutName='Electric guitar';
 const body=sphere(.30,mat('#8b4b2d'),0,.48,0,guitar);body.scale.set(.82,1.12,.34);
 const upper=sphere(.20,mat('#9e5a36'),-.13,.68,0,guitar);upper.scale.set(.8,.9,.34);
 const pickguard=sphere(.14,blackSoft,.02,.53,.105,guitar);pickguard.scale.set(.7,.82,.12);
 box(.105,.95,.075,woodDark,0,1.18,0,guitar);
 box(.16,.22,.10,black,0,1.68,0,guitar);
 box(.09,.18,.08,walnutLight,0,1.76,0,guitar);
 for(let i=0;i<6;i++){box(.006,1.23,.006,mat('#d6d1c8'),-.035+i*.014,1.13,.145,guitar);box(.11,.012,.09,mat('#c4b8a5'),0,.83+i*.12,.10,guitar)}
 const makePlant=(x,z)=>{const p=group(x,0,z,0);p.userData.layoutName='Studio plant';
  cyl(.20,.25,walnutLight,0,.13,0,p,12);cyl(.16,.045,woodDark,0,.27,0,p,12);
  for(let i=0;i<7;i++){const a=i*Math.PI*2/7;const leaf=sphere(.13,mat('#3f7548'),Math.cos(a)*.13,.48+(i%2)*.07,Math.sin(a)*.13,p);leaf.scale.set(.55,1.8,.7);leaf.rotation.z=Math.cos(a)*.65;leaf.rotation.x=Math.sin(a)*.45}
  const crown=sphere(.12,mat('#4b8952'),0,.62,0,p);crown.scale.set(.8,1.5,.8);return p};
 const plant2=makePlant(4.57,1.23);
 const plant3=makePlant(4.39,4.62);
 // Apply the user's latest in-chat calibration to the corresponding 3D objects.
 const importedLayout={
  desk:{x:0.12276972122569543,z:-1.996437110330647,rotation:0},
  chair:{x:-0.050149955830169596,z:-0.788165892027172,rotation:0},
  focalL:{x:-1.7378469961042575,z:-2.6321023218679196,rotation:Math.PI/2},
  focalR:{x:1.8313072814569065,z:-2.6757388400483273,rotation:Math.PI/2},
  soloL:{x:-0.8792103803566462,z:-2.3613062363302557,rotation:0},
  soloR:{x:1.1123749114040185,z:-2.37172690972917,rotation:0},
  midi:{x:1.6165816453931579,z:-0.532147996548436,rotation:Math.PI/2},
  synth:{x:-1.46040106900581,z:-0.7740780478092527,rotation:Math.PI*1.5},
  mic:{x:0,z:-4,rotation:0},
  sofa:{x:-3.85,z:1.25,rotation:Math.PI/2},
  coffee:{x:-2.55,z:2.25,rotation:0},
  laptop:{x:-2.25,z:2.25,rotation:0},
  guide:{x:-2.75,z:2.25,rotation:0},
  tv:{x:4.7,z:2.8356134843827983,rotation:0},
  vinyl:{x:4.55,z:-0.35,rotation:-Math.PI/2},
  arcade:{x:-4.492054091836205,z:1.493826096217138,rotation:0},
  cv:{x:3.012961389515726,z:4.7,rotation:0},
  rack:{x:4.527224226300348,z:-1.7980461754152477,rotation:0},
  guitar:{x:3.6626938073269333,z:-2.664777776638575,rotation:0},
  plant1:{x:-1.2731666213006734,z:4.5229908018932665,rotation:0},
  plant2:{x:4.568906919896003,z:1.2312102930422677,rotation:0},
  plant3:{x:4.387521220866681,z:4.618730687068245,rotation:0},
  wallDisplay:{x:-4.7,z:-0.1980461754152477,rotation:Math.PI/2},
  mainDoor:{x:-0.06057062922908357,z:4.7,rotation:0}
 };
 const moveImported=(g,v)=>{if(!g||!v)return;g.position.x=v.x/.78;g.position.z=v.z/.78;g.rotation.y=v.rotation};
 // Stable references let the imported coordinates survive changes to group creation order.
 const importedGroups={desk,chair,sofa,sofa2,coffee:table,laptop,guide:book,tv,vinyl,arcade,cv,mic,plant1:plant,plant2,plant3,synth,rack,guitar,boothDoor};
 importedGroups.soloL=soloGroups[0];importedGroups.soloR=soloGroups[1];
 importedGroups.focalL=focalGroups[0];importedGroups.focalR=focalGroups[1];
 importedGroups.mainDoor=entrance;
 // These three positions refer to scene-level details rather than movable furniture groups.
 for(const [id,g] of Object.entries(importedGroups))moveImported(g,importedLayout[id]);
 // Keep the Focal monitor stands attached to their corresponding monitor positions.
 focalStands.forEach((stand,i)=>{const v=importedLayout[i?'focalR':'focalL'];stand.position.set(v.x,0,v.z)});
 // The imported MIDI keyboard remains part of the workstation desk model. Its requested position is
 // recorded for the layout data, while the separate synthesizer and second sofa are not yet modeled
 // as independent movable groups in this scene.
 const readSavedLayout=()=>{try{return JSON.parse(localStorage.getItem('atelier-furniture-layout')||'{}')}catch{return {}}};

 const applySavedLayout=()=>{const saved=readSavedLayout();for(const g of layoutGroups){const v=saved[g.userData.layoutId];if(v){g.position.x=(v.x??g.position.x*.78)/.78;g.position.z=(v.z??g.position.z*.78)/.78;g.rotation.y=v.rotation??g.rotation.y;g.scale.setScalar(v.scale??1)}}};
 applySavedLayout();
 // The newly supplied calibration takes precedence over any older browser-saved layout.
 for(const [id,g] of Object.entries(importedGroups))moveImported(g,importedLayout[id]);
 focalStands.forEach((stand,i)=>{const v=importedLayout[i?'focalR':'focalL'];stand.position.set(v.x,0,v.z)});
 const getFurnitureLayout=()=>layoutGroups.map(g=>({id:g.userData.layoutId,name:g.userData.layoutName,panel:g.userData.panel||'decor',x:+(g.position.x*.78).toFixed(2),z:+(g.position.z*.78).toFixed(2),rotation:+g.rotation.y.toFixed(3),scale:+g.scale.x.toFixed(2)}));
 const setFurnitureLayout=(id,patch)=>{const g=layoutGroups.find(o=>o.userData.layoutId===id);if(!g)return;const x=patch.x??g.position.x*.78,z=patch.z??g.position.z*.78;g.position.x=x/.78;g.position.z=z/.78;if(patch.rotation!==undefined)g.rotation.y=patch.rotation;if(patch.scale!==undefined)g.scale.setScalar(THREE.MathUtils.clamp(patch.scale,.5,1.8));const data=Object.fromEntries(getFurnitureLayout().map(o=>[o.id,{x:o.x,z:o.z,rotation:o.rotation,scale:o.scale}]));try{localStorage.setItem('atelier-furniture-layout',JSON.stringify(data))}catch{}};
 // Main room collision bounds, leaving booth partition inaccessible.
 const ray=new THREE.Raycaster();ray.far=5.2;
 const keys={};let drag=null,target=null,raf=0;
 const velocity=new THREE.Vector2(),speed=2.45;
 const free=(x,z)=>Math.abs(x)<4.65&&z> -2.78&&z<4.72&&!(x>-2.45&&x<2.45&&z< -2.45);
 const down=e=>{drag=[e.clientX,e.clientY];renderer.domElement.setPointerCapture(e.pointerId)};
 const move=e=>{if(!drag)return;yaw-=(e.clientX-drag[0])*.0044;pitch=THREE.MathUtils.clamp(pitch-(e.clientY-drag[1])*.0038,-.72,.58);drag=[e.clientX,e.clientY]};
 const up=()=>drag=null;
 const interact=()=>target&&onSelect(target);
 const handleKey=e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){keys[k]=e.type==='keydown';e.preventDefault()}else if(e.type==='keydown'&&(k==='enter'||k===' '))interact()};
 renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('pointerup',up);renderer.domElement.addEventListener('pointercancel',up);
 addEventListener('keydown',handleKey);addEventListener('keyup',handleKey);
 const resize=()=>{const w=Math.max(1,root.clientWidth),h=Math.max(1,root.clientHeight);renderer.setSize(Math.max(320,Math.floor(w*.72)),Math.max(180,Math.floor(h*.72)),false);camera.aspect=w/h;camera.updateProjectionMatrix()};
 const observer=new ResizeObserver(resize);observer.observe(root);resize();
 const clock=new THREE.Clock();
 const loop=()=>{raf=requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;
  const f=Number(!!(keys.w||keys.arrowup))-Number(!!(keys.s||keys.arrowdown)),s=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft));
  const wish=new THREE.Vector2((-Math.sin(yaw)*f+Math.cos(yaw)*s)*speed,(-Math.cos(yaw)*f-Math.sin(yaw)*s)*speed);
  if(wish.lengthSq()>speed*speed)wish.normalize().multiplyScalar(speed);
  velocity.lerp(wish,1-Math.exp(-(wish.lengthSq()?7:5)*dt));
  const dx=velocity.x*dt,dz=velocity.y*dt;
  if(free(camera.position.x+dx,camera.position.z))camera.position.x+=dx;else velocity.x=0;
  if(free(camera.position.x,camera.position.z+dz))camera.position.z+=dz;else velocity.y=0;
  camera.position.y=1.62+Math.sin(t*7)*Math.min(.012,velocity.length()*.004);
  camera.rotation.set(pitch,yaw,s*.018);
  const after=stateRef.current==='AFTER HOURS';
  hemi.intensity=after?1.8:3;
  ray.setFromCamera(new THREE.Vector2(0,0),camera);
  const hits=ray.intersectObjects(interactive,true);
  let hit=hits[0]?.object;while(hit&&!hit.userData.panel)hit=hit.parent;target=hit?.userData.panel||null;
  hint.textContent=target?'A  /  '+({calendar:'BOOK A SESSION',tv:'ARTIST VIDEOS',computer:'ATELIER WORKSTATION',speakers:'STUDIO MONITORS',posters:'PORTFOLIO / RELEASES',door:'STUDIO LOCATION',book:'PRODUCTION GUIDES',cv:'ABOUT / CV',arcade:'ARCADE GAME',gecko:'TERRARIUM',mic:'RECORDING BOOTH'}[target]||'INTERACT'):'';
  renderer.render(scene,camera);
 };
 loop();
 const inspectionViews={
  entrance:{position:[0,1.62,4.35],target:[0,1.25,-2.7]},
  workstation:{position:[0,1.62,.35],target:[0,1.25,-2.8]},
  booth:{position:[0,1.62,-2.15],target:[0,1.4,-4.55]},
  leftWall:{position:[-4.25,1.62,1.1],target:[0,1.45,1.1]},
  rightWall:{position:[4.25,1.62,1.1],target:[0,1.45,1.1]},
  frontLeft:{position:[-4.1,1.62,4.25],target:[-1.6,1.35,1.1]},
  frontRight:{position:[4.1,1.62,4.25],target:[1.6,1.35,1.1]},
  rearLeft:{position:[-4.1,1.62,-2.45],target:[-1.3,1.35,-.3]},
  rearRight:{position:[4.1,1.62,-2.45],target:[1.3,1.35,-.3]},
  lounge:{position:[-3.4,1.62,3.8],target:[-2.2,1.0,1.8]},
  vinyl:{position:[3.35,1.62,-.3],target:[4.2,1.1,-.4]},
  arcade:{position:[-3.3,1.62,-.4],target:[-3.0,1.1,-.7]},
  ceiling:{position:[0,2.48,1],target:[0,0,1]}
 };
 const inspectView=name=>{const v=inspectionViews[name];if(!v)return false;camera.position.set(...v.position);const dx=v.target[0]-v.position[0],dy=v.target[1]-v.position[1],dz=v.target[2]-v.position[2];const length=Math.hypot(dx,dy,dz)||1;yaw=Math.atan2(-dx,-dz);pitch=Math.asin(THREE.MathUtils.clamp(dy/length,-1,1));camera.rotation.set(pitch,yaw,0);renderer.render(scene,camera);return true};
 return {inspectView,inspectionViews,keys,interact,getFurnitureLayout,setFurnitureLayout,setColor(c){ledMat.color.set(c);leds.forEach(o=>o.material=glow(c));stripLights.forEach(l=>l.color.set(c));try{localStorage.setItem('atelier-color',c)}catch{}},dispose(){cancelAnimationFrame(raf);observer.disconnect();removeEventListener('keydown',handleKey);removeEventListener('keyup',handleKey);renderer.domElement.removeEventListener('pointerdown',down);renderer.domElement.removeEventListener('pointermove',move);renderer.domElement.removeEventListener('pointerup',up);renderer.domElement.removeEventListener('pointercancel',up);renderer.dispose();renderer.domElement.remove()}
 };
}