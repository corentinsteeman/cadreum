/* Moteur ! : compte facultatif « Continuer avec Google ».
   On joue toujours sans compte. Connecté, la progression est fusionnée et gardée dans Firebase (users/<uid>). */
(function(){
var d=document,W=window;var CBASE=((d.currentScript&&d.currentScript.src)||'').replace(/[^\/]*$/,'');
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
  if(W.CadreumFB)return go();var s=d.createElement('script');s.src=CBASE+'fb.js';s.onload=go;s.onerror=function(){loading=null;ko(new Error('reseau'))};d.head.appendChild(s)});
 return loading}
function user(){return load().then(function(){return new Promise(function(ok){var off=X.onAuthStateChanged(auth,function(u){off();ok(u)})})})}

/* ---- les cartes : {"v":1,"c":"3ab.1f*3-1._2k","k":"collections récompensées"} ----
   3ab : la carte n° 3ab (base 36), un film ; _2k : une personne. *3 : reçue trois fois, -1 : une donnée ou revendue.
   Ces compteurs ne font que monter : pour réunir deux appareils, on garde le plus grand de chacun. */
var COL={
 lire:function(t){var o=null,c=new Map(),m;try{o=JSON.parse(t||'null')}catch(e){}if(!o||typeof o!=='object')o={};
  String(o.c||'').split('.').forEach(function(x){if((m=/^(_?[0-9a-z]{1,4})(?:\*(\d{1,5}))?(?:-(\d{1,5}))?$/.exec(x)))c.set(m[1],[m[2]?+m[2]:1,m[3]?+m[3]:0])});
  return{c:c,k:new Set(String(o.k||'').split('.').filter(function(x){return/^[0-9a-z]{1,8}$/.test(x)}))}},
 texte:function(c,k){var l=[],f=[];c.forEach(function(v,i){l.push(i+(v[0]>1?'*'+v[0]:'')+(v[1]?'-'+v[1]:''))});k.forEach(function(x){f.push(x)});return JSON.stringify({v:1,c:l.join('.'),k:f.join('.')})},
 /* combien de cartes sont parties dans « a » sans l'être encore dans « b » */
 parties:function(a,b){var A=COL.lire(a),B=COL.lire(b),n=0;A.c.forEach(function(v,i){var w=B.c.get(i);n+=Math.max(0,v[1]-(w?w[1]:0))});return n},
 merge:function(a,b){if(a===b)return a;var A=COL.lire(a),B=COL.lire(b);if(!B.c.size&&!B.k.size)return a;if(!A.c.size&&!A.k.size)return b;
  /* l'ordre d'arrivée de la collection la plus fournie d'abord, puis les cartes de l'autre */
  var g=A.c.size>=B.c.size?A:B,p=g===A?B:A;p.c.forEach(function(v,i){var w=g.c.get(i);if(w){w[0]=Math.max(w[0],v[0]);w[1]=Math.max(w[1],v[1])}else g.c.set(i,v)});p.k.forEach(function(x){g.k.add(x)});return COL.texte(g.c,g.k)}};
W.PCCol=COL;

/* ---- ce qui voyage d'un appareil à l'autre ---- */
var SKIP=/^(pc-par-|pc-amis-tab|pc-lang|pc-bat-|pc-upd|pc-gc|pc-push|pc-acct|pc-onb|pc-notif|pc-vib|pc-layout|pc-save|pc-dev|plein-cadre-ok|cadreum-frise-son|cadreum-mock)/;
function mine(){var o={};try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&(/^pc-/.test(k)||/^cadreum-frise/.test(k))&&!SKIP.test(k))o[k]=localStorage.getItem(k)}}catch(e){}return o}
/* un compte, une progression. L'appareil retient à qui est celle qu'il garde (DER) : si quelqu'un d'autre s'y connecte, elle est mise de côté,
   et reprise quand son propriétaire revient. Une progression jouée sans compte, elle, rejoint le premier compte connecté */
var DER='pc-acct-der',COTE='pc-save-';
function tout(){var o={};for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&/^(pc-|cadreum-frise|qaf3-|cartes-)/.test(k)&&!SKIP.test(k))o[k]=localStorage.getItem(k)}return o}
function change(uid){var der=ls(DER);if(!der||der===uid){ls(DER,uid);return false}
 var o=tout(),k,r=null;localStorage.setItem(COTE+der,JSON.stringify(o));   /* plus de place : on s'arrête là, et rien n'a bougé */
 for(k in o)ls(k,null);try{r=JSON.parse(ls(COTE+uid)||'null')}catch(e){}for(k in r||{})ls(k,r[k]);ls(COTE+uid,null);ls(DER,uid);return true}
function num(v){return v!=null&&v!==''&&isFinite(v)?+v:null}
function obj(v){try{var o=JSON.parse(v);return o&&typeof o==='object'&&!Array.isArray(o)?o:null}catch(e){return null}}
/* les compteurs qui s'additionnent. Chaque appareil tient le sien dans « pc-cpt » ({appareil:{compteur:n}}, « 0 » pour tout ce qui date d'avant),
   le total est leur somme : deux appareils qui jouent ou achètent sans réseau ne s'effacent plus, et refaire l'échange ne compte rien deux fois */
var CPT=/^pc-(xp|rev|dep|games|allq|cadu?-\w+|packs-\w+|tir-\w+|nb-\w+)$/;
function somme(L,k){var s=0,q;for(q in L)s+=+L[q][k]||0;return s}
function carnet(o,moi){var L=obj(o['pc-cpt']),q=L&&moi||'0',k,x;L=L||{};for(k in o)if(CPT.test(k)&&(x=(num(o[k])||0)-somme(L,k))>0){L[q]=L[q]||{};L[q][k]=(+L[q][k]||0)+x}return L}
/* ce que le compte doit : positif si plus de bobines ont été dépensées que gagnées */
function dette(L,o){return somme(L,'pc-dep')-somme(L,'pc-xp')-somme(L,'pc-rev')-(W.PC&&PC.PAR||1000)*(o['pc-parrain']?o['pc-parrain'].split('.').length:0)-(W.PC&&PC.objN?PC.objN(o['pc-obj']||'')+PC.duoN(o['pc-duo']||''):0)}
function additionne(m,a,b){var moi=ls('pc-dev'),A=carnet(a,moi),B=carnet(b,null),T={},q,k,x;
 [A,B].forEach(function(L){for(q in L){T[q]=T[q]||{};for(k in L[q])T[q][k]=Math.max(+T[q][k]||0,+L[q][k]||0)}});
 if(!moi)ls('pc-dev',moi=Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-3));
 T[moi]=T[moi]||{};var Lb=obj(b['pc-cpt']);
 /* les mêmes bobines dépensées sans réseau sur deux appareils du compte restent dues : le solde passe sous zéro, et remonte en jouant.
    Seul un appareil qui rejoint le compte est tenu quitte de ce que la réunion lui a fait perdre : il avait bien gagné ce qu'il a dépensé */
 if(!(Lb&&Lb[moi])){x=dette(T,m)-Math.max(0,dette(A,a))-Math.max(0,dette(B,b));if(x>0)T[moi]['pc-rev']=(+T[moi]['pc-rev']||0)+x}
 /* la même carte revendue sans réseau sur deux appareils n'est partie qu'une fois : elle ne se paie qu'une fois */
 else{var nv=(+T[moi]['pc-nb-vendu']||0)-(+Lb[moi]['pc-nb-vendu']||0),sv=(+T[moi]['pc-rev']||0)-(+Lb[moi]['pc-rev']||0),pv;
  if(nv>0&&sv>0&&(pv=COL.parties(a['pc-cartes'],b['pc-cartes']))<nv){T[moi]['pc-rev']-=Math.round(sv*(1-pv/nv));T[moi]['pc-nb-vendu']-=nv-pv}}
 for(q in T)for(k in T[q])m[k]=String(somme(T,k));
 m['pc-cpt']=JSON.stringify(T);return m}
/* ce qui se garde en liste (parrainages, objectifs, défis et semaines gagnés) : on réunit les deux, sans doublon */
var LISTE=/^pc-(parrain|obj|duo|sem|vit)$/;
function plat(a){var o={},k;for(k in a)o[k]=a[k];return o}
function plusGrand(a,b){var o={},k;for(k in a)o[k]=a[k];for(k in b)o[k]=Math.max(+o[k]||0,+b[k]||0);return o}
function merge(a,b){if(!b)return additionne(plat(a),a,{});
 var W1=(num(b['pc-xp'])||0)>(num(a['pc-xp'])||0)?b:a,O=W1===a?b:a,m={},k;
 for(k in O)m[k]=O[k];for(k in W1)m[k]=W1[k];
 for(k in a)if(k in b&&a[k]!==b[k]){
  if(k==='pc-cartes'){m[k]=COL.merge(a[k],b[k]);continue}if(LISTE.test(k)){m[k]=(a[k]+'.'+b[k]).split('.').filter(function(x,i,l){return x&&l.indexOf(x)===i}).join('.');continue}if(k==='pc-cartes-jour'){m[k]=a[k]>b[k]?a[k]:b[k];continue}if(/^pc-(ex|gpl|xpg)$/.test(k)){m[k]=JSON.stringify(plusGrand(obj(a[k])||{},obj(b[k])||{}));continue}
  var na=num(a[k]),nb=num(b[k]);if(na!==null&&nb!==null){m[k]=String(Math.max(na,nb));continue}
  var oa=obj(a[k]),ob=obj(b[k]);if(oa&&ob&&num(oa.sc)!==null&&num(ob.sc)!==null)m[k]=(+ob.sc>+oa.sc)?b[k]:a[k]}
 return additionne(m,a,b)}
function apply(m,loc){var ch=false;for(var k in m)if(loc[k]!==m[k]){ls(k,m[k]);ch=true}return ch}

var busy=null;
W.addEventListener('pc-av',function(){if(me()){clearTimeout(tm);tm=setTimeout(function(){sync().catch(function(){})},800)}});
function sync(){if(busy)return busy;
 busy=user().then(function(u){if(!u){if(me())ls(K,null);return false}
  if(!ls(DER))ls(DER,u.uid);var r=X.ref(db,'users/'+u.uid);
  return X.get(r).then(function(s){var v=s.val(),rem=null;try{rem=v&&v.save?JSON.parse(v.save):null}catch(e){}
   var loc=mine(),avant=W.PC&&PC.pts?PC.pts():0,m=merge(loc,rem),ch=apply(m,loc);
   if(avant>=0&&W.PC&&PC.pts&&PC.pts()<0&&page()!=='cartes')feter({b:['Bobines déjà dépensées','Tu les avais aussi utilisées sur un autre appareil. Ton solde remonte à chaque partie.']});
   return X.set(r,{save:JSON.stringify(m),t:X.serverTimestamp(),v:1}).then(function(){return pushProfile(u).catch(function(){})}).then(function(){var a=me()||{};a.sync=Date.now();ls(K,JSON.stringify(a));return ch})})
 }).then(function(ch){busy=null;return ch},function(e){busy=null;throw e});
 return busy}

/* ---- connexion ---- */
function nativeToken(){
 if(!slInit)slInit=SL.initialize({google:{webClientId:WEB_CLIENT_ID,skipAuthOnlyAuthorizationAfterSignIn:true}});
 return slInit.then(function(){return SL.login({provider:'google',options:{}})}).then(function(r){
  var t=r&&r.result&&r.result.idToken;if(!t)throw new Error('jeton');return t})}
function signIn(){
 var p;
 if(NATIVE){if(!SL)return Promise.reject(new Error('module'));
  p=nativeToken().then(function(t){return load().then(function(){return X.signInWithCredential(auth,X.GoogleAuthProvider.credential(t))})})}
 else if(X)p=X.signInWithPopup(auth,new X.GoogleAuthProvider());  /* appel direct : la fenêtre doit s'ouvrir pendant le clic */
 else p=load().then(function(){return X.signInWithPopup(auth,new X.GoogleAuthProvider())});
 return p.then(function(c){var u=c.user,autre;try{autre=change(u.uid)}catch(e){return X.signOut(auth).catch(function(){}).then(function(){throw e})}
  ls(K,JSON.stringify({uid:u.uid,name:u.displayName||'',email:u.email||''}));ls(ASK,'1');
  return sync().then(function(ch){return ch},function(e){if(!autre)throw e;return true}).then(function(ch){return parTour().then(function(){return ch},function(){return ch})}).then(function(ch){
   if(!autre)return ch;feter({b:['Changement de compte','Chaque compte garde sa propre progression. L’autre retrouvera la sienne en se reconnectant.']});
   setTimeout(function(){location.reload()},60);return true})})}
/* ce qui vient d'être joué part d'abord vers le compte */
function signOut(){return (me()?sync().catch(function(){}):Promise.resolve()).then(user).then(function(u){return pushDrop(u)},function(){}).then(function(){return X.signOut(auth)}).then(function(){if(NATIVE&&SL)return SL.logout({provider:'google'}).catch(function(){})}).then(function(){ls(K,null)})}
function reauth(u){if(NATIVE)return nativeToken().then(function(t){return X.reauthenticateWithCredential(u,X.GoogleAuthProvider.credential(t))});
 return X.reauthenticateWithPopup(u,new X.GoogleAuthProvider())}
function del(){return user().then(function(u){if(!u){ls(K,null);return}
 var c=(me()||{}).code;return X.get(X.ref(db,'filleuls/'+u.uid)).then(function(s){var v=s.val();return Promise.all([v&&v.p?X.remove(X.ref(db,'parrains/'+v.p+'/'+u.uid)):null,X.remove(X.ref(db,'parrains/'+u.uid))]).then(function(){return X.remove(X.ref(db,'filleuls/'+u.uid))})}).catch(function(){}).then(function(){return X.get(X.ref(db,'mydefis/'+u.uid))}).then(function(sn){return Promise.all(Object.keys(sn.val()||{}).map(function(id){return X.remove(X.ref(db,'defis/'+id)).catch(function(){})}))},function(){}).then(function(){return X.get(X.ref(db,'friends/'+u.uid))}).then(function(sn){var fr=Object.keys(sn.val()||{});return Promise.all(fr.map(function(f){return Promise.all([X.remove(X.ref(db,'friends/'+f+'/'+u.uid)).catch(function(){}),X.remove(X.ref(db,'invites/'+f+'/'+u.uid)).catch(function(){})])}))},function(){}).then(function(){return Promise.all([X.remove(X.ref(db,'friends/'+u.uid)),X.remove(X.ref(db,'requests/'+u.uid)),X.remove(X.ref(db,'profiles/'+u.uid)),X.remove(X.ref(db,'mydefis/'+u.uid)),X.remove(X.ref(db,'invites/'+u.uid)),X.remove(X.ref(db,'push/'+u.uid)),c?X.remove(X.ref(db,'codes/'+c)):null].map(function(p){return p&&p.catch(function(){})}))}).then(function(){return X.remove(X.ref(db,'users/'+u.uid))}).then(function(){ls('pc-amis-att',null);ls('pc-push-k',null);return X.deleteUser(u).catch(function(e){if(e&&e.code==='auth/requires-recent-login')return reauth(u).then(function(){return X.deleteUser(u)});throw e})})
 }).then(function(){if(NATIVE&&SL)return SL.logout({provider:'google'}).catch(function(){})}).then(function(){ls(K,null);ls(DER,null)})}
function oops(e){var c=e&&(e.code||e.message)||'';
 if(/popup-closed|cancelled-popup|canceled|cancelled|USER_CANCELED|annul/i.test(c))return '';
 if(/popup-blocked/.test(c))return 'Ton navigateur a bloqué la fenêtre Google. Autorise-la puis réessaie.';
 if(/network|reseau/i.test(c)||!navigator.onLine)return 'Pas de connexion internet. Réessaie plus tard.';
 var t=String(e&&(e.code||e.message||e.errorMessage)||'').replace(/\s+/g,' ').slice(0,140);return 'La connexion n’a pas abouti. Réessaie dans un instant.'+(t?' (détail : '+t+')':'')}

/* ---- interface ---- */
var G='<svg class="gg" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
var G_=G;
var css='.acg{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;height:50px;border:0;border-radius:14px;background:#fff;color:#1f1f1f;font:600 15.5px Archivo,system-ui,sans-serif;cursor:pointer}'
+'.acg .gg{width:20px;height:20px}.acg[disabled]{opacity:.6}'
+'.ac{font-family:Archivo,sans-serif;padding:16px;border-radius:20px;background:#17191c;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.08);text-align:left}'
+'.ac b{display:block;font-size:15.5px;color:#fff}.ac small{display:block;margin-top:4px;font-size:13.5px;line-height:1.4;color:#a9a9af}'
+'.ac .acb{display:grid;gap:8px;margin-top:12px}.ac .acl{display:flex;gap:8px}.ac .acl button{flex:1;height:44px;border:0;border-radius:12px;background:rgba(255,255,255,.08);color:#e4e4e8;font:600 14px Archivo,system-ui,sans-serif;cursor:pointer}'
+'.ac .acl .acd{background:rgba(255,80,80,.12);color:#ff8a8a}.ac .acm{margin-top:8px;font-size:13px;color:#ffd23f;min-height:0}.ac .acm:empty{display:none}'
+'.ac .acu{display:flex;align-items:center;gap:12px}.ac .acu i{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:#c8ff2e;color:#0a0a0a;font:400 20px Anton,sans-serif;font-style:normal}'
+'.acof{margin:18px 0 0}.acof .later{background:none;border:0;color:#8d8d92;font:600 14px Archivo,system-ui,sans-serif;height:40px;cursor:pointer}';
css+='.acn button{font:700 13px Archivo,sans-serif;color:#c8ff2e;background:none;border:1px solid #c8ff2e;border-radius:999px;padding:4px 10px;margin-left:6px;cursor:pointer}.acn button[disabled]{opacity:.5}';
function style(){if(d.getElementById('ac-css'))return;var s=d.createElement('style');s.id='ac-css';s.textContent=css;d.head.appendChild(s)}

function card(el){style();var a=me();el.classList.add('ac');
 if(!a){el.innerHTML='<b>Ton compte (facultatif)</b><small>Tu joues sans compte. Connecte-toi pour retrouver ta progression sur tous tes appareils, dans l’appli comme sur cadreum.fr.</small>'
  +'<div class="acb"><button type="button" class="acg">'+G+'Continuer avec Google</button></div><p class="acm" aria-live="polite"></p>';
  if(!NATIVE)load().catch(function(){});
  el.querySelector('.acg').onclick=function(){var b=this,m=el.querySelector('.acm');b.disabled=true;m.textContent='';
   signIn().then(function(ch){pushInit(true);if(ch&&W.PC_HUB){location.reload();return}card(el);parFin2()},function(e){b.disabled=false;m.textContent=oops(e)})};
  return}
 var t=a.sync?'Progression synchronisée.':'Synchronisation…';
 el.innerHTML='<div class="acu">'+(W.PC_AV&&W.PC_AV.mine()?'<i style="background:none;overflow:hidden">'+W.PC_AV.svg(W.PC_AV.mine(),40)+'</i>':'<i>'+esc((a.name||a.email||'?').trim().charAt(0).toUpperCase())+'</i>')+'<div><b>'+esc(a.name||'Connecté')+'</b><small>'+esc(a.email)+'</small></div></div>'
  +'<small class="acs">Connecté avec Google. '+t+'</small>'+(PN?'<small class="acs acn"></small>':'')
  +'<div class="acb acl"><button type="button" class="aco">Se déconnecter</button><button type="button" class="acd">Supprimer mon compte</button></div><p class="acm" aria-live="polite"></p>';
 var m=el.querySelector('.acm');notifRow(el.querySelector('.acn'));
 el.querySelector('.aco').onclick=function(){signOut().then(function(){card(el)},function(e){m.textContent=oops(e)})};
 el.querySelector('.acd').onclick=function(){
  var go=function(ok){if(!ok)return;m.textContent='Suppression…';del().then(function(){card(el);var m2=el.querySelector('.acm');if(m2)m2.textContent='Compte supprimé. Ta progression reste sur cet appareil.'},function(e){m.textContent=oops(e)||'Suppression annulée.'})};
  if(W.PC&&PC.ask)PC.ask('Supprimer ton compte ?','Ta sauvegarde en ligne et ton compte Moteur ! seront effacés définitivement. Ta progression reste sur cet appareil.','Supprimer','Annuler',go);
  else go(confirm('Supprimer ton compte et ta sauvegarde en ligne ?'))}}

function offer(box){if(me()||ls(ASK)||ls('pc-par-code')||!box||box.querySelector('.acof'))return;
 if(!NATIVE&&!navigator.onLine)return;
 style();ls(ASK,'1');var el=d.createElement('div');el.className='ac acof';
 el.innerHTML='<b>Sauvegarde ta progression</b><small>Retrouve ton niveau et tes cartes sur tous tes appareils. C’est facultatif.</small><div class="acb"><button type="button" class="acg">'+G+'Continuer avec Google</button><button type="button" class="later">Plus tard</button></div><p class="acm" aria-live="polite"></p>';
 box.appendChild(el);if(!NATIVE)load().catch(function(){});
 el.querySelector('.later').onclick=function(){el.remove()};
 el.querySelector('.acg').onclick=function(){var b=this,m=el.querySelector('.acm');b.disabled=true;
  signIn().then(function(){el.innerHTML='<b>C’est fait.</b><small>Ta progression est sauvegardée. Tu retrouves ton compte dans Réglages.</small>'},function(e){b.disabled=false;m.textContent=oops(e)})}}

/* fin de partie : sauvegarde si connecté, sinon proposition (une seule fois) */
var tm=null;
function ended(box){var D=W.PC_DEFI;track('fin/'+page());setTimeout(function(){parFin(box)},450);
 if(D&&D.link&&D.playing&&!D.done){finishLink(box);if(!me())offer(box);return}
 if(me()){clearTimeout(tm);tm=setTimeout(function(){sync().catch(function(){})},1500);if(D&&D.playing&&!D.done)finishDefi(box);else challengeCard(box)}else{challengeCard(box);offer(box)}}
function watch(){['gend','fend'].forEach(function(id){var e=d.getElementById(id);if(!e)return;
 new MutationObserver(function(){if(!e.hidden)ended(e.querySelector('.gend')||e)}).observe(e,{attributes:true,attributeFilter:['hidden']})})}


/* ---- amis ---- */
var AL='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function dN(){var t=new Date();return Math.round((new Date(t.getFullYear(),t.getMonth(),t.getDate())-new Date(2026,11,17))/864e5)+1}
function pname(){var n=(ls('cadreum-frise-nom')||'').trim();if(!n||/^joueur$/i.test(n))n=((me()||{}).name||'').split(' ')[0];return (n||'Joueur').slice(0,24)}
function ymd(t){return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')}
function mon(back){var t=new Date();t.setHours(12,0,0,0);t.setDate(t.getDate()-(t.getDay()+6)%7-(back||0));return ymd(t)}
/* pour les échanges : combien de cartes, et lesquelles sont en double (les plus récentes, 500 au plus) */
function cartes(){var t=ls('pc-cartes');if(!t)return null;var n=0,l=[];COL.lire(t).c.forEach(function(v,i){var q=v[0]-v[1];if(q>0)n++;if(q>1)l.push(i)});return n?{n:n,d:l.slice(-500).join('.')}:null}
function profile(){var P=W.PC||{},xp=num(ls('pc-xp'))||0,L=P.lvl?P.lvl(xp):1,run=0,j=null;
 try{run=(P.run?P.run():{}).s||0}catch(e){}try{j=JSON.parse(ls('cadreum-frise-jour')||'null')}catch(e){}
 var o={name:pname(),xp:xp,lvl:L,title:P.title?P.title(L):'',run:run,games:num(ls('pc-games'))||0,t:X.serverTimestamp()};
 if(j&&j.n)o.jour={n:j.n,won:!!j.won,placed:j.placed||0,score:j.score||0,note:Math.max(0,Math.min(j.placed||0,10-(3-(j.lives||0))))};
 var HI={};try{HI=JSON.parse(ls('pc-hist')||'{}')||{}}catch(e){}var M0=mon(0),M1=mon(7),wx=0,wn=0,px=0;
 for(var k in HI){var h=HI[k]||{};if(k>=M0){wx+=+h.x||0;wn+=+h.n||0}else if(k>=M1)px+=+h.x||0}
 o.wk={d:M0,x:wx,n:wn};o.wp={d:M1,x:px};
 var c=(me()||{}).code;if(c)o.code=c;var cx=cartes();if(cx)o.cx=cx;var av=W.PC_AV&&W.PC_AV.mine();if(av)o.av=av;return o}
function pushProfile(u){return X.set(X.ref(db,'profiles/'+u.uid),profile())}
function code(u){var a=me()||{};if(a.code)return Promise.resolve(a.code);
 return X.get(X.ref(db,'profiles/'+u.uid+'/code')).then(function(s){if(s.val())return s.val();
  var tries=0;function claim(){var c='';for(var i=0;i<6;i++)c+=AL[Math.floor(Math.random()*AL.length)];
   return X.set(X.ref(db,'codes/'+c),u.uid).then(function(){return c},function(e){if(++tries<6)return claim();throw e})}
  return claim()}).then(function(c){var a=me()||{};a.code=c;ls(K,JSON.stringify(a));return pushProfile(u).then(function(){return c})})}
function addFriend(u,c){c=String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length!==6)return Promise.reject(new Error('code'));
 return X.get(X.ref(db,'codes/'+c)).then(function(s){var f=s.val();if(!f)throw new Error('introuvable');if(f===u.uid)throw new Error('soi');
  /* son profil ne se lit que s'il m'a déjà ajouté : dans ce cas, pas de nouvelle demande, on est amis tout de suite */
  var lien=function(){return X.get(X.ref(db,'profiles/'+f)).then(function(p){return !!p.val()},function(){return false})};
  return X.get(X.ref(db,'friends/'+u.uid+'/'+f)).then(function(a){a=a.val();return lien().then(function(l){if(a&&l)throw new Error('deja-ami');
   return X.set(X.ref(db,'friends/'+u.uid+'/'+f),true).then(function(){
    if(l){notify('ami-ok',f);return X.remove(X.ref(db,'requests/'+u.uid+'/'+f)).catch(function(){}).then(function(){return f})}
    return X.set(X.ref(db,'requests/'+f+'/'+u.uid),{name:pname(),t:X.serverTimestamp()}).then(function(){var p=JSON.parse(ls('pc-amis-att')||'{}');p[f]=c;ls('pc-amis-att',JSON.stringify(p));notify('ami',f);return f})})})})})}
function accept(u,f){return X.set(X.ref(db,'friends/'+u.uid+'/'+f),true).then(function(){notify('ami-ok',f);return X.remove(X.ref(db,'requests/'+u.uid+'/'+f))})}
/* refuser efface la demande des deux côtés : elle ne reste pas « en attente » chez celui qui l'a envoyée */
function refuse(u,f){return X.remove(X.ref(db,'requests/'+u.uid+'/'+f)).then(function(){return X.remove(X.ref(db,'friends/'+f+'/'+u.uid)).catch(function(){})})}
/* retirer un ami, ou annuler une demande envoyée : l'autre ne la voit plus */
function unfriend(u,f){return X.remove(X.ref(db,'friends/'+u.uid+'/'+f)).then(function(){return Promise.all([X.remove(X.ref(db,'friends/'+f+'/'+u.uid)).catch(function(){}),X.remove(X.ref(db,'requests/'+f+'/'+u.uid)).catch(function(){})])})}
function loadFriends(u){return Promise.all([X.get(X.ref(db,'friends/'+u.uid)),X.get(X.ref(db,'requests/'+u.uid))]).then(function(r){
 var fr=r[0].val()||{},rq=r[1].val()||{},ids=Object.keys(fr);
 return Promise.all(ids.map(function(f){return X.get(X.ref(db,'profiles/'+f)).then(function(s){return{uid:f,p:s.val()}},function(e){return{uid:f,p:null,ko:!/denied/i.test(String(e&&(e.code||'')+' '+(e&&e.message)))}})}))
  .then(function(list){return{list:list,req:Object.keys(rq).map(function(k){return{uid:k,name:(rq[k]||{}).name||'Quelqu’un'}})}})})}

var css2='.am .amc{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;border-radius:18px;background:#202227;margin-top:12px}'
+'.am .amc b{font:400 30px/1 Anton,sans-serif;letter-spacing:.08em;color:#c8ff2e}.am .amc small{margin:0 0 4px}'
+'.am .amc button,.am .amf button,.am .amr button{border:0;border-radius:12px;height:42px;padding:0 14px;font:700 14px Archivo,system-ui,sans-serif;cursor:pointer;background:#c8ff2e;color:#0a0a0a}'
+'.am .amf{display:flex;gap:8px;margin-top:12px}.am .amf input{flex:1;min-width:0;height:42px;border:0;border-radius:12px;background:#202227;color:#fff;padding:0 14px;font:700 17px Archivo,system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase}'
+'.am .amf input::placeholder{letter-spacing:0;text-transform:none;font-weight:500;color:#77777c}'
+'.am .amh{margin:22px 2px 10px;font:700 12px Archivo,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#8d8d92}'
+'.am .amr{display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:16px;background:#1b1d21;margin-top:8px}.am .amr span{flex:1;font-size:14.5px;color:#e4e4e8}.am .amr .no{background:rgba(255,255,255,.08);color:#e4e4e8}'
+'.am .amk{display:flex;align-items:center;justify-content:space-between;gap:10px}.am .amt{display:flex;gap:4px;padding:3px;border-radius:999px;background:#17191c;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.08);text-transform:none;letter-spacing:0}.am .amt button{padding:6px 11px;border-radius:999px;font:700 12.5px Archivo,sans-serif;color:#a9a9af;background:none}.am .amt button[aria-selected="true"]{background:#c8ff2e;color:#0a0a0a}'+'.am .amw{display:block;font-size:12.5px;color:#8d8d92;margin:-2px 0 2px}.am .amlw{display:flex;gap:10px;align-items:center;padding:10px 14px;border-radius:16px;background:linear-gradient(90deg,rgba(255,210,63,.16),rgba(255,210,63,.04));box-shadow:inset 0 0 0 1.5px rgba(255,210,63,.35);font-size:14px;color:#f2e7c4}.am .amlw b{color:#ffd23f}'+'.am .amr.env span b{display:block;color:#fff}.am .amr.env em{display:block;margin-top:2px;font-style:normal;font-size:13px;color:#a9a9af}.pod{display:flex;align-items:flex-end;gap:10px;margin:8px 0 2px;padding:14px 12px 13px 16px;border-radius:18px;background:radial-gradient(90% 120% at 82% 100%,rgba(200,39,61,.34),transparent 70%),#1a1517;box-shadow:inset 0 0 0 1.5px rgba(255,210,120,.2)}.pod p{flex:1;min-width:0;align-self:center;margin:0}.pod b{display:block;font:400 18px/1.2 Anton,Impact,sans-serif;text-transform:uppercase;color:#fff;text-wrap:balance}.pod small{display:block;margin-top:6px;font-size:13px;line-height:1.35;color:#cdbfc2}.pod>div{flex:none;display:flex;align-items:flex-end;gap:5px}.pod span{width:54px;font:600 11px/1.2 Archivo,system-ui,sans-serif;text-align:center;color:#e8dfe0}.pod img{display:block;width:40px;height:64px;margin:0 auto 5px;filter:drop-shadow(0 4px 8px rgba(0,0,0,.6))}.pod .p0 img{width:50px;height:80px}.pod em{display:block;font:400 17px/1.15 Anton,Impact,sans-serif;font-style:normal;color:#ffd23f}.pod .p1 em{color:#d8dce3}.pod .p2 em{color:#e3a06a}.pod.non img{filter:grayscale(.9) brightness(.7)}'+'.am .amp.top1 .rk{color:#ffd23f}.am .amp.top2 .rk{color:#d8dce3}.am .amp.top3 .rk{color:#e3a06a}'+'.am .aml{display:grid;gap:8px}.am .amp{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:18px;background:#17191c;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.06)}'
+'.am .amp.me{box-shadow:inset 0 0 0 1.5px rgba(200,255,46,.45)}.am .amp .rk{width:18px;font:400 18px Anton,sans-serif;color:#77777c;text-align:center}'
+'.am .amp i{flex:none;display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:#2b2e35;color:#fff;font:400 20px Anton,sans-serif;font-style:normal}.am .aml[hidden]{display:none}.am .amp.me i{background:#c8ff2e;color:#0a0a0a}.am .amp i.pav,.am .amp.me i.pav{background:none;overflow:hidden}.am .amp.me i.pav{box-shadow:0 0 0 2px #c8ff2e}'
+'.am .amp .ab{flex:1;min-width:0}.am .amp .ab b{display:block;font-size:15.5px;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.am .amp .ab small{display:block;margin:2px 0 0;font-size:12.5px;color:#a9a9af}'
+'.am .amp .ax{text-align:right}.am .amp .ax b{display:block;font:400 20px/1 Anton,sans-serif;color:#fff}.am .amp .ax small{margin:3px 0 0;font-size:12px}'
+'.am .amp .fj{display:inline-block;white-space:nowrap;margin-top:4px;padding:2px 8px;border-radius:99px;font-size:11.5px;font-weight:700;background:rgba(255,255,255,.07);color:#a9a9af}.am .amp .fj.ok{background:rgba(200,255,46,.14);color:#c8ff2e}'
+'.am .amp .x{flex:none;width:30px;height:30px;border:0;border-radius:50%;background:none;color:#77777c;font-size:18px;cursor:pointer}'
+'.am .amp.wait{opacity:.7}.am .ame{padding:18px;border-radius:18px;background:#17191c;color:#a9a9af;font-size:14px;line-height:1.45;text-align:center}';

/* ---- parrainage : 1 000 bobines chacun, dès que le nouveau a fini sa première partie ; et pour deux joueurs confirmés, dès qu'ils sont amis ----
   filleuls/<moi> : mon parrain, une seule fois par compte. parrains/<parrain>/<moi> : écrit quand ma première partie est finie.
   « pc-parrain » garde ce qui a déjà été crédité : « m » pour mon bonus de nouveau joueur, puis un jeton par ami (filleul ou ami ajouté) : le même
   ami ne compte jamais deux fois, même retiré puis rajouté. « pc-par-ami » : le code d'un ami entré sans être connecté. */
var PMAX=10,AMSG='';
function nf(n){return W.PC&&PC.nf?PC.nf(n):String(n)}
function pjet(){var s=ls('pc-parrain');return s?s.split('.'):[]}
function pfil(){return pjet().filter(function(x){return x!=='m'}).length}
function pcred(l){var s=pjet(),n=s.length;l.forEach(function(x){if(s.indexOf(x)<0)s.push(x)});if(s.length>n)ls('pc-parrain',s.join('.'))}
function parEtat(u){return Promise.all([X.get(X.ref(db,'filleuls/'+u.uid)),X.get(X.ref(db,'parrains/'+u.uid))]).then(function(r){var e=r[1].val()||{};
 return{moi:r[0].val(),eux:Object.keys(e).map(function(k){var v=e[k]||{};return{u:k,j:hkey(k),n:String(v.name||'Un ami'),t:+v.t||0}}).sort(function(a,b){return a.t-b.t})}})}
/* j'entre le code d'un ami : la demande d'ami part toujours ; le parrainage, seulement si je suis nouveau et sans parrain */
function parrainer(u,c){c=String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
 return addFriend(u,c).then(function(f){return parEtat(u).then(function(E){
   if(E.moi||!(W.PC&&PC.parNeuf&&PC.parNeuf())||pjet().indexOf(hkey(f))>=0||E.eux.some(function(x){return x.u===f}))return{ami:1,vu:pjet().indexOf(hkey(f))>=0||!!(E.moi&&E.moi.p===f)};
   return X.set(X.ref(db,'filleuls/'+u.uid),{p:f,c:c,t:X.serverTimestamp()}).then(function(){ls('pc-par-code',c);track('parrainage/code');return{ok:1}})},function(){return{}})})}
/* ma première partie est finie : mon parrain est prévenu et mes bobines arrivent */
function parValide(u,E){if(!E.moi||pjet().indexOf('m')>=0||!((num(ls('pc-games'))||0)>0))return Promise.resolve(false);var r=X.ref(db,'parrains/'+E.moi.p+'/'+u.uid);
 return X.get(r).then(function(s){return s.val()?null:X.set(r,{name:pname(),t:X.serverTimestamp()}).then(function(){notify('parrain',E.moi.p)})})
  .then(function(){pcred(['m']);ls('pc-par-code',null);ls('pc-par-de',null);track('parrainage/filleul');return true})}
/* les filleuls arrivés depuis la dernière fois, dix au plus en tout */
function parRecolte(E){var T=pjet(),l=E.eux.filter(function(x){return T.indexOf(x.j)<0}).slice(0,Math.max(0,PMAX-pfil()));if(l.length){pcred(l.map(function(x){return x.j}));track('parrainage/parrain')}return l.map(function(x){return x.n})}
/* chaque ami ajouté vaut un parrainage, une fois la demande acceptée et une partie finie de chaque côté ; mon parrain, lui, est déjà compté */
function amiRecolte(u,E){if(!((num(ls('pc-games'))||0)>0)||pfil()>=PMAX)return Promise.resolve([]);
 return X.get(X.ref(db,'friends/'+u.uid)).then(function(s){var T=pjet(),ids=Object.keys(s.val()||{}).filter(function(f){return T.indexOf(hkey(f))<0&&!(E.moi&&E.moi.p===f)});
  return Promise.all(ids.map(function(f){return X.get(X.ref(db,'profiles/'+f)).then(function(x){var p=x.val();return p&&(+p.games||0)>0?{j:hkey(f),n:String(p.name||'Un ami')}:null},function(){return null})}))}).then(function(l){
  var T=pjet();l=l.filter(function(x){return x&&T.indexOf(x.j)<0}).slice(0,Math.max(0,PMAX-pfil()));if(l.length){pcred(l.map(function(x){return x.j}));track('parrainage/ami')}return l.map(function(x){return x.n})})}
/* le tour complet : à l'ouverture, après une connexion, en fin de partie. Ce qui est gagné attend d'être fêté (la page peut se recharger entre-temps) */
function parTour(){return user().then(function(u){if(!u)return null;return parEtat(u).then(function(E){var c=ls('pc-par-code'),k='pc-par-code';if(!c||E.moi){k='pc-par-ami';c=ls(k)}
  if(!c)return E;return parrainer(u,c).then(function(r){if(k==='pc-par-ami'||!r.ok)ls(k,null);AMSG=parDit(r);return parEtat(u)},function(e){if(parErr(e)){ls(k,null);AMSG=parErr(e);return E}throw e})}).then(function(E){
   return parValide(u,E).then(function(m){var x=parRecolte(E);return amiRecolte(u,E).catch(function(){return[]}).then(function(y){var o=null;if(!m&&!x.length&&!y.length)return{moi:false,eux:[],amis:[]};
    try{o=JSON.parse(sessionStorage.getItem('pc-par-fete')||'null')}catch(e){}o=o||{moi:false,eux:[]};o.moi=o.moi||m;o.eux=o.eux.concat(x);o.amis=(o.amis||[]).concat(y);try{sessionStorage.setItem('pc-par-fete',JSON.stringify(o))}catch(e){}
    if(y.length)AMSG='';sync().catch(function(){});return{moi:m,eux:x,amis:y}})})})})}
function parErr(e){var c=e&&e.message;return c==='code'?'Un code a 6 caractères.':c==='introuvable'?'Ce code n’existe pas. Vérifie-le avec ton ami.':c==='soi'?'C’est ton propre code !':c==='deja-ami'?'Vous êtes déjà amis.':''}
function parDit(r){return r.ok?'':r.ami&&!r.vu&&pfil()<PMAX?'Demande envoyée. Dès que ton ami accepte, vous gagnez '+nf(PC.PAR)+' bobines chacun.':'Ta demande d’ami est partie.'}
/* ce qui est à fêter attend dans la session, jusqu'à ce que le joueur l'ait vu : la page peut se recharger entre-temps.
   {g: bobines, t: titre, p: phrase, k: pack gagné, m: médailles}, ou {b: [titre, phrase]} pour une simple annonce en bas de l'écran */
function file(l){if(l)try{sessionStorage.setItem('pc-fetes',JSON.stringify(l))}catch(e){}else try{return JSON.parse(sessionStorage.getItem('pc-fetes')||'[]')||[]}catch(e){return[]}}
function feter(o){file(file().concat(o).slice(-8))}
function feterObj(N){if(!N||!N.length)return;var n=N.length,g=N.reduce(function(s,o){return s+o.b},0);feter({g:g,t:n>1?n+' objectifs atteints':'Objectif atteint',p:n>1?'Va voir ta vitrine s’allumer.':'<strong>'+N[0].t+'</strong><br>'+N[0].d,m:N.slice(0,3).map(function(o){return o.k})})}
function parFete(apres){var r=null,F=[];try{r=JSON.parse(sessionStorage.getItem('pc-par-fete')||'null');sessionStorage.removeItem('pc-par-fete')}catch(e){}
 if(r){var P=PC.PAR;if(r.moi)F.push({g:P,t:'Parrainage',p:'Bienvenue ! L’ami qui t’a invité gagne autant que toi.'});
 var x=r.eux||[],n=x.length;if(n)F.push({g:P*n,t:'Parrainage réussi',p:n===1?esc(x[0])+' a fini sa première partie grâce à ton invitation.':n===2?esc(x[0])+' et '+esc(x[1])+' ont fini leur première partie grâce à ton invitation.':n+' amis ont fini leur première partie grâce à ton invitation.'});
 var y=r.amis||[],k=y.length;if(k)F.push({g:P*k,t:k===1?'Nouvel ami':'Nouveaux amis',p:k===1?esc(y[0])+' et toi êtes amis : '+nf(P)+' bobines chacun.':k+' amis ajoutés, et '+nf(P)+' bobines pour chacun d’eux aussi.'})}
 F=F.concat(file());file(F);if(!F.length)return false;if(d.querySelector('.pfe'))return true;
 (function suite(){var l=file(),f=l[0];if(!f){if(apres)apres();return}if(f.b){file(l.slice(1));banner(f.b[0],f.b[1]);return suite()}fete(f,suite)})();return true}
var PNOM={tapis:['Un Tapis rouge','Ouvrir mon Tapis rouge'],avant:['Une Avant-première','Ouvrir mon Avant-première'],seance:['Une Séance','Ouvrir ma Séance']};
function fete(o,suite){style4();var G=+o.g||0,calme=W.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches,e=d.createElement('div');e.className='pfe'+(o.k?' pq':'');e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');e.setAttribute('aria-label',(W.PC_T||String)(o.t));
 var M=o.m&&PC.objetsDe?PC.objetsDe(o.m):[];
 e.innerHTML='<div class="pfe-c">'+(M.length?'<div class="pfe-m n'+M.length+'" aria-hidden="true">'+M.join('')+'</div>':'')+(o.k?'<img src="'+CBASE+'cartes/mini-'+o.k+'-'+(W.PC_LANG||'fr')+'.webp" width="150" height="240" alt="">':'')+'<small>'+o.t+'</small>'
  +(o.k?'<h3>'+PNOM[o.k][0]+'</h3>':'<b><span data-notr>+'+(calme?nf(G):'0')+'</span>'+PC.piece(54)+'</b>')+'<p>'+o.p+'</p><button type="button" class="o">'+(o.k?PNOM[o.k][1]:'Ouvrir un pack')+'</button><button type="button" class="n">Continuer</button></div>';d.body.appendChild(e);
 var fini=false,vu=function(){file(file().slice(1))},ferme=function(){if(fini)return;fini=true;vu();if(PC._dlg===ferme)PC._dlg=null;e.classList.remove('on');setTimeout(function(){e.remove();suite()},220)};PC._dlg=ferme;
 e.querySelector('.n').onclick=ferme;e.querySelector('.o').onclick=function(){if(!fini){fini=true;vu()}PC.go(o.k?'cartes.html#ouvrir='+o.k:'cartes.html#packs')};requestAnimationFrame(function(){e.classList.add('on')});try{e.querySelector('.o').focus({preventScroll:true})}catch(z){}
 if(PC.tap)PC.tap('HEAVY');if(calme)return;
 if(!o.k){var s=e.querySelector('b span'),t0=0;requestAnimationFrame(function f(q){t0=t0||q;var x=Math.min(1,Math.max(0,(q-t0-250)/900));s.textContent='+'+nf(G*(1-Math.pow(1-x,3)));if(x<1)requestAnimationFrame(f)})}
 for(var i=0;i<20;i++)(function(){var c=d.createElement('i');c.innerHTML=PC.piece(16+Math.floor(Math.random()*20));e.insertBefore(c,e.firstChild);var a=Math.random()*6.283,l=80+Math.random()*200,x=Math.cos(a)*l,y=Math.sin(a)*l*.8-70,o=Math.random()*720-360;
  c.animate([{transform:'translate(-50%,-50%) scale(.2)',opacity:0},{transform:'translate(calc(-50% + '+x+'px),calc(-50% + '+y+'px)) rotate('+o/2+'deg)',opacity:1,offset:.32,easing:'cubic-bezier(.45,0,.9,.6)'},{transform:'translate(calc(-50% + '+x*1.3+'px),calc(-50% + '+(y+480)+'px)) rotate('+o+'deg)',opacity:0}],{duration:1500+Math.random()*900,delay:150+Math.random()*200,easing:'cubic-bezier(.1,.8,.3,1)',fill:'both'}).onfinish=function(){c.remove()}})()}

/* ---- le podium de la semaine : à partir de trois dans le classement, le premier gagne un Tapis rouge, le deuxième une Avant-première, le troisième une Séance ----
   Chacun compte sa place dans son propre classement, une fois la semaine finie. « pc-sem » garde « lundi~place » (0 : rien gagné) pour ne payer qu'une fois. */
var SEM0='2026-12-28',LOTS=['tapis','avant','seance'];
function semaine(rows,val,ko){var M=mon(7);if(M<SEM0||ko||!W.PC||!PC.semL)return 0;var l=ls('pc-sem')||'';if(('.'+l).indexOf('.'+M.replace(/-/g,'')+'~')>=0)return 0;
 var moi=rows.filter(function(p){return p.me})[0],v=moi?val(moi):0,r=rows.length>=3&&v>0?1+rows.filter(function(p){return !p.me&&val(p)>v}).length:0;if(r>3)r=0;
 ls('pc-sem',(l?l+'.':'')+M.replace(/-/g,'')+'~'+r);if(!r)return 0;
 feter({k:LOTS[r-1],t:['Premier de la semaine !','Deuxième de la semaine','Troisième de la semaine'][r-1],p:nf(v)+' XP entre amis la semaine dernière. Ton pack t’attend dans tes cartes.'});track('semaine/'+r);return r}

/* ---- les défis entre amis : le gagnant double les bobines de sa partie ----
   Celui qui relève est payé tout de suite, celui qui a lancé l'est quand il revient. « pc-duo » garde « défi~bobines » (0 : perdu ou nul).
   La même partie envoyée à plusieurs amis ne double qu'une fois */
/* une partie parfaite en Cinéphile, avec la plus longue série : 78 + 30 % */
var DUOMAX=101;
function duoVu(id){return ('.'+(ls('pc-duo')||'')).indexOf('.'+id+'~')>=0}
function duoPaie(id,g){if(duoVu(id))return false;var l=ls('pc-duo');ls('pc-duo',(l?l+'.':'')+id+'~'+Math.max(0,Math.round(g)||0));return true}
function duoDeja(L,D){return L.some(function(E){return E!==D&&E.from===D.from&&E.game===D.game&&E.seed===D.seed&&E.s1&&E.s1.score===D.s1.score&&new RegExp('(^|\\.)'+E.id+'~[1-9]').test(ls('pc-duo')||'')})}
function duoRegle(u,L){var g=0,N=[],P=[];L.forEach(function(D){if(D.from!==u.uid||!D.s2||D.game==='echange'||!D.s1||D.s1.pts==null||duoVu(D.id))return;var v=verdict(D,u.uid),x=v==='g'&&!duoDeja(L,D)?Math.min(DUOMAX,+D.s1.pts||0):0;duoPaie(D.id,x);if(v==='g'){g+=x;N.push(D)}else P.push([D,v])});
 if(N.length&&!g){var W0=N[0];feter({b:['Défi gagné',(W0.toName||'Ton ami')+' n’a pas battu ton score : '+pts(W0.s1)+' contre '+pts(W0.s2)+'.']})}
 else if(N.length)feter({g:g,t:N.length>1?N.length+' défis gagnés':'Défi gagné',p:(N.length>1?'Tes amis n’ont pas fait mieux que toi.':esc(N[0].toName||'Ton ami')+' n’a pas battu ton score : '+esc(pts(N[0].s1))+' contre '+esc(pts(N[0].s2))+'.')+'<br>Tes bobines comptent double.'});
 if(P.length){var D=P[0][0];feter({b:[P[0][1]==='e'?'Égalité avec '+(D.toName||'ton ami'):(D.toName||'Ton ami')+' a gagné ton défi',(GN[D.game]||D.game)+DP+pts(D.s2)+' contre '+pts(D.s1)+' pour toi.']})}
 return N.length+P.length}
/* fin de partie avec un code en attente : les bobines tombent, ou attendent la connexion */
function parFin(box){if(!ls('pc-par-code')||!box||box.querySelector('.pfi')||!W.PC)return;style4();var el=d.createElement('section'),r=box.querySelector('.pc-pts');el.className='pfi';if(r&&r.parentNode)r.parentNode.insertBefore(el,r.nextSibling);else box.appendChild(el);
 var G=nf(PC.PAR),dit=function(t,p){el.innerHTML='<span>'+PC.piece(40)+'</span><div><b>'+t+'</b><small>'+p+'</small></div>'},
  bravo=function(){if(pjet().indexOf('m')<0){if(AMSG){dit('Ce code n’a pas marché',AMSG);AMSG=''}else el.remove();return}try{var o=JSON.parse(sessionStorage.getItem('pc-par-fete')||'null');if(o){o.moi=false;if(o.eux.length)sessionStorage.setItem('pc-par-fete',JSON.stringify(o));else sessionStorage.removeItem('pc-par-fete')}}catch(e){}
   dit('+'+G+' bobines','Ton parrain gagne la même chose. De quoi ouvrir '+Math.floor(PC.PAR/300)+' Tapis rouges.');el.classList.add('on');var b=d.querySelector('.pcbo b');if(b)b.textContent=nf(PC.pts());if(PC.tap)PC.tap('HEAVY')};
 if(me()){dit(G+' bobines de parrainage','Un instant…');parTour().then(bravo,function(){dit(G+' bobines de parrainage','Elles arriveront dès que tu auras du réseau.')});return}
 dit(G+' bobines t’attendent','Connecte-toi pour les recevoir. Ton parrain gagne la même chose.');el.insertAdjacentHTML('beforeend','<button type="button" class="acg">'+G_+'Continuer avec Google</button><p class="acm" aria-live="polite"></p>');if(!NATIVE)load().catch(function(){});
 el.querySelector('.acg').onclick=function(){var b=this,m=el.querySelector('.acm');b.disabled=true;m.textContent='';signIn().then(bravo,function(e){b.disabled=false;m.textContent=oops(e)})}}
/* accueil : rappel tant qu'un code attend */
function parBandeau(){var q=d.getElementById('quests'),o=d.getElementById('parb');if(o)o.remove();if(!q||!W.PC||!PC.parNeuf||!ls('pc-par-code')||!PC.parNeuf())return;style4();var fini=(num(ls('pc-games'))||0)>0,b=d.createElement('button');b.type='button';b.id='parb';b.className='pfi on';
 b.innerHTML='<span>'+PC.piece(40)+'</span><div><b>'+nf(PC.PAR)+' bobines t’attendent</b><small>'+(fini?'Connecte-toi pour les recevoir.':'Finis ta première partie pour les recevoir.')+'</small></div>';
 b.onclick=function(){if(fini){var t=d.querySelector('[data-v="v-amis"]');if(t)t.click()}else PC.go('frise.html#jour')};q=d.getElementById('gr')||q;q.parentNode.insertBefore(b,q)}
/* fêter ce qui vient d'être gagné, puis remettre l'accueil à jour */
function parFin2(reste){var f=function(){if(W.PC&&PC.cagnotte)PC.cagnotte();parBandeau();var a=d.getElementById('amis');if(!reste&&a&&a.closest('.view.on')&&!a.querySelector('input:focus'))friends(a)};parBandeau();if(AMSG){var v=d.getElementById('v-amis');if(v&&!v.classList.contains('on')){banner('Code d’un ami',AMSG);AMSG=''}}if(!parFete(f)&&W.PC&&PC.cagnotte)PC.cagnotte()}
/* le billet d'invitation : en haut le code en six cases et la septième pour le copier ; en bas, dix fauteuils qui se remplissent */
var COPIE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M15 5.5A2.5 2.5 0 0 0 12.5 4h-6A2.5 2.5 0 0 0 4 6.500v6A2.5 2.5 0 0 0 5.500 15"/></svg>',COCHE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
function billet(c,E){return '<section class="bil"><div class="bil-a"><h3>Parraine un ami</h3><p><em data-notr>'+nf(PC.PAR)+'</em>'+PC.piece(21)+'<span>chacun</span></p><div class="bil-c" data-notr>'+(c||'??????').split('').map(function(x){return '<i aria-hidden="true">'+x+'</i>'}).join('')+'<button type="button" class="cp" aria-label="'+(W.PC_T||String)('Copier le code')+(c?' '+c:'')+'"'+(c?'':' disabled')+'>'+COPIE+'</button></div></div>'
 +'<div class="bil-b">'+rangee(E)+(c?'':'<button type="button" class="acg">'+G_+'Continuer avec Google</button>')+'</div></section>'}
/* la case où entrer le code d'un ami : toujours là, connecté ou non, nouveau joueur ou non */
function saisie(o){var g=nf(PC.PAR),plein=pfil()>=PMAX&&!o.neuf;return '<section class="sai"><div class="sai-h"><h3>'+(o.inv?'Un ami t’invite':'Entre le code d’un ami')+'</h3>'+(plein?'':'<b data-notr>+'+g+PC.piece(20)+'</b>')+'</div>'
 +'<div class="amf"><input id="amin" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done" placeholder="Code à 6 caractères" aria-label="Code d’un ami" value="'+esc(o.inv||'')+'"><button type="button" class="ad">Valider</button></div>'
 +'<p class="acm" aria-live="polite">'+esc(o.msg||'')+'</p><p class="sai-p">'+(plein?'Tes 10 parrainages sont déjà gagnés.':'Chaque ami ajouté compte comme un parrainage')+'</p></section>'}
function rangee(E){var n=Math.min(PMAX,pfil()),T=pjet(),l=((E||{}).eux||[]).filter(function(x){return T.indexOf(x.j)>=0}),h='';
 for(var i=0;i<PMAX;i++){var o=i<n,x=l[i]?l[i].n.trim().charAt(0).toUpperCase():'';h+='<svg viewBox="0 0 28 28" class="'+(o?'on':'')+'"><rect x="4" y="1" width="20" height="21" rx="6"/><rect class="b" x="3" y="17" width="22" height="9" rx="4"/><rect class="a" y="12" width="5" height="13" rx="2.5"/><rect class="a" x="23" y="12" width="5" height="13" rx="2.5"/>'+(o?'<text x="14" y="13.5">'+esc(x)+'</text>':'')+'</svg>'}
 return '<div class="rgf" role="img" aria-label="'+(n>1?n+' amis parrainés sur 10':n+' ami parrainé sur 10')+'"><div data-notr aria-hidden="true">'+h+'</div></div>'}
var css4='.sai{margin:12px 0 0;padding:16px 18px 15px;border-radius:22px;background:#1d1a12;box-shadow:inset 0 0 0 2px #e0a526}.sai-h{display:flex;align-items:center;justify-content:space-between;gap:10px}.sai h3{margin:0;font:400 23px/1.15 Anton,Impact,sans-serif;text-transform:uppercase;color:#fff}.sai-h b{flex:none;display:flex;align-items:center;gap:5px;font:400 21px/1 Anton,Impact,sans-serif;color:#ffd75e}'
+'.am .sai .amf input{height:54px;border-radius:14px;background:#0b0a07;color:#ffd75e;font:400 25px/54px Anton,Impact,sans-serif;letter-spacing:.14em;box-shadow:inset 0 0 0 1.5px rgba(255,215,94,.28)}.am .sai .amf input:focus{outline:2px solid #ffd75e;outline-offset:0}.am .sai .amf input::placeholder{font:500 16px/54px Archivo,system-ui,sans-serif;letter-spacing:0;color:#a59a7c;transform:translateY(-3px)}.am .sai .amf button{height:54px;padding:0 18px;border-radius:14px;font-size:15.5px}'
+'.sai-p{margin:10px 0 0;font:500 14px/1.4 Archivo,system-ui,sans-serif;color:#cfc7b1}.sai .acm{margin:10px 0 0;font:600 14.5px/1.4 Archivo,system-ui,sans-serif;color:#ffd75e}.sai .acm:empty,.sai .acm:not(:empty)+.sai-p{display:none}.am .amr span small{display:flex;align-items:center;gap:4px;margin-top:3px;font-size:13px;font-weight:600;color:#ffd75e}'
+'.am>:first-child{margin-top:16px}.am .pcc{margin-bottom:12px;background:#2a2008;box-shadow:inset 0 0 0 1.5px #8a6412}.am .pcc b{color:#ffdf73}.am .pcc small{color:#e8dcb8}.am .bil+.acm{margin:8px 4px 0;font:600 13px Archivo,sans-serif;color:#ffd23f}.am .bil+.acm:empty{display:none}.bil{position:relative;border-radius:22px;color:#2a1a00;background:linear-gradient(116deg,#ffe391,#ffcd45 30%,#f3ab20 66%,#ffd55c);-webkit-mask:radial-gradient(circle 11px at 0 150px,#0000 96%,#000) 0 0/51% 100% no-repeat,radial-gradient(circle 11px at 100% 150px,#0000 96%,#000) 100% 0/51% 100% no-repeat;mask:radial-gradient(circle 11px at 0 150px,#0000 96%,#000) 0 0/51% 100% no-repeat,radial-gradient(circle 11px at 100% 150px,#0000 96%,#000) 100% 0/51% 100% no-repeat}'
+'.bil-a{height:150px;padding:16px 18px 0;box-sizing:border-box}.bil h3{margin:0;font:400 28px/1.1 Anton,Impact,sans-serif;text-transform:uppercase;white-space:nowrap}.bil-a p{display:flex;align-items:center;gap:5px;margin:3px 0 11px;font:700 16px/22px Archivo,system-ui,sans-serif}.bil-a em{font-style:normal}'
+'.bil-c{display:grid;grid-template-columns:repeat(7,1fr);gap:5px}.bil-c i,.bil-c .cp{position:relative;display:grid;place-items:center;height:50px;border-radius:9px}.bil-c i{background:#2a1a00;color:#ffd75e;font:400 clamp(25px,8vw,31px)/1 Anton,Impact,sans-serif;font-style:normal;user-select:text;-webkit-user-select:text}.bil-c i::after{content:"";position:absolute;left:0;right:0;top:calc(50% - 1px);height:1.5px;background:#0a0600;opacity:.75}'
+'.bil-c .cp{padding:0;border:0;background:#fff8e2;color:#2a1a00;box-shadow:inset 0 0 0 2px #2a1a00;cursor:pointer;transition:background .15s}.bil-c .cp:active{transform:scale(.94)}.bil-c .cp svg{width:25px;height:25px}.bil-c .cp.ok{background:#2a1a00;color:#c8ff2e}.bil-c .cp[disabled]{opacity:.45;cursor:default}'
+'.bil-b{margin:0 15px;padding:15px 2px 16px;border-top:2.5px dotted rgba(42,26,0,.42)}.bil-b>button{width:100%;height:52px;border:0;border-radius:14px;cursor:pointer;font:700 16px Archivo,system-ui,sans-serif}'
+'.am .bils{margin:11px 4px 0;font-size:13.5px;line-height:1.45;color:#a9a9af}'
+'.rgf+.acg{margin-top:15px}.rgf>div{display:grid;grid-template-columns:repeat(10,1fr);gap:4px}.rgf>div svg{display:block;width:100%}.rgf rect{fill:rgba(74,44,0,.34)}.rgf .b{fill:rgba(74,44,0,.4)}.rgf .a{fill:rgba(74,44,0,.52)}.rgf .on rect{fill:#c8273d}.rgf .on .b{fill:#a51930}.rgf .on .a{fill:#7a0e20}.rgf text{font:800 11.5px Archivo,sans-serif;text-anchor:middle;fill:#fff}'
+'.pfi{display:flex;flex-wrap:wrap;align-items:center;gap:12px;width:100%;box-sizing:border-box;max-width:520px;margin:12px auto;padding:14px 16px;border:0;border-radius:22px;text-align:left;color:#2a1a00;background:linear-gradient(116deg,#ffe391,#ffcd45 36%,#f3ab20)}.pfi>div{flex:1;min-width:0}.pfi b{display:block;font:400 22px/1.12 Anton,Impact,sans-serif;text-transform:uppercase;color:#2a1a00}.pfi small{display:block;margin-top:2px;font:600 14px/1.35 Archivo,system-ui,sans-serif;color:#4d3300}.pfi .acm{flex-basis:100%;margin:0;font:600 13px Archivo,sans-serif;color:#7a1500}.pfi .acm:empty{display:none}.pfi.on svg{animation:pfi .7s cubic-bezier(.2,1.6,.4,1)}@keyframes pfi{from{transform:scale(.4) rotate(-90deg)}}'
+'.pfe{position:fixed;inset:0;z-index:2300;display:grid;place-items:center;padding:24px;overflow:hidden;opacity:0;transition:opacity .22s;background:radial-gradient(70% 50% at 50% 46%,rgba(150,95,0,.6),transparent),rgba(5,5,6,.95)}.pfe.on{opacity:1}.pfe>i{position:absolute;left:50%;top:46%;opacity:0;pointer-events:none}.pfe-c{position:relative;width:min(330px,100%);text-align:center}.pfe small{display:block;font:700 15px Archivo,sans-serif;color:#ffdf73}.pfe b{display:flex;align-items:center;justify-content:center;gap:10px;margin:10px 0 12px;font:400 76px/1 Anton,Impact,sans-serif;color:#fff;font-variant-numeric:tabular-nums}.pfe p{margin:0 0 24px;font:500 17px/1.4 Archivo,sans-serif;color:#e4e4e8;text-wrap:balance}.pfe button{display:block;width:100%;height:54px;border:0;border-radius:16px;cursor:pointer;font:700 16px Archivo,sans-serif}.pfe .o{background:#c8ff2e;color:#0a0a0a}.pfe .n{margin-top:8px;background:none;color:#c9c9ce}.pfe p strong{color:#fff}.pfe h3{margin:8px 0 10px;font:400 42px/1.1 Anton,Impact,sans-serif;text-transform:uppercase;color:#fff}.pfe img{display:block;width:150px;height:240px;margin:0 auto 20px;filter:drop-shadow(0 18px 34px rgba(0,0,0,.7));animation:pfq .7s cubic-bezier(.2,1.3,.4,1) both}@keyframes pfq{from{opacity:0;transform:translateY(40px) rotate(-9deg) scale(.7)}}.pfe-m{display:flex;justify-content:center;margin:0 0 18px}.pfe-m .vob{flex:none;width:min(136px,35vw);filter:drop-shadow(0 0 22px rgba(255,206,120,.5));animation:pfq .6s cubic-bezier(.2,1.3,.4,1) both}.pfe-m.n3 .vob{width:min(104px,27vw)}.pfe-m.n3 .vob+.vob,.pfe-m.n2 .vob+.vob{margin-left:-6px;animation-delay:.1s}.pfe-m .vob:nth-child(3){animation-delay:.2s}'
+'@media(prefers-reduced-motion:reduce){.pfi.on svg,.pfe img,.pfe-m .vob{animation:none}.pfe{transition:none}}';
function style4(){style();if(d.getElementById('pa-css'))return;var s=d.createElement('style');s.id='pa-css';s.textContent=css4;d.head.appendChild(s)}

/* la touche « OK » du clavier valide le code */
function entree(el){var i=el.querySelector('#amin');if(i)i.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();i.blur();el.querySelector('.ad').click()}})}
function friends(el){style();style4();if(!d.getElementById('am-css')){var s=d.createElement('style');s.id='am-css';s.textContent=css2;d.head.appendChild(s)}
 el.className='am';var inv=(location.hash.match(/ami=([A-Za-z0-9]{6})/)||[])[1];if(inv){try{sessionStorage.setItem('pc-ami-inv',inv.toUpperCase())}catch(e){}}
 try{inv=sessionStorage.getItem('pc-ami-inv')}catch(e){}
 if(!me()){var att=ls('pc-par-code'),neuf=W.PC&&PC.parNeuf&&PC.parNeuf(),joue=(num(ls('pc-games'))||0)>0;
  var am2=ls('pc-par-ami');
  el.innerHTML=(att&&neuf?'<div class="ac pcc"><b>'+(joue?nf(PC.PAR)+' bobines t’attendent':'Code '+esc(att)+' enregistré')+'</b><small>'+(joue?'Connecte-toi pour les recevoir. Ton parrain gagne la même chose.':'Finis ta première partie, puis connecte-toi : vous gagnez '+nf(PC.PAR)+' bobines chacun.')+'</small></div>'
   :am2?'<div class="ac pcc"><b>Code '+esc(am2)+' enregistré</b><small>Connecte-toi pour envoyer ta demande : '+nf(PC.PAR)+' bobines chacun dès que ton ami accepte.</small></div>':'')
   +billet('',null)+'<p class="acm acg2" aria-live="polite"></p>'+(neuf&&att||am2?'':saisie({neuf:neuf,joue:joue,inv:inv}))
   +'<p class="bils">Connecte-toi pour recevoir ton code et retrouver tes amis : leur niveau, leurs séries, leur frise du jour. C’est gratuit et facultatif.</p>';
  if(!NATIVE)load().catch(function(){});var ad=el.querySelector('.ad');
  if(ad)ad.onclick=function(){var v=String(el.querySelector('#amin').value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(v.length!==6){el.querySelector('.sai .acm').textContent='Un code a 6 caractères.';return}
   if(!PC.parCode(v))ls('pc-par-ami',v);try{sessionStorage.removeItem('pc-ami-inv')}catch(e){}friends(el);parBandeau();el.parentNode.scrollTop=0};entree(el);
  el.querySelector('.acg').onclick=function(){var b=this,m=el.querySelector('.acg2');b.disabled=true;signIn().then(function(){friends(el);var a=d.getElementById('acct');if(a)card(a);parFin2()},function(e){b.disabled=false;m.textContent=oops(e)})};return}
 el.innerHTML='<div class="ame">Chargement de tes amis…</div>';
 var U;user().then(function(u){if(!u){ls(K,null);friends(el);return}U=u;return Promise.all([code(u),loadFriends(u),loadDefis(u).catch(function(){return[]}),loadInv(u).catch(function(){return[]}),parEtat(u).catch(function(){return null})])}).then(function(r){if(!r)return;draw(r[0],r[1],r[2],r[3],r[4])},function(e){el.innerHTML='<div class="ame">'+(oops(e)||'Impossible de charger tes amis.')+'<br><button type="button" class="acg" style="margin-top:12px">Réessayer</button></div>';el.querySelector('button').onclick=function(){friends(el)}});
 function draw(c,D,DF,IV,PE){style3();var EX=(DF||[]).filter(function(x){return x.game==='echange'&&x.to===U.uid&&!x.s2&&Date.now()-x.t<ECHD*(x.cadeau?3.5:1)});var EA=(DF||[]).filter(function(x){return x.game==='echange'&&x.from===U.uid&&!x.s2&&Date.now()-x.t<ECHD*(x.cadeau?3.5:1)});DF=(DF||[]).filter(function(x){return x.game!=='echange'});var T=dN(),meP=profile();meP.uid=U.uid;var SEC=defiSection(U,DF||[]);IV=IV||[];DEF_N=SEC.n+EX.length+D.req.length;INV_N=IV.length;nb();
  var rows=D.list.filter(function(x){return x.p}).map(function(x){var p=x.p;p.uid=x.uid;return p});rows.push(Object.assign(meP,{me:1}));
  rows.sort(function(a,b){return (b.xp||0)-(a.xp||0)});
  var att=JSON.parse(ls('pc-amis-att')||'{}'),wait=D.list.filter(function(x){return !x.p});
  /* le billet, la rangée, puis le code d'un ami : un parrainage pour un nouveau joueur, une simple demande pour les autres */
  var neuf=W.PC&&PC.parNeuf&&PC.parNeuf(),lie=PE&&PE.moi,joue=(num(ls('pc-games'))||0)>0,h='';
  if(D.req.length){h+='<div class="amh">Demandes reçues</div>';D.req.forEach(function(r){var g=!(lie&&PE.moi.p===r.uid)&&pjet().indexOf(hkey(r.uid))<0&&pfil()<PMAX;h+='<div class="amr" data-u="'+esc(r.uid)+'"><span><b>'+esc(r.name)+'</b> veut t’ajouter'+(g?'<small data-notr>+'+nf(PC.PAR)+PC.piece(16)+'</small>':'')+'</span><button type="button" class="ok">Accepter</button><button type="button" class="no">Refuser</button></div>'});h+='<div style="height:14px"></div>'}
  h+=(lie&&neuf&&!joue?'<div class="ac pcc"><b>Code accepté</b><small>Finis ta première partie : '+nf(PC.PAR)+' bobines pour toi, autant pour l’ami qui t’invite.</small></div>':'')
   +billet(c,PE)+saisie({neuf:neuf&&!lie,joue:joue,inv:inv,msg:AMSG});if(el.closest('.view.on'))AMSG='';
  if(wait.length){h+='<div class="amh">Demandes envoyées</div>';wait.forEach(function(x){h+='<div class="amr env" data-f="'+esc(x.uid)+'"><span>'+(att[x.uid]?'<b>Code '+esc(att[x.uid])+'</b>':'<b>Demande d’ami</b>')+'<em>En attente de sa réponse</em></span><button type="button" class="no">Annuler</button></div>'})}
  h+=invSection(IV)+(EX.length||EA.length?'<div class="amh">Échanges</div>'+EX.map(function(x){return '<div class="dfr"><span><b>'+esc(x.fromName)+'</b> '+(x.cadeau?'t’offre une carte<small>Elle t’attend dans tes cartes</small></span><button type="button" data-x="1">Ouvrir</button></div>':'te propose un échange<small>Une carte contre une des tiennes</small></span><button type="button" data-x="1">Voir</button></div>')}).join('')+EA.map(function(x){return '<div class="dfr"><span>En attente de <b>'+esc(x.toName||'ton ami')+'</b><small>'+(x.cadeau?'Carte offerte, pas encore ouverte':'Échange de cartes proposé')+'</small></span><span class="tg w">…</span></div>'}).join(''):'')+SEC.h;
  var M0=mon(0),M1=mon(7),wkx=function(p){return p.wk&&p.wk.d===M0?(+p.wk.x||0):0},lwx=function(p){return p.wp&&p.wp.d===M1?(+p.wp.x||0):(p.wk&&p.wk.d===M1?(+p.wk.x||0):0)};
  var left=Math.max(1,7-((new Date().getDay()+6)%7));
  var rowH=function(p,i,val,lab){var j=p.jour,fj=j&&j.n===T?'<span class="fj ok">Frise du jour : '+(j.note!=null?j.note+'/10':j.won?'réussie':(j.placed||0)+'/10')+'</span>':'<span class="fj">Frise du jour : à jouer</span>';
   return '<div class="amp'+(p.me?' me':'')+(i<3&&val>0?' top'+(i+1):'')+'" data-u="'+esc(p.uid)+'"><span class="rk">'+(i+1)+'</span>'+(W.PC_AV&&W.PC_AV.has(p.av)?'<i class="pav">'+W.PC_AV.svg(p.av,42)+'</i>':'<i>'+esc((p.name||'?').charAt(0).toUpperCase())+'</i>')+'<div class="ab"><b>'+esc(p.name||'Toi')+'</b><small>Niv. '+(p.lvl||1)+(W.PC&&PC.title?' · '+esc(PC.title(+p.lvl||1)):p.title?' · '+esc(p.title):'')+(!p.me&&tally(U,DF||[],p.uid)?' · Défis '+tally(U,DF||[],p.uid):'')+'</small><small>'+(p.games||0)+' partie'+((p.games||0)>1?'s':'')+(p.run?' · '+p.run+' j d’affilée':'')+'</small>'+(p.cx&&p.cx.n?'<small>'+(+p.cx.n).toLocaleString({en:'en-GB',es:'es-ES'}[W.PC_LANG]||'fr-FR')+(p.cx.n>1?' cartes':' carte')+'</small>':'')+fj+'</div>'
    +'<div class="ax"><b>'+val.toLocaleString({en:'en-GB',es:'es-ES'}[W.PC_LANG]||'fr-FR')+'</b><small>'+lab+'</small></div>'+(p.me?'':'<button type="button" class="x" aria-label="Retirer">×</button>')+'</div>'};
  var wkR=rows.slice().sort(function(a,b){return wkx(b)-wkx(a)||(b.xp||0)-(a.xp||0)}),allR=rows.slice().sort(function(a,b){return (b.xp||0)-(a.xp||0)});
  var lw=rows.slice().sort(function(a,b){return lwx(b)-lwx(a)})[0],tab=ls('pc-amis-tab')==='all'?'all':'wk';
  h+='<div class="amh amk"><span>Classement</span><span class="amt" role="tablist"><button type="button" role="tab" data-t="wk" aria-selected="'+(tab==='wk')+'">Cette semaine</button><button type="button" role="tab" data-t="all" aria-selected="'+(tab==='all')+'">Au total</button></span></div>';
  h+='<div class="aml" data-p="wk"'+(tab==='wk'?'':' hidden')+'><small class="amw">Remis à zéro chaque lundi · encore '+left+' j</small>'+podium(rows.length);
  if(rows.length>1&&lw&&lwx(lw)>0)h+='<div class="amlw"><b>🏆</b><span>'+esc('La semaine dernière : '+lw.name+', '+lwx(lw).toLocaleString({en:'en-GB',es:'es-ES'}[W.PC_LANG]||'fr-FR')+' XP')+'</span></div>';
  wkR.forEach(function(p,i){h+=rowH(p,i,wkx(p),'XP')});
  h+='</div><div class="aml" data-p="all"'+(tab==='all'?'':' hidden')+'>';
  allR.forEach(function(p,i){h+=rowH(p,i,p.xp||0,'XP')});
  h+='</div>';
  if(rows.length<2&&!wait.length)h+='<div class="ame" style="margin-top:12px">Pas encore d’amis. Donne ton code : dès que vous êtes amis, vous voyez vos niveaux, vos séries et votre frise du jour.</div>';
  el.innerHTML=h;var m=el.querySelector('.sai .acm'),inp=el.querySelector('#amin');entree(el);
  /* un ami a accepté depuis la dernière fois : ses bobines tombent dès qu'on ouvre l'onglet */
  if(el.closest('.view.on')&&joue&&pfil()<PMAX&&D.list.some(function(x){return x.p&&(+x.p.games||0)>0&&pjet().indexOf(hkey(x.uid))<0&&!(lie&&PE.moi.p===x.uid)}))Promise.resolve(busy).catch(function(){}).then(parTour).then(function(r){if(r&&(r.moi||r.eux.length||r.amis.length))parFin2()},function(){});
  [].forEach.call(el.querySelectorAll('.amt button'),function(bt){bt.onclick=function(){var t=bt.dataset.t;ls('pc-amis-tab',t);[].forEach.call(el.querySelectorAll('.amt button'),function(x){x.setAttribute('aria-selected',String(x.dataset.t===t))});[].forEach.call(el.querySelectorAll('.aml[data-p]'),function(x){x.hidden=x.dataset.p!==t})}});
  el.querySelector('.cp').onclick=function(){var b=this;if(!navigator.clipboard)return;navigator.clipboard.writeText(c).then(function(){b.classList.add('ok');b.innerHTML=COCHE;if(PC.tap)PC.tap();setTimeout(function(){b.classList.remove('ok');b.innerHTML=COPIE},2200)},function(){})};
  [].forEach.call(el.querySelectorAll('.dfr button[data-r]'),function(b){b.onclick=function(){b.disabled=true;joinInv(U,{uid:b.getAttribute('data-f'),room:b.getAttribute('data-r')})}});
  [].forEach.call(el.querySelectorAll('.dfr button[data-x]'),function(b){b.onclick=function(){location.href='cartes.html#echanges'}});
  [].forEach.call(el.querySelectorAll('.dfr button[data-i]'),function(b){b.onclick=function(){location.href=b.getAttribute('data-g')+'.html?defi='+b.getAttribute('data-i')}});
  el.querySelector('.ad').onclick=function(){var b=this;b.disabled=true;m.textContent='';
   parrainer(U,inp.value).then(function(r){try{sessionStorage.removeItem('pc-ami-inv')}catch(e){}if(/ami=/.test(location.hash))history.replaceState(null,'',location.pathname);inv='';
     AMSG=parDit(r);return parTour().catch(function(){}).then(function(){friends(el);parFin2()})},function(e){b.disabled=false;m.textContent=parErr(e)||oops(e)||'L’ajout n’a pas abouti.'})};
  [].forEach.call(el.querySelectorAll('.amr.env'),function(r){var f=r.getAttribute('data-f'),b=r.querySelector('.no');
   b.onclick=function(){b.disabled=true;unfriend(U,f).then(function(){oublie(f);friends(el)},function(e){b.disabled=false;m.textContent=oops(e)||'La demande n’a pas pu être annulée. Réessaie.'})}});
  [].forEach.call(el.querySelectorAll('.amr[data-u]'),function(r){var f=r.getAttribute('data-u');
   r.querySelector('.ok').onclick=function(){this.disabled=true;accept(U,f).then(function(){return parTour().catch(function(){})}).then(function(){friends(el);parFin2()},function(e){m.textContent=oops(e)})};
   r.querySelector('.no').onclick=function(){this.disabled=true;refuse(U,f).then(function(){friends(el)},function(e){m.textContent=oops(e)})}});
  [].forEach.call(el.querySelectorAll('.amp .x'),function(b){var row=b.closest('.amp'),f=row.getAttribute('data-u'),nm=(row.querySelector('.ab b')||{}).textContent||'';
   b.onclick=function(){var go=function(ok){if(ok===false)return;unfriend(U,f).then(function(){oublie(f);friends(el)},function(e){m.textContent=oops(e)})};
    if(W.PC&&PC.ask)PC.ask('Retirer '+esc(nm)+' ?','Vous ne verrez plus la progression l’un de l’autre.','Retirer','Annuler',go);else go(confirm('Retirer ?'))}});
  /* ce que les autres ont joué depuis la dernière fois : défis gagnés, podium de la semaine finie, premiers amis */
  var na=D.list.filter(function(x){return x.p}).length,bouge=duoRegle(U,DF);if(na>(+ls('pc-amis-n')||0)){ls('pc-amis-n',String(na));bouge=1}
  if(semaine(rows,lwx,D.list.some(function(x){return x.ko})))bouge=1;
  if(bouge){var ob=PC.objVerif?PC.objVerif():[];feterObj(ob);if(PC.vitrine)PC.vitrine();Promise.resolve(busy).catch(function(){}).then(function(){return sync()}).catch(function(){}).then(function(){parFin2(1)})}}}
/* le code gardé d'une demande qui n'existe plus */
function oublie(f){var p={};try{p=JSON.parse(ls('pc-amis-att')||'{}')||{}}catch(e){}delete p[f];ls('pc-amis-att',JSON.stringify(p))}
/* les trois packs du podium, au-dessus du classement de la semaine */
function podium(n){var G=W.PC_LANG||'fr',N=['1er','2e','3e'],T=['Tapis rouge','Avant-première','Séance'];return '<div class="pod'+(n<3?' non':'')+'"><p>'+(n<3?'<b>Trois packs à gagner chaque semaine</b><small>'+(n<2?'Il faut être au moins trois : ajoute deux amis.':'Il faut être au moins trois : ajoute encore un ami.')+'</small>':'<b>Le podium de la semaine gagne un pack</b><small>Remis le lundi, à ta prochaine visite</small>')+'</p><div>'+[1,0,2].map(function(i){return '<span class="p'+i+'"><img src="cartes/mini-'+LOTS[i]+'-'+G+'.webp" width="300" height="480" alt=""><em>'+N[i]+'</em>'+T[i]+'</span>'}).join('')+'</div></div>'}

/* ---- défis : « Bats mon score » ---- */
var GN={frise:'La frise',quiz:'Qui a filmé ça ?',intrus:'L’intrus',auteur:'La frise d’un auteur',duel:'Duel',plusmoins:'Plus ou moins',arasbord:'À ras bord',sixdegres:'Correspondances',passeport:'Passeport'};
var DP=W.PC_LANG&&W.PC_LANG!=='fr'?': ':' : ';
function page(){return (location.pathname.split('/').pop()||'index.html').replace(/\.html$/,'')}
function nid(){return Date.now().toString(36)+Math.floor(Math.random()*1e9).toString(36)}
function pts(x){var sc=(x&&x.score)||0;if(x&&x.big&&String(x.big).indexOf(sc+'/')===0)return String(x.big);return (x&&x.big&&x.big!==String(sc)?x.big+' · ':'')+sc.toLocaleString({en:'en-GB',es:'es-ES'}[W.PC_LANG]||'fr-FR')+' pt'+(sc>1?'s':'')}
function lab(D){var g=GN[D.game]||D.game,m=D.mode||'';return m&&m.indexOf(g)===0?m:g+(m?' · '+m:'')}
function de(n){n=n||'ton ami';if(W.PC_LANG==='en')return 'from '+n;if(W.PC_LANG==='es')return 'de '+n;return /^[aeiouyhéèêàâîïôœ]/i.test(n)?'d’'+n:'de '+n}
function sendDefi(u,f,fname){var R=W.PC_RES,id=nid(),now=Date.now();
 var o={from:u.uid,to:f,fromName:pname(),toName:fname||'',game:page(),mode:String(R.mode||''),cfg:(W.PC&&PC.lastCfg)||[],seed:(W.PC&&PC.seedVal)>>>0,s1:{score:+R.score||0,big:String(R.big||''),rank:String(R.rank||''),pts:Math.max(0,+PC.gain||0)},t:X.serverTimestamp()};
 return X.set(X.ref(db,'defis/'+id),o).then(function(){return Promise.all([X.set(X.ref(db,'mydefis/'+u.uid+'/'+id),now),X.set(X.ref(db,'mydefis/'+f+'/'+id),now)])}).then(function(){notify('defi',f,id);track('defi/envoye/'+page());return id})}
function loadDefis(u){return X.get(X.ref(db,'mydefis/'+u.uid)).then(function(s){var m=s.val()||{},ids=Object.keys(m).sort(function(a,b){return m[b]-m[a]}).slice(0,30);
 return Promise.all(ids.map(function(id){return X.get(X.ref(db,'defis/'+id)).then(function(x){var v=x.val();if(v)v.id=id;return v},function(){return null})}))}).then(function(a){return a.filter(Boolean)})}
/* ---- échanges de cartes : ils passent par les défis (jeu « echange ») ; la réponse est le score du second, 1 pour oui, 0 pour non ---- */
var ECH={
 ami:function(f){return user().then(function(u){if(!u)throw new Error('compte');return X.get(X.ref(db,'profiles/'+f))}).then(function(s){return s.val()})},
 proposer:function(f,fname,don,veut,cadeau){return user().then(function(u){if(!u)throw new Error('compte');var id=nid(),now=Date.now(),o={from:u.uid,to:f,fromName:pname(),toName:fname||'',game:'echange',don:don,veut:veut,seed:0,s1:{score:0},t:X.serverTimestamp()};if(cadeau)o.cadeau=1;
  return X.set(X.ref(db,'defis/'+id),o).then(function(){return Promise.all([X.set(X.ref(db,'mydefis/'+u.uid+'/'+id),now),X.set(X.ref(db,'mydefis/'+f+'/'+id),now)])}).then(function(){return id})})},
 lister:function(){return user().then(function(u){if(!u)return[];return loadDefis(u).then(function(l){return l.filter(function(D){return D.game==='echange'}).map(function(D){D.sens=D.from===u.uid?'envoye':'recu';return D})})})},
 repondre:function(D,oui){return user().then(function(u){if(!u)throw new Error('compte');return X.set(X.ref(db,'defis/'+D.id+'/s2'),{score:oui?1:0,t:Date.now()})})},
 /* effacer la proposition est refusé si c'est déjà fait : un seul de mes appareils range la carte */
 clore:function(D){return user().then(function(u){if(!u)throw new Error('compte');return X.remove(X.ref(db,'mydefis/'+D.to+'/'+D.id)).catch(function(){}).then(function(){return X.remove(X.ref(db,'defis/'+D.id))}).then(function(){return X.remove(X.ref(db,'mydefis/'+u.uid+'/'+D.id)).catch(function(){})})})}};
var ECHD=2*864e5;
function verdict(D,meUid){var mine=D.from===meUid?D.s1:D.s2,his=D.from===meUid?D.s2:D.s1;if(!mine||!his)return null;return mine.score>his.score?'g':mine.score<his.score?'p':'e'}
function defiLink(D){return 'https://cadreum.fr/jeux/app/'+D.game+'.html?defi='+D.id}
function tell(D){var t=D.fromName+' te défie sur Moteur ! ('+(GN[D.game]||D.game)+') : '+pts(D.s1)+' à battre. Relève le défi :';
 var url=defiLink(D);if(NATIVE&&C.Plugins&&C.Plugins.Share)return C.Plugins.Share.share((W.PC_shareFix||Object)({title:'Moteur !',text:t,url:url})).catch(function(){});
 if(navigator.share)return navigator.share({title:'Moteur !',text:t,url:url}).catch(function(){});if(navigator.clipboard)return navigator.clipboard.writeText(t+' '+url)}

var css3='.dsh{position:fixed;inset:0;z-index:90;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.6)}.dsh>div{width:min(520px,100%);max-height:80vh;overflow:auto;padding:20px 16px calc(18px + var(--sab,0px));border-radius:26px 26px 0 0;background:#141518;text-align:left}'
+'.dsh h3{font:400 28px/1 Anton,sans-serif;text-transform:uppercase;color:#fff;margin:0 0 6px}.dsh h3 span{color:#c8ff2e}.dsh p{margin:0 0 14px;color:#a9a9af;font-size:14px}'
+'.dsh .df{display:flex;align-items:center;gap:12px;width:100%;padding:12px 14px;margin-top:8px;border:0;border-radius:16px;background:#202227;color:#fff;text-align:left;cursor:pointer;font:600 15.5px Archivo,system-ui,sans-serif}'
+'.dsh .df i{flex:none;display:grid;place-items:center;width:38px;height:38px;border-radius:50%;background:#2b2e35;font:400 18px Anton,sans-serif;font-style:normal}.dsh .df small{display:block;color:#8d8d92;font-weight:500;font-size:12.5px}'
+'.dsh .dc{width:100%;height:46px;margin-top:14px;border:0;border-radius:14px;background:rgba(255,255,255,.08);color:#e4e4e8;font:700 15px Archivo,system-ui,sans-serif;cursor:pointer}'
+'.dbn{margin:0 0 14px;padding:14px 16px;border-radius:18px;background:linear-gradient(120deg,#2a3d06,#15191d);box-shadow:inset 0 0 0 1.5px rgba(200,255,46,.35);text-align:left}'
+'.dbn b{display:block;font:400 22px/1.1 Anton,sans-serif;text-transform:uppercase;color:#fff}.dbn b span{color:#c8ff2e}.dbn small{display:block;margin-top:4px;color:#c9d0b6;font-size:13.5px;line-height:1.4}'
+'.dx2{display:flex;align-items:center;justify-content:center;gap:8px;margin:12px 0 2px;font:400 40px/1 Anton,Impact,sans-serif;color:#ffdf73}.dx2 em{font:400 20px/30px Anton,Impact,sans-serif;font-style:normal;padding:0 9px;border-radius:8px;background:#c8ff2e;color:#0a0a0a}.dres{text-align:center}.dres b{font:400 34px/1 Anton,sans-serif;text-transform:uppercase}.dres.g b{color:#c8ff2e}.dres.p b{color:#ff8a8a}'
+'.am .dfr{display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:16px;background:#1b1d21;margin-top:8px}.am .dfr span{flex:1;min-width:0;font-size:14px;color:#e4e4e8;line-height:1.35}.am .dfr span small{display:block;color:#8d8d92;font-size:12.5px}'
+'.am .dfr .tg{flex:none;padding:4px 10px;border-radius:99px;font-size:12px;font-weight:800}.am .dfr .tg.g{background:rgba(200,255,46,.15);color:#c8ff2e}.am .dfr .tg.p{background:rgba(255,90,90,.14);color:#ff8a8a}.am .dfr .tg.e,.am .dfr .tg.w{background:rgba(255,255,255,.08);color:#c9c9ce}'
+'.am .dfr button{flex:none;border:0;border-radius:12px;height:40px;padding:0 14px;font:700 14px Archivo,system-ui,sans-serif;background:#c8ff2e;color:#0a0a0a;cursor:pointer}'
+'.tabs button[data-v="v-amis"]{position:relative}.tabs button[data-n]::after{content:attr(data-n);position:absolute;top:2px;left:calc(50% + 10px);min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#ff4d5e;color:#fff;font:800 11px/18px Archivo,sans-serif;letter-spacing:0}';
css3+=''
 +'.dfr.inv{border:1px solid #c8ff2e55}.dsh,.dsh p,.fonfr p{font-family:Archivo,sans-serif}.fonfr p{font-style:normal}'
 +'.fonfr{margin-top:10px;text-align:center}.fonfr p{margin:8px 0 0;font-size:13px;color:#c8ff2e;min-height:0}.fonfr p:empty{display:none}.df[disabled]{opacity:.55}'
 +'.ivt{position:fixed;left:12px;right:12px;bottom:calc(84px + var(--sab,0px));z-index:95;display:flex;align-items:center;gap:10px;max-width:520px;margin:0 auto;padding:12px 12px 12px 16px;border-radius:16px;background:#202227;border:1px solid #c8ff2e;box-shadow:0 12px 30px rgba(0,0,0,.5);color:#fff;font:15px Archivo,sans-serif;animation:ivt .3s ease-out}.ivt span{flex:1;min-width:0}.ivt small{display:block;color:#9a9aa2;font-size:12px;margin-top:2px}.ivt .j{font:700 14px Archivo,sans-serif;background:#c8ff2e;color:#111;border:0;border-radius:10px;padding:10px 12px;cursor:pointer}.ivt .x{background:none;border:0;color:#9a9aa2;font-size:22px;padding:4px 6px;cursor:pointer}@keyframes ivt{from{opacity:0;transform:translateY(14px)}}';
css3+='.upd{margin:0 0 16px;box-shadow:inset 0 0 0 1.5px rgba(200,255,46,.45)}.upd b span{color:#c8ff2e}.acnm input{flex:1;min-width:0;height:46px;padding:0 14px;border:1.5px solid #2a2a2a;border-radius:14px;background:#151515;color:#fff;font:600 16px Archivo,sans-serif}.acnm{display:flex;gap:8px;margin-top:10px}.acnm .acg{flex:none;width:auto;padding:0 18px}.acinst{display:block;margin-top:12px;color:#c8ff2e;font:700 14px Archivo,sans-serif;text-decoration:none}';
function style3(){style();if(d.getElementById('df-css'))return;var s=d.createElement('style');s.id='df-css';s.textContent=css3;d.head.appendChild(s)}

function pickFriend(cb,O){O=O||{};style3();var o=d.createElement('div');o.className='dsh';o.innerHTML='<div><h3>'+(O.t||'Défier <span>un ami</span>')+'</h3><p>'+(O.s||'Ton ami jouera exactement la même partie que toi. Le gagnant double ses bobines.')+'</p><div class="dl"><p>Chargement…</p></div><button type="button" class="dc">Annuler</button></div>';
 d.body.appendChild(o);var close=function(){o.remove()};o.querySelector('.dc').onclick=close;o.onclick=function(e){if(e.target===o)close()};
 user().then(function(u){return loadFriends(u)}).then(function(D){var L=D.list.filter(function(x){return x.p}),box=o.querySelector('.dl');
  if(!L.length){box.innerHTML='<p>Ajoute d’abord un ami dans l’onglet Amis : il faut qu’il ait accepté.</p>';return}
  var DN=O.done||{};box.innerHTML=L.map(function(x){var dn=DN[x.uid];return '<button type="button" class="df" data-u="'+esc(x.uid)+'" data-n="'+esc(x.p.name)+'"'+(dn?' disabled':'')+'><i>'+esc((x.p.name||'?').charAt(0).toUpperCase())+'</i><span>'+esc(x.p.name)+'<small>'+(dn?esc(O.doneTxt||'Déjà fait'):'Niv. '+(x.p.lvl||1)+' · '+(x.p.xp||0).toLocaleString({en:'en-GB',es:'es-ES'}[W.PC_LANG]||'fr-FR')+' XP')+'</small></span></button>'}).join('');
  [].forEach.call(box.querySelectorAll('.df'),function(b){b.onclick=function(){close();cb(b.getAttribute('data-u'),b.getAttribute('data-n'))}})},function(e){o.querySelector('.dl').innerHTML='<p>'+(oops(e)||'Impossible de charger tes amis.')+'</p>'})}

function challengeCard(box){if(!box||box.querySelector('.acdf'))return;style3();var R=W.PC_RES;if(!R||!W.PC||PC.seedVal==null)return;
 var el=d.createElement('div');el.className='ac acof acdf';
 el.innerHTML='<b>Bats mon score</b><small>Envoie cette partie : mêmes films, même ordre. À ton ami de faire mieux que tes '+esc(pts(R))+'. Le lien s’ouvre sur n’importe quel téléphone, sans appli ni compte.</small><div class="acb"><button type="button" class="acg acln" style="background:#c8ff2e;color:#0a0a0a">Envoyer le lien</button>'+(me()?'<button type="button" class="acg acfr">Défier un ami de Moteur !</button>':'')+'</div><p class="acm" aria-live="polite"></p>';
 box.appendChild(el);var m=el.querySelector('.acm');
 el.querySelector('.acln').onclick=function(){shareLink(R,m)};
 if(me())el.querySelector('.acfr').onclick=function(){pickFriend(function(f,fn){m.textContent='Envoi…';user().then(function(u){return sendDefi(u,f,fn)}).then(function(id){
  var D={id:id,game:page(),fromName:pname(),s1:{score:R.score,big:R.big}};
  el.innerHTML='<b>Défi envoyé à '+esc(fn)+' !</b><small>Il reçoit une notification s’il a l’appli Moteur !, et le défi l’attend dans son onglet Amis. Tu peux aussi lui envoyer le lien.</small><div class="acb"><button type="button" class="acg" style="background:#c8ff2e;color:#0a0a0a">Prévenir '+esc(fn)+'</button></div>';
  el.querySelector('.acg').onclick=function(){tell(D)}},function(e){m.textContent=oops(e)||'Le défi n’a pas pu partir.'})})}}

function finishDefi(box){var D=W.PC_DEFI,R=W.PC_RES;if(!D||!D.playing||D.done||!R)return;D.done=true;
 user().then(function(u){var s2={score:+R.score||0,big:String(R.big||''),rank:String(R.rank||''),t:Date.now()};return X.set(X.ref(db,'defis/'+D.id+'/s2'),s2).then(function(){if(D.from)notify('defi-fini',D.from,D.id);track('defi/releve/'+page());return s2})}).then(function(s2){
  var v=s2.score>D.s1.score?'g':s2.score<D.s1.score?'p':'e',g=v==='g'?+PC.gain||0:0;duoPaie(D.id,g);style3();var el=d.createElement('div');el.className='ac acof dres '+v;
  el.innerHTML='<b>'+(v==='g'?'Défi gagné !':v==='p'?'Défi perdu':'Égalité')+'</b>'+(g?'<p class="dx2"><span data-notr>+'+nf(g)+'</span>'+PC.piece(30)+'<em data-notr>×2</em></p>':'')+'<small>'+(g?'Tes bobines comptent double.<br>':'')+'Toi : '+esc(pts(s2))+'<br>'+esc(D.fromName)+DP+esc(pts(D.s1))+'</small>';
  if(g){var bo=d.querySelector('.pcbo b');setTimeout(function(){if(bo)bo.textContent=nf(PC.pts())},2600);clearTimeout(tm);tm=setTimeout(function(){sync().catch(function(){})},1500)}
  if(box)box.appendChild(el);try{el.scrollIntoView({block:'nearest'})}catch(e){}},function(e){D.done=false})}

function defiBoot(){var m=location.search.match(/[?&]defi=([a-z0-9]+)/i);if(!m)return;var id=m[1],menu=d.getElementById('gmenu')||d.getElementById('fmenu');if(!menu)return;style3();
 var bn=d.createElement('div');bn.className='dbn';bn.innerHTML='<b>Défi <span>en cours…</span></b>';menu.insertBefore(bn,menu.firstChild);
 if(!me()){bn.innerHTML='<b>Un ami te <span>défie</span></b><small>Connecte-toi pour relever son défi.</small><div class="acb" style="margin-top:10px"><button type="button" class="acg">'+G+'Continuer avec Google</button></div>';
  if(!NATIVE)load().catch(function(){});bn.querySelector('.acg').onclick=function(){signIn().then(function(){location.reload()},function(e){})};return}
 user().then(function(u){if(!u)throw new Error('compte');return X.get(X.ref(db,'defis/'+id)).then(function(s){var D=s.val();if(!D||D.to!==u.uid)throw new Error('introuvable');D.id=id;return D})}).then(function(D){
  if(D.s2){bn.innerHTML='<b>Défi <span>déjà relevé</span></b><small>Toi : '+esc(pts(D.s2))+' · '+esc(D.fromName)+DP+esc(pts(D.s1))+'. Tu peux rejouer librement.</small>';return}
  W.PC_DEFI={id:id,from:D.from,seed:D.seed>>>0,cfg:D.cfg||[],s1:D.s1,fromName:D.fromName||'Ton ami'};if(W.PC&&PC.applyCfg)PC.applyCfg(D.cfg);
  bn.innerHTML='<b>Défi <span>'+esc(de(D.fromName))+'</span></b><small>'+esc(lab(D))+' · score à battre : '+esc(pts(D.s1))+'. Exactement la même partie, une seule tentative. Si tu gagnes, tes bobines comptent double.</small>'},
  function(e){bn.innerHTML='<b>Défi <span>introuvable</span></b><small>Ce défi ne t’est pas destiné, ou il a été supprimé.</small>'})}

/* un défi joué disparaît de la liste ; son résultat s'annonce une fois, et reste compté à côté du nom de l'ami */
function defiSection(U,list){var me1=U.uid,rec=[],wait=[];
 list.forEach(function(D){if(D.s2)return;if(D.to===me1)rec.push(D);else if(D.from===me1)wait.push(D)});
 var h='';if(!rec.length&&!wait.length)return{h:'',n:0};
 h+='<div class="amh">Défis</div><small class="amw">Le gagnant double les bobines de sa partie</small>';
 rec.forEach(function(D){h+='<div class="dfr"><span><b>'+esc(D.fromName)+'</b> te défie<small>'+esc(lab(D))+' · '+esc(pts(D.s1))+' à battre</small></span><button type="button" data-g="'+esc(D.game)+'" data-i="'+esc(D.id)+'">Relever</button></div>'});
 wait.forEach(function(D){h+='<div class="dfr"><span>En attente de <b>'+esc(D.toName||'ton ami')+'</b><small>'+esc(lab(D))+' · ton score : '+esc(pts(D.s1))+'</small></span><span class="tg w">…</span></div>'});
 return{h:h,n:rec.length}}
function tally(U,list,f){var w=0,l=0;list.forEach(function(D){if(!D.s2)return;if(!((D.from===U.uid&&D.to===f)||(D.from===f&&D.to===U.uid)))return;var v=verdict(D,U.uid);if(v==='g')w++;else if(v==='p')l++});return (w||l)?w+'-'+l:''}
var DEF_N=0,INV_N=0;function nb(){badge(DEF_N+INV_N)}
function badge(n){var tb=d.querySelector('[data-v="v-amis"]');if(!tb)return;if(n)tb.setAttribute('data-n',n>9?'9+':String(n));else tb.removeAttribute('data-n')}

/* ---- La frise à plusieurs : invitations ---- */
var FRESH=30*60*1000;
function sendInvite(u,f,c){return X.set(X.ref(db,'invites/'+f+'/'+u.uid),{name:pname(),room:c,t:Date.now()}).then(function(){notify('frise',f,c);track('frise/invitation')})}
function invList(u,v){var now=Date.now(),L=[];Object.keys(v||{}).forEach(function(k){var x=v[k]||{};if(/^[A-Z]{4}$/.test(x.room||'')&&now-(x.t||0)<FRESH)L.push({uid:k,name:x.name||'Un ami',room:x.room,t:x.t||now});else X.remove(X.ref(db,'invites/'+u.uid+'/'+k)).catch(function(){})});return L.sort(function(a,b){return b.t-a.t})}
function loadInv(u){return X.get(X.ref(db,'invites/'+u.uid)).then(function(s){return invList(u,s.val())})}
function ago(t){var m=Math.max(0,Math.round((Date.now()-t)/6e4));return m<1?'à l’instant':'il y a '+m+' min'}
function joinInv(u,i){var go=function(){location.href='frise.html#salle='+i.room};var t=setTimeout(go,900);X.remove(X.ref(db,'invites/'+u.uid+'/'+i.uid)).then(function(){clearTimeout(t);go()},function(){})}
function invSection(L){if(!L.length)return '';return '<div class="amh">Invitations</div>'+L.map(function(i){return '<div class="dfr inv"><span><b>'+esc(i.name)+'</b> t’invite à La frise<small>Salle '+esc(i.room)+' · '+ago(i.t)+'</small></span><button type="button" data-r="'+esc(i.room)+'" data-f="'+esc(i.uid)+'">Rejoindre</button></div>'}).join('')}
function lobby(e){var D=e&&e.detail||{},c=D.code,lb=d.getElementById('fonlobby'),sh=d.getElementById('fonshare');if(!lb||!sh)return;var old=lb.querySelector('.fonfr');
 if(!c){if(old)old.remove();return}if(!me())return;if(old&&old.getAttribute('data-c')===c)return;if(old)old.remove();style3();
 var w=d.createElement('div');w.className='fonfr';w.setAttribute('data-c',c);w.innerHTML='<button type="button" class="fonshare">Inviter un ami de Moteur !</button><p aria-live="polite"></p>';
 sh.parentNode.insertBefore(w,sh.nextSibling);var sent={},p=w.querySelector('p');
 function upd(){var n=Object.keys(sent).map(function(k){return sent[k]});p.textContent=n.length?'Invitation envoyée à '+(n.length>1?n.slice(0,-1).join(', ')+' et '+n[n.length-1]:n[0])+'. Notification sur son téléphone s’il a l’appli, et l’invitation l’attend dans son onglet Amis.':''}
 function go(f,n){p.textContent='Envoi…';user().then(function(u){if(!u)throw new Error('compte');return sendInvite(u,f,c)}).then(function(){sent[f]=n;upd()},function(er){p.textContent=oops(er)||'L’invitation n’est pas partie. Réessaie.'})}
 function open(){pickFriend(go,{t:'Inviter <span>un ami</span>',s:'Il reçoit l’invitation dans son onglet Amis, avec le code de la salle.',done:sent,doneTxt:'Invité ✓'})}
 w.querySelector('button').onclick=open;if(D.inviter&&D.host)setTimeout(open,350)}
var IT=null;
function toast(i,u){style3();var o=d.querySelector('.ivt');if(o)o.remove();o=d.createElement('div');o.className='ivt';o.setAttribute('role','status');
 o.innerHTML='<span><b>'+esc(i.name)+'</b> t’invite à La frise<small>Salle '+esc(i.room)+'</small></span><button type="button" class="j">Rejoindre</button><button type="button" class="x" aria-label="Fermer">×</button>';
 d.body.appendChild(o);o.querySelector('.j').onclick=function(){this.disabled=true;joinInv(u,i)};o.querySelector('.x').onclick=function(){o.remove()};clearTimeout(IT);IT=setTimeout(function(){o.remove()},15000)}
function liveInv(am){if(!me())return;user().then(function(u){if(!u||!X.onValue)return;var first=true;
 X.onValue(X.ref(db,'invites/'+u.uid),function(s){var L=invList(u,s.val()),seen={};try{seen=JSON.parse(sessionStorage.getItem('pc-inv-seen')||'{}')}catch(e){}
  var n=L.length!==INV_N;INV_N=L.length;nb();var vis=am&&am.offsetParent!==null&&am.closest('.view.on');
  var fresh=L.filter(function(i){return !seen[i.uid+i.t]});fresh.forEach(function(i){seen[i.uid+i.t]=1});try{sessionStorage.setItem('pc-inv-seen',JSON.stringify(seen))}catch(e){}
  if(vis){if((n||fresh.length)&&!first&&!am.querySelector('input:focus'))friends(am)}else if(fresh.length)toast(fresh[0],u);first=false},function(){})}).catch(function(){})}
d.addEventListener('pc-room',lobby);

/* ---- notifications des amis : serveur Apps Script « Moteur ! notifications » ---- */
var SRV='https://script.google.com/macros/s/AKfycbxl94H6vRsuFW3YZBIQR0f-r7nV_877F6paqwy9ST3qeuSYWMUYiPA29cWNbIrDEG3OfA/exec';
function notify(type,to,ref){if(!me())return Promise.resolve(null);
 return user().then(function(u){return u&&u.getIdToken?u.getIdToken():null}).then(function(t){if(!t)return null;
  return fetch(SRV,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({idToken:t,type:type,to:to||'',ref:ref||''})}).then(function(r){return r.json()})}).catch(function(){return null})}
var PN=NATIVE&&C.Plugins&&C.Plugins.PushNotifications,pnOn=false,pnReg=false,pnCh=false;
function hkey(s){var h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return 'd'+(h>>>0).toString(36)}
function pushSave(tk){user().then(function(u){if(!u)return;var k=hkey(tk),old=ls('pc-push-k');if(old&&old!==k)X.remove(X.ref(db,'push/'+u.uid+'/'+old)).catch(function(){});ls('pc-push-k',k);return X.set(X.ref(db,'push/'+u.uid+'/'+k),{tok:tk,t:Date.now()})}).catch(function(){})}
function pushDrop(u){var k=ls('pc-push-k');ls('pc-push-k',null);return u&&k?X.remove(X.ref(db,'push/'+u.uid+'/'+k)).catch(function(){}):Promise.resolve()}
function safeUrl(u){return typeof u==='string'&&/^[a-z]+\.html([?#][A-Za-z0-9=#&._-]*)?$/.test(u)?u:null}
function banner(t,b,u){style3();var o=d.querySelector('.ivt');if(o)o.remove();o=d.createElement('div');o.className='ivt';o.setAttribute('role','status');
 o.innerHTML='<span><b>'+esc(t)+'</b><small>'+esc(b)+'</small></span>'+(u?'<button type="button" class="j">Voir</button>':'')+'<button type="button" class="x" aria-label="Fermer">×</button>';
 d.body.appendChild(o);if(u)o.querySelector('.j').onclick=function(){location.href=u};o.querySelector('.x').onclick=function(){o.remove()};clearTimeout(IT);IT=setTimeout(function(){o.remove()},12000)}
function pushListen(){if(!PN||pnOn)return;pnOn=true;
 try{PN.addListener('registration',function(t){if(t&&t.value)pushSave(t.value)});
  PN.addListener('pushNotificationActionPerformed',function(a){var u=safeUrl(a&&a.notification&&a.notification.data&&a.notification.data.url);if(u)location.href=u});
  PN.addListener('pushNotificationReceived',function(n){if(n)banner(n.title||'Moteur !',n.body||'',safeUrl(n.data&&n.data.url))})}catch(e){}}
function pushInit(ask){if(!PN||!me())return Promise.resolve('off');pushListen();
 if(!pnCh)try{pnCh=true;PN.createChannel({id:'amis',name:'Amis et défis',description:'Défis, invitations à La frise et demandes d’ami',importance:4,visibility:1,vibration:true}).catch(function(){})}catch(e){}
 return PN.checkPermissions().then(function(p){if(p.receive==='granted'||!ask)return p.receive;return PN.requestPermissions().then(function(r){return r.receive})})
  .then(function(st){if(st==='granted'&&!pnReg){pnReg=true;PN.register().catch(function(){pnReg=false})}return st}).catch(function(){return 'off'})}
function notifRow(el){if(!el)return;
 pushInit(false).then(function(st){var on=st==='granted';
  el.innerHTML=(on?'Notifications des amis activées.':'Notifications des amis désactivées.')+' <button type="button">'+(on?'Tester':'Activer')+'</button>';
  el.querySelector('button').onclick=function(){var b=this;b.disabled=true;
   if(!on)pushInit(true).then(function(s2){if(s2==='granted')notifRow(el);else{el.textContent='Autorise les notifications de Moteur ! dans les réglages Android, puis reviens ici.'}});
   else notify('test').then(function(r){el.textContent=r&&r.sent?'Notification de test envoyée.':r&&r.ok?'Ton téléphone s’enregistre encore. Réessaie dans quelques secondes.':'Le serveur n’a pas répondu. Vérifie ta connexion.';setTimeout(function(){notifRow(el)},5000)})}})}

/* ---- statistiques anonymes : GoatCounter, sans cookie ni identifiant ---- */
var GC='https://cadreum.goatcounter.com/count',PLAT=NATIVE?'Android':'Web';
function track(p){try{var path='/moteur/'+String(p).replace(/[^a-z0-9\/-]/gi,'').slice(0,80);
 if(W.__gcTest){W.__gcTest.push(path+' '+PLAT);return}
 if(!NATIVE&&!/(^|\.)cadreum\.fr$/.test(location.hostname))return;
 var i=new Image();i.src=GC+'?p='+encodeURIComponent(path)+'&t='+encodeURIComponent('Moteur ! · '+PLAT)+'&e=true&rnd='+Math.random().toString(36).slice(2)}catch(e){}}
d.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('#gstart,#fstart,#gagain,#fagain');if(!b)return;track((/again/.test(b.id)?'rejoue/':'lance/')+page())},true);

/* ---- défi par lien : la partie voyage dans l'adresse, aucun compte ---- */
function b64e(o){var s=unescape(encodeURIComponent(JSON.stringify(o)));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function b64d(t){t=String(t).replace(/-/g,'+').replace(/_/g,'/');while(t.length%4)t+='=';return JSON.parse(decodeURIComponent(escape(atob(t))))}
function okCfg(c){return Array.isArray(c)&&c.length<=12&&c.every(function(x){return x&&typeof x==='object'&&(x.duo?Array.isArray(x.duo)&&x.duo.length===2&&x.duo.every(function(n){return typeof n==='string'&&n.length<=60}):x.id?/^[A-Za-z][\w-]{0,40}$/.test(x.id):/^[A-Za-z][\w-]{0,40}$/.test(x.p||'')&&/^data-[a-z][\w-]{0,20}$/.test(x.a||'')&&String(x.v).length<=40)})}
function readLink(t){try{var o=b64d(t);if(!o||!GN[o.g]||o.g!==page())return null;var sd=+o.s;if(!(sd>=0&&sd<4294967296&&sd===Math.floor(sd)))return null;
 var p=+o.p;if(!(p>=0&&p<1e7))return null;if(!okCfg(o.c||[]))return null;
 return{game:o.g,seed:sd>>>0,cfg:o.c||[],s1:{score:Math.floor(p),big:String(o.b||'').slice(0,20)},fromName:(String(o.n||'').trim()||'Ton ami').slice(0,16),mode:String(o.m||'').slice(0,60)}}catch(e){return null}}
function linkUrl(R){var n=pname();return 'https://cadreum.fr/jeux/app/'+page()+'.html?bat='+b64e({g:page(),s:PC.seedVal>>>0,c:PC.lastCfg||[],p:+R.score||0,b:String(R.big||''),n:/^joueur$/i.test(n)?'':n,m:String(R.mode||'')})}
function shareLink(R,m){if(!R||!W.PC||PC.seedVal==null)return;var n=pname();
 if(/^joueur$/i.test(n)){var box=m.parentNode;if(box.querySelector('.acnm'))return;var f=d.createElement('div');f.className='acb acnm';
  f.innerHTML='<input maxlength="16" placeholder="Ton prénom (vu par ton ami)" autocomplete="given-name"><button type="button" class="acg" style="background:#c8ff2e;color:#0a0a0a">OK</button>';box.insertBefore(f,m);var inp=f.querySelector('input');inp.focus();
  f.querySelector('button').onclick=function(){var v=inp.value.trim().slice(0,16);if(!v){inp.focus();return}try{localStorage.setItem('cadreum-frise-nom',v)}catch(e){}f.remove();shareLink(R,m)};return}
 var url=linkUrl(R),lb=lab({game:page(),mode:R.mode}),t=n+' fait '+pts(R)+(/^À /.test(lb)?' dans ':' à ')+lb+' sur Moteur !, le jeu de cinéma de cadreum. Bats mon score : même partie, une seule tentative.';
 track('defi-lien/envoye/'+page());
 var done=function(x){if(m)m.textContent=x};
 if(NATIVE&&C.Plugins&&C.Plugins.Share)return C.Plugins.Share.share((W.PC_shareFix||Object)({title:'Bats mon score',text:t,url:url})).catch(function(){});
 if(navigator.share)return navigator.share({title:'Bats mon score',text:t,url:url}).catch(function(){});
 if(navigator.clipboard)return navigator.clipboard.writeText(t+' '+url).then(function(){done('Lien copié. Colle-le dans WhatsApp, Instagram ou un SMS.')},function(){done(url)});done(url)}
function linkBoot(){var mt=location.search.match(/[?&]bat=([A-Za-z0-9_-]{8,2000})/);if(!mt)return;var menu=d.getElementById('gmenu')||d.getElementById('fmenu');if(!menu)return;style3();
 var bn=d.createElement('div');bn.className='dbn';menu.insertBefore(bn,menu.firstChild);var D=readLink(mt[1]);
 if(!D){bn.innerHTML='<b>Lien <span>abîmé</span></b><small>Ce défi est illisible. Demande à ton ami de te le renvoyer, ou joue librement.</small>';return}
 var key='pc-bat-'+hkey(mt[1]),old=null;try{old=JSON.parse(ls(key)||'null')}catch(e){}
 track('defi-lien/ouvert/'+D.game);
 if(old){bn.innerHTML='<b>Défi <span>déjà relevé</span></b><small>Toi : '+esc(pts(old))+' · '+esc(D.fromName)+DP+esc(pts(D.s1))+'. Tu peux rejouer librement.</small>';return}
 D.link=true;D.key=key;W.PC_DEFI=D;if(W.PC&&PC.applyCfg)PC.applyCfg(D.cfg);
 bn.innerHTML='<b>Défi <span>'+esc(de(D.fromName))+'</span></b><small>'+esc(lab(D))+' · score à battre : '+esc(pts(D.s1))+'. Exactement la même partie, une seule tentative. Pas besoin de compte.</small>'}
function finishLink(box){var D=W.PC_DEFI,R=W.PC_RES;if(!D||!R)return;D.done=true;var s2={score:+R.score||0,big:String(R.big||'')};ls(D.key,JSON.stringify(s2));
 var v=s2.score>D.s1.score?'g':s2.score<D.s1.score?'p':'e';track('defi-lien/joue/'+D.game);style3();
 var el=d.createElement('div');el.className='ac acof dres '+v;
 el.innerHTML='<b>'+(v==='g'?'Défi gagné !':v==='p'?'Défi perdu':'Égalité')+'</b><small>Toi : '+esc(pts(s2))+'<br>'+esc(D.fromName)+DP+esc(pts(D.s1))+'</small>'
  +'<div class="acb"><button type="button" class="acg acln" style="background:#c8ff2e;color:#0a0a0a">'+(v==='g'?'Le dire à '+esc(D.fromName):'Défier quelqu’un d’autre')+'</button></div>'
  +(!NATIVE&&/\/jeux\/app\//.test(location.pathname)?'<a class="acinst" href="../index.html">Joue tous les jours avec l’appli Moteur ! →</a>':'')+'<p class="acm" aria-live="polite"></p>';
 if(box)box.appendChild(el);var m=el.querySelector('.acm');el.querySelector('.acln').onclick=function(){shareLink(R,m)};
 var a=el.querySelector('.acinst');if(a)a.onclick=function(){track('defi-lien/installer')};try{el.scrollIntoView({block:'nearest'})}catch(e){}}

/* ---- mise à jour : la version publiée sur cadreum.fr/jeux/version.json ---- */
/* sur Google Play, c'est « play » qui compte : la version déjà acceptée par Google, et le bouton ouvre le Play Store */
function verCheck(dit){if(!NATIVE||!d.getElementById('v-play'))return;var A=C.Plugins&&C.Plugins.App,PL=W.PC_CANAL==='play';
 if(d.querySelector('.upd')){if(dit)dit(1);return}var last=+(ls('pc-upd-t')||0);if(!dit&&Date.now()-last<6e5&&!ls('pc-upd-v'))return;
 Promise.all([A&&A.getInfo?A.getInfo().catch(function(){return{}}):Promise.resolve({}),fetch('https://cadreum.fr/jeux/version.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()})]).then(function(r){
  var cur=+(r[0]&&r[0].build)||0,V=r[1]||{};ls('pc-upd-t',String(Date.now()));if(PL)V={code:V.play&&V.play.code,version:V.play&&V.play.version,notes:V.notes};if(!cur||!(+V.code>cur)){ls('pc-upd-v',null);if(dit)dit(0);return}ls('pc-upd-v',String(V.code));if(dit)dit(1);
  if(d.querySelector('.upd'))return;if(!dit&&+(ls('pc-upd-skip')||0)===+V.code&&Date.now()<+(ls('pc-upd-until')||0))return;
  var apk=/^https:\/\/cadreum\.fr\/[\w\/.-]+\.apk$/.test(V.apk||'')?V.apk:'https://cadreum.fr/jeux/moteur.apk';if(PL)apk='https://play.google.com/store/apps/details?id=fr.cadreum.pleincadre';style3();
  var el=d.createElement('div');el.className='ac upd';el.innerHTML='<b>Nouvelle version <span>'+esc(String(V.version||''))+'</span></b><small>'+esc(String(V.notes||'Des corrections et des nouveautés.').slice(0,200))+' Ta progression est gardée.</small><div class="acb"><button type="button" class="acg" style="background:#c8ff2e;color:#0a0a0a">Mettre à jour'+(V.taille?' ('+esc(String(V.taille).slice(0,12))+')':'')+'</button><button type="button" class="later">Plus tard</button></div>';
  var host=d.getElementById('v-play'),t=host.querySelector('h1,h2,.title');host.insertBefore(el,t&&t.parentNode===host?t.nextSibling:host.firstChild);track('maj/affichee');
  el.querySelector('.later').onclick=function(){ls('pc-upd-skip',String(V.code));ls('pc-upd-until',String(Date.now()+3*864e5));el.remove()};
  el.querySelector('.acg').onclick=function(){track('maj/cliquee');setTimeout(function(){location.href=apk},150)}}).catch(function(){if(dit)dit(-1)})}
W.PCAcct={feter:feter,feterObj:feterObj,fetes:parFete,maj:verCheck,pickFriend:pickFriend,loadDefis:loadDefis,friends:friends,me:me,sync:sync,signIn:signIn,signOut:signOut,del:del,card:card,offer:offer,merge:merge,track:track,ech:ECH,bandeau:parBandeau,tour:parTour};
function boot(){if(d.getElementById('acct'))try{var N0=JSON.parse(sessionStorage.getItem('pc-obj-neufs')||'null');sessionStorage.removeItem('pc-obj-neufs');feterObj(N0)}catch(e){}watch();defiBoot();linkBoot();verCheck();try{var AP=NATIVE&&C.Plugins&&C.Plugins.App;if(AP&&AP.addListener)AP.addListener('resume',function(){verCheck()})}catch(e){}if(d.getElementById('v-play')){var dk=new Date().toDateString();if(ls('pc-gc-day')!==dk){ls('pc-gc-day',dk);track('ouverture')}}if(PN&&me()){pushListen();if(W.PC_HUB!==0&&d.getElementById('acct')&&!ls('pc-push-ask')){ls('pc-push-ask','1');pushInit(true)}else pushInit(false)}var am=d.getElementById('amis');if(am){friends(am);liveInv(am);var tbb=d.querySelector('[data-v="v-amis"]');if(tbb)tbb.addEventListener('click',function(){var t=d.querySelector('.ivt');if(t)t.remove();if(!am.querySelector('input:focus'))friends(am)});if(/ami=/.test(location.hash)&&!(W.PC&&PC.parNeuf&&PC.parNeuf()&&ls('pc-par-code'))){var tb=d.querySelector('[data-v="v-amis"]');if(tb)setTimeout(function(){tb.click()},300)}}var el=d.getElementById('acct');if(el){W.PC_HUB=1;card(el);
 parBandeau();if(me())sync().then(function(ch){return parTour().catch(function(){}).then(function(){if(ch){location.reload();return}card(el);parFin2()})},function(){card(el);parFin2(1)});else parFin2(1)}}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot);else boot();
})();
