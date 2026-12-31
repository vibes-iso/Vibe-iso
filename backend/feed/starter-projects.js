// 12 feed projects. Runs in the site's page (uses B, T, CYL, A, PPL, RCK, nid, SCN)
const FP=(()=>{
const N=(o,n,x)=>Object.assign(o,{name:n},x||{});
const b=(n,x,y,z,w,l,h,m,x2)=>B(x,y,z,w,l,h,m,Object.assign({name:n},x2||{}));
const c=(n,x,y,z,d,h,m,x2)=>Object.assign(CYL(x,y,z,d,h,m,n),x2||{});
const g=(n,x,y,z,d,m,col)=>({id:nid(),type:'globe',x:x-d/2,y:y-d/2,z,w:d,l:d,h:d,mat:m||'white',name:n,...(col?{color:col}:{color:MAT[m||'white']})});
const G=(n,L)=>{const id='g'+nid();L.flat(9).forEach(o=>{o.g=id;o.gname=n;delete o.ak;delete o.aa});return L.flat(9)};
const L=(o)=>Object.assign({id:nid(),type:'label',dx:0,dy:0,dz:0},o);
const arrow=(x,y,z,dx,dy,o)=>L({dk:'arrow',st:'solid',x,y,z,dx,dy,...o}),wind=(x,y,z,dx,dy)=>L({dk:'wind',x,y,z,dx,dy}),zone=(x,y,z,r,t,col)=>L({dk:'zone',x,y,z,dx:r,text:t,color:col}),
 level=(x,y,z,t)=>L({dk:'level',x,y,z,text:t}),tag=(x,y,z,dx,dy,dz,t,col)=>L({dk:'tag',x,y,z,dx,dy,dz,text:t,...(col?{color:col}:{})});
// steps going up along +/-x or +/-y
const stairs=(x,y,z,w,len,h,n,dir,m='concrete')=>G('Stairs',Array.from({length:n},(_,k)=>{const s=len/n,hh=(k+1)*h/n;return dir==='-y'?b('Step',x,y+len-(k+1)*s,z,w,s,hh,m):dir==='+y'?b('Step',x,y+k*s,z,w,s,hh,m):dir==='-x'?b('Step',x+len-(k+1)*s,y,z,s,w,hh,m):b('Step',x+k*s,y,z,s,w,hh,m)}));
const wallX=(n,x,y,z,len,h,t,o,ow,oh,m)=>G(n,[b('Pier',x,y,z,o,t,h,m),b('Pier',x+o+ow,y,z,len-o-ow,t,h,m),b('Lintel',x+o,y,z+oh,ow,t,h-oh,m)]);
const wallY=(n,x,y,z,len,h,t,o,ow,oh,m)=>G(n,[b('Pier',x,y,z,t,o,h,m),b('Pier',x,y+o+ow,z,t,len-o-ow,h,m),b('Lintel',x,y+o,z+oh,t,ow,h-oh,m)]);
const winY=(x,y,z,w,h)=>[b('Window frame',x-.08,y,z-.08,w+.16,.1,h+.16,'ink'),b('Window',x,y+.06,z,w,.1,h,'glass',{opacity:100})]; // on a wall that faces +y
const winX=(x,y,z,l,h)=>[b('Window frame',x,y-.08,z-.08,.1,l+.16,h+.16,'ink'),b('Window',x+.06,y,z,.1,l,h,'glass',{opacity:100})];
const door=(x,y,z,w=1.1,h=2.2,m='wood')=>[b('Door',x,y,z,w,.12,h,m),g('Handle',x+w-.2,y+.14,z+h*.45,.12,'ink')];
const row=(n,f)=>Array.from({length:n},(_,i)=>f(i)).flat(9);
const hedge=(x,y,z,w,l,h=.8)=>b('Hedge',x,y,z,w,l,h,'tree',{color:'#C9B8FF'});
const grass=(n,x,y,z,w,l)=>b(n,x,y,z,w,l,.06,'sand',{color:'#DDD0FF'});
const carC=(x,y,z,r,col)=>A('car',x,y,z,r,col),vanC=(x,y,z,r,col)=>A('van',x,y,z,r,col);
const table=(x,y,z,m='white')=>G('Café table',[c('Leg',x-.06,y-.06,z,.12,.72,'ink'),c('Top',x-.45,y-.45,z+.72,.9,.06,m),...[[-.95,0],[.95,0]].map(([a,q])=>c('Stool',x+a-.2,y+q-.2,z,.4,.46,'coral'))]);
const lounger=(x,y,z,col='white')=>G('Lounger',[b('Base',x,y,z+.12,.7,1.9,.12,'wood'),b('Mat',x+.04,y+.04,z+.24,.62,1.82,.1,col),b('Back',x+.04,y+.04,z+.34,.62,.12,.5,col)]);

const S={};
/* 1 ---------- WALL + GLASS VILLA ---------- */
S.villa={cat:'villas',title:'Wall + Glass Villa',mode:'shadow',bg:'#F1ECE3',sun:{az:128,alt:44},cap:'One coral wall holds the whole house. Glass living room, floating bedroom box, pool on the sunny side. Remix it: change the wall colour first.',o:()=>[
 b('Garden',-2,-2,0,26,21,.2,'sand',{color:'#DDD0FF'}),b('Plinth',0,0,.2,20,13,.5,'sand'),b('Driveway',14.5,13,.2,5.5,6,.06,'concrete'),
 b('Deck',.8,8.2,.7,10.6,4.4,.08,'wood'),b('Feature wall',.6,.8,.7,.6,10.4,7,'coral'),
 b('Living room',1.8,2,.7,9.4,5.4,3,'glass'),b('Sofa',3,3,.7,3.2,1.1,.5,'violet'),b('Sofa back',3,3,1.2,3.2,.3,.5,'violet'),b('Rug',3.2,4.4,.7,2.8,1.8,.05,'white'),b('Table',4,4.8,.75,1.2,.9,.35,'wood'),
 b('Kitchen block',11.2,2,.7,4,5.4,3,'white'),...winX(15.2,3,1.6,1.6,1.4),...door(12.4,7.4,.7,1.2,2.4,'coral'),
 b('Garage',15.2,1.2,.7,4.2,6.2,2.7,'concrete'),b('Garage door',15.8,7.4,.7,3,.1,2.2,'fins'),
 b('Lower roof',1.4,1.2,3.7,18.4,7,.4,'ink'),
 b('Bedroom box',5.6,1.6,4.1,8.6,5.8,2.9,'white'),b('Bedroom glass',6.4,7.3,4.5,4.6,.2,2.1,'glass',{opacity:100}),...winX(14.2,3,4.9,2.4,1.5),b('Fins',11.4,7.4,4.1,2.6,.18,2.9,'fins'),b('Upper roof',5.1,1.1,7,9.8,7.4,.35,'ink'),
 b('Balcony',5.6,7.4,4.1,5.6,1.5,.12,'wood'),b('Glass rail',5.6,8.82,4.22,5.6,.08,.9,'glass'),
 stairs(8.6,12.6,.2,3,1.2,.5,3,'-y'),
 A('pool',15.4,10.4,.7),A('umbrella',3,11,.78),lounger(5,10.2,.78),lounger(6.2,10.2,.78,'violet'),A('timbers',13.4,8.2,.7,0),
 A('planter',2.4,12.4,.2),A('bench',7,16.6,.2,2),A('roundPlanter',12.6,13.6,.2),RCK(-.8,14.2,.2),
 carC(17.2,16,.26,1,'violet'),A('lamp',13.6,17.4,.2),A('lamp',-.8,17.6,.2),A('person',9.6,14.8,.2,0,'coral',1.75),A('person',10.8,15.4,.2,0,'white',1.15),A('person',13,10,.7,0,'violet',1.7),
 T(-.7,3,.2,1.25),T(-.6,8,.2,.9),T(22.2,1.6,.2,1.5),T(22.3,6,.2,1),T(3.4,17,.2,1.1),hedge(20.6,8.6,.2,.6,7)]};
/* 2 ---------- COURTYARD HOUSE ---------- */
S.court={cat:'villas',title:'Courtyard House',mode:'shadow',bg:'#C9B8FF',sun:{az:140,alt:52},cap:'Blank walls to the street, everything opens to the middle: water, shade and one tree. A cool answer to a hot climate. Remix the courtyard.',o:()=>[
 b('Street plinth',-2,-2,0,22,22,.2,'concrete'),b('Base',0,0,.2,18,18,.4,'sand'),
 b('North wing',.6,.6,.6,16.8,4,3.2,'white'),b('West wing',.6,4.6,.6,4,12.8,3.2,'coral'),b('East wing',13.4,4.6,.6,4,8.4,3.2,'white'),
 b('North roof',.3,.3,3.8,17.4,4.6,.3,'concrete'),b('West roof',.3,4.9,3.8,4.6,12.8,.3,'concrete'),b('East roof',13.1,4.9,3.8,4.6,8.4,.3,'concrete'),
 b('Majlis glass',5.2,4.6,.9,7.4,.12,2.4,'glass',{opacity:100}),b('Gallery glass',4.6,6,.9,.12,9,2.4,'glass',{opacity:100}),
 b('Wind tower',1.4,1.2,4.1,2.2,2.2,3.4,'fins'),b('Wind tower cap',1.2,1,7.5,2.6,2.6,.25,'ink'),
 b('Skylight',7,1.6,4.1,3.4,1.6,.4,'glass'),b('Roof deck',1,8,4.1,3.4,6,.08,'wood'),A('roundPlanter',2,13.2,4.18),A('umbrella',2.7,10.2,4.18),
 A('pool',9.4,12.4,.6,1),b('Stepping stone',6,6,.6,1.1,1.1,.1,'concrete'),b('Stepping stone',6,7.8,.6,1.1,1.1,.1,'concrete'),b('Stepping stone',6,9.6,.6,1.1,1.1,.1,'concrete'),
 A('fountain',10.4,6.8,.6),T(6.4,13.8,.6,1.35),A('planter',12.7,10.6,.6,1),A('bench',5.5,11.6,.6,3),
 wallX('Front wall',4.6,17,.6,12.8,2.2,.35,8.4,2,2.2,'fins'),b('Entrance canopy',12.6,16.6,2.9,2.8,2,.25,'ink'),wallY('Side wall',17.05,13,.6,4,2.2,.35,1.2,1.6,2.2,'white'),
 PPL(12.2,14.6,.6),A('person',7.4,8.8,.6,0,'white',1.7),A('car',16.4,21.6,0,0,'white'),A('lamp',19,18.6,.2),A('lamp',5,19,.2),A('flag',19,2,.2),RCK(-1,18.6,.2),T(19,8,.2,1),A('roundPlanter',10.8,18.8,.2),A('roundPlanter',16.8,18.8,.2)]};
/* 3 ---------- THREE-VILLA COMPOUND ---------- */
S.compound={cat:'villas',title:'Three-Villa Compound',mode:'shadow',bg:'#FBF9F5',sun:{az:130,alt:46},cap:'Same plan three times, three different roofs. One shared street, one shared garden. Change the accent colours and you have your own compound.',o:()=>{
 const o=[b('Ground',-2,-2,0,36,27,.15,'sand',{color:'#E9E1FF'}),b('Street',-2,13,.15,36,5.4,.08,'ink',{color:'#4A4452'}),b('Shared garden',-1,19.4,.15,34,5,.1,'sand',{color:'#DDD0FF'}),b('Kerb',-2,18.4,.15,36,.5,.2,'concrete'),b('Kerb',-2,12.5,.15,36,.5,.2,'concrete')];
 for(let i=0;i<8;i++)o.push(b('Lane mark',-1+i*4.5,15.6,.23,2.2,.2,.02,'white'));
 ['coral','violet','wood'].forEach((k,i)=>{const x=i*11,z=.15;
  o.push(b('Plot '+(i+1),x,0,z,10,12.4,.35,'sand'),b('House '+(i+1),x+1,1.2,z+.35,6.4,6,3,'white'),b('Glass room',x+1,7.2,z+.35,4.4,2.2,2.7,'glass'),b('Garden roof',x+.8,7,z+3.05,4.9,2.7,.25,'ink'),b('Feature wall',x+7.4,1,z+.35,.45,6.6,i===1?6.4:4.2,k),...winX(x+7.85,3,z+1.4,1.6,1.4),...door(x+5.8,7.2,z+.35,1.1,2.3,k));
  if(i===0)o.push(b('Flat roof',x+.6,.8,z+3.35,7.4,6.6,.35,'ink'),b('Solar panel',x+1.4,1.6,z+3.9,2.4,1.4,.1,'violet'),b('Solar panel',x+1.4,3.6,z+3.9,2.4,1.4,.1,'violet'),b('Water tank base',x+5.2,1.6,z+3.7,1.6,1.6,.3,'concrete'),c('Water tank',x+5.4,1.8,z+4,1.2,1.1,'white'));
  if(i===1)o.push(b('Upper floor',x+1,1.2,z+3.35,6.4,4.2,2.9,'white'),b('Upper glass',x+1.8,5.4,z+3.8,3.6,.12,1.9,'glass',{opacity:100}),b('Terrace',x+1,5.4,z+3.35,6.4,1.8,.1,'wood'),b('Flat roof',x+.6,.8,z+6.25,7.2,5,.35,'ink'));
  if(i===2)o.push(b('Roof deck',x+.8,1,z+3.35,6.8,6.3,.15,'wood'),A('pergola',x+4.1,3.4,z+3.5),A('roundPlanter',x+6.6,6.2,z+3.5));
  o.push(i===1?A('pool',x+4.6,10.9,z+.35).map(q=>q):[],i!==1?T(x+2,10.8,z+.35,.9):[],A('slatFence',x+7.1,12.2,z+.35),i===0?A('umbrella',x+4.4,10.6,z+.35):[]);
  o.push(['car','van','car'].map((q,j)=>j===i?A(q,x+7.2,j===1?17:14.2,.23,0,['coral','white','violet'][i]):[]))});
 o.push(A('lamp',4,18.9,.15),A('lamp',15,18.9,.15),A('lamp',26,18.9,.15),A('fountain',16,22,.25),A('bench',12.6,20.4,.25),A('bench',19.6,20.4,.25),A('planter',8,21.6,.25),A('planter',24.2,21.6,.25),T(1,21.8,.25,1.3),T(4.4,22.6,.25,.9),T(29,21.8,.25,1.4),T(32,20.6,.25,.8),
  G('Slide',[b('Tower',26.6,22.6,.25,1.1,1.1,1.6,'coral'),...[0,1,2,3,4].map(k=>b('Slide',27.7+k*.42,22.75,.25,.42,.8,1.35-k*.28,'violet'))]),PPL(9.6,23,.25),A('person',25.4,23.4,.25,0,'violet',1.1),A('person',21.4,22.6,.25,0,'coral',1.2));return o}};
/* 4 ---------- STUDIO APARTMENT (interior, no roof) ---------- */
S.apt={cat:'interior',title:'Studio Apartment, Roof Off',mode:'shadow',bg:'#E3D3BB',sun:{az:150,alt:58},cap:'A whole home in 10 × 8 metres: sleep, cook, work, relax. Take the roof off and plan the furniture first. Remix it with your own room.',o:()=>[
 b('Slab',-.6,-.6,0,13.4,10.8,.3,'concrete'),b('Wood floor',0,0,.3,8.6,9.4,.06,'wood'),b('Bathroom tiles',8.8,0,.3,3.2,3.6,.06,'white',{color:'#E9E1FF'}),b('Balcony deck',8.8,3.8,.3,3.2,5.6,.06,'sand'),
 b('Back wall',-.2,-.2,.3,12.4,.2,2.8,'white'),b('Accent wall',-.2,0,.3,.2,9.4,2.8,'coral'),wallY('Bathroom wall',8.6,0,.3,3.6,2.8,.2,2.4,.9,2.1,'white'),b('Bathroom front',8.8,3.6,.3,3.2,.2,1.4,'white'),b('Glass front',8.6,3.8,.3,.12,5.6,1.1,'glass'),b('Shelf wall',4.6,0,.36,.2,2.9,2.4,'fins'),
 G('Bed',[b('Bed base',.5,.4,.36,2.1,2.4,.35,'wood'),b('Mattress',.6,.6,.71,1.9,2.1,.25,'white'),b('Blanket',.6,1.4,.96,1.9,1.35,.06,'violet'),b('Pillow',.75,.65,.96,.7,.4,.16,'white',{color:'#C9B8FF'}),b('Pillow',1.65,.65,.96,.7,.4,.16,'white',{color:'#C9B8FF'}),b('Headboard',.5,.2,.36,2.1,.2,1.3,'ink')]),
 G('Bedside',[b('Bedside table',2.8,.5,.36,.55,.55,.5,'white'),c('Lamp foot',3,.7,.86,.14,.3,'ink'),g('Lamp',3.07,.77,1.12,.34)]),
 G('Wardrobe',[b('Wardrobe',3.7,.1,.36,.85,2.2,2.2,'white'),b('Door line',4.55,1.18,.4,.02,.04,2.1,'ink')]),b('Rug',.9,5.2,.36,3.4,2.9,.04,'white',{color:'#C9B8FF'}),
 G('Sofa',[b('Seat',.3,5,.36,1.1,3,.42,'violet'),b('Back',.1,5,.36,.28,3,.95,'violet'),b('Arm',.1,4.8,.36,1.3,.24,.68,'violet'),b('Arm',.1,8,.36,1.3,.24,.68,'violet'),b('Cushion',.45,5.2,.78,.2,.55,.45,'coral')]),
 G('Coffee table',[c('Top',2.1,6.1,.66,1.1,.08,'wood'),c('Leg',2.55,6.55,.4,.2,.28,'ink')]),G('TV unit',[b('Unit',4.7,5.2,.36,.5,2.8,.45,'white'),b('Screen',4.85,5.6,.95,.1,2,1.15,'ink'),b('Stand',4.86,6.5,.81,.1,.3,.15,'ink')]),
 G('Kitchen',[b('Counter',5.1,.1,.36,3.4,.7,.9,'white'),b('Worktop',5.05,.05,1.26,3.5,.8,.06,'ink'),b('Sink',7.3,.25,1.3,.7,.4,.04,'water'),b('Hob',5.7,.25,1.32,.6,.4,.03,'coral'),b('Upper cupboards',5.1,0,2,3.4,.4,.8,'wood')]),
 G('Kitchen island',[b('Island',5.7,2.1,.36,2,.8,.88,'white'),b('Top',5.55,2,1.24,2.3,1,.07,'wood'),c('Stool',5.8,3.2,.36,.42,.65,'coral'),c('Stool',6.5,3.2,.36,.42,.65,'coral'),c('Stool',7.2,3.2,.36,.42,.65,'coral')]),
 G('Desk',[b('Top',6.3,8.2,1.06,2,.8,.06,'wood'),b('Leg',6.35,8.25,.36,.08,.7,.7,'ink'),b('Leg',8.17,8.25,.36,.08,.7,.7,'ink'),b('Laptop',7,8.4,1.12,.55,.36,.03,'ink'),b('Screen',7,8.4,1.15,.55,.04,.34,'violet'),b('Chair',7,7.2,.36,.6,.6,.45,'coral'),b('Chair back',7,7.2,.81,.6,.1,.5,'coral')]),
 G('Bathroom',[b('Shower tray',10.8,.1,.36,1.1,1.4,.1,'water'),b('Shower glass',10.75,.1,.46,.06,1.4,1.9,'glass'),b('Vanity',9,.1,.36,1.3,.55,.8,'wood'),c('Basin',9.4,.15,1.16,.42,.12,'white'),b('Toilet',9.1,2.5,.36,.45,.65,.42,'white')]),
 G('Balcony table',[c('Top',10,6.2,.98,.9,.06,'white'),c('Leg',10.4,6.6,.36,.1,.62,'ink'),c('Stool',9.3,6.4,.36,.45,.45,'violet'),c('Stool',11.1,6.4,.36,.45,.45,'violet')]),b('Balcony rail',11.85,3.8,.36,.1,5.5,1,'glass'),b('Balcony rail',8.8,9.3,.36,3.15,.1,1,'glass'),A('roundPlanter',11.1,4.6,.36),A('roundPlanter',9.5,8.6,.36),
 A('person',4,8.6,.36,0,'coral',1.7),A('person',6.8,4.3,.36,0,'white',1.62),tag(1.5,1.6,1,-1.4,-1,3,'Sleep'),tag(6.7,2.5,1.3,.4,-1.6,3,'Cook'),tag(1,6.6,1,-1.6,.6,2.8,'Relax'),tag(7.3,8.6,1.2,1.2,1.6,2.2,'Work')]};
/* 5 ---------- GLASS TOWER ---------- */
S.tower={cat:'buildings',title:'Glass Tower on a Podium',mode:'shadow',bg:'#FBF9F5',sun:{az:135,alt:40},cap:'Shops at the bottom, offices in the middle, a garden in the sky. The gap in the tower does all the work. Remix: move the gap up or down.',o:()=>{
 const o=[b('Plaza',-2,-2,0,24,23,.25,'concrete'),b('Podium',2,2,.25,14,12,4,'white'),b('Shopfront',2.6,14,.6,12.8,.12,2.6,'glass',{opacity:100}),b('Side shopfront',16,3,.6,.12,10,2.6,'glass',{opacity:100}),b('Awning',2.2,14,3.3,13.6,1.6,.2,'coral'),b('Side awning',16,2.4,3.3,1.6,11.2,.2,'coral'),b('Podium roof',1.7,1.7,4.25,14.6,12.6,.3,'ink'),b('Podium deck',9.6,2.2,4.55,6,11.6,.08,'wood'),b('Core',4.4,4,4.55,3,4,19.8,'ink')];
 for(let i=0;i<5;i++)o.push(b('Office floor '+(i+1),3,3,4.55+i*1.7,6.4,8,1.45,'glass',{opacity:88}),b('Slab',2.8,2.8,6+i*1.7,6.8,8.4,.25,'white'));
 o.push(b('Sky garden deck',2.8,2.8,13.05,6.8,8.4,.2,'wood'),T(8.6,9.8,13.25,.75),T(4,10,13.25,.6),A('person',6.4,10.2,13.25,0,'coral',1.7));for(const [x,y] of[[2.9,2.9],[9.2,2.9],[2.9,10.8],[9.2,10.8]])o.push(c('Column',x,y,13.25,.32,2.75,'violet'));
 for(let i=0;i<5;i++)o.push(b('Office floor '+(i+6),3,3,16+i*1.7,6.4,8,1.45,'glass',{opacity:88}),b('Slab',2.8,2.8,17.45+i*1.7,6.8,8.4,.25,'white'));
 o.push(b('Crown',2.6,2.6,24.5,7.2,8.8,.9,'violet'),A('flag',6.2,7,25.4),A('pergola',12.6,5,4.63),A('umbrella',11.4,10.4,4.63),table(13.6,10.6,4.63),A('planter',12.6,13,4.63),
  stairs(18,4,.25,3,3,.75,4,'-x'),A('fountain',9,18,.25),A('bench',4.6,17.2,.25),A('bench',13.6,17.2,.25),A('planter',2.4,19.6,.25),A('roundPlanter',15.6,19.6,.25),A('lamp',.2,16.4,.25),A('lamp',19.6,16.4,.25),A('lamp',19.6,1,.25),T(0,2.4,.25,1.1),T(0,7.4,.25,1.3),T(0,12,.25,1),
  b('Street',-2,21,0,28,4.6,.1,'ink',{color:'#4A4452'}),carC(4,23.2,.1,0,'coral'),vanC(13,23.4,.1,0,'violet'),carC(21.6,23.2,.1,0,'white'),PPL(11.6,16,.25),A('person',18.4,13.6,.25,0,'violet',1.7));return o}};
/* 6 ---------- STEPPED TERRACES ---------- */
S.steps={cat:'buildings',title:'Stepped Terraces',mode:'shadow',bg:'#F1ECE3',sun:{az:132,alt:42},cap:'Every apartment gets the roof of the one below as its garden. Four floors, four terraces, no dark corners. Remix the steps.',o:()=>{
 const o=[b('Ground',-2,-2,0,25,20,.2,'sand',{color:'#DDD0FF'}),b('Base',0,0,.2,20,14,.4,'ink')],m=['white','coral','white','violet'];
 for(let i=0;i<4;i++){const w=18.4-i*4.4,z=.6+i*3;o.push(b('Floor '+(i+1),.8,1,z,w,11.6,2.75,m[i]),b('Terrace '+(i+1),.6,.8,z+2.75,w+.4,12,.25,'concrete'),b('Terrace deck',w-3.4,1.2,z+3,4.2,11.2,.06,'wood'),b('Parapet glass',w+.75,.9,z+3,.1,11.8,.95,'glass'));
  for(let k=0;k<Math.max(1,3-i);k++)o.push(...winY(1.8+k*(i<3?5.2:0)+(i===3?.4:0),12.6,z+.6,3.2,1.6));o.push(...winX(.8+w,2.2,z+.3,3.4,2.1),...winX(.8+w,7.4,z+.3,3.4,2.1))}
 o.push(A('planter',16.6,2.6,3.66,1),A('umbrella',17,8,3.66),table(16.8,10.8,3.66),T(12.6,3,6.66,.7),A('bench',12.4,9.6,6.66,1),A('roundPlanter',12.6,6,6.66),A('pergola',7.4,4.2,9.66,1),lounger(8.4,9.4,9.66),lounger(7.2,9.4,9.66,'violet'),A('roundPlanter',4,11.4,12.66),b('Plant room',1.6,2,12.6,2.4,3,1.6,'fins'),
  stairs(9.4,14,.2,3,1.4,.4,3,'-y'),...door(9.8,12.6,.6,1.3,2.3,'wood'),A('timbers',15,13,.6),A('slatFence',4,16.4,.2),A('slatFence',15.8,16.4,.2),A('bench',4,15.2,.2),carC(21.4,15.6,.2,1,'white'),A('lamp',13,16.6,.2),A('lamp',21.6,3,.2),PPL(9.6,16.6,.2),RCK(-1.2,15.6,.2),T(21.6,7,.2,1.2),T(-.9,3,.2,1),T(-.9,8,.2,1.3),A('person',17.6,5.4,3.66,0,'white',1.7));return o}};
/* 7 ---------- UNDER CONSTRUCTION ---------- */
S.stack={cat:'buildings',title:'Under Construction',mode:'shadow',bg:'#E3D3BB',sun:{az:125,alt:38},cap:'A building tells its story best half finished: slabs, columns, crane. Hide one layer at a time and you have a construction sequence.',o:()=>{
 const o=[b('Site',-3,-2,0,27,23,.2,'sand'),b('Foundation',3,2,.2,14,11,.6,'concrete')];
 for(let f=0;f<4;f++){const z=.8+f*3;if(f<4){for(let i=0;i<4;i++)for(let j=0;j<3;j++)if(!(f===3&&i>1))o.push(b('Column',3.4+i*4.2,2.4+j*4.9,z,.45,.45,2.7,'concrete'))}if(f<3)o.push(b('Slab '+(f+1),2.8,1.8,z+2.7,14.4,11.4,.3,'white'))}
 o.push(b('Core',8.6,4.4,.8,3.2,3.4,13.4,'coral'),b('Finished glass',3.6,13,.9,6.4,.12,2.5,'glass',{opacity:100}),b('Finished wall',10.4,12.9,.8,6.4,.25,2.7,'violet'),b('Side glass',17,2.6,.9,.12,4.6,2.5,'glass',{opacity:100}),b('Side wall',16.95,7.4,.8,.25,5.4,2.7,'white'),b('Glass being fixed',3.6,13,3.9,3,.12,2.5,'glass',{opacity:100}));
 for(let i=0;i<5;i++)o.push(c('Scaffold pole',10.6+i*1.6,14.2,.2,.1,8.6,'ink'));for(const z of[3.4,6.4])o.push(b('Scaffold deck',10.4,13.4,z,6.8,.9,.12,'wood'));
 o.push(A('crane',14,7.8,9.8,0),stairs(17.2,8.6,.2,2.2,2,.6,3,'-x','wood'),b('Bricks',19.6,13.6,.2,1.8,1.2,1,'coral'),b('Bricks',19.8,13.7,1.2,1.4,1,.5,'coral'),b('Timber stack',19.2,16,.2,3.2,.9,.5,'wood'),b('Timber stack',19.4,16.05,.7,2.8,.8,.3,'wood'),c('Pipe',20,10.4,.2,.8,1.8,'concrete'),c('Pipe',21,10.8,.2,.8,1.8,'concrete'),c('Pipe',20.5,11.5,.2,.8,1.8,'concrete'),
  G('Site office',[b('Cabin',19,1,.2,3.4,5,2.4,'violet'),b('Cabin roof',18.8,.8,2.6,3.8,5.4,.2,'ink'),...winX(22.4,1.8,1.1,1.5,1),b('Cabin door',22.4,4.2,.2,.1,1,2,'white')]),vanC(5,18,.2,0,'white'),carC(12.4,18.2,.2,0,'coral'),...[0,1,2,3].map(i=>A('slatFence',.6+i*5.7,20.6,.2)),A('person',15,16.4,.2,0,'coral',1.8),A('person',16.2,16.8,.2,0,'violet',1.75),A('person',12,14,3.52,0,'white',1.7),A('person',6,10.6,9.8,0,'coral',1.75),RCK(-1.6,17.4,.2),RCK(1,15.4,.2),A('flag',14.8,4,12.5-2.7+.0).filter(()=>false),A('lamp',23,19.4,.2),tag(10.2,6,14.2,3,-2.4,2.2,'Core first'),tag(16,12,9.8,3.4,1.6,2.4,'Slab 3'));return o}};
/* 8 ---------- NEIGHBOURHOOD MOSQUE ---------- */
S.mosque={cat:'buildings',title:'Neighbourhood Mosque',mode:'shadow',bg:'#C9B8FF',sun:{az:138,alt:44},cap:'Prayer hall, shaded arcade, open courtyard, one minaret. Simple boxes and one dome are enough. Remix the arcade or the screen pattern.',o:()=>{
 const o=[b('Plaza',-2,-2,0,26,24,.2,'concrete'),b('Platform',0,0,.2,20,18,.5,'sand'),b('Prayer hall',1,1,.7,13,9.4,5.4,'white'),b('Parapet',.8,.8,6.1,13.4,9.8,.5,'ink'),b('Drum',4.6,2.8,6.6,5.6,5.6,1,'white')];
 o.push(c('Dome ring',4.7,2.9,7.6,5.4,.4,'violet'),g('Dome',7.4,5.6,5.5,5.2,'white'),c('Finial',7.32,5.52,10.5,.16,1.3,'ink'),g('Finial ball',7.4,5.6,11.7,.4,'coral'));
 for(let i=0;i<4;i++)o.push(b('Window frame',14,1.8+i*2.15,1.8,.1,1.3,3.1,'ink'),b('Screen window',14.06,1.9+i*2.15,1.9,.12,1.1,2.9,'fins',{color:'#C9B8FF'}));
 for(let i=0;i<6;i++)o.push(b('Arcade column',1.2+i*2.5,13,.7,.5,.5,3.2,'white'));o.push(b('Arcade roof',.8,10.4,3.9,13.8,3.4,.4,'coral'),b('Hall screen',1.6,10.4,.7,4,.14,3.1,'fins'),b('Hall screen',9.4,10.4,.7,4,.14,3.1,'fins'),b('Main door',6,10.4,.7,3,.16,3,'wood'),b('Door line',7.46,10.54,.7,.06,.06,3,'ink'));
 o.push(G('Minaret',[b('Base',16,1.4,.7,2.8,2.8,4.6,'white'),b('Belt',15.85,1.25,5.3,3.1,3.1,.35,'violet'),c('Shaft',16.4,1.8,5.65,2,8.4,'white'),c('Balcony',15.9,1.3,14.05,3,.35,'coral'),c('Lantern',16.7,2.1,14.4,1.4,2,'white'),{id:nid(),type:'canopy',x:16.2,y:1.6,z:16.4,w:2.4,l:2.4,h:1.5,mat:'violet',color:'#6A3DF5',name:'Cap'},g('Ball',17.4,2.8,17.8,.45,'coral')]));
 o.push(b('Courtyard water',4,15,.7,7,1.6,.12,'water'),b('Wudu block',16,6.6,.7,3.2,6,2.6,'white'),b('Wudu roof',15.7,6.3,3.3,3.8,6.6,.3,'ink'),...winX(19.2,7.4,1.5,1.4,1),...winX(19.2,10,1.5,1.4,1),
  stairs(6,18,.2,3.4,1.2,.5,3,'-y'),A('planter',2,15.6,.7,1),A('bench',14,16.2,.7,2),A('roundPlanter',17,15.4,.7),A('pergola',20.6,17.4,.2,1).filter(()=>false),T(-.9,4,.2,1),T(-.9,9.6,.2,1.3),T(22,3,.2,1.3),T(22.2,8.4,.2,1),T(22,13.6,.2,1.2),A('lamp',3,19.6,.2),A('lamp',13,19.6,.2),A('flag',21.6,17,.2),
  A('person',8.4,14.2,.7,0,'white',1.78),A('person',9.6,14.4,.7,0,'white',1.7),A('person',7,20.6,.2,0,'white',1.75),A('person',8.1,21,.2,0,'violet',1.2),PPL(14.4,20.4,.2),carC(20,20.6,.2,0,'ink').filter(()=>false),carC(19.4,20.4,.2,0,'white'),RCK(-.8,17,.2));return o}};
/* 9 ---------- FOUNTAIN PLAZA ---------- */
S.plaza={cat:'landscape',title:'Fountain Plaza',mode:'shadow',bg:'#C9B8FF',sun:{az:135,alt:48},cap:'A square that gives people reasons to stop: water, shade, seats, a kiosk and steps to sit on. Remix the paving pattern.',o:()=>{
 const o=[b('Plaza',0,0,0,28,24,.2,'concrete')];for(let i=0;i<7;i++)for(let j=0;j<6;j++)if((i+j)%2===0)o.push(b('Paving',i*4,j*4,.2,4,4,.04,'sand'));
 o.push(b('Lawn',1,1,.24,7,7,.12,'sand',{color:'#DDD0FF'}),b('Lawn',20,16,.24,7,7,.12,'sand',{color:'#DDD0FF'}),c('Fountain ring',9.4,7.4,.24,9.2,.2,'white'),c('Pool',9.8,7.8,.44,8.4,.12,'water'),A('fountain',14,12,.56));
 for(let i=0;i<6;i++){const a=i*60*Math.PI/180;o.push(g('Jet',14+3*Math.cos(a),12+3*Math.sin(a),.6,.35))}
 o.push(G('Seating steps',[b('Step 3',19.6,1,.24,7.4,1.2,1.35,'coral'),b('Step 2',19.6,2.2,.24,7.4,1.2,.9,'coral'),b('Step 1',19.6,3.4,.24,7.4,1.2,.45,'coral')]),A('person',21.4,2.3,1.14,0,'violet',1.5),A('person',24.6,3.5,.69,0,'white',1.55),
  G('Kiosk',[b('Kiosk',2.2,16.4,.24,4,3.6,2.6,'violet'),b('Kiosk roof',1.7,15.9,2.84,5,4.6,.25,'ink'),b('Counter',6.2,17,1.1,.5,2.4,.12,'wood'),b('Opening',6.2,17,1.22,.08,2.4,1.2,'white')]),table(8.6,17.4,.24),table(9.4,20.2,.24),A('umbrella',8.6,18.8,.24),
  A('pergola',14,20.6,.24),A('bench',14,4.4,.24),A('bench',14,19.2,.24,2).filter(()=>false),A('bench',7.2,12,.24,3),A('bench',21.2,10.6,.24,1),A('planter',11,2,.24),A('planter',17,2,.24),A('roundPlanter',19.4,14.8,.24),A('roundPlanter',8.4,8.6,.24),A('timbers',4,22.6,.24),A('slatFence',24,23.4,.24),
  ...[[9,1.2],[19,8],[8.4,14.8],[19.4,22.4]].map(([x,y])=>A('lamp',x,y,.24)),T(2.8,2.8,.36,1.4),T(6,3,.36,1),T(3,6.2,.36,1.1),T(22,18.4,.36,1.3),T(25.4,19.4,.36,1.5),T(22.6,21.6,.36,.9),RCK(5.4,5.8,.36),RCK(24.4,16.8,.36),A('flag',26.4,8,.24),A('flag',26.4,11,.24),A('flag',26.4,14,.24),PPL(12.6,17.6,.24),PPL(18.4,6.4,.24),A('person',10.8,18.6,.24,0,'coral',1.1));return o}};
/* 10 ---------- PAVILION ON STILTS ---------- */
S.pavilion={cat:'concepts',title:'Pavilion on Stilts',mode:'shadow',bg:'#6A3DF5',sun:{az:130,alt:40},cap:'Lift the building and the garden keeps going underneath. Water below, view above, one long stair. Remix the height of the stilts.',o:()=>{
 const o=[b('Shore',-1,-1,0,28.6,20,.4,'sand'),b('Lake',4,2,.4,17,12,.08,'water'),b('Lake edge',3.6,1.6,.4,17.8,.4,.2,'concrete'),b('Lake edge',3.6,14,.4,17.8,.4,.2,'concrete'),b('Lake edge',3.6,2,.4,.4,12,.2,'concrete'),b('Lake edge',21,2,.4,.4,12,.2,'concrete')];
 for(const x of[5.4,10.4,15.4,18.6])for(const y of[3.4,11.4])o.push(c('Stilt',x,y,.4,.4,4,'ink'));
 o.push(b('Floor',4.6,2.6,4.4,15.4,10,.4,'white'),b('Deck',4.8,8.8,4.8,15,3.6,.08,'wood'),b('Glass room',6,3.4,4.8,10,5,3,'glass'),b('Solid core',14,3.4,4.8,4.4,5,3,'coral'),b('Long table',7.4,5,4.8,3.6,1.1,.75,'wood'),c('Stool',7.6,6.4,4.8,.5,.5,'violet'),c('Stool',8.8,6.4,4.8,.5,.5,'violet'),c('Stool',10,6.4,4.8,.5,.5,'violet'),b('Roof',4,2,7.8,16.6,8.4,.4,'ink'),b('Skylight',8,4.4,8.2,4.6,2.4,.35,'glass'),b('Rail',4.8,12.4,4.88,15,.08,.95,'glass'),
  stairs(1.2,12.6-6.2+.0,.4,0,0,0,0,'-y'),G('Long stair',Array.from({length:14},(_,k)=>b('Tread',20+ (13-k)*.42-.0+0,9.4,.4+k*.31+.0,.46,1.9,.14,'wood'))),b('Landing',19.8,9.2,4.55,.4,2.3,.25,'white'),
  A('umbrella',6.4,10.6,4.88),lounger(8.4,9.8,4.88),lounger(9.6,9.8,4.88,'coral'),A('planter',14,11.6,4.88),A('person',12,10.8,4.88,0,'coral',1.75),A('person',17.4,10.4,4.88,0,'white',1.68),
  ...[[7,16.2],[9.4,16.6],[11.8,16.2],[14.2,16.6]].map(([x,y])=>c('Stepping stone',x,y,.4,1.5,.14,'concrete')),b('Boat',12,10.4+2-.6,.5,3.2,1.2,.45,'coral'),b('Boat seat',13.2,11.9,.95,.5,1,.08,'wood'),b('Jetty',16.4,13,.55,1.6,4,.15,'wood'),A('person',17.2,15.6,.7,0,'violet',1.7),A('bench',4.4,17.2,.4),A('timbers',20.4,17.6,.4),RCK(1,3,.4),RCK(1.4,14.6,.4),A('rock',19.2,4,.45,0,'white',.8),T(.8,8,.4,1.3),T(1.6,17.2,.4,.9),T(22,16.4,.4,1.2),A('lamp',10.6,18,.4),A('lamp',22,5,.4),PPL(12.6,17.4,.4),T(25.4,3.4,.4,1.4),T(25.8,15.6,.4,1),wind(27,6.4,3,-3.6,1.4));return o}};
/* 11 ---------- CORNER CAFÉ ---------- */
S.cafe={cat:'buildings',title:'Corner Café and Two Flats',mode:'shadow',bg:'#FF5B3A',sun:{az:132,alt:42},cap:'Small corner, busy street: coffee below, two flats above, a roof garden on top. A good size for a first remix.',o:()=>{
 const o=[b('Pavement',-1,-1,0,20,18,.25,'concrete'),b('Road',-1,17,0,26,5,.1,'ink',{color:'#4A4452'}),b('Side road',19,-1,0,6,18,.1,'ink',{color:'#4A4452'}),
  b('Café',1,1,.25,12,10,3.4,'violet'),b('Café glass',2,11,.7,7.4,.14,2.5,'glass',{opacity:100}),b('Café side glass',13,2.4,.7,.14,5.4,2.5,'glass',{opacity:100}),...door(10,11,.25,1.4,2.6,'coral'),b('Sign',2,11.14,3.1,7.4,.16,.45,'white'),b('Belt',.8,.8,3.65,12.4,10.4,.3,'ink'),
  b('First floor',1,1,3.95,12,10,3,'white'),b('Second floor',1,1,6.95,12,10,3,'white'),b('Belt',.9,.9,6.85,12.2,10.2,.2,'ink'),b('Parapet',.8,.8,9.95,12.4,10.4,.4,'ink'),b('Roof deck',1.2,1.2,10.35,11.6,9.6,.06,'wood')];
 for(let f=0;f<2;f++){const z=4.7+f*3;for(let i=0;i<3;i++)o.push(...winY(2+i*3.7,11,z,2.2,1.7));for(let i=0;i<2;i++)o.push(...winX(13,2.4+i*4,z,2.2,1.7));o.push(b('Balcony',5.4,11,z-.45,3,1.3,.15,'coral'),b('Balcony rail',5.4,12.2,z-.3,3,.08,.85,'glass'),A('roundPlanter',5.9,11.7,z-.3).filter(()=>f===1))}
 const stripe=(x,y,w,l,ax)=>G('Awning',Array.from({length:8},(_,i)=>ax==='x'?b('Stripe',x+i*w/8,y,2.75,w/8,l,.16,i%2?'white':'coral'):b('Stripe',x,y+i*l/8,2.75,w,l/8,.16,i%2?'white':'coral')));
 o.push(stripe(1.8,11.2,7.8,1.7,'x'),stripe(13.2,2.2,1.7,5.8,'y'),table(3,13.8,.25),table(6.4,14.2,.25),table(9.6,13.8,.25),A('umbrella',4.6,15.2,.25),A('umbrella',8.2,15.4,.25),table(16,4,.25),table(16,7,.25),A('planter',14.6,10.4,.25,1),A('roundPlanter',11.8,12.4,.25),
  A('pergola',5,4,10.41),A('planter',10.6,2.4,10.41),A('bench',10.4,6.6,10.41,1),T(2.6,9.4,10.41,.6),A('person',8.6,8.4,10.41,0,'coral',1.7),b('AC unit',11,9.4,10.41,1.2,1,.9,'fins'),
  A('lamp',17.6,15.6,.25),A('lamp',.2,15.8,.25),A('lamp',17.8,1,.25),T(17.4,11.6,.25,1),T(0,13,.25,.8),A('bench',12.6,15.8,.25,2),carC(4,18.6,.1,0,'white'),vanC(13,20.4,.1,0,'coral'),carC(21,6,.1,1,'violet'),...[0,1,2,3,4].map(i=>b('Crossing',19.4+i*1.1,15.2,.1,.6,1.6,.03,'white')),...[0,1,2,3,4].map(i=>b('Lane mark',i*5,19.5,.1,2.2,.16,.03,'white')),PPL(14.6,13.4,.25),A('person',7.8,12.6,.25,0,'white',1.7),A('person',20.8,15.8,.12,0,'coral',1.75));return o}};
/* 12 ---------- SITE ANALYSIS ---------- */
S.site={cat:'concepts',title:'Read the Site First',mode:'shadow',bg:'#FBF9F5',sun:{az:135,alt:42},cap:'Before you design, ask four things: where is the sun, the wind, the noise and the view? One small house, four answers.',o:()=>[
 b('Site',0,0,0,16,13,.3,'sand'),b('Road',0,13,0,16,4,.1,'ink',{color:'#4A4452'}),
 b('House',5,3.6,.3,6,4.6,3,'white'),b('Roof',4.6,3.2,3.3,6.8,5.4,.35,'ink'),b('Glass front',5.6,8.2,.6,4.8,.12,2.3,'glass',{opacity:100}),
 T(1.6,1.8,.3,1.1),T(1.6,4.6,.3,.9),T(1.6,7.4,.3,1.1),A('car',5,15,.1,0,'coral'),
 Object.assign(g('Sun',14.4,-1.4,7.4,2.2,'glass','#FFC43C'),{opacity:100}),arrow(13.8,-.1,7.6,-.6,4.6,{color:'#FFC43C'}),tag(14.4,-1.4,8.9,1.4,-1.4,1.4,'Sun'),
 wind(-1.6,10.6,1.2,4.6,-2.2),tag(-1.6,10.6,1.2,-1.8,1.2,1.2,'Wind'),
 arrow(11,14,.2,-1,-3.4,{st:'dash',color:'#FF5B3A'}),tag(11,14,.2,2.6,1.6,1.4,'Noise'),
 arrow(11.4,5.8,1.6,5,0,{color:'#6A3DF5'}),tag(16.4,5.8,1.6,1.8,-.8,1.4,'View')]};
/* ---------- THE FIRST PROJECTS: the Studio's own starter scenes, kept easy to copy, some with a few extra assets ---------- */
S.villa0={cat:'villas',title:'Coral Wall Villa',mode:'shadow',bg:'#F1ECE3',sun:{az:135,alt:45},cap:'Our first villa. One coral wall, one glass box, one flat roof. A great place to start: remix it and move the wall.',o:()=>[TEMPLATES.villa(),A('planter',2.6,6.95,.5)]};
S.court0={cat:'villas',title:'House Around a Pool',mode:'shadow',bg:'#C9B8FF',sun:{az:135,alt:45},cap:'Three wings, one pool in the middle. That is the whole idea. Remix it and try your own colours.',o:()=>[TEMPLATES.court(),A('bench',4.75,4.9,.5)]};
S.tower0={cat:'buildings',title:'Little Glass Tower',mode:'shadow',bg:'#FBF9F5',sun:{az:135,alt:45},cap:'Plinth, podium, tower, crown. Four boxes make a tower. How tall is yours?',o:()=>[TEMPLATES.tower()]};
S.pavilion0={cat:'concepts',title:'Glass Room Under a Roof',mode:'shadow',bg:'#E3D3BB',sun:{az:135,alt:45},cap:'Four columns, one big roof and a glass room below it. Easy to copy, hard to stop.',o:()=>[TEMPLATES.pavilion(),A('roundPlanter',2,7.2,.4),b('Rug',4.6,3.4,.41,3.4,2.2,.05,'violet')]};
S.steps0={cat:'buildings',title:'Three Terraces',mode:'shadow',bg:'#FBF9F5',sun:{az:135,alt:45},cap:'Three boxes, each one shorter than the last, and every roof becomes a terrace.',o:()=>[TEMPLATES.steps(),PPL(8.4,5.6,4.5)]};
S.stack0={cat:'buildings',title:'Crane Day',mode:'shadow',bg:'#FF5B3A',sun:{az:135,alt:45},cap:'Three coloured boxes and a crane. Add the next floor yourself.',o:()=>[TEMPLATES.stack(),A('timbers',10.9,8.2,.5,1)]};
S.plaza0={cat:'landscape',title:'Small Fountain Square',mode:'shadow',bg:'#C9B8FF',sun:{az:135,alt:45},cap:'A fountain, a few benches and some light. Made almost only with ready assets.',o:()=>[TEMPLATES.plaza()]};
S.compound0={cat:'villas',title:'Three Little Villas',mode:'shadow',bg:'#F1ECE3',sun:{az:135,alt:45},cap:'One simple house, copied three times. Only the wall changes colour. Copy and paste is a design tool.',o:()=>[TEMPLATES.compound()]};
/* ---------- OBJECTS: not architecture ---------- */
const cc=(n,x,y,z,d,h,m,x2)=>c(n,x-d/2,y-d/2,z,d,h,m,x2),Y='#FFC43C',LI='#C9B8FF';
S.rocket={cat:'objects',title:'Rocket Launch',mode:'shadow',bg:'#6A3DF5',sun:{az:135,alt:48},cap:'Cylinders, four fins, a cone and some round smoke. Not everything in the Studio has to be a building.',o:()=>[
 cc('Launch pad',0,0,0,7.4,.4,'concrete'),...row(8,i=>{const a=(i*45+10)*Math.PI/180;return g('Smoke',2.1*Math.cos(a),2.1*Math.sin(a),.3,1.5+(i%3)*.45)}),cc('Flame',0,0,1.3,1.5,1.2,'coral',{color:Y}),cc('Engine',0,0,2.4,2.2,.5,'ink'),b('Fin',-2.2,-.2,2.4,4.4,.4,2,'coral'),b('Fin',-.2,-2.2,2.4,.4,4.4,2,'coral'),cc('Body',0,0,2.9,2.8,5.4,'white'),cc('Belt',0,0,6.9,2.9,.4,'violet',{color:LI}),
 {id:nid(),type:'canopy',x:-1.4,y:-1.4,z:8.3,w:2.8,l:2.8,h:2.6,mat:'coral',color:'#FF5B3A',name:'Nose'},g('Window',.95,.95,5,1,'ink'),b('Tower',-4.6,-1,0,.9,.9,8.2,'ink'),b('Tower arm',-3.7,-.75,6.4,2.4,.4,.35,'ink'),A('person',3.9,4.6,0,0,'coral',1.7),A('person',5.1,3.6,0,0,'white',1.7),tag(1.4,.6,7.1,3.6,-1.4,1.2,'3, 2, 1...','#FBF9F5')]};
S.robot={cat:'objects',title:'Little Robot',mode:'shadow',bg:'#FF5B3A',sun:{az:135,alt:48},cap:'{n} pieces, almost all of them boxes. Remix it: new colours, longer arms, another face.',o:()=>[
 b('Base',-3.5,-3.5,0,7,7,.3,'sand'),b('Foot',-1.6,-.6,.3,.9,1.3,.5,'ink'),b('Foot',.7,-.6,.3,.9,1.3,.5,'ink'),b('Leg',-1.4,-.3,.8,.5,.6,.8,'concrete'),b('Leg',.9,-.3,.8,.5,.6,.8,'concrete'),b('Body',-1.7,-1,1.6,3.4,2,2.6,'violet'),b('Panel',-1.1,1,2.2,2.2,.1,1.3,'white'),b('Button',-.8,1.1,2.9,.45,.1,.35,'coral'),b('Button',-.1,1.1,2.9,.45,.1,.35,'coral',{color:Y}),b('Speaker',-.8,1.1,2.4,1.5,.1,.2,'ink'),
 b('Arm',-2.3,-.4,2.4,.6,.8,1.6,'white'),b('Arm',1.7,-.4,2.4,.6,.8,1.6,'white'),b('Hand',-2.3,.4,2.4,.6,1.3,.5,'white'),b('Neck',-.3,-.3,4.2,.6,.6,.3,'ink'),b('Head',-1.4,-.9,4.5,2.8,1.8,1.8,'white'),b('Screen',-1.05,.9,4.95,2.1,.1,.95,'ink'),b('Eye',-.7,1,5.25,.4,.08,.4,'glass',{opacity:100}),b('Eye',.3,1,5.25,.4,.08,.4,'glass',{opacity:100}),cc('Antenna',0,0,6.3,.16,.8,'ink'),g('Antenna ball',0,0,7,.55,'coral',Y),T(2.6,-2.6,.3,.5)]};
S.computer={cat:'objects',title:'Old-School Computer',mode:'shadow',bg:'#E3D3BB',sun:{az:135,alt:48},cap:'One big box, one screen and a lot of small keys. Make one key, then copy and paste the rest.',o:()=>[
 b('Desk',-1,-1,0,10,8,.3,'wood'),b('Case',1,0,.3,6,3.6,1,'white'),b('Disk slot',5,3.6,.6,1.4,.08,.18,'ink'),b('Monitor',1.4,.2,1.3,5.2,3.2,4,'white'),b('Screen frame',1.9,3.4,1.9,4.2,.12,3,'ink'),b('Screen',2.15,3.52,2.15,3.7,.06,2.5,'violet'),b('Line 1',2.5,3.58,4,1.8,.05,.22,'white'),b('Line 2',2.5,3.58,3.5,2.6,.05,.22,'coral'),b('Line 3',2.5,3.58,3,1.2,.05,.22,'white',{color:Y}),b('Keyboard',1.2,4.4,.3,4.8,1.9,.3,'white'),
 G('Keys',row(3,j=>row(8,i=>b('Key',1.45+i*.55,4.6+j*.55,.6,.42,.42,.14,'white',{color:(i+j)%7===3?'#FF5B3A':(i*j)%5===4?'#6A3DF5':'#E9E1FF'})))),b('Mouse',6.9,4.8,.3,.9,1.3,.35,'white'),cc('Mug',8,1,.3,1,1.1,'coral'),cc('Coffee',8,1,1.4,.8,.03,'wood',{color:'#8B5E3C'}),tag(6.6,1.6,4.9,2.6,-1,1.5,'Hello, 1985')]};
S.camera={cat:'objects',title:'Instant Camera',mode:'shadow',bg:'#C9B8FF',sun:{az:135,alt:48},cap:'Boxes on boxes, one round lens and a photo sliding out. What would you put on the photo?',o:()=>[
 b('Table',-.8,-.8,0,8.6,8,.3,'sand'),b('Lower body',0,0,.3,7,3.6,1.7,'white'),b('Upper body',.2,0,2,6.6,2.8,2.7,'white'),b('Stripe',.2,2.8,2.1,6.6,.1,.22,'coral'),b('Stripe',.2,2.8,2.32,6.6,.1,.22,'coral',{color:Y}),b('Stripe',.2,2.8,2.54,6.6,.1,.22,'violet'),
 b('Lens block',2.2,2.8,2.1,2.6,.5,2.1,'ink'),b('Lens ring',2.45,3.3,2.3,2.1,.45,1.7,'concrete'),b('Lens',2.75,3.75,2.6,1.5,.12,1.1,'violet'),b('Lens light',2.95,3.87,3.25,.45,.05,.28,'white'),b('Flash',.55,2.8,3.4,1.3,.14,.85,'glass',{opacity:100}),b('Viewfinder',5.35,2.8,3.4,1.05,.14,.85,'ink'),cc('Button',5.8,1.2,4.7,.9,.25,'coral'),
 b('Photo slot',1.4,3.6,.62,4.2,.06,.3,'ink'),b('Photo',1.7,3.6,.7,3.6,2.9,.08,'white'),b('Picture',2,3.72,.78,3,2.1,.04,'violet'),b('Tiny house',2.9,4.3,.82,1.1,.9,.5,'coral'),b('Tiny roof',2.8,4.2,1.32,1.3,1.1,.12,'ink'),T(4.45,5.1,.82,.28),arrow(6.2,3.9,.35,0,2.6,{color:'#6A3DF5'})]};
S.chess={cat:'objects',title:'Game of Chess',mode:'shadow',bg:'#6A3DF5',sun:{az:135,alt:50},cap:'Coral moved first. Every piece is made of cylinders, balls and boxes. Remix it and play your move.',o:()=>{
 const W='#FBF9F5',C='#FF5B3A',o=[b('Board',-.5,-.5,0,9,9,.5,'ink')],P=(n,x,y,q,h,top)=>G(n,[cc('Foot',x,y,.62,.7,.22,'white',{color:q}),cc('Body',x,y,.84,.4,h,'white',{color:q}),top(.84+h)]);
 for(let i=0;i<8;i++)for(let j=0;j<8;j++)o.push(b('Square',i,j,.5,1,1,.12,'white',(i+j)%2?{color:'#4A4452'}:{}));
 const kind=(k,x,y,q)=>k==='p'?P('Pawn',x,y,q,.45,z=>[g('Top',x,y,z-.05,.42,'white',q)]):k==='r'?P('Rook',x,y,q,.65,z=>[b('Top',x-.3,y-.3,z,.6,.6,.35,'white',{color:q})]):k==='n'?P('Knight',x,y,q,.6,z=>[b('Head',x-.17,y-.3,z,.34,.45,.6,'white',{color:q}),b('Nose',x-.17,y+.15,z+.22,.34,.24,.3,'white',{color:q})]):k==='b'?P('Bishop',x,y,q,.85,z=>[{id:nid(),type:'canopy',x:x-.27,y:y-.27,z,w:.54,l:.54,h:.6,mat:'white',color:q,name:'Top'}]):k==='q'?P('Queen',x,y,q,1.15,z=>[cc('Crown',x,y,z,.62,.22,'white',{color:q}),g('Ball',x,y,z+.2,.3,'white',Y)]):P('King',x,y,q,1.3,z=>[cc('Crown',x,y,z,.62,.22,'white',{color:q}),b('Cross',x-.06,y-.06,z+.22,.12,.12,.5,'white',{color:Y}),b('Cross',x-.2,y-.06,z+.42,.4,.12,.12,'white',{color:Y})]);
 ['r','n','b','q','k','b','n','r'].forEach((k,i)=>{o.push(kind(k,i+.5,.5,W),kind(k,i+.5,7.5,C))});
 for(let i=0;i<8;i++)o.push(kind('p',i+.5,i===3?3.5:1.5,W),kind('p',i+.5,i===4?4.5:6.5,C));
 o.push(arrow(4.5,6.2,.66,0,-1.2,{color:Y}));return o}};
const build=k=>S[k].o().flat(9).filter(o=>o&&isFinite(o.x)&&!(o.type==='box'&&(o.w<=0||o.l<=0)));
return{S,keys:['robot','villa','court0','computer','mosque','pavilion0','rocket','stack0','apt','camera','compound0','site','chess','cafe','steps0','plaza0','pavilion','tower0'],build}})();
