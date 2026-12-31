/* Moteur ! : « Signaler une erreur ».
   Retient les dernières questions vues pendant la partie, puis envoie le signalement
   dans Firebase (reports/), avec une connexion anonyme dédiée qui ne touche pas au compte. */
(function(){
var d=document,W=window;if(W.PC_SIGNAL)return;
var SRC=(d.currentScript&&d.currentScript.src)||'';var BASE=SRC.replace(/[^\/]*$/,'');
var FBC={apiKey:"AIzaSyAe121eIcsEOK50fzHnxGLI53sN_kIVzKo",authDomain:"cadreum.firebaseapp.com",databaseURL:"https://cadreum-default-rtdb.europe-west1.firebasedatabase.app",projectId:"cadreum",appId:"1:940514833641:web:0e1cfdd30a5bd79c0eac78"};
var GN={frise:'La frise',quiz:'Qui a filmé ça ?',intrus:'L’intrus',auteur:'La frise d’un auteur',duel:'Duel',plusmoins:'Plus ou moins',arasbord:'À ras bord',sixdegres:'Correspondances',passeport:'Passeport',hub:'Moteur !',cartes:'Cartes',site:'Page Jeu'};
var C=W.Capacitor,NATIVE=!!(C&&C.isNativePlatform&&C.isNativePlatform());
var PAGE=(d.body&&d.body.dataset.pc)||'site';
var KQ='pc-sig-q-'+PAGE,KP='pc-sig-wait';
var CATS=['Mauvaise réponse','Date ou chiffre faux','Faute ou coquille','Bug','Autre'];
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}return null}
function ss(k,v){try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){}return null}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var STOP=/^(score|vs|combo|série|serie|pts?|points?|vies?|chrono|passer|suivant|valider|indice)$/i;
function clean(t){return String(t||'').replace(/\u00ad/g,'').split('\n').map(function(l){return l.replace(/\s+/g,' ').trim()}).filter(function(l){return l.length>1&&!STOP.test(l)&&!/^[\d\s:×x+\-–.,%·]+$/.test(l)}).join(' · ').slice(0,500)}
function shown(L){if(L.length<2)return L.map(function(q){return q.s});var P=L.map(function(q){return q.s.split(' · ')}),n=0;
 while(P.every(function(p){return p.length>n+1&&p[n]===P[0][n]}))n++;return P.map(function(p){return p.slice(n).join(' · ')})}

/* ---- les dernières questions vues ---- */
function play(){var ids=['gplay','fplay','fonplay'];for(var i=0;i<ids.length;i++){var e=d.getElementById(ids[i]);if(e&&!e.hidden&&e.offsetParent!==null)return e}return null}
function seen(){try{return JSON.parse(ss(KQ)||'[]')}catch(e){return[]}}
function remember(){var p=play();if(!p)return;var t=clean(p.innerText);if(t.length<8)return;var L=seen();if(L.length&&L[0].s===t)return;
 if(L.length&&t.indexOf(L[0].s.slice(0,40))===0&&Date.now()-L[0].t<1500)L.shift();
 L.unshift({s:t,t:Date.now(),m:modeName()});ss(KQ,JSON.stringify(L.slice(0,8)))}
var RT=0;d.addEventListener('click',function(e){var p=play();if(!p||!p.contains(e.target))return;clearTimeout(RT);RT=setTimeout(remember,650)},true);
d.addEventListener('pointerup',function(e){var p=play();if(!p||!p.contains(e.target))return;clearTimeout(RT);RT=setTimeout(remember,900)},true);
function modeName(){try{var R=W.PC_RES;if(R&&R.mode)return String(R.mode).slice(0,80);var b=d.querySelector('#glvls [aria-pressed="true"],#fmodes [aria-pressed="true"]');if(!b)return'';var t=b.querySelector('b,.pc-mt,strong');return String((t||b).textContent||'').replace(/\u00ad/g,'').replace(/\s+/g,' ').trim().slice(0,80)}catch(e){return''}}

/* ---- envoi ---- */
var X=null,app=null,auth=null,db=null,loading=null;
function load(){if(X)return Promise.resolve();if(loading)return loading;
 loading=new Promise(function(ok,ko){function go(){X=W.CadreumFB;app=X.initializeApp(FBC,'cadreum-signal');auth=X.getAuth(app);db=X.getDatabase(app);ok()}
  if(W.CadreumFB)return go();var s=d.createElement('script');s.src=BASE+'fb.js';s.onload=go;s.onerror=function(){loading=null;ko(new Error('reseau'))};d.head.appendChild(s)});return loading}
function signed(){return load().then(function(){return new Promise(function(ok){var off=X.onAuthStateChanged(auth,function(u){off();ok(u)})})}).then(function(u){return u||X.signInAnonymously(auth).then(function(r){return r.user})})}
function version(){try{var A=NATIVE&&C.Plugins&&C.Plugins.App;if(A&&A.getInfo)return A.getInfo().then(function(i){return String(i.version||'')}).catch(function(){return''})}catch(e){}return Promise.resolve('web')}
function acct(){try{var a=JSON.parse(ls('pc-acct')||'null');return a&&a.name?String(a.name).slice(0,60):''}catch(e){return''}}
function send(o){return signed().then(function(u){o.uid=u.uid;o.at=Date.now();return X.set(X.push(X.ref(db,'reports')),o)})}
function waiting(){try{return JSON.parse(ls(KP)||'[]')}catch(e){return[]}}
function flush(){var L=waiting();if(!L.length||!navigator.onLine)return;var o=L[0];send(o).then(function(){ls(KP,JSON.stringify(waiting().slice(1)));if(waiting().length)flush()}).catch(function(){})}

/* ---- interface ---- */
var css='.sgb{display:block;margin:8px auto 0;background:none;border:0;color:#9a9aa2;font:500 14px/1.2 Archivo,system-ui,sans-serif;text-decoration:underline;text-underline-offset:3px;padding:14px 12px;cursor:pointer}'
+'.sgb svg{width:15px;height:15px;vertical-align:-2px;margin-right:6px}'
+'.sgo{position:fixed;inset:0;z-index:300;background:rgba(0,0,0,.72);display:flex;align-items:flex-end;justify-content:center;animation:sgf .2s ease-out}'
+'@keyframes sgf{from{opacity:0}}@keyframes sgu{from{transform:translateY(40px);opacity:0}}'
+'.sgs{width:min(560px,100%);max-height:92vh;overflow:auto;background:#141416;border-radius:24px 24px 0 0;box-shadow:inset 0 0 0 1.5px #26262a;padding:22px 20px calc(20px + env(safe-area-inset-bottom));color:#fff;font:400 15px/1.4 Archivo,system-ui,sans-serif;animation:sgu .25s cubic-bezier(.2,.8,.2,1);-webkit-user-select:text;user-select:text}'
+'@media(min-width:700px){.sgo{align-items:center}.sgs{border-radius:24px}}'
+'.sgs h3{margin:0 0 4px;font:400 28px/1 Anton,Impact,sans-serif;text-transform:uppercase}.sgs h3 span{color:#c8ff2e}'
+'.sgs .sub{margin:0 0 16px;color:#a0a0a8;font-size:14px}'
+'.sgs .lb{display:block;margin:16px 0 8px;font:500 12px/1 Archivo,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#8d8d92}'
+'.sgq{display:grid;gap:8px}.sgq label{display:flex;gap:10px;align-items:flex-start;padding:11px 12px;border-radius:14px;background:#0e0e10;box-shadow:inset 0 0 0 1.5px #26262a;cursor:pointer;font-size:14px;line-height:1.35}'
+'.sgq label:has(input:checked){box-shadow:inset 0 0 0 2px #c8ff2e}.sgq input{accent-color:#c8ff2e;margin-top:2px;flex:none}'
+'.sgq span{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.sgq small{display:block;color:#8d8d92;font-size:12px;margin-top:2px}'
+'.sgc{display:flex;flex-wrap:wrap;gap:8px}.sgc button{padding:9px 13px;border-radius:999px;border:0;background:#0e0e10;box-shadow:inset 0 0 0 1.5px #2e2e33;color:#e8e8ea;font:500 14px Archivo,sans-serif;cursor:pointer}'
+'.sgc button[aria-pressed="true"]{background:#c8ff2e;color:#0a0a0a;box-shadow:none}'
+'.sgs textarea{width:100%;box-sizing:border-box;min-height:92px;resize:vertical;border-radius:14px;border:0;background:#0e0e10;box-shadow:inset 0 0 0 1.5px #26262a;color:#fff;padding:12px;font:400 15px/1.4 Archivo,system-ui,sans-serif;-webkit-user-select:text;user-select:text}'
+'.sgs textarea:focus{outline:none;box-shadow:inset 0 0 0 2px #c8ff2e}'
+'.sga{display:flex;gap:10px;margin-top:18px}.sga button{flex:1;padding:14px;border-radius:16px;border:0;font:700 15px Archivo,sans-serif;cursor:pointer}'
+'.sga .ok{background:#c8ff2e;color:#0a0a0a}.sga .ok:disabled{opacity:.45}.sga .no{background:#1e1e22;color:#fff}'
+'.sgm{min-height:20px;margin:12px 0 0;font-size:14px;color:#ff8a8a}.sgm.g{color:#c8ff2e}';
function style(){if(d.getElementById('sg-css'))return;var s=d.createElement('style');s.id='sg-css';s.textContent=css;d.head.appendChild(s)}
var FLAG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>';
function ago(t){var m=Math.round((Date.now()-t)/60000);return m<1?'à l’instant':m<60?'il y a '+m+' min':'plus tôt'}

function open(opts){opts=opts||{};style();var old=d.querySelector('.sgo');if(old)old.remove();
 var L=PAGE==='hub'||PAGE==='site'?[]:seen(),SH=shown(L);var cat='';
 var o=d.createElement('div');o.className='sgo';
 o.innerHTML='<div class="sgs" role="dialog" aria-modal="true" aria-labelledby="sgh"><h3 id="sgh">Signaler <span>une erreur</span></h3>'
 +'<p class="sub">Une date fausse, une mauvaise réponse, une coquille ? Dis-le en deux gestes, je corrige.</p>'
 +(L.length?'<span class="lb">Sur quelle question ?</span><div class="sgq">'+L.map(function(q,i){return '<label><input type="radio" name="sgq" value="'+i+'"'+(i===0?' checked':'')+'><span>'+esc(SH[i])+'<small><span>'+ago(q.t)+'</span>'+(q.m?'<span> · '+esc(q.m)+'</span>':'')+'</small></span></label>'}).join('')
   +'<label><input type="radio" name="sgq" value="-1"><span>Une autre question, ou en général</span></label></div>':'')
 +'<span class="lb">Quel problème ?</span><div class="sgc">'+CATS.map(function(c){return '<button type="button" aria-pressed="false">'+c+'</button>'}).join('')+'</div>'
 +'<span class="lb">Précise (facultatif)</span><textarea maxlength="600" placeholder="'+(L.length?'Par exemple : ce film est sorti en 1994, pas en 1996.':'Quel jeu, quelle question, ce qui ne va pas…')+'"></textarea>'
 +'<p class="sgm" aria-live="polite"></p><div class="sga"><button type="button" class="no">Annuler</button><button type="button" class="ok" disabled>Envoyer</button></div></div>';
 d.body.appendChild(o);
 var ok=o.querySelector('.ok'),msg=o.querySelector('.sgm'),ta=o.querySelector('textarea');
 function close(){o.remove();d.removeEventListener('keydown',kd)}
 function kd(e){if(e.key==='Escape')close()}d.addEventListener('keydown',kd);
 o.addEventListener('click',function(e){if(e.target===o)close()});o.querySelector('.no').onclick=close;
 function can(){ok.disabled=!(cat||ta.value.trim().length>3)}
 [].forEach.call(o.querySelectorAll('.sgc button'),function(b){b.onclick=function(){[].forEach.call(o.querySelectorAll('.sgc button'),function(x){x.setAttribute('aria-pressed','false')});b.setAttribute('aria-pressed','true');cat=b.textContent;can()}});
 ta.addEventListener('input',can);
 ok.onclick=function(){var r=o.querySelector('input[name=sgq]:checked'),i=r?+r.value:-1,q=i>=0&&L[i]?L[i]:null;
  var rep={g:PAGE.slice(0,40),c:(cat||'Autre').slice(0,40),x:ta.value.trim().slice(0,600),q:q?q.s.slice(0,500):'',m:(q&&q.m||modeName()||'').slice(0,80),p:NATIVE?'Android':'Web',n:acct()};
  if(!rep.n)delete rep.n;if(!rep.q)delete rep.q;if(!rep.m)delete rep.m;if(!rep.x)delete rep.x;
  ok.disabled=true;msg.className='sgm';msg.textContent='Envoi…';
  version().then(function(v){rep.v=String(v||'').slice(0,20);if(!rep.v)delete rep.v;
   return Promise.race([send(rep),new Promise(function(_,ko){setTimeout(function(){ko(new Error('lent'))},12000)})])})
  .then(function(){msg.className='sgm g';msg.textContent='Merci ! C’est envoyé, je vais vérifier.';try{W.PC&&PC.tap&&PC.tap()}catch(e){}setTimeout(close,1600)})
  .catch(function(){var w=waiting();w.push(rep);ls(KP,JSON.stringify(w.slice(-10)));msg.className='sgm g';msg.textContent='Pas de connexion : ton signalement partira tout seul dès que tu seras en ligne. Merci !';setTimeout(close,2600)})};
 setTimeout(function(){var f=o.querySelector('.sgc button');f&&f.focus({preventScroll:true})},50)}

/* ---- où mettre le bouton ---- */
function link(cls){var b=d.createElement('button');b.type='button';b.className='sgb'+(cls?' '+cls:'');b.innerHTML=FLAG+'Signaler une erreur';b.onclick=function(e){e.preventDefault();open()};return b}
function place(){['gend','fend','fonend','gmenu','fmenu'].forEach(function(id){var e=d.getElementById(id);if(e&&!e.querySelector(':scope > .sgb'))e.appendChild(link())})}
function boot(){style();place();var mo=new MutationObserver(function(){clearTimeout(boot.t);boot.t=setTimeout(place,120)});mo.observe(d.body,{childList:true,subtree:true});
 [].forEach.call(d.querySelectorAll('[data-signal]'),function(b){b.addEventListener('click',function(e){e.preventDefault();open()})});
 if(waiting().length)setTimeout(flush,4000);W.addEventListener('online',flush)}
W.PC_SIGNAL={open:open,seen:seen};
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot);else boot();
})();
