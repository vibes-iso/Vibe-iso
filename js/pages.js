/* ================= DATA / STATE ================= */
const store={get(k,d){try{const v=localStorage.getItem('viso:'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('viso:'+k,JSON.stringify(v))}catch(e){}}};
const SEED=[
 {id:'p1',cat:'villas',scene:'court',bg:'#C9B8FF',title:'Courtyard House — Jeddah',author:'@lina.arch',init:'L',av:'#C9B8FF',mode:'shadow',v:{today:212,month:1840,year:6200},when:'2h',comments:[['@omar.studio','The light on the court is perfect. Which sun time?'],['@yara.design','Can you share the block sizes?']]},
 {id:'p2',cat:'villas',scene:'villa',bg:'#F1ECE3',title:'Wall + Glass Villa',author:'@vibe_studio1',init:'V',av:'#6A3DF5',mode:'shadow',v:{today:180,month:2410,year:9100},when:'5h',comments:[['@yara.design','Using this for my jury next week']]},
 {id:'p3',cat:'buildings',scene:'tower',bg:'#FBF9F5',title:'Glass Tower on a Podium',author:'@omar.studio',init:'O',av:'#E3D3BB',mode:'simple',v:{today:96,month:1210,year:3900},when:'1d',comments:[['@k.hassan','Podium fins look clean']]},
 {id:'p4',cat:'villas',scene:'villa',bg:'#E3D3BB',title:'Villa — wireframe study',author:'@yara.design',init:'Y',av:'#FF5B3A',mode:'wire',v:{today:64,month:980,year:2300},when:'1d',comments:[]},
 {id:'p5',cat:'concepts',scene:'pavilion',bg:'#15131A',title:'Pavilion on Stilts',author:'@k.hassan',init:'K',av:'#FF5B3A',mode:'shadow',v:{today:51,month:1530,year:7400},when:'3d',comments:[['@noor.makes','Try the evening sun on this']]},
 {id:'p6',cat:'buildings',scene:'steps',bg:'#FBF9F5',title:'Stepped Terraces',author:'@noor.makes',init:'N',av:'#C9B8FF',mode:'shadow',v:{today:40,month:760,year:5100},when:'4d',comments:[]},
 {id:'p8',cat:'landscape',scene:'plaza',bg:'#C9B8FF',title:'Fountain Plaza',author:'@noor.makes',init:'N',av:'#C9B8FF',mode:'shadow',v:{today:150,month:1320,year:2800},when:'7h',comments:[['@lina.arch','Lamps on the corners are a nice touch']]},
 {id:'p9',cat:'villas',scene:'compound',bg:'#F1ECE3',title:'Three-Villa Compound',author:'@vibe_studio1',init:'V',av:'#6A3DF5',mode:'shadow',v:{today:120,month:1650,year:4300},when:'9h',comments:[['@omar.studio','Each house a different wall colour — love it']]},
 {id:'p7',cat:'buildings',scene:'stack',bg:'#E3D3BB',title:'Under Construction',author:'@sami.iso',init:'S',av:'#FBF9F5',mode:'shadow',v:{today:33,month:690,year:1900},when:'6d',comments:[]}];
SEED.forEach(p=>p.objs=TEMPLATES[p.scene]());
const FILTER_ICON='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h18l-7 8.5V20l-4-2v-4.5z"/></svg>';
const CATS=[['villas','Villas'],['buildings','Buildings'],['landscape','Landscape'],['interior','Interior'],['concepts','Concepts'],['objects','Objects']],catName=k=>(CATS.find(c=>c[0]===k)||[,'Concepts'])[1];
const SITE_URL='https://claude.ai/artifact/T3GamFuaxHFRzNEFkKoCT9';
const canRemix=p=>p.allowRemix!==false||(S.user&&p.author===S.user.handle);
const saveMine=L=>store.set('mine',L.map(p=>{const q={...p};q.sc=q.sc||SCN.pack(q.objs||[]);delete q.objs;return q}));
const S={feedReady:false,route:'home',tab:'popular',range:'month',cat:'all',q:'',voted:store.get('voted',{}),followed:store.get('followed',{'@vibe_studio1':true,'@yara.design':true}),remote:[],mine:store.get('mine',[]).map(p=>{if(p.sc&&!p.objs)p.objs=SCN.unpack(p.sc);return p}),extraComments:store.get('cm',{})};
const nObj=sc=>{if(!sc)return 0;try{return SCN.pack(sc).o.filter(o=>o.t!=='l').length}catch(e){return sc.filter(o=>o.type!=='label').length}};
const SEEDS=()=>CLOUD.on?[]:SEED;
const loadingFeed=()=>CLOUD.on&&!S.feedReady;
const SKCUBE='<svg width="96" height="96" viewBox="0 0 100 100" fill="none" stroke="#15131A" stroke-width="3" stroke-linejoin="round" aria-hidden="true"><path d="M50 10L88 30V70L50 90L12 70V30Z"/><path d="M12 30L50 50L88 30M50 50V90"/></svg>';
const skCard=()=>`<article class="card skc" aria-hidden="true"><div class="who"><span class="sk" style="width:36px;height:36px;border-radius:50%;flex:none"></span><div style="flex:1"><div class="sk" style="width:55%;height:12px"></div><div class="sk" style="width:35%;height:10px;margin-top:7px"></div></div><span class="sk" style="width:72px;height:34px;border-radius:999px"></span></div><div class="sk skimg">${SKCUBE}</div><div class="pmeta"><div class="sk" style="width:70%;height:18px"></div><div style="display:flex;gap:8px;margin-top:14px"><span class="sk" style="width:58px;height:34px;border-radius:999px"></span><span class="sk" style="width:58px;height:34px;border-radius:999px"></span><span style="flex:1"></span><span class="sk" style="width:80px;height:34px;border-radius:999px"></span></div></div></article>`;
const skCards=n=>`<div class="fgrid" aria-busy="true" aria-label="Loading projects">${Array.from({length:n},skCard).join('')}</div>`;
const skRow=(w=60)=>`<div style="display:flex;gap:12px;align-items:center;padding:8px 4px" aria-hidden="true"><span class="sk" style="width:36px;height:36px;border-radius:50%;flex:none"></span><div style="flex:1"><div class="sk" style="width:${w}%;height:12px"></div><div class="sk" style="width:${Math.max(25,w-25)}%;height:10px;margin-top:7px"></div></div></div>`;
const skRows=n=>Array.from({length:n},(_,i)=>skRow(70-((i*13)%35))).join('');
