/* ================= CLOUD (Supabase): real accounts, projects, feed ================= */
// Public values only. The secret service_role key never goes in the site.
const SB_URL='https://diqktecyhdbsliakxfvg.supabase.co',SB_KEY='sb_publishable_v4s9balnEAB_OcXELFoBtA_RrpvgHOy';
const CLOUD=(()=>{
 const want=(location.protocol==='https:'&&!/(^|\.)claude\.ai$|claudeusercontent|anthropic/.test(location.hostname))||/[?&]cloud=1/.test(location.search);
 const sb=want&&window.supabase&&window.supabase.createClient?window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'pkce'}}):null;
 const on=!!sb;let uid=null,likes=new Set(),likeBusy=new Set(),follows=new Set(),handleToId={},ready=null,draftT=0,profT=0;
 const err=(e,fallback)=>{const m=(e&&(e.message||e.error_description))||fallback||'Something went wrong';console.warn('[cloud]',e);return m};
 const ago=t=>{const s=(Date.now()-new Date(t))/1000;return s<60?'now':s<3600?Math.floor(s/60)+'m':s<86400?Math.floor(s/3600)+'h':Math.floor(s/86400)+'d'};
 const hue=s=>['#C9B8FF','#FF5B3A','#E3D3BB','#6A3DF5','#FBF9F5'][[...s].reduce((a,c)=>a+c.charCodeAt(0),0)%5];
 async function loadUser(){const {data:{session}}=await sb.auth.getSession();if(!session){uid=null;S.user=null;store.set('user',null);store.set('pro',false);return null}
  uid=session.user.id;const [pr,pv,en]=await Promise.all([sb.from('profiles').select('*').eq('id',uid).single(),sb.from('profile_private').select('*').eq('id',uid).maybeSingle(),sb.from('entitlements').select('*').eq('user_id',uid).maybeSingle()]);
  if(pr.error){err(pr.error);return null}const p=pr.data,v=pv.data||{},e=en.data||{},prov=(session.user.app_metadata||{}).provider;
  const pro=!!(e.pro_until&&new Date(e.pro_until)>new Date());store.set('pro',pro);store.set('proUntil',pro?String(e.pro_until).slice(0,10):'');if(pro)store.set('proSince',(p.created_at||'').slice(0,10));store.set('creditsBought',e.hd_bought||0);store.set('credits',e.hd_credits||0);store.set('trial3d',!!e.model_trial_at);
  const old=store.get('user',null)||{};
  S.user={id:uid,handle:'@'+p.username,email:session.user.email||'',via:prov==='google'?'google':'email',since:(p.created_at||'').slice(0,10),bio:p.bio||'',photo:p.avatar_url||'',pro,
   badgeMode:p.badge_mode,badgePick:p.badge_pick||[],badges:p.badges||{},phone:v.phone||'',offers:{wa:!!v.offers_wa,email:!!v.offers_email,at:(v.offers_at||'').slice(0,10)},
   privacy:{public:true,popular:p.in_popular,remix:p.remix_default,phone:false},isoAv:old.isoAv,display:p.display_name||''};
  store.set('user',S.user);
  const [lk,fl]=await Promise.all([sb.from('likes').select('post_id').eq('user_id',uid),sb.from('follows').select('following_id').eq('follower_id',uid)]);
  likes=new Set((lk.data||[]).map(r=>r.post_id));follows=new Set((fl.data||[]).map(r=>r.following_id));for(const p of S.remote)S.voted[p.id]=likes.has(p.id);return S.user}
 // ---------- feed ----------
 const FEEDCOLS='id,user_id,title,caption,category,mode,bg,allow_remix,remix_of,like_count,comment_count,remix_count,created_at,revision_id,username,avatar_url',PAGE=12;let feedBusy=false,byUser=new Set();
 // the feed loads 12 posts at a time; more load as the reader scrolls (loadMore)
 async function loadFeed(){const {data,error}=await sb.from('feed').select(FEEDCOLS).order('created_at',{ascending:false}).limit(PAGE);
  if(error){S.feedReady=true;toast('Could not load the feed — check your connection');err(error);return}
  byUser=new Set();S.remote=await rows2posts(data);S.feedMore=data.length===PAGE;S.feedLast=data.length?data[data.length-1].created_at:null;S.feedReady=true;const sl=document.getElementById('slowBar');if(sl)sl.remove()}
 async function loadMore(){if(feedBusy||!S.feedMore||!S.feedLast)return false;feedBusy=true;
  try{const {data,error}=await sb.from('feed').select(FEEDCOLS).order('created_at',{ascending:false}).lt('created_at',S.feedLast).limit(PAGE);
   if(error){S.feedMore=false;err(error);return false}merge(await rows2posts(data));S.feedMore=data.length===PAGE;if(data.length)S.feedLast=data[data.length-1].created_at;return true}finally{feedBusy=false}}
 // all public posts of one person (profile and account pages), added to what is already loaded
 async function postsOf(id){if(!id||byUser.has(id))return false;byUser.add(id);const {data,error}=await sb.from('feed').select(FEEDCOLS).eq('user_id',id).order('created_at',{ascending:false}).limit(60);if(error||!data){byUser.delete(id);return false}return merge(await rows2posts(data))>0}
 function merge(add){const have=new Set(S.remote.map(p=>p.id));let n=0;for(const p of add)if(!have.has(p.id)){S.remote.push(p);n++}if(n)S.remote.sort((a,b)=>b.t-a.t);return n}
 async function rows2posts(data){const ids=[...new Set(data.map(r=>r.revision_id))];const rv=ids.length?await sb.from('revisions').select('id,scene').in('id',ids):{data:[]};const sc={};(rv.data||[]).forEach(r=>sc[r.id]=r.scene);

  const day=864e5,now=Date.now();
  const out=data.filter(r=>sc[r.revision_id]).map(r=>{handleToId['@'+r.username]=r.user_id;const age=now-new Date(r.created_at),n=r.like_count;return{id:r.id,db:true,t:+new Date(r.created_at),uid:r.user_id,title:r.title,caption:r.caption||'',cat:r.category,allowRemix:r.allow_remix,remixOf:r.remix_of,
   author:'@'+r.username,init:r.username[0].toUpperCase(),av:hue(r.username),photo:r.avatar_url||'',mode:r.mode,bg:r.bg,sun:(sc[r.revision_id]||{}).sun,objs:SCN.unpack(sc[r.revision_id]),
   v:{today:age<day?n:0,month:age<30*day?n:0,year:age<365*day?n:0},likes:n,commentCount:r.comment_count,when:ago(r.created_at),comments:[]}});
  for(const p of out)S.voted[p.id]=likes.has(p.id);for(const [h,id] of Object.entries(handleToId))S.followed[h]=follows.has(id);return out}
 async function toggleLike(p){if(!uid){requireAccount('Log in to vote.',()=>toggleLike(p));return}if(likeBusy.has(p.id))return;likeBusy.add(p.id);const had=likes.has(p.id)||!!S.voted[p.id];
  try{const q=had?sb.from('likes').delete().eq('user_id',uid).eq('post_id',p.id):sb.from('likes').insert({post_id:p.id});const {error}=await q;
  if(error&&error.code==='23505'){likes.add(p.id);S.voted[p.id]=true;rerender();return}if(error){toast(err(error));return}
  had?likes.delete(p.id):likes.add(p.id);S.voted[p.id]=!had;const d=had?-1:1;for(const k in p.v)if(p.v[k]||!had)p.v[k]=Math.max(0,p.v[k]+d);p.likes=Math.max(0,(p.likes||0)+d);rerender()}finally{likeBusy.delete(p.id)}}
 async function toggleFollow(h){const id=handleToId[h];if(!id)return false;if(!uid){requireAccount('Log in to follow people.',()=>toggleFollow(h));return true}if(id===uid){toast('That\u2019s you');return true}
  const had=follows.has(id),{error}=had?await sb.from('follows').delete().eq('follower_id',uid).eq('following_id',id):await sb.from('follows').insert({following_id:id});
  if(error){toast(err(error));return true}had?follows.delete(id):follows.add(id);S.followed[h]=!had;rerender();return true}
 async function loadComments(p){const {data,error}=await sb.from('comments').select('id,body,created_at,user_id,profiles(username)').eq('post_id',p.id).order('created_at').limit(200);if(error){err(error);return}
  p.comments=data.map(c=>['@'+((c.profiles&&c.profiles.username)||'user'),c.body])}
 async function comment(p,body){if(!uid){requireAccount('Log in to comment.',()=>{});return false}const {error}=await sb.from('comments').insert({post_id:p.id,body});if(error){toast(err(error));return false}
  p.comments.push([S.user.handle,body]);p.commentCount=(p.commentCount||0)+1;return true}
 // ---------- projects & publishing ----------
 async function ensureProject(){if(!ST.projectId)ST.projectId=store.get('projectId',null);if(ST.projectId)return ST.projectId;const {data,error}=await sb.from('projects').insert({title:(ST.title||'Untitled').slice(0,60),scene:SCN.pack(ST.scene)}).select('id').single();
  if(error){err(error);return null}ST.projectId=data.id;store.set('projectId',data.id);return data.id}
 function saveDraft(){if(!uid)return;clearTimeout(draftT);draftT=setTimeout(async()=>{const id=await ensureProject();if(!id)return;
  const {error}=await sb.from('projects').update({title:(ST.title||'Untitled').slice(0,60),scene:SCN.pack(ST.scene)}).eq('id',id);if(error){if(error.code==='PGRST116'){ST.projectId=null;store.set('projectId',null)}err(error)}},2500)}
 async function publish(o){const id=await ensureProject();if(!id)throw new Error('Could not save the project');const scene=Object.assign(SCN.pack(ST.scene.filter(o=>!o.phid)),{sun:o.sun});
  await sb.from('projects').update({title:o.title,scene}).eq('id',id);
  const rv=await sb.from('revisions').insert({project_id:id,scene,n_objects:nObj(ST.scene)}).select('id').single();if(rv.error)throw rv.error;
  const ps=await sb.from('posts').insert({project_id:id,revision_id:rv.data.id,title:o.title,caption:o.caption||null,category:o.cat,mode:o.mode,bg:/^#[0-9a-f]{6}$/i.test(o.bg||'')?o.bg:'#F1ECE3',allow_remix:o.allowRemix,remix_of:o.remixOf&&/^[0-9a-f-]{36}$/.test(o.remixOf)?o.remixOf:null}).select('id').single();
  if(ps.error)throw ps.error;await loadFeed();return ps.data.id}
 async function remix(p){if(!uid){requireAccount('Log in to remix projects.',()=>remix(p));return}const {data,error}=await sb.rpc('remix_post',{p_post:p.id});if(error){toast(err(error));return}
  const pr=await sb.from('projects').select('id,title,scene').eq('id',data).single();if(pr.error){toast(err(pr.error));return}
  if(ST.scene&&ST.scene.length>1)store.set('sceneBackup',SCN.pack(ST.scene));ST.projectId=pr.data.id;store.set('projectId',pr.data.id);ST.scene=SCN.unpack(pr.data.scene);ST.title=pr.data.title;ST.remixOf=p.id;ST.view=null;
  closeModal();location.hash='studio';toast('Remix saved to your projects')}
 async function deletePost(p){const {error}=await sb.from('posts').delete().eq('id',p.id);if(error){toast(err(error));return}await loadFeed();rerender();toast('Post deleted')}
 // ---------- profile ----------
 const dataURLtoBlob=u=>{const [h,b]=u.split(','),bin=atob(b),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return new Blob([a],{type:(h.match(/data:([^;]+)/)||[,'image/jpeg'])[1]})};
 function syncProfile(u){if(!uid)return;clearTimeout(profT);profT=setTimeout(async()=>{
  if(u.photo&&u.photo.startsWith('data:')){const blob=dataURLtoBlob(u.photo),ext=blob.type==='image/png'?'png':blob.type==='image/webp'?'webp':'jpg',path=uid+'/avatar-'+Date.now()+'.'+ext;
   const up=await sb.storage.from('avatars').upload(path,blob,{contentType:blob.type,cacheControl:'31536000'});if(up.error)toast('Photo upload failed: '+err(up.error));else{u.photo=sb.storage.from('avatars').getPublicUrl(path).data.publicUrl;store.set('user',u)}}
  const P=u.privacy||{},O=u.offers||{},name=u.handle.slice(1).toLowerCase();
  const a=await sb.from('profiles').update({username:name,bio:u.bio||null,avatar_url:u.photo&&!u.photo.startsWith('data:')?u.photo:null,badge_mode:u.badgeMode==='pick'?'pick':'auto',badge_pick:(u.badgePick||[]).slice(0,3),remix_default:P.remix!==false,in_popular:P.popular!==false}).eq('id',uid);
  if(a.error){toast(a.error.code==='23505'?'That username is taken':err(a.error));const back=await loadUser();if(back){paintUser();rerender()}return}
  const b=await sb.from('profile_private').update({phone:u.phone||null,offers_wa:!!O.wa&&!!u.phone,offers_email:!!O.email,offers_at:O.at?new Date().toISOString():null}).eq('id',uid);if(b.error)toast(err(b.error));
  await loadFeed();rerender()},700)}
 async function deleteAccount(){const {error}=await sb.rpc('delete_my_account');if(error){toast(err(error));return false}await sb.auth.signOut();uid=null;return true}
 // ---------- auth ----------
 async function signUp(email,password,username,phone,wa,em){const {data,error}=await sb.auth.signUp({email,password,options:{data:{username},emailRedirectTo:location.origin+location.pathname}});if(error)throw error;
  if(!data.session)return 'confirm';await loadUser();if(phone)S.user.phone=phone;S.user.offers={wa:!!(wa&&phone),email:em!==false,at:new Date().toISOString().slice(0,10)};syncProfile(S.user);return 'ok'}
 async function signIn(email,password){const {error}=await sb.auth.signInWithPassword({email,password});if(error)throw error;await loadUser();await loadFeed();return 'ok'}
 async function google(){store.set('oauthHi',Date.now());const {error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname+location.hash}});if(error)throw error}
 async function resetPassword(email){const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});if(error)throw error}
 async function updatePassword(pw){const {error}=await sb.auth.updateUser({password:pw});if(error)throw error}
 async function signOut(){await sb.auth.signOut();uid=null;likes=new Set();follows=new Set();S.user=null;store.set('user',null);store.set('pro',false);store.set('projectId',null)}
 // refresh the page, but never close a snapshot or a login someone has open
 const calm=()=>{if(document.querySelector('#modal.open [data-kind],#modal.open #auF'))return;rerender()};
 function init(){if(!on)return Promise.resolve();S.followed={};
  sb.auth.onAuthStateChange((ev,ses)=>{const nu=ses&&ses.user?ses.user.id:null;if(ev==='PASSWORD_RECOVERY')setTimeout(()=>newPasswordSheet(),300);else if(ev==='SIGNED_OUT'||(ev==='SIGNED_IN'&&nu!==uid))setTimeout(async()=>{if(ev==='SIGNED_IN'){const hi=store.get('oauthHi',0);if(hi&&Date.now()-hi<6e5){store.set('oauthHi',0);SFX.welcome()}}await loadUser();await loadFeed();paintUser();calm();RESUME.back()},0)});
  ready=(async()=>{try{await loadUser()}catch(e){err(e)}try{await loadFeed()}catch(e){err(e)}paintUser();calm();RESUME.back()})();return ready}
 async function contact(o){const {error}=await sb.from('contact_messages').insert({name:o.name.slice(0,80),email:o.email.slice(0,160),phone:(o.phone||'').slice(0,30)||null,topic:o.topic,message:o.message.slice(0,4000)});if(error)throw error}
 async function profile(handle){const name=String(handle).replace(/^@/,'');const {data,error}=await sb.from('profiles').select('id,username,display_name,avatar_url,bio,badge_mode,badge_pick,badges,created_at').eq('username',name).maybeSingle();if(error||!data)return null;handleToId['@'+data.username]=data.id;const c=await counts(data.id);return {...data,followers:c.followers,following:c.following}}
 async function counts(id){const {data,error}=await sb.rpc('follow_counts',{p_user:id});return (!error&&data&&data[0])||{followers:0,following:0}}
 async function followingOf(id){const {data,error}=await sb.rpc('following_list',{p_user:id});return error?[]:data||[]}
 async function myFollowers(){if(!uid)return [];const {data,error}=await sb.rpc('my_followers');return error?[]:data||[]}
 return{on,db:sb,init,contact,profile,counts,followingOf,myFollowers,myId:()=>uid,toggleLike,toggleFollow,loadComments,comment,saveDraft,publish,remix,deletePost,syncProfile,deleteAccount,signUp,signIn,google,resetPassword,updatePassword,signOut,loadFeed,loadMore,postsOf,get uid(){return uid}}})();
function newPasswordSheet(){$('#mbox').innerHTML=`<div class="l" style="justify-content:center;background:var(--violet);color:var(--white)"><div class="lbl">VIBE ISO</div><h2 style="font-size:46px;letter-spacing:-2px">NEW<br><span style="color:var(--lilac)">PASSWORD.</span></h2></div>
 <form class="r" id="npF" style="gap:12px"><b style="font-size:20px">Choose a new password</b><label class="cf">NEW PASSWORD<input class="field" id="np1" type="password" minlength="8" autocomplete="new-password" required></label><label class="cf">REPEAT<input class="field" id="np2" type="password" autocomplete="new-password" required></label><button class="btn pri" style="min-height:52px">Save password</button></form>`;
 $('#modal').classList.add('open');$('#npF').onsubmit=async e=>{e.preventDefault();if($('#np1').value.length<8){toast('At least 8 characters');return}if($('#np1').value!==$('#np2').value){toast('The passwords don\u2019t match');return}
  try{await CLOUD.updatePassword($('#np1').value);closeModal();toast('Password changed')}catch(x){toast(x.message||'Could not change the password')}}}
function cloudAuthSheet(msg,cb,mode='signup',why=''){const G=`<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.8 6.1C12.3 13.6 17.6 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.4 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.3.8-4.7l-7.8-6.1C1 16.5 0 20.1 0 24s1 7.5 2.6 10.8z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.4 0-11.7-4.1-13.6-9.8l-7.8 6.1C6.6 42.6 14.6 48 24 48z"/></svg>`;
 const up=mode==='signup',fg=mode==='forgot';
 $('#mbox').innerHTML=`<div class="l" style="justify-content:center;background:var(--violet);color:var(--white)"><div class="lbl">VIBE ISO</div><h2 style="font-size:52px;letter-spacing:-2px">${why==='snap'?'YOUR WORK<br><span style="color:var(--lilac)">IS SAFE.</span>':'JOIN THE<br><span style="color:var(--lilac)">FEED.</span>'}</h2><p style="max-width:380px">${why==='snap'?'Your design is saved. Log in or create a free account, and you carry on exactly where you stopped.':'A free account lets you take snapshots, publish, vote, comment, follow and keep your projects in the cloud.'}</p></div>
 <div class="r" style="gap:12px"><div style="display:flex"><b style="font-size:20px">${esc(fg?'Reset your password':msg)}</b><button class="ico x" data-close aria-label="Close"><svg width="16" height="16" viewBox="0 0 24 24" stroke="#15131A" stroke-width="3" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>
 ${fg?'':`<button class="btn" id="gBtn" type="button" style="min-height:52px;display:flex;align-items:center;justify-content:center;gap:12px;background:var(--white)">${G}Continue with Google</button><div class="mute" style="text-align:center;font-size:11px;font-weight:600;margin-top:-4px">With Google you get occasional VIBE ISO emails — turn them off any time in Settings.</div><div class="lbl mute" style="text-align:center;font-size:10px">OR WITH EMAIL</div>
 <div style="display:flex;gap:6px"><button type="button" class="chip ${up?'on':''}" data-am="signup">Create account</button><button type="button" class="chip ${up?'':'on'}" data-am="login">Log in</button></div>`}
 <form id="auF" style="display:flex;flex-direction:column;gap:10px"><label class="lbl" for="auE">EMAIL</label><input class="field" id="auE" type="email" autocomplete="email" required>
 ${fg?'':`<label class="lbl" for="auP">PASSWORD</label><input class="field" id="auP" type="password" minlength="8" autocomplete="${up?'new-password':'current-password'}" required>`}
 ${up?`<label class="lbl" for="auH">USERNAME</label><input class="field" id="auH" placeholder="lina.arch" required maxlength="24" pattern="[A-Za-z0-9_.]{2,24}" title="2–24 letters, numbers, dots or underscores">
 <label class="lbl" for="suP">MOBILE (OPTIONAL)</label><div style="display:flex;gap:8px"><select class="field" id="suC" data-v data-vsearch style="width:124px" aria-label="Country code">${CC.map(([c,n])=>`<option value="${c}">${n} ${c}</option>`).join('')}</select><input class="field" id="suP" type="tel" inputmode="numeric" placeholder="5X XXX XXXX" style="flex:1"></div>
 <label style="display:flex;gap:8px;align-items:flex-start;font-size:12px;font-weight:700"><input type="checkbox" id="suEm" checked style="accent-color:#6A3DF5;margin-top:2px">Send me VIBE ISO news and offers by email. Unsubscribe any time.</label><label style="display:flex;gap:8px;align-items:flex-start;font-size:12px;font-weight:700"><input type="checkbox" id="suW" style="accent-color:#6A3DF5;margin-top:2px">Send me VIBE ISO news and offers on WhatsApp. I can stop this any time.</label>`:''}
 <button class="btn pri" id="auGo" style="min-height:52px">${fg?'Send reset link':up?'Create free account':'Log in'}</button></form>
 <div style="display:flex;gap:14px;flex-wrap:wrap;font-size:13px;font-weight:700">${fg?'<a href="#" data-am="login">← Back to log in</a>':up?'':'<a href="#" data-am="forgot">Forgot password?</a>'}</div><div id="auMsg" class="mute" style="font-size:13px;font-weight:700"></div></div>`;
 $('#modal').classList.add('open');$('#mbox').onclick=null;
 $('#mbox').querySelectorAll('[data-am]').forEach(b=>b.onclick=e=>{e.preventDefault();cloudAuthSheet(msg,cb,b.dataset.am,why)});
 const g=$('#gBtn');if(g)g.onclick=async()=>{try{await CLOUD.google()}catch(x){toast(/provider is not enabled|Unsupported provider/i.test(x.message)?'Google sign-in is being set up — use email for now':x.message)}};
 const busy=v=>{$('#auGo').disabled=v;$('#auGo').style.opacity=v?.6:1};
 $('#auF').onsubmit=async e=>{e.preventDefault();const em=$('#auE').value.trim().toLowerCase();busy(true);$('#auMsg').textContent='';
  try{if(fg){await CLOUD.resetPassword(em);$('#auMsg').textContent='If that email has an account, a reset link is on its way.'}
   else if(up){const h=$('#auH').value.trim().toLowerCase(),ph=$('#suP').value.replace(/\D/g,'').replace(/^0+/,'');const r=await CLOUD.signUp(em,$('#auP').value,h,ph?$('#suC').value+' '+ph:'',$('#suW').checked,$('#suEm').checked);
    if(r==='confirm'){$('#auMsg').textContent='Check your inbox and click the link to confirm your email, then log in.';busy(false);return}closeModal();SFX.welcome();toast('Welcome, '+S.user.handle);cb()}
   else{await CLOUD.signIn(em,$('#auP').value);closeModal();SFX.welcome();toast('Welcome back, '+S.user.handle);cb()}}
  catch(x){const m=x.message||'';$('#auMsg').textContent=/Invalid login/i.test(m)?'Wrong email or password.':/already registered/i.test(m)?'That email already has an account — log in instead.':/not confirmed/i.test(m)?'Confirm your email first (check your inbox).':/rate limit/i.test(m)?'Too many tries — wait a few minutes.':/not authorized/i.test(m)?'Email sign-up is being set up — use Continue with Google for now.':m;$('#auMsg').style.color='var(--coral)'}
  busy(false)}}
/* ================= PUBLIC PROFILE ================= */
function peopleSheet(title,load,note){const o=document.createElement('div');o.className='psh';o.innerHTML=`<div class="pbox" role="dialog" aria-label="${esc(title)}"><div style="display:flex;align-items:center;gap:10px;margin-bottom:6px"><b style="flex:1;font-size:20px;font-weight:900;letter-spacing:-.02em">${esc(title)}</b><button type="button" class="ico x" aria-label="Close" data-psx>✕</button></div>${note?`<div class="mute" style="font-size:12px;font-weight:600;margin-bottom:8px">${esc(note)}</div>`:''}<div class="plist">${skRows(5)}</div></div>`;
 document.body.appendChild(o);const close=()=>{o.remove();removeEventListener('keydown',kd)},kd=e=>{if(e.key==='Escape')close()};addEventListener('keydown',kd);
 o.onclick=e=>{if(e.target===o||e.target.closest('[data-psx]')||e.target.closest('a.prow2'))close()};
 Promise.resolve(load).then(L=>{const box=o.querySelector('.plist');if(!L||!L.length){box.innerHTML='<div class="mute" style="padding:14px 4px;font-weight:600">No one yet.</div>';return}
  box.innerHTML=L.map(r=>{const hh='@'+r.username;return `<a class="prow2" href="#u/${encodeURIComponent(hh)}">${pAv({photo:safeImg(r.avatar_url),init:(r.username[0]||'?').toUpperCase(),av:'#C9B8FF'})}<span style="flex:1;min-width:0"><b style="display:block">${esc(hh)}</b>${r.display_name?`<span class="mute" style="font-size:12px;font-weight:600">${esc(r.display_name)}</span>`:''}</span></a>`}).join('')})}

function userView(){const h=S.uview||'';if(S.user&&h===S.user.handle){location.replace('#account');return}
 const posts=allPosts().filter(p=>p.author===h),p0=posts[0]||{init:(h[1]||'?').toUpperCase(),av:'#C9B8FF'},likes=posts.reduce((a,p)=>a+(p.likes!=null?p.likes:(p.v.year||0)),0),f=!!S.followed[h];
 app.innerHTML=`<section class="wrap" style="padding-block:36px 10px"><a href="#feed" class="lbl v">← FEED</a>
 <div style="display:flex;align-items:center;gap:22px;margin-top:16px;flex-wrap:wrap"><span id="uAv">${pAv(p0,'width:96px;height:96px;font-size:44px;border:2px solid var(--ink);')}</span>
 <div style="flex:1;min-width:220px"><h1 style="font-size:clamp(28px,8vw,72px);letter-spacing:-.04em;line-height:.95;overflow-wrap:anywhere">${esc(h)}</h1><div id="uName" class="mute" style="font-weight:700;margin-top:6px">${CLOUD.on?'<span class="sk" style="display:inline-block;width:140px;height:14px"></span>':''}</div><div id="uBdg" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px"></div><p id="uBio" style="margin:10px 0 0;max-width:560px;font-weight:500"></p></div>
 <button class="btn ${f?'on':''}" data-follow="${esc(h)}" style="min-height:52px;padding:0 28px">${f?'Following':'Follow'}</button></div>
 <div class="acc-st" style="margin-top:24px">${[['PROJECTS',loadingFeed()?'—':posts.length,'uP'],['LIKES',loadingFeed()?'—':likes,'uL'],['FOLLOWERS','—','uF'],['FOLLOWING','—','uG']].map(([l,v,id])=>`<${id==='uG'?'button type="button" class="panel pbtn" id="uGb"':'div class="panel"'}><div class="lbl">${l}</div><div id="${id}" style="font-weight:900;font-size:40px;letter-spacing:-.03em">${v==='—'&&CLOUD.on?'<span class="sk" style="display:inline-block;width:60px;height:34px;vertical-align:middle"></span>':typeof v==='number'?fmt(v):v}</div></${id==='uG'?'button':'div'}>`).join('')}</div></section>
 <section class="wrap sec"><div class="sech"><h2>PROJECTS<span class="v">.</span></h2></div>${loadingFeed()?skCards(3):posts.length?`<div class="fgrid">${posts.map(postCard).join('')}</div>`:'<div class="panel">No public projects yet.</div>'}</section>`;
 hydratePosts(app);
 if(CLOUD.on)CLOUD.profile(h).then(pr=>{if(S.route!=='user'||S.uview!==h)return;if(pr)CLOUD.postsOf(pr.id).then(ch=>{if(ch&&S.route==='user'&&S.uview===h)rerender()});if(!pr){$('#uName').textContent='This account does not exist.';$('#uF').textContent='0';$('#uG').textContent='0';return}$('#uName').textContent='';
  if(pr.display_name)$('#uName').textContent=pr.display_name;if(pr.bio)$('#uBio').textContent=pr.bio;$('#uF').textContent=fmt(pr.followers||0);$('#uG').textContent=fmt(pr.following||0);$('#uGb').onclick=()=>peopleSheet(h+' follows',CLOUD.followingOf(pr.id));
  const ph=safeImg(pr.avatar_url);if(ph)$('#uAv').innerHTML=pAv({photo:ph,init:p0.init,av:p0.av},'width:96px;height:96px;font-size:44px;border:2px solid var(--ink);');
  const all=Array.isArray(pr.badges)?pr.badges:Object.keys(pr.badges||{}),pick=pr.badge_mode==='pick'&&Array.isArray(pr.badge_pick)?pr.badge_pick.filter(k=>all.includes(k)):all;
  $('#uBdg').innerHTML=pick.filter(k=>BADGES.some(b=>b[0]===k)).slice(0,3).map(k=>badgeHTML(k)).join('')}).catch(()=>{})}
