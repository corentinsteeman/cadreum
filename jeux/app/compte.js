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
   return X.set(r,{save:JSON.stringify(m),t:X.serverTimestamp(),v:1}).then(function(){var a=me()||{};a.sync=Date.now();ls(K,JSON.stringify(a));return ch})})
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
 return X.remove(X.ref(db,'users/'+u.uid)).then(function(){return X.deleteUser(u).catch(function(e){if(e&&e.code==='auth/requires-recent-login')return reauth(u).then(function(){return X.deleteUser(u)});throw e})})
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

W.PCAcct={me:me,sync:sync,signIn:signIn,signOut:signOut,del:del,card:card,offer:offer,merge:merge};
function boot(){watch();var el=d.getElementById('acct');if(el){W.PC_HUB=1;card(el);
 if(me())sync().then(function(ch){if(ch)location.reload();else card(el)},function(){card(el)})}}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot);else boot();
})();
