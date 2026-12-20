/* Moteur ! : compte facultatif « Continuer avec Google ».
   On joue toujours sans compte. Connecté, la progression est fusionnée et gardée dans Firebase (users/<uid>). */
(function(){
var d=document,W=window;
var FBC={apiKey:"AIzaSyAe121eIcsEOK50fzHnxGLI53sN_kIVzKo",authDomain:"cadreum.firebaseapp.com",databaseURL:"https://cadreum-default-rtdb.europe-west1.firebasedatabase.app",projectId:"cadreum",appId:"1:940514833641:web:0e1cfdd30a5bd79c0eac78"};
var WEB_CLIENT_ID='940514833641-0hfaf6hnajrom24sctft22momqej096l.apps.googleusercontent.com';
var C=W.Capacitor,NATIVE=!!(C&&C.isNativePlatform&&C.isNativePlatform());
var SL=NATIVE&&C.Plugins&&C.Plugins.SocialLogin;
var K='pc-acct',ASK='pc-acct-ask';
var X=null,app=null,auth=null,db=null,slInit=null,loading=null;

function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}return null}
function me(){try{return JSON.parse(ls(K)||'null')}catch(e){return null}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

function load(){if(X)return Promise.resolve(X);if(loading)return loading;
 loading=new Promise(function(ok,ko){function go(){X=W.CadreumFB;app=X.initializeApp(FBC,'cadreum-compte');auth=X.getAuth(app);db=X.getDatabase(app);ok(X)}
  if(W.CadreumFB)return go();var s=d.createElement('script');s.src='fb.js';s.onload=go;s.onerror=function(){loading=null;ko(new Error('reseau'))};d.head.appendChild(s)});
 return loading}
function user(){return load().then(function(){return new Promise(function(ok){var off=X.onAuthStateChanged(auth,function(u){off();ok(u)})})})}

/* ---- ce qui voyage d'un appareil à l'autre ---- */
var SKIP=/^(pc-acct|pc-onb|pc-notif|pc-vib|pc-layout|pc-save|plein-cadre-ok|cadreum-frise-son|cadreum-mock)/;
function mine(){var o={};try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&(/^pc-/.test(k)||/^cadreum-frise/.test(k))&&!SKIP.test(k))o[k]=localStorage.getItem(k)}}catch(e){}return o}
function num(v){return v!=null&&v!==''&&isFinite(v)?+v:null}
function obj(v){try{var o=JSON.parse(v);return o&&typeof o==='object'&&!Array.isArray(o)?o:null}catch(e){return null}}
function merge(a,b){if(!b)return a;
 var W1=(num(b['pc-xp'])||0)>(num(a['pc-xp'])||0)?b:a,O=W1===a?b:a,m={},k;
 for(k in O)m[k]=O[k];for(k in W1)m[k]=W1[k];
 for(k in a)if(k in b&&a[k]!==b[k]){
  var na=num(a[k]),nb=num(b[k]);if(na!==null&&nb!==null){m[k]=String(Math.max(na,nb));continue}
  var oa=obj(a[k]),ob=obj(b[k]);if(oa&&ob&&num(oa.sc)!==null&&num(ob.sc)!==null)m[k]=(+ob.sc>+oa.sc)?b[k]:a[k]}
 return m}
function apply(m,loc){var ch=false;for(var k in m)if(loc[k]!==m[k]){ls(k,m[k]);ch=true}return ch}

var busy=null;
function sync(){if(busy)return busy;
 busy=user().then(function(u){if(!u){if(me())ls(K,null);return false}
  var r=X.ref(db,'users/'+u.uid);
  return X.get(r).then(function(s){var v=s.val(),rem=null;try{rem=v&&v.save?JSON.parse(v.save):null}catch(e){}
   var loc=mine(),m=merge(loc,rem),ch=apply(m,loc);
   return X.set(r,{save:JSON.stringify(m),t:X.serverTimestamp(),v:1}).then(function(){return pushProfile(u).catch(function(){})}).then(function(){var a=me()||{};a.sync=Date.now();ls(K,JSON.stringify(a));return ch})})
 }).then(function(ch){busy=null;return ch},function(e){busy=null;throw e});
 return busy}

/* ---- connexion ---- */
function nativeToken(){
 if(!slInit)slInit=SL.initialize({google:{webClientId:WEB_CLIENT_ID,skipAuthOnlyAuthorizationAfterSignIn:true}});
 return slInit.then(function(){return SL.login({provider:'google',options:{scopes:['email','profile']}})}).then(function(r){
  var t=r&&r.result&&r.result.idToken;if(!t)throw new Error('jeton');return t})}
function signIn(){
 var p;
 if(NATIVE){if(!SL)return Promise.reject(new Error('module'));
  p=nativeToken().then(function(t){return load().then(function(){return X.signInWithCredential(auth,X.GoogleAuthProvider.credential(t))})})}
 else if(X)p=X.signInWithPopup(auth,new X.GoogleAuthProvider());  /* appel direct : la fenêtre doit s'ouvrir pendant le clic */
 else p=load().then(function(){return X.signInWithPopup(auth,new X.GoogleAuthProvider())});
 return p.then(function(c){var u=c.user;ls(K,JSON.stringify({uid:u.uid,name:u.displayName||'',email:u.email||''}));ls(ASK,'1');return sync()})}
function signOut(){return load().then(function(){return X.signOut(auth)}).then(function(){if(NATIVE&&SL)return SL.logout({provider:'google'}).catch(function(){})}).then(function(){ls(K,null)})}
function reauth(u){if(NATIVE)return nativeToken().then(function(t){return X.reauthenticateWithCredential(u,X.GoogleAuthProvider.credential(t))});
 return X.reauthenticateWithPopup(u,new X.GoogleAuthProvider())}
function del(){return user().then(function(u){if(!u){ls(K,null);return}
 var c=(me()||{}).code;return X.get(X.ref(db,'friends/'+u.uid)).then(function(sn){var fr=Object.keys(sn.val()||{});return Promise.all(fr.map(function(f){return X.remove(X.ref(db,'friends/'+f+'/'+u.uid)).catch(function(){})}))},function(){}).then(function(){return Promise.all([X.remove(X.ref(db,'friends/'+u.uid)),X.remove(X.ref(db,'requests/'+u.uid)),X.remove(X.ref(db,'profiles/'+u.uid)),c?X.remove(X.ref(db,'codes/'+c)):null].map(function(p){return p&&p.catch(function(){})}))}).then(function(){return X.remove(X.ref(db,'users/'+u.uid))}).then(function(){ls('pc-amis-att',null);return X.deleteUser(u).catch(function(e){if(e&&e.code==='auth/requires-recent-login')return reauth(u).then(function(){return X.deleteUser(u)});throw e})})
 }).then(function(){if(NATIVE&&SL)return SL.logout({provider:'google'}).catch(function(){})}).then(function(){ls(K,null)})}
function oops(e){var c=e&&(e.code||e.message)||'';
 if(/popup-closed|cancelled-popup|canceled|cancelled|USER_CANCELED|annul/i.test(c))return '';
 if(/popup-blocked/.test(c))return 'Ton navigateur a bloqué la fenêtre Google. Autorise-la puis réessaie.';
 if(/network|reseau/i.test(c)||!navigator.onLine)return 'Pas de connexion internet. Réessaie plus tard.';
 return 'La connexion n’a pas abouti. Réessaie dans un instant.'}

/* ---- interface ---- */
var G='<svg class="gg" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
var css='.acg{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;height:50px;border:0;border-radius:14px;background:#fff;color:#1f1f1f;font:600 15.5px Archivo,system-ui,sans-serif;cursor:pointer}'
+'.acg .gg{width:20px;height:20px}.acg[disabled]{opacity:.6}'
+'.ac{padding:16px;border-radius:20px;background:#17191c;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.08);text-align:left}'
+'.ac b{display:block;font-size:15.5px;color:#fff}.ac small{display:block;margin-top:4px;font-size:13.5px;line-height:1.4;color:#a9a9af}'
+'.ac .acb{display:grid;gap:8px;margin-top:12px}.ac .acl{display:flex;gap:8px}.ac .acl button{flex:1;height:44px;border:0;border-radius:12px;background:rgba(255,255,255,.08);color:#e4e4e8;font:600 14px Archivo,system-ui,sans-serif;cursor:pointer}'
+'.ac .acl .acd{background:rgba(255,80,80,.12);color:#ff8a8a}.ac .acm{margin-top:8px;font-size:13px;color:#ffd23f;min-height:0}.ac .acm:empty{display:none}'
+'.ac .acu{display:flex;align-items:center;gap:12px}.ac .acu i{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:#c8ff2e;color:#0a0a0a;font:400 20px Anton,sans-serif;font-style:normal}'
+'.acof{margin:18px 0 0}.acof .later{background:none;border:0;color:#8d8d92;font:600 14px Archivo,system-ui,sans-serif;height:40px;cursor:pointer}';
function style(){if(d.getElementById('ac-css'))return;var s=d.createElement('style');s.id='ac-css';s.textContent=css;d.head.appendChild(s)}

function card(el){style();var a=me();el.classList.add('ac');
 if(!a){el.innerHTML='<b>Ton compte (facultatif)</b><small>Tu joues sans compte. Connecte-toi pour retrouver ta progression sur tous tes appareils, dans l’appli comme sur cadreum.fr.</small>'
  +'<div class="acb"><button type="button" class="acg">'+G+'Continuer avec Google</button></div><p class="acm" aria-live="polite"></p>';
  if(!NATIVE)load().catch(function(){});
  el.querySelector('.acg').onclick=function(){var b=this,m=el.querySelector('.acm');b.disabled=true;m.textContent='';
   signIn().then(function(ch){if(ch&&W.PC_HUB){location.reload();return}card(el)},function(e){b.disabled=false;m.textContent=oops(e)})};
  return}
 var t=a.sync?'Progression synchronisée.':'Synchronisation…';
 el.innerHTML='<div class="acu"><i>'+esc((a.name||a.email||'?').trim().charAt(0).toUpperCase())+'</i><div><b>'+esc(a.name||'Connecté')+'</b><small>'+esc(a.email)+'</small></div></div>'
  +'<small class="acs">Connecté avec Google. '+t+'</small>'
  +'<div class="acb acl"><button type="button" class="aco">Se déconnecter</button><button type="button" class="acd">Supprimer mon compte</button></div><p class="acm" aria-live="polite"></p>';
 var m=el.querySelector('.acm');
 el.querySelector('.aco').onclick=function(){signOut().then(function(){card(el)},function(e){m.textContent=oops(e)})};
 el.querySelector('.acd').onclick=function(){
  var go=function(ok){if(!ok)return;m.textContent='Suppression…';del().then(function(){card(el);var m2=el.querySelector('.acm');if(m2)m2.textContent='Compte supprimé. Ta progression reste sur cet appareil.'},function(e){m.textContent=oops(e)||'Suppression annulée.'})};
  if(W.PC&&PC.ask)PC.ask('Supprimer ton compte ?','Ta sauvegarde en ligne et ton compte Moteur ! seront effacés définitivement. Ta progression reste sur cet appareil.','Supprimer','Annuler',go);
  else go(confirm('Supprimer ton compte et ta sauvegarde en ligne ?'))}}

function offer(box){if(me()||ls(ASK)||!box||box.querySelector('.acof'))return;
 if(!NATIVE&&!navigator.onLine)return;
 style();ls(ASK,'1');var el=d.createElement('div');el.className='ac acof';
 el.innerHTML='<b>Sauvegarde ta progression</b><small>Retrouve ton niveau et tes records sur tous tes appareils. C’est facultatif.</small><div class="acb"><button type="button" class="acg">'+G+'Continuer avec Google</button><button type="button" class="later">Plus tard</button></div><p class="acm" aria-live="polite"></p>';
 box.appendChild(el);if(!NATIVE)load().catch(function(){});
 el.querySelector('.later').onclick=function(){el.remove()};
 el.querySelector('.acg').onclick=function(){var b=this,m=el.querySelector('.acm');b.disabled=true;
  signIn().then(function(){el.innerHTML='<b>C’est fait.</b><small>Ta progression est sauvegardée. Tu retrouves ton compte dans Réglages.</small>'},function(e){b.disabled=false;m.textContent=oops(e)})}}

/* fin de partie : sauvegarde si connecté, sinon proposition (une seule fois) */
var tm=null;
function ended(box){if(me()){clearTimeout(tm);tm=setTimeout(function(){sync().catch(function(){})},1500)}else offer(box)}
function watch(){['gend','fend'].forEach(function(id){var e=d.getElementById(id);if(!e)return;
 new MutationObserver(function(){if(!e.hidden)ended(e.querySelector('.gend')||e)}).observe(e,{attributes:true,attributeFilter:['hidden']})})}


/* ---- amis ---- */
var AL='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function dN(){var t=new Date();return Math.round((new Date(t.getFullYear(),t.getMonth(),t.getDate())-new Date(2026,11,17))/864e5)+1}
function pname(){var n=(ls('cadreum-frise-nom')||'').trim();if(!n||/^joueur$/i.test(n))n=((me()||{}).name||'').split(' ')[0];return (n||'Joueur').slice(0,24)}
function profile(){var P=W.PC||{},xp=num(ls('pc-xp'))||0,L=P.lvl?P.lvl(xp):1,run=0,j=null;
 try{run=(P.run?P.run():{}).s||0}catch(e){}try{j=JSON.parse(ls('cadreum-frise-jour')||'null')}catch(e){}
 var o={name:pname(),xp:xp,lvl:L,title:P.title?P.title(L):'',run:run,games:num(ls('pc-games'))||0,t:X.serverTimestamp()};
 if(j&&j.n)o.jour={n:j.n,won:!!j.won,placed:j.placed||0,score:j.score||0};
 var c=(me()||{}).code;if(c)o.code=c;return o}
function pushProfile(u){return X.set(X.ref(db,'profiles/'+u.uid),profile())}
function code(u){var a=me()||{};if(a.code)return Promise.resolve(a.code);
 return X.get(X.ref(db,'profiles/'+u.uid+'/code')).then(function(s){if(s.val())return s.val();
  var tries=0;function claim(){var c='';for(var i=0;i<6;i++)c+=AL[Math.floor(Math.random()*AL.length)];
   return X.set(X.ref(db,'codes/'+c),u.uid).then(function(){return c},function(e){if(++tries<6)return claim();throw e})}
  return claim()}).then(function(c){var a=me()||{};a.code=c;ls(K,JSON.stringify(a));return pushProfile(u).then(function(){return c})})}
function addFriend(u,c){c=String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length!==6)return Promise.reject(new Error('code'));
 return X.get(X.ref(db,'codes/'+c)).then(function(s){var f=s.val();if(!f)throw new Error('introuvable');if(f===u.uid)throw new Error('soi');
  return X.set(X.ref(db,'friends/'+u.uid+'/'+f),true).then(function(){return X.set(X.ref(db,'requests/'+f+'/'+u.uid),{name:pname(),t:X.serverTimestamp()})})
   .then(function(){var p=JSON.parse(ls('pc-amis-att')||'{}');p[f]=c;ls('pc-amis-att',JSON.stringify(p));return f})})}
function accept(u,f){return X.set(X.ref(db,'friends/'+u.uid+'/'+f),true).then(function(){return X.remove(X.ref(db,'requests/'+u.uid+'/'+f))})}
function refuse(u,f){return X.remove(X.ref(db,'requests/'+u.uid+'/'+f))}
function unfriend(u,f){return X.remove(X.ref(db,'friends/'+u.uid+'/'+f)).then(function(){return X.remove(X.ref(db,'friends/'+f+'/'+u.uid)).catch(function(){})})}
function loadFriends(u){return Promise.all([X.get(X.ref(db,'friends/'+u.uid)),X.get(X.ref(db,'requests/'+u.uid))]).then(function(r){
 var fr=r[0].val()||{},rq=r[1].val()||{},ids=Object.keys(fr);
 return Promise.all(ids.map(function(f){return X.get(X.ref(db,'profiles/'+f)).then(function(s){return{uid:f,p:s.val()}},function(){return{uid:f,p:null}})}))
  .then(function(list){return{list:list,req:Object.keys(rq).map(function(k){return{uid:k,name:(rq[k]||{}).name||'Quelqu’un'}})}})})}

var css2='.am .amc{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;border-radius:18px;background:#202227;margin-top:12px}'
+'.am .amc b{font:400 30px/1 Anton,sans-serif;letter-spacing:.08em;color:#c8ff2e}.am .amc small{margin:0 0 4px}'
+'.am .amc button,.am .amf button,.am .amr button{border:0;border-radius:12px;height:42px;padding:0 14px;font:700 14px Archivo,system-ui,sans-serif;cursor:pointer;background:#c8ff2e;color:#0a0a0a}'
+'.am .amf{display:flex;gap:8px;margin-top:12px}.am .amf input{flex:1;min-width:0;height:42px;border:0;border-radius:12px;background:#202227;color:#fff;padding:0 14px;font:700 17px Archivo,system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase}'
+'.am .amf input::placeholder{letter-spacing:0;text-transform:none;font-weight:500;color:#77777c}'
+'.am .amh{margin:22px 2px 10px;font:700 12px Archivo,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#8d8d92}'
+'.am .amr{display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:16px;background:#1b1d21;margin-top:8px}.am .amr span{flex:1;font-size:14.5px;color:#e4e4e8}.am .amr .no{background:rgba(255,255,255,.08);color:#e4e4e8}'
+'.am .aml{display:grid;gap:8px}.am .amp{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:18px;background:#17191c;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.06)}'
+'.am .amp.me{box-shadow:inset 0 0 0 1.5px rgba(200,255,46,.45)}.am .amp .rk{width:18px;font:400 18px Anton,sans-serif;color:#77777c;text-align:center}'
+'.am .amp i{flex:none;display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:#2b2e35;color:#fff;font:400 20px Anton,sans-serif;font-style:normal}.am .amp.me i{background:#c8ff2e;color:#0a0a0a}'
+'.am .amp .ab{flex:1;min-width:0}.am .amp .ab b{display:block;font-size:15.5px;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.am .amp .ab small{display:block;margin:2px 0 0;font-size:12.5px;color:#a9a9af}'
+'.am .amp .ax{text-align:right}.am .amp .ax b{display:block;font:400 20px/1 Anton,sans-serif;color:#fff}.am .amp .ax small{margin:3px 0 0;font-size:12px}'
+'.am .amp .fj{display:inline-block;white-space:nowrap;margin-top:4px;padding:2px 8px;border-radius:99px;font-size:11.5px;font-weight:700;background:rgba(255,255,255,.07);color:#a9a9af}.am .amp .fj.ok{background:rgba(200,255,46,.14);color:#c8ff2e}'
+'.am .amp .x{flex:none;width:30px;height:30px;border:0;border-radius:50%;background:none;color:#77777c;font-size:18px;cursor:pointer}'
+'.am .amp.wait{opacity:.7}.am .ame{padding:18px;border-radius:18px;background:#17191c;color:#a9a9af;font-size:14px;line-height:1.45;text-align:center}';

function share(c){var url='https://cadreum.fr/jeux/app/index.html#ami='+c,t='Ajoute-moi dans Moteur !, le jeu de cinéma de cadreum. Mon code ami : '+c;
 if(NATIVE&&C.Plugins&&C.Plugins.Share)return C.Plugins.Share.share({title:'Moteur !',text:t,url:url}).catch(function(){});
 if(navigator.share)return navigator.share({title:'Moteur !',text:t,url:url}).catch(function(){});
 if(navigator.clipboard)return navigator.clipboard.writeText(t+'\n'+url)}

function friends(el){style();if(!d.getElementById('am-css')){var s=d.createElement('style');s.id='am-css';s.textContent=css2;d.head.appendChild(s)}
 el.className='am';var inv=(location.hash.match(/ami=([A-Za-z0-9]{6})/)||[])[1];if(inv){try{sessionStorage.setItem('pc-ami-inv',inv.toUpperCase())}catch(e){}}
 try{inv=sessionStorage.getItem('pc-ami-inv')}catch(e){}
 if(!me()){el.innerHTML='<div class="ac"><b>Joue avec tes amis</b><small>Ajoute tes amis avec leur code et suis leur niveau, leurs séries et leur frise du jour. Il faut un compte, gratuit et facultatif.</small>'
  +(inv?'<small style="color:#c8ff2e;margin-top:8px">Un ami t’invite (code '+esc(inv)+'). Connecte-toi pour l’ajouter.</small>':'')
  +'<div class="acb"><button type="button" class="acg">'+G+'Continuer avec Google</button></div><p class="acm" aria-live="polite"></p></div>';
  if(!NATIVE)load().catch(function(){});
  el.querySelector('.acg').onclick=function(){var b=this,m=el.querySelector('.acm');b.disabled=true;signIn().then(function(){friends(el);var a=d.getElementById('acct');if(a)card(a)},function(e){b.disabled=false;m.textContent=oops(e)})};return}
 el.innerHTML='<div class="ame">Chargement de tes amis…</div>';
 var U;user().then(function(u){if(!u){ls(K,null);friends(el);return}U=u;return Promise.all([code(u),loadFriends(u)])}).then(function(r){if(!r)return;draw(r[0],r[1])},function(e){el.innerHTML='<div class="ame">'+(oops(e)||'Impossible de charger tes amis.')+'<br><button type="button" class="acg" style="margin-top:12px">Réessayer</button></div>';el.querySelector('button').onclick=function(){friends(el)}});
 function draw(c,D){var T=dN(),meP=profile();meP.uid=U.uid;
  var rows=D.list.filter(function(x){return x.p}).map(function(x){var p=x.p;p.uid=x.uid;return p});rows.push(Object.assign(meP,{me:1}));
  rows.sort(function(a,b){return (b.xp||0)-(a.xp||0)});
  var att=JSON.parse(ls('pc-amis-att')||'{}'),wait=D.list.filter(function(x){return !x.p});
  var h='<div class="ac"><b>Ton code ami</b><small>Donne-le à tes amis, ou envoie-leur le lien.</small><div class="amc"><b>'+esc(c)+'</b><button type="button" class="sh">Partager</button></div>'
   +'<div class="amf"><input id="amin" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Code d’un ami" value="'+esc(inv||'')+'"><button type="button" class="ad">Ajouter</button></div><p class="acm" aria-live="polite"></p></div>';
  if(D.req.length){h+='<div class="amh">Demandes reçues</div>';D.req.forEach(function(r){h+='<div class="amr" data-u="'+esc(r.uid)+'"><span><b>'+esc(r.name)+'</b> veut t’ajouter</span><button type="button" class="ok">Accepter</button><button type="button" class="no">Refuser</button></div>'})}
  h+='<div class="amh">Classement</div><div class="aml">';
  rows.forEach(function(p,i){var j=p.jour,fj=j&&j.n===T?'<span class="fj ok">Frise du jour : '+(j.won?'10/10':(j.placed||0)+'/10')+'</span>':'<span class="fj">Frise du jour : à jouer</span>';
   h+='<div class="amp'+(p.me?' me':'')+'" data-u="'+esc(p.uid)+'"><span class="rk">'+(i+1)+'</span><i>'+esc((p.name||'?').charAt(0).toUpperCase())+'</i><div class="ab"><b>'+esc(p.me?'Toi':p.name)+'</b><small>Niv. '+(p.lvl||1)+(p.title?' · '+esc(p.title):'')+'</small><small>'+(p.games||0)+' partie'+((p.games||0)>1?'s':'')+(p.run?' · '+p.run+' j d’affilée':'')+'</small>'+fj+'</div>'
    +'<div class="ax"><b>'+(p.xp||0).toLocaleString('fr-FR')+'</b><small>XP</small></div>'+(p.me?'':'<button type="button" class="x" aria-label="Retirer">×</button>')+'</div>'});
  h+='</div>';
  if(wait.length){h+='<div class="amh">Invitations envoyées</div><div class="aml">';wait.forEach(function(x){h+='<div class="amp wait" data-u="'+esc(x.uid)+'"><i>?</i><div class="ab"><b>Code '+esc(att[x.uid]||'')+'</b><small>En attente de son accord</small></div><button type="button" class="x" aria-label="Annuler">×</button></div>'});h+='</div>'}
  if(rows.length<2&&!wait.length)h+='<div class="ame" style="margin-top:12px">Pas encore d’amis. Partage ton code : dès qu’un ami accepte, vous voyez vos niveaux, vos séries et votre frise du jour.</div>';
  el.innerHTML=h;var m=el.querySelector('.acm'),inp=el.querySelector('#amin');
  el.querySelector('.sh').onclick=function(){share(c)};
  el.querySelector('.ad').onclick=function(){var b=this;b.disabled=true;m.textContent='';
   addFriend(U,inp.value).then(function(){try{sessionStorage.removeItem('pc-ami-inv')}catch(e){}if(/ami=/.test(location.hash))history.replaceState(null,'',location.pathname);inv='';friends(el)},function(e){b.disabled=false;var c=e&&e.message;
    m.textContent=c==='code'?'Un code ami a 6 caractères.':c==='introuvable'?'Ce code n’existe pas. Vérifie-le avec ton ami.':c==='soi'?'C’est ton propre code !':(oops(e)||'L’ajout n’a pas abouti.')})};
  [].forEach.call(el.querySelectorAll('.amr'),function(r){var f=r.getAttribute('data-u');
   r.querySelector('.ok').onclick=function(){accept(U,f).then(function(){friends(el)},function(e){m.textContent=oops(e)})};
   r.querySelector('.no').onclick=function(){refuse(U,f).then(function(){friends(el)},function(e){m.textContent=oops(e)})}});
  [].forEach.call(el.querySelectorAll('.amp .x'),function(b){var row=b.closest('.amp'),f=row.getAttribute('data-u'),nm=(row.querySelector('.ab b')||{}).textContent||'';
   b.onclick=function(){var go=function(ok){if(ok)unfriend(U,f).then(function(){var p=JSON.parse(ls('pc-amis-att')||'{}');delete p[f];ls('pc-amis-att',JSON.stringify(p));friends(el)},function(e){m.textContent=oops(e)})};
    if(W.PC&&PC.ask)PC.ask(row.classList.contains('wait')?'Annuler l’invitation ?':'Retirer '+nm+' ?','Vous ne verrez plus la progression l’un de l’autre.','Retirer','Annuler',go);else go(confirm('Retirer ?'))}})}}
W.PCAcct={friends:friends,me:me,sync:sync,signIn:signIn,signOut:signOut,del:del,card:card,offer:offer,merge:merge};
function boot(){watch();var am=d.getElementById('amis');if(am){friends(am);var tbb=d.querySelector('[data-v="v-amis"]');if(tbb)tbb.addEventListener('click',function(){if(!am.querySelector('input:focus'))friends(am)});if(/ami=/.test(location.hash)){var tb=d.querySelector('[data-v="v-amis"]');if(tb)setTimeout(function(){tb.click()},300)}}var el=d.getElementById('acct');if(el){W.PC_HUB=1;card(el);
 if(me())sync().then(function(ch){if(ch)location.reload();else card(el)},function(){card(el)})}}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot);else boot();
})();
