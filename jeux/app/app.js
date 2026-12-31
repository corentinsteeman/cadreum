/* Moteur ! : couche « appli native » commune (retour Android, vibrations, partage, transitions, XP) */
(function(){
var C=window.Capacitor,P=(C&&C.Plugins)||{},NATIVE=!!(C&&C.isNativePlatform&&C.isNativePlatform());
var d=document,B=d.body,PAGE=B.getAttribute('data-pc')||'hub',JEU=PAGE!=='hub'&&PAGE!=='cartes';
var $=function(i){return d.getElementById(i)};
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){return null}}
window.PC={ls:ls,native:NATIVE};
/* tirages du contenu des parties : graine connue, pour rejouer exactement la même partie (défis) */
var _NR=Math.random,_SR=null;
PC.rnd=function(){return _SR?_SR():_NR()};
PC.seed=function(n){var a=n>>>0;PC.seedVal=a;_SR=function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
PC.menuCfg=function(){var M=d.getElementById('gmenu')||d.getElementById('fmenu'),out=[];if(!M)return out;
 [].forEach.call(M.querySelectorAll('button[aria-pressed="true"]'),function(b){var at=[].filter.call(b.attributes,function(x){return /^data-/.test(x.name)})[0],p=b.parentElement&&b.parentElement.closest('[id]');
  if(b.id)out.push({id:b.id});else if(at&&p)out.push({p:p.id,a:at.name,v:at.value})});return out};
PC.applyCfg=function(cfg){var M=d.getElementById('gmenu')||d.getElementById('fmenu');if(!M||!Array.isArray(cfg))return;
 cfg.slice(0,12).forEach(function(c){if(!c||typeof c!=='object')return;var b=null,W=/^[A-Za-z][\w-]{0,40}$/;
  if(c.id){if(W.test(c.id))b=d.getElementById(c.id)}
  else if(W.test(c.p||'')&&/^data-[a-z][\w-]{0,20}$/.test(c.a||'')){var P=d.getElementById(c.p),v=String(c.v).slice(0,40);if(P)b=[].filter.call(P.querySelectorAll('button['+c.a+']'),function(x){return x.getAttribute(c.a)===v})[0]||null}
  if(b&&b.tagName==='BUTTON'&&M.contains(b)&&b.hasAttribute('aria-pressed')&&b.getAttribute('aria-pressed')!=='true'&&!b.hidden)b.click()})};
d.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('#gstart,#gagain,#fstart,#fagain');if(!b)return;
 var D=window.PC_DEFI;window.PC_RES=null;
 if(D&&!D.done){PC.applyCfg(D.cfg);PC.seed(D.seed);PC.lastCfg=D.cfg;D.playing=true}
 else{if(D)window.PC_DEFI=null;PC.seed(Math.floor(_NR()*4294967296));PC.lastCfg=PC.menuCfg()}},true);

/* ---------- sauvegarde : copie de la progression dans le stockage natif d'Android ---------- */
var MK='plein-cadre-ok',SK='pc-save',LSP=Storage.prototype,saveT=0;
function snap(){var o={};try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k!==MK&&k!=='pc-dev')o[k]=localStorage.getItem(k)}}catch(e){}return o}
function saveNow(){clearTimeout(saveT);saveT=0;if(!(NATIVE&&P.Preferences))return;
  try{P.Preferences.set({key:SK,value:JSON.stringify({v:1,t:Date.now(),d:snap()})}).catch(function(){})}catch(e){}}
function soon(){if(!saveT)saveT=setTimeout(saveNow,700)}
['setItem','removeItem','clear'].forEach(function(m){var f=LSP[m];LSP[m]=function(){var r=f.apply(this,arguments);if(this===window.localStorage)soon();return r}});
d.addEventListener('visibilitychange',function(){if(d.hidden&&saveT)saveNow()});
window.addEventListener('pagehide',function(){if(saveT)saveNow()});
PC.saveNow=saveNow;PC.snap=snap;
if(NATIVE&&P.Preferences){
  if(ls(MK))soon();
  else P.Preferences.get({key:SK}).then(function(r){var o=null;try{o=JSON.parse(r&&r.value||'null')}catch(e){}
    var dd=o&&o.d,ks=dd?Object.keys(dd):[];
    if(ks.length&&!ls('pc-xp')&&!ls('pc-games')){ks.forEach(function(k){try{localStorage.setItem(k,dd[k])}catch(e){}});ls(MK,'1');location.reload();return}
    ls(MK,'1');saveNow()}).catch(function(){ls(MK,'1')});
}
/* ---------- rappel quotidien : notifications locales, sans serveur ---------- */
var LN=P.LocalNotifications,NID=[];for(var ni=0;ni<14;ni++)NID.push({id:7100+ni});
function dN(t){return Math.round((new Date(t.getFullYear(),t.getMonth(),t.getDate())-new Date(2026,11,17))/864e5)+1}
function doneToday(){var n=dN(new Date());try{var H=JSON.parse(ls('cadreum-frise-hist')||'{}')||{},o=JSON.parse(ls('cadreum-frise-jour')||'null');return!!(H[n]||(o&&o.n===n))}catch(e){return false}}
var BODY=['Dix films, trois vies. À toi de les remettre dans l’ordre.','La même frise pour tout le monde. Fais mieux que les autres.','Deux minutes, dix films, une seule chance par jour.','Les cartes sont mélangées. Remets le cinéma dans l’ordre.','Nouvelle frise, nouveaux pièges. Prêt pour la séance ?','Une frise à remettre dans l’ordre, et un pack de cartes offert.'];
PC.notif={
 on:function(){return ls('pc-notif')!=='0'},
 hour:function(){var h=+ls('pc-notif-h');return h>=0&&h<24&&ls('pc-notif-h')!==null?h:18},
 ask:function(){ls('pc-notif-asked','1');if(!(NATIVE&&LN))return Promise.resolve('web');
  return LN.requestPermissions().then(function(p){return p.display}).catch(function(){return 'denied'})},
 perm:function(){if(!(NATIVE&&LN))return Promise.resolve('web');return LN.checkPermissions().then(function(p){return p.display}).catch(function(){return 'denied'})},
 plan:function(){if(!(NATIVE&&LN))return Promise.resolve('web');
  return LN.cancel({notifications:NID}).catch(function(){}).then(function(){if(!PC.notif.on())return 'off';
   return PC.notif.perm().then(function(st){if(st!=='granted')return st;
    var H=PC.notif.hour(),now=new Date(),run=PC.run?PC.run():{s:0},L=[],first=true;
    for(var d=0;d<14;d++){var t=new Date(now.getFullYear(),now.getMonth(),now.getDate()+d,H,0,0);if(t<=now||(d===0&&doneToday()))continue;var n=dN(t);
     var body=first&&run.s>=2&&d<=1?'Ta série de '+run.s+' jours est en jeu. Dix films, trois vies.':BODY[n%BODY.length];first=false;
     L.push({id:7100+d,channelId:'quotidien',title:'La frise n°'+n+' est arrivée',body:body,schedule:{at:t,allowWhileIdle:true},/* sans cela, Android ouvre la page « Alarmes et rappels » a chaque programmation */isExactNotification:false,smallIcon:'ic_stat_pleincadre',iconColor:'#C8FF2E',extra:{go:'frise.html#jour'}})}
    return LN.schedule({notifications:window.PC_shareFix?L.map(window.PC_shareFix):L}).then(function(){return 'ok'})})}).catch(function(){return 'err'})}};
if(NATIVE&&LN){
 try{LN.createChannel({id:'quotidien',name:'La frise du jour',description:'Un rappel par jour quand la nouvelle frise arrive',importance:4,visibility:1,vibration:true}).catch(function(){})}catch(e){}
 LN.addListener('localNotificationActionPerformed',function(a){var g=a&&a.notification&&a.notification.extra&&a.notification.extra.go;if(g&&PC.go)PC.go(g)});
}
/* export et import d'un fichier de progression */
function stamp(){var t=new Date();return t.getFullYear()+'-'+('0'+(t.getMonth()+1)).slice(-2)+'-'+('0'+t.getDate()).slice(-2)}
PC.exportSave=function(){var txt=JSON.stringify({app:'plein-cadre',v:1,date:new Date().toISOString(),data:snap()}),name='moteur-progression-'+stamp()+'.json';
  if(NATIVE&&P.Filesystem&&P.Share)return P.Filesystem.writeFile({path:name,data:txt,directory:'CACHE',encoding:'utf8'})
    .then(function(w){return P.Share.share({files:[w.uri],title:'Ma progression Moteur !',dialogTitle:'Enregistrer ou envoyer ta progression'})})
    .catch(function(e){if(!/cancel/i.test(String(e&&e.message||e)))throw e});
  var a=d.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download=name;d.body.appendChild(a);a.click();a.remove();return Promise.resolve()};
PC.readSave=function(txt){var o=JSON.parse(txt);if(!o||o.app!=='plein-cadre'||!o.data||typeof o.data!=='object')throw new Error('fichier');return o};
PC.applySave=function(o){var del=[];for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k!==MK&&k!=='cadreum-frise-son'&&k!=='pc-vib')del.push(k)}
  del.forEach(function(k){localStorage.removeItem(k)});
  Object.keys(o.data).forEach(function(k){if(typeof o.data[k]==='string')try{localStorage.setItem(k,o.data[k])}catch(e){}});
  ls(MK,'1');saveNow()};

/* ---------- vibrations ---------- */
var VIB=function(){return ls('pc-vib')!=='0'};
var nv=navigator.vibrate?navigator.vibrate.bind(navigator):null;
try{Object.defineProperty(navigator,'vibrate',{configurable:true,writable:true,value:function(p){
  if(!VIB())return false;
  if(NATIVE&&P.Haptics){var t=Array.isArray(p)?p.reduce(function(a,b,i){return i%2?a:a+b},0):+p||20;
    P.Haptics.vibrate({duration:Math.max(15,Math.min(400,t))}).catch(function(){});return true}
  return nv?nv(p):false}})}catch(e){}
function tap(s){if(!VIB())return;if(NATIVE&&P.Haptics)P.Haptics.impact({style:s||'LIGHT'}).catch(function(){})}
PC.tap=tap;
/* un vrai appui seulement (l'événement click ne part pas quand on fait défiler) */
d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button,a,[role=button],.pct-t');if(b&&!b.disabled&&b.getAttribute('aria-disabled')!=='true')tap()},true);

/* ---------- partage natif (le WebView Android n’a pas navigator.share) ---------- */
if(NATIVE&&P.Share){
  var share=function(o){o=o||{};
    if(o.files&&o.files.length&&P.Filesystem){var f=o.files[0];
      return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(String(r.result).split(',')[1])};r.onerror=rej;r.readAsDataURL(f)})
      .then(function(b64){return P.Filesystem.writeFile({path:(f.name||'moteur.png'),data:b64,directory:'CACHE'})})
      .then(function(w){return P.Share.share((window.PC_shareFix||Object)({files:[w.uri],text:o.text||'',dialogTitle:'Partager'}))})}
    return P.Share.share((window.PC_shareFix||Object)({title:o.title,text:o.text,url:o.url,dialogTitle:'Partager'}))};
  try{Object.defineProperty(navigator,'share',{configurable:true,writable:true,value:share})}catch(e){}
  try{Object.defineProperty(navigator,'canShare',{configurable:true,writable:true,value:function(){return true}})}catch(e){}
}

/* ---------- transitions entre écrans ---------- */
function go(u,rep){if(window.PC_lien)u=PC_lien(u);B.classList.add('pc-out');setTimeout(function(){rep?location.replace(u):(location.href=u)},180)}
PC.go=go;
d.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||a.hasAttribute('download'))return;
  var h=a.getAttribute('href');if(!h||h.charAt(0)==='#')return;
  e.preventDefault();if(/^https?:/.test(h)){location.href=h;return}go(h)});
window.addEventListener('pageshow',function(e){B.classList.remove('pc-out');var b=e.persisted&&d.querySelector('.pcbo b');if(b)b.textContent=nb(PC.pts())});

/* ---------- boîte de dialogue maison ---------- */
function ask(t,sub,yes,no,cb){var o=d.createElement('div');o.className='pc-dlg';
  o.innerHTML='<div class="pc-dlg-c"><b>'+t+'</b>'+(sub?'<p>'+sub+'</p>':'')+'<div><button type="button" class="pc-no">'+no+'</button><button type="button" class="pc-yes">'+yes+'</button></div></div>';
  B.appendChild(o);requestAnimationFrame(function(){o.classList.add('on')});
  function close(){o.classList.remove('on');setTimeout(function(){o.remove()},200)}
  o.addEventListener('click',function(e){if(e.target===o||e.target.closest('.pc-no'))close();if(e.target.closest('.pc-yes')){close();cb()}});
  PC._dlg=close}
PC.ask=ask;

/* ---------- Carrière : XP communs à tous les jeux ---------- */
function lvl(x){var n=1;while(x>=50*n*(n+1))n++;return n}
PC.lvl=lvl;PC.need=function(n){return 50*n*(n+1)};PC.base=function(n){return 50*(n-1)*n};
var TITLES=[[1,'Spectateur'],[3,'Habitué des salles'],[5,'Cinéphile'],[8,'Ciné-clubiste'],[11,'Critique en herbe'],[15,'Programmateur'],[20,'Critique'],[26,'Sélectionneur'],[33,'Juré'],[40,'Président du jury'],[50,'Légende du cinéma']];
function title(L){var t=TITLES[0][1];TITLES.forEach(function(x){if(L>=x[0])t=x[1]});return t}
function nextTitle(L){for(var i=0;i<TITLES.length;i++)if(TITLES[i][0]>L)return TITLES[i];return null}
PC.title=title;PC.nextTitle=nextTitle;
var GAMES={frise:'La frise',quiz:'Qui a filmé ça ?',intrus:'L’intrus',auteur:'La frise d’un auteur',duel:'Duel',plusmoins:'Plus ou moins',arasbord:'À ras bord',sixdegres:'Correspondances',passeport:'Passeport'};
PC.GAMES=GAMES;
function J(k){try{return JSON.parse(ls(k)||'null')}catch(e){return null}}
function day(o){var t=new Date(Date.now()-(o||0)*864e5);return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')}
function hash(s){var h=7;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h}
/* défis du jour : un défi de variété, un défi propre à un jeu, un défi de régularité ou d'exploit */
var QP={
 vary3:{t:'Joue à 3 jeux différents',n:3,f:function(e,D){return D.first?1:0}},
 play4:{t:'Termine 4 parties, tous jeux confondus',n:4,f:function(){return 1}},
 great:{t:'Réussis une partie à 80 % ou plus',n:1,f:function(e){return e.r>=.8?1:0}},
 frise:{t:'Termine une partie de La frise',n:1,f:function(e){return e.g==='frise'?1:0}},
 quiz:{t:'Fais 6/10 ou plus à Qui a filmé ça ?',n:1,f:function(e){return e.g==='quiz'&&e.r>=.6?1:0}},
 six:{t:'Relie un duo dans Correspondances',n:1,f:function(e){return e.g==='sixdegres'&&e.win?1:0}},
 pass:{t:'Trouve 7 pays sur 10 à Passeport',n:1,f:function(e){return e.g==='passeport'&&e.r>=.7?1:0}},
 pm:{t:'Atteins 8 d’affilée à Plus ou moins',n:1,f:function(e){return e.g==='plusmoins'&&e.s>=8?1:0}},
 ab:{t:'Obtiens 15 étoiles ou plus dans À ras bord',n:1,f:function(e){return e.g==='arasbord'&&e.s>=15?1:0}},
 duel:{t:'Joue 2 parties de Duel',n:2,f:function(e){return e.g==='duel'?1:0}},
 intrus:{t:'Trouve 6 intrus ou plus',n:1,f:function(e){return e.g==='intrus'&&e.r>=.6?1:0}},
 auteur:{t:'Termine une Frise d’un auteur',n:1,f:function(e){return e.g==='auteur'?1:0}}};
var QG=['frise','quiz','six','pass','pm','ab','duel','intrus','auteur'],QX=['play4','great'],QR=40,QALL=60;
function today(){var D=J('pc-day');var d0=day();if(!D||D.d!==d0||!D.q||D.q.some(function(q){return!QP[q.id]})){var h=hash(d0);D={d:d0,games:{},n:0,q:[{id:'vary3',p:0},{id:QG[h%QG.length],p:0},{id:QX[(h>>>5)%QX.length],p:0}],all:false};ls('pc-day',JSON.stringify(D))}return D}
PC.today=function(){var D=today();return D.q.map(function(q){var Q=QP[q.id];return{t:Q.t,n:Q.n,p:Math.min(q.p,Q.n),done:q.p>=Q.n,xp:QR}})};
/* joker : une journée manquée par semaine (lundi-dimanche) ne casse pas la série */
function wk(ds){var p=String(ds).split('-'),t=new Date(+p[0],+p[1]-1,+p[2]);t.setDate(t.getDate()-(t.getDay()+6)%7);return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')}
function jk(){var o=J('pc-joker');return o&&Array.isArray(o.u)?o:{u:[]}}
function jFree(ds){var w=wk(ds);return !jk().u.some(function(x){return wk(x)===w})}
PC.joker=function(){var w=wk(day()),u=jk().u.filter(function(x){return wk(x)===w});return{free:!u.length,used:u[0]||null}};
PC.run=function(){var R=J('pc-run')||{s:0,best:0,last:''};if(R.last!==day()&&R.last!==day(1)){if(R.last===day(2)&&R.s>0&&jFree(day(1)))R.saved=day(1);else R.s=0}return R};
PC.byGame=function(){return J('pc-xpg')||{}};PC.plays=function(){return J('pc-gpl')||{}};PC.hist=function(){return J('pc-hist')||{}};PC.day=day;
/* le barème, le même pour tous les jeux. Chaque jeu rend une note de 0 à 1 : 0 = ce que donne le hasard, .5 = une partie moyenne, 1 = un sans-faute.
   60 points pour un sans-faute, × .8 en novice, × 1.3 en cinéphile ; 5 au moins si la partie a duré 20 secondes ; rien si elle est perdue tout de suite */
PC.bareme=function(note,lv,duree){var x=Math.round(60*Math.max(0,Math.min(1,note||0))*({1:.8,2:1,3:1.3}[lv]||1));return duree>=20?Math.max(5,x):x};
/* ev = {g: jeu, x: points de base (PC.bareme), r: réussite 0-1, s: score, win} */
function award(ev){var D=today(),lines=[],base=Math.max(0,Math.round(ev.x||0)),tot=base,first=!D.games[ev.g];
 /* perdue tout de suite : ni points, ni bonus, ni défi du jour */
 if(!base){var x0=+ls('pc-xp')||0;show(0,[[0,'Joue un peu plus longtemps pour en gagner']],x0,x0,[]);return}
 lines.push([base,GAMES[ev.g]||'Partie']);
 var R=J('pc-run')||{s:0,best:0,last:''},d0=day();
 if(D.n===0){if(R.last===day(1))R.s++;else if(R.last===day(2)&&R.s>0&&jFree(day(1))){var JK=jk();JK.u=JK.u.concat(day(1)).slice(-30);ls('pc-joker',JSON.stringify(JK));R.s++;lines.push([0,'Joker : ta série est sauvée'])}else if(R.last!==d0)R.s=1;R.last=d0;R.best=Math.max(R.best||0,R.s);ls('pc-run',JSON.stringify(R));tot+=20;lines.push([20,'Première partie du jour'])}
 else if(first){tot+=10;lines.push([10,'Nouveau jeu du jour'])}
 if(R.s>1){var m=Math.round(base*Math.min(.3,(R.s-1)*.05));if(m>0){tot+=m;lines.push([m,'Série de '+R.s+' jours'])}}
 D.games[ev.g]=(D.games[ev.g]||0)+1;D.n++;
 var done=[];D.q.forEach(function(q){var Q=QP[q.id];if(q.p>=Q.n)return;q.p+=Q.f(ev,{first:first});if(q.p>=Q.n){done.push(Q.t);tot+=QR;lines.push([QR,'Défi : '+Q.t])}});
 if(!D.all&&D.q.every(function(q){return q.p>=QP[q.id].n})){D.all=true;tot+=QALL;lines.push([QALL,'Les 3 défis du jour'])}
 ls('pc-day',JSON.stringify(D));
 var xp0=+ls('pc-xp')||0,xp=xp0+tot;ls('pc-xp',String(xp));ls('pc-lvseen',String(lvl(xp)));ls('pc-games',String((+ls('pc-games')||0)+1));
 var G=J('pc-xpg')||{};G[ev.g]=(G[ev.g]||0)+tot;ls('pc-xpg',JSON.stringify(G));
 var GP=J('pc-gpl')||{};GP[ev.g]=(GP[ev.g]||0)+1;ls('pc-gpl',JSON.stringify(GP));
 var HI=J('pc-hist')||{},hd=HI[D.d]||{x:0,n:0};hd.x+=tot;hd.n++;HI[D.d]=hd;var hk=Object.keys(HI).sort();while(hk.length>120)delete HI[hk.shift()];ls('pc-hist',JSON.stringify(HI));
 if(D.all&&!D.allc){D.allc=1;ls('pc-day',JSON.stringify(D));ls('pc-allq',String((+ls('pc-allq')||0)+1))}
 show(tot,lines,xp0,xp,done)}
PC.award=award;
/* la coupe des écrans de fin, commune à tous les jeux */
PC.trophee=function(r){var lvl=r>=1?0:r>=.8?1:r>=.6?2:3,col=['#ffd23f','#c8ff2e','#8fa2ff','#8d8d92'][lvl];
 return '<defs><radialGradient id="tg"><stop offset="0" stop-color="'+col+'" stop-opacity=".45"/><stop offset="1" stop-color="'+col+'" stop-opacity="0"/></radialGradient></defs><circle cx="75" cy="62" r="62" fill="url(#tg)"/>'
 +'<g fill="'+col+'"><path d="M48 24h54v20c0 18-12 30-27 30S48 62 48 44z"/><path d="M48 30H34c0 16 8 24 18 24M102 30h14c0 16-8 24-18 24" fill="none" stroke="'+col+'" stroke-width="6"/><rect x="69" y="72" width="12" height="18"/><rect x="54" y="90" width="42" height="10" rx="3"/><rect x="48" y="102" width="54" height="12" rx="3"/></g><text x="75" y="56" text-anchor="middle" font-family="Anton,sans-serif" font-size="26" fill="#0a0a0a">'+(lvl+1)+'</text>'
 +'<g fill="#fff"><path d="M24 30l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M124 22l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></g>'};
/* fin de partie : les points gagnés, d'où ils viennent, et la piste des packs, dans l'écran de fin lui-même */
function show(tot,lines,xp0,xp,done){var L0=lvl(xp0),L=lvl(xp),o=PC.packs(),n=o.n,n0=Math.max(0,n-tot),calme=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
 var k=o.jour?'seance':o.cad||o.max,go=k?(o.jour?'Ouvrir ma Séance offerte':({seance:'Ouvrir une Séance',avant:'Ouvrir une Avant-première',tapis:'Ouvrir un Tapis rouge'})[k]):'';
 [].forEach.call(d.querySelectorAll('.pc-pts'),function(x){x.remove()});
 var t=d.createElement('section');t.className='pc-pts';
 t.innerHTML='<div class="pp-h"><span class="pp-c">'+PC.piece(38)+'</span><b>'+(tot?'+'+tot+' points':'0 point')+'</b></div><ul>'+lines.map(function(l,i){return '<li style="animation-delay:'+(1000+i*160)+'ms"><span>'+l[1]+'</span><em>'+(l[0]?'+'+l[0]:'')+'</em></li>'}).join('')+'</ul>'
  +'<p class="pp-t">'+PC.phrase(o)+'</p>'+PC.piste(n0,n,o)+(go?'<button type="button" class="pp-go">'+go+(!o.jour&&!o.cad?'<span>'+PK[k].prix+PC.piece(20)+'</span>':'')+'</button>':'');
 var F=PAGE==='frise'?$(vis('fonend')?'fonend':'fend'):$('gend'),av=F&&(F.querySelector('#fsum')||F.querySelector('.lk'));
 if(av&&av.parentNode)av.parentNode.insertBefore(t,av);else(F||B).appendChild(t);
 B.classList.toggle('pc-pack',!!go);if(go)t.querySelector('.pp-go').onclick=function(){PC.go('cartes.html#ouvrir='+k)};
 var bo=d.querySelector('.pcbo b'),arrive=function(){var j=t.querySelector('.pp-f i');j.style.width=j.getAttribute('data-l');setTimeout(function(){t.classList.add('fait')},calme?0:850)};
 /* la carte de gains passe entière à l'écran, une fois le résultat vu */
 var montre=function(){var q=t.getBoundingClientRect(),bas=q.bottom-innerHeight+14+(B.classList.contains('pc-ref')?96:0);if(bas>4&&F&&!F.hidden)window.scrollTo({top:window.scrollY+Math.min(bas,q.top-70),behavior:calme?'auto':'smooth'})};
 if(calme){if(bo)bo.textContent=nb(n);arrive();montre()}
 else setTimeout(montre,900),setTimeout(function(){if(tot)vole(t.querySelector('.pp-c'),d.querySelector('.pcbo svg'));compte(bo,n0,n,700);arrive()},1500+lines.length*160);
 if(done.length)setTimeout(function(){tap('MEDIUM')},700);
 if(L>L0)setTimeout(function(){lvUp(L,title(L)!==title(L0))},calme?300:3300)}
/* quelques pièces s'envolent vers la cagnotte */
function vole(a,b){if(!a||!b||!a.animate)return;var r=a.getBoundingClientRect(),q=b.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
 for(var i=0;i<6;i++)(function(i){var e=d.createElement('i');e.className='pc-vol';e.innerHTML=PC.piece(24);e.style.left=r.left+7+'px';e.style.top=r.top+7+'px';B.appendChild(e);
  var x=q.left-r.left-7,y=q.top-r.top-7;e.animate([{transform:'none',opacity:0},{transform:'translate('+(i%2?-26:26)+'px,'+(i*7-18)+'px) scale(1.15)',opacity:1,offset:.25},{transform:'translate('+x+'px,'+y+'px) scale(.8)',opacity:1,offset:.92},{transform:'translate('+x+'px,'+y+'px) scale(.4)',opacity:0}],{duration:720,delay:i*70,easing:'cubic-bezier(.45,0,.3,1)',fill:'both'}).onfinish=function(){e.remove()}})(i);
 setTimeout(function(){var c=d.querySelector('.pcbo');if(c&&c.animate)c.animate([{transform:'none'},{transform:'scale(1.16)'},{transform:'none'}],{duration:380,easing:'ease-out'})},620)}
function lvUp(L,newT){var u=d.createElement('div');u.className='pc-lvup';var nx=nextTitle(L);
 u.innerHTML='<div><small>Niveau supérieur</small><b>'+L+'</b><p>'+(newT?'Nouveau titre : <strong>'+title(L)+'</strong>':title(L))+'</p>'+(nx?'<em>Prochain titre au niveau '+nx[0]+' : '+nx[1]+'</em>':'')+'<button type="button">Continuer</button></div>';
 B.appendChild(u);requestAnimationFrame(function(){u.classList.add('on')});tap('HEAVY');
 u.onclick=function(e){if(e.target===u||e.target.tagName==='BUTTON'){u.classList.remove('on');setTimeout(function(){u.remove()},300)}}}
function vis(id){var e=$(id);return !!(e&&!e.hidden&&getComputedStyle(e).display!=='none')}

/* ---------- les points et les packs de cartes ---------- */
/* tout ce qui a été gagné en jouant, plus les doubles revendus et les parrainages, moins les packs achetés : des compteurs qui ne font que monter */
PC.PAR=1000;PC.parN=function(){var s=ls('pc-parrain');return s?s.split('.').length:0};
PC.pts=function(){return Math.max(0,(+ls('pc-xp')||0)+(+ls('pc-rev')||0)+PC.PAR*PC.parN()-(+ls('pc-dep')||0))};
/* un nombre écrit comme dans la langue du joueur */
PC.nf=function(n){var L=window.PC_LANG||'fr';n=String(Math.round(n));return n.length<5&&L==='es'?n:n.replace(/\B(?=(\d{3})+(?!\d))/g,L==='en'?',':L==='es'?'.':'\u202f')};
/* un code de parrainage reçu : il ne sert qu'à un nouveau joueur, une seule fois, et attend sa première partie et sa connexion */
PC.parNeuf=function(){return (+ls('pc-xp')||0)<1000&&('.'+(ls('pc-parrain')||'')+'.').indexOf('.m.')<0};
PC.parCode=function(c,n){c=String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length!==6||!PC.parNeuf())return null;ls('pc-par-code',c);ls('pc-par-de',String(n||'').replace(/[<>&"]/g,'').trim().slice(0,16)||null);return c};
if(PAGE==='hub')(function(){var h=/[#&]ami=([A-Za-z0-9]{6})(?:&de=([^&]{1,90}))?/.exec(location.hash),n='';if(!h)return;try{n=decodeURIComponent(h[2]||'')}catch(e){}PC.parCode(h[1],n)})();
function nb(n){return PC.nf(n)}
/* la pièce : une bobine de film en or */
PC.piece=function(s){var t='';for(var i=0;i<5;i++){var a=(-90+72*i)*Math.PI/180;t+='<circle cx="'+(12+5.7*Math.cos(a)).toFixed(2)+'" cy="'+(12+5.7*Math.sin(a)).toFixed(2)+'" r="2.15"/>'}
 return '<svg class="pc-pi" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11.4" fill="#7a4b00"/><circle cx="12" cy="12" r="10.1" fill="#dd9a10"/><circle cx="12" cy="11.4" r="9.4" fill="#ffd247"/><g fill="#7a4b00">'+t+'<circle cx="12" cy="12" r="1.6"/></g></svg>'};
var PK={seance:{prix:100,un:'une Séance',x:15,l:52},avant:{prix:175,un:'une Avant-première',x:50,l:59},tapis:{prix:300,un:'un Tapis rouge',x:85,l:68}},PKS=['seance','avant','tapis'];
PC.PK=PK;
/* où en est le joueur : packs offerts, packs à sa portée, prochain pack à atteindre */
PC.packs=function(){var n=PC.pts(),o={n:n,jour:(ls('pc-cartes-jour')||'')<day(),cad:null,max:null,suiv:null};
 PKS.forEach(function(k){if((+ls('pc-cad-'+k)||0)>(+ls('pc-cadu-'+k)||0))o.cad=k;if(n>=PK[k].prix)o.max=k;else if(!o.suiv)o.suiv=k});return o};
PC.phrase=function(o){var m=o.suiv&&PK[o.suiv].prix-o.n;
 return o.jour?'Ta Séance du jour est offerte':o.cad?({seance:'Une Séance gagnée t’attend',avant:'Une Avant-première gagnée t’attend',tapis:'Un Tapis rouge gagné t’attend'})[o.cad]
  :o.suiv?'Encore '+m+(m>1?' points pour ':' point pour ')+PK[o.suiv].un:o.n>=600?'De quoi ouvrir '+Math.floor(o.n/300)+' Tapis rouges':'De quoi ouvrir un Tapis rouge'};
/* la piste : la cagnotte avance vers les trois packs */
var RP=[[0,0],[100,15],[175,50],[300,85],[450,100]];
function part(n){for(var i=1;i<RP.length;i++)if(n<=RP[i][0]){var a=RP[i-1],b=RP[i];return a[1]+(b[1]-a[1])*(n-a[0])/(b[0]-a[0])}return 100}
PC.piste=function(n0,n,o){var G=window.PC_LANG||'fr';o=o||{};
 return '<span class="pc-piste" aria-hidden="true">'+PKS.map(function(k){var q=PK[k],don=k==='seance'&&o.jour||k===o.cad,ok=don||n>=q.prix;
  return '<img class="'+(ok?'ok':'')+(ok&&!don&&n0<q.prix?' neuf':'')+'" src="cartes/mini-'+k+'-'+G+'.webp" alt="" width="'+q.l+'" height="'+Math.round(q.l*1.6)+'" style="left:'+q.x+'%;margin-left:-'+q.l/2+'px">'}).join('')
  +'<span class="pp-f"><i style="width:'+part(n0).toFixed(1)+'%" data-l="'+part(n).toFixed(1)+'%"></i></span>'
  +PKS.map(function(k){var q=PK[k],don=k==='seance'&&o.jour||k===o.cad;return '<span class="pp-p'+(don||n>=q.prix?' ok':'')+'" style="left:'+q.x+'%">'+(don?'<b class="don">'+(k==='tapis'?'offert':'offerte')+'</b>':q.prix+PC.piece(16))+'</span>'}).join('')+'</span>'};
/* la cagnotte affichée en haut des écrans de jeu */
function bourse(){return '<button type="button" class="pcbo" aria-label="Tes points et tes cartes">'+PC.piece(23)+'<b>'+nb(PC.pts())+'</b></button>'}
function compte(b,a,z,ms){if(!b)return;var t0=0;requestAnimationFrame(function f(t){t0=t0||t;var x=Math.min(1,(t-t0)/ms);b.textContent=nb(Math.round(a+(z-a)*x));if(x<1)requestAnimationFrame(f)})}
PC.vis=vis;

/* ---------- barre du haut des écrans de jeu ---------- */
var ENTRY=window.PCH||'';
/* sur le site (cadreum.fr/jeux/app) : le retour ramène là d'où l'on vient, la page Moteur ! (dans la même langue) ou l'accueil des jeux */
var HOME='index.html';
if(!NATIVE&&PAGE!=='hub'&&location.pathname.indexOf('/jeux/app/')>=0){var rf='',hk='pc-home-'+PAGE,LG=window.PC_LANG,page=function(l){return l==='en'||l==='es'?'../../'+l+'/jeux/index.html':'../index.html'},m=null;try{rf=new URL(d.referrer).pathname}catch(e){}
  m=/\/(?:(en|es)\/)?jeux\/(?:index\.html)?$/.exec(rf);
  try{if(rf&&rf!==location.pathname)sessionStorage.setItem(hk,/\/jeux\/app\/(index\.html)?$/.test(rf)?'index.html':page(m?m[1]:LG));HOME=sessionStorage.getItem(hk)||page(LG)}catch(e){HOME=page(LG)}}
window.PC_PASS=Math.min(screen.width,screen.height)<700;
if(JEU){
  var bar=d.createElement('div');bar.className='pcbar';
  var T={frise:'La <span>frise</span>',quiz:'Qui a filmé <span>ça&nbsp;?</span>',intrus:'L’<span>intrus</span>',auteur:'La frise d’un <span>auteur</span>',duel:'<span>Duel</span>',plusmoins:'Plus ou <span>moins</span>',arasbord:'À ras <span>bord</span>',sixdegres:'Correspondances',passeport:'<span>Passeport</span>'}[PAGE]||'';
  bar.innerHTML='<button type="button" class="pcbk" aria-label="Retour"><svg viewBox="0 0 24 24" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path class="pc-ch" d="M15 5l-7 7 7 7"/><path class="pc-x" d="M6 6l12 12M18 6L6 18"/></svg></button><h1 class="pct">'+T+'</h1>'+bourse();
  B.insertBefore(bar,B.firstChild);bar.querySelector('.pcbk').addEventListener('click',back);
  bar.querySelector('.pcbo').addEventListener('click',function(){var enJeu=PAGE==='frise'?vis('fplay')||(vis('fon')&&!vis('fonend')):vis('gplay');if(!enJeu)go('cartes.html')});
  /* un titre long rétrécit pour tenir à côté de la cagnotte */
  var cale=function(){var h=bar.querySelector('.pct'),f=26;h.style.setProperty('--ft',f+'px');while(f>12&&h.scrollWidth>h.clientWidth)h.style.setProperty('--ft',--f+'px')};
  var tout=cale;
  requestAnimationFrame(tout);window.addEventListener('resize',tout);if(d.fonts&&d.fonts.ready)d.fonts.ready.then(tout);window.addEventListener('load',tout);
  /* « Rejouer » reste sous le pouce en fin de partie, où que l'on soit dans la page ; il relaie le bouton de l'écran */
  var re=d.createElement('button'),cible=null;re.type='button';re.className='pc-re';re.hidden=true;B.appendChild(re);
  re.addEventListener('click',function(){if(cible)cible.click()});
  var relais=function(fin){var c=null;if(fin&&!(PAGE==='frise'&&vis('fonend')))c=PAGE==='frise'?($('fagain').hidden?$('fmenu2'):$('fagain')):$('gagain');
    if(c!==cible){if(cible)cible.classList.remove('pc-relais');cible=c;if(c)c.classList.add('pc-relais')}
    if(c&&re.textContent!==c.textContent)re.textContent=c.textContent;if(re.hidden!==!c)re.hidden=!c;if(B.classList.contains('pc-ref')!==!!c)B.classList.toggle('pc-ref',!!c)};
  var played=false,rewarded=false,enCours=false,t0=0;
  var watch=function(){var play=PAGE==='frise'?(vis('fplay')||(vis('fon')&&!vis('fonend'))):vis('gplay');
    B.classList.toggle('pc-play',play);var men=vis(PAGE==='frise'?'fmenu':'gmenu')&&!play;if(men!==B.classList.contains('pc-menu')){B.classList.toggle('pc-menu',men);if(men)requestAnimationFrame(mesureMenu)}B.classList.toggle('pc-onl',PAGE==='frise'&&vis('fon'));
    var end=PAGE==='frise'?(vis('fend')||vis('fonend')):vis('gend');if(end!==B.classList.contains('pc-end')){requestAnimationFrame(cale);setTimeout(cale,400);setTimeout(cale,2600)}B.classList.toggle('pc-end',end);relais(end);
    if(play&&!enCours)t0=Date.now();enCours=play;
    if(play){played=true;rewarded=false;window.PC_LAST=null}
    if(end&&played&&!rewarded){rewarded=true;played=false;var L=window.PC_LAST||{},ev={g:PAGE,r:L.r!=null?L.r:.5,s:L.s||0,win:!!L.win};
      ev.x=PC.bareme(PAGE==='frise'&&vis('fonend')?.5:L.note,L.lv,(Date.now()-t0)/1000);
      award(ev);if(PAGE==='frise'&&PC.notif)setTimeout(function(){PC.notif.plan()},800)}};
  new MutationObserver(watch).observe(B,{attributes:true,subtree:true,attributeFilter:['hidden','class']});
  watch();
}
function leave(){if(ENTRY)go(HOME,true);else go(PAGE+'.html',true)}
function overlay(){
  if(PC._dlg){var c=PC._dlg;PC._dlg=null;c();return true}
  var o=['fmod','fshot'];for(var i=0;i<o.length;i++)if(vis(o[i])){$(o[i]).hidden=true;return true}
  if(PC.sheet&&PC.sheet())return true;
  if(PC.feuille&&PC.feuille())return true;
  return false}
function back(){
  if(window.PCShot&&PCShot.isOpen()){PCShot.close();return}
  if(overlay())return;
  if(PC.esc&&PC.esc())return;
  if(PAGE==='hub'){if(P.App)P.App.exitApp();return}
  if(PAGE==='frise'){
    if(vis('fon')){var q=$('fonq');if(q)q.click();return}
    if(vis('fplay')||d.querySelector('#fturn.on')){ask('Abandonner la partie ?','Ta progression dans cette partie sera perdue.','Abandonner','Continuer',leave);return}
    if(vis('fend')){if(ENTRY)go(HOME,true);else $('fmenu2').click();return}
  }
  if(PAGE!=='frise'&&PAGE!=='hub'){
    if(vis('gplay')){ask('Abandonner la partie ?','Ton score ne sera pas enregistré.','Abandonner','Continuer',function(){go(PAGE+'.html',true)});return}
    if(vis('gend')){$('gmenu2').click();return}
  }
  go(HOME,true)}
PC.back=back;
/* ---------- menus des jeux : l'affiche (styles dans affiche.css) ---------- */
/* la hauteur prise par les réglages : le décor pose son sujet juste au-dessus */
function mesureMenu(){var M=$('gmenu')||$('fmenu');if(!M||!B.classList.contains('pc-menu'))return;var r=[].filter.call(M.querySelectorAll('.dbn,.mrow'),function(x){return x.offsetParent})[0];
  var y=r?r.getBoundingClientRect().top:0,t=M.querySelector('.mtit p')||M.querySelector('.mtit');if(r)M.style.setProperty('--bas',Math.round(innerHeight-y)+'px');if(r&&t)M.style.setProperty('--li',Math.max(40,Math.round(y-t.getBoundingClientRect().bottom))+'px'),M.style.setProperty('--tb',Math.round(t.getBoundingClientRect().bottom)+'px');window.dispatchEvent(new Event('pc-menu'))}
/* ---------- menus des jeux : remis en forme ---------- */
function icons(sel,ic,sub){[].forEach.call(d.querySelectorAll(sel),function(b){var m=b.getAttribute('data-m');if(!ic[m])return;
  b.insertAdjacentHTML('afterbegin','<i class="pc-ic"><svg viewBox="0 0 24 24">'+ic[m]+'</svg></i>');var s=b.querySelector('.d');if(s&&sub[m])s.textContent=sub[m]})}
function modes(sel,M){[].forEach.call(d.querySelectorAll(sel),function(b){var m=M[b.getAttribute('data-m')];if(!m)return;
  [].forEach.call(b.querySelectorAll('.art,b,.d,.pc-ic'),function(x){x.remove()});
  b.classList.add('pc-mode');b.insertAdjacentHTML('beforeend','<svg class="pc-mi" viewBox="0 0 72 48" aria-hidden="true">'+m[2]+'</svg><b class="pc-mt">'+m[0]+'</b><span class="pc-ms">'+m[1]+'</span><i class="pc-ck" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i>')})}
if(JEU){var fade=d.createElement('div');fade.className='pc-fade';B.appendChild(fade);
  ['fstart','gstart'].forEach(function(id){var s=$(id);if(s)B.appendChild(s)})}
if(PAGE==='frise'&&$('fmenu')){
  modes('#fmodes button',{
    solo:['Solo','10 films, 3 vies','<rect x="23" y="7" width="26" height="36" rx="5" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="2.5"/><path d="M31.5 20.5c0-2.6 2-4.3 4.4-4.3s4.3 1.6 4.3 3.9c0 3.2-4.4 3.4-4.4 6.6M35.8 31.4v.3" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>'],
    multi:['À plusieurs','2 à 8 joueurs','<circle cx="36" cy="15" r="6.5" fill="currentColor"/><path d="M24 40c1.2-7.4 5.8-11 12-11s10.8 3.6 12 11z" fill="currentColor"/><circle cx="17" cy="20" r="5" fill="currentColor" fill-opacity=".5"/><path d="M7 40c.9-6 4.6-8.8 10-8.8 2 0 3.7.4 5.1 1.2-1.8 2.1-2.9 4.6-3.4 7.6z" fill="currentColor" fill-opacity=".5"/><circle cx="55" cy="20" r="5" fill="currentColor" fill-opacity=".5"/><path d="M65 40c-.9-6-4.6-8.8-10-8.8-2 0-3.7.4-5.1 1.2 1.8 2.1 2.9 4.6 3.4 7.6z" fill="currentColor" fill-opacity=".5"/>'],
    online:['En ligne','Chacun son écran','<rect x="6" y="10" width="20" height="32" rx="4" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="46" y="10" width="20" height="32" rx="4" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M13 37h6M53 37h6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path d="M30 22c3.6-3 8.4-3 12 0M32.6 26.6c2-1.6 4.8-1.6 6.8 0" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><circle cx="36" cy="31" r="2" fill="currentColor"/>']});
  var fm=$('fmenu'),deckStep=null,modeStep=null;
  [].forEach.call(fm.children,function(c){if(!c.classList.contains('gstep'))return;var n=c.nextElementSibling;if(n&&n.id==='fdecks')deckStep=c;if(n&&n.id==='fmodes')modeStep=c});
  if(deckStep&&modeStep){[modeStep,$('fmodes'),$('fplayers'),$('fonl')].forEach(function(n){if(n)fm.insertBefore(n,deckStep)});modeStep.classList.add('pc-first')}
  if(ENTRY==='#mois'){var mb=$('fmon');if(mb&&!mb.hidden){mb.click();setTimeout(function(){$('fstart').click()},120)}}
  var pm=/^#paquet=(\w+)/.exec(ENTRY);if(pm){var pb=d.querySelector('#fdecks button[data-k="'+pm[1]+'"]');if(pb)pb.click()}
}
if(PAGE==='quiz'&&$('gmenu')){
  modes('#gmodes button',{
    filmo:['La filmographie','Une carrière, un nom','<g fill="currentColor"><rect x="14" y="9" width="7" height="5" rx="2"/><rect x="25" y="9" width="34" height="5" rx="2.5"/><rect x="14" y="19" width="7" height="5" rx="2" fill-opacity=".6"/><rect x="25" y="19" width="26" height="5" rx="2.5" fill-opacity=".6"/><rect x="14" y="29" width="7" height="5" rx="2" fill-opacity=".4"/><rect x="25" y="29" width="30" height="5" rx="2.5" fill-opacity=".4"/><rect x="14" y="39" width="7" height="5" rx="2" fill-opacity=".25"/><rect x="25" y="39" width="20" height="5" rx="2.5" fill-opacity=".25"/></g>'],
    robot:['Le portrait-robot','Ses obsessions, son style','<circle cx="36" cy="20" r="11" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M18 44c1.8-8 8.4-12 18-12s16.2 4 18 12" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M25 18h22" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><text x="36" y="25" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="11" fill="currentColor">?</text>']});
}
/* sous les mots, une ligne dit ce que vaut le choix, et ton record */
if(JEU&&($('gmenu')||$('fmenu'))){(function(){
  var M=$('gmenu')||$('fmenu'),R=[].slice.call(M.querySelectorAll('.mrow'));if(!R.length)return;
  var p=d.createElement('p');p.className='mdit';p.innerHTML='<span></span><span></span>';R[R.length-1].insertAdjacentElement('afterend',p);
  var dit=function(b){if(!b)return;var t=b.querySelector('.pc-ms'),r=b.querySelector('em');if(!t)return;p.firstChild.textContent=t.textContent;p.lastChild.textContent=r?r.textContent:''};
  R.forEach(function(r){r.addEventListener('click',function(e){var b=e.target.closest('button');if(b)setTimeout(function(){dit(b)},0)})});
  var niv=function(){dit(M.querySelector('.mniv button[aria-pressed=true]'))};niv();window.addEventListener('pc-menu',niv);
  var s=d.createElement('button');s.type='button';s.className='mdr';s.setAttribute('aria-label','Signaler une erreur');s.innerHTML='<svg viewBox="0 0 24 24"><path d="M6 21V4.5M6 5c4-2.4 7 2 12 0v8.6c-5 2-8-2.4-12 0"/></svg>';B.appendChild(s);
  s.addEventListener('click',function(){var g=M.querySelector('.sgb');if(g)g.click()});
  window.addEventListener('resize',mesureMenu);window.addEventListener('load',mesureMenu);if(d.fonts&&d.fonts.ready)d.fonts.ready.then(mesureMenu)
})()}
/* La frise : trois modes, un paquet ; le détail s'ouvre dans une feuille */
if(PAGE==='frise'&&$('fmenu')&&$('fdecks')){(function(){
  var M=$('fmenu'),F={},FL='<svg viewBox="0 0 24 24"><path d="M6 9.5l6 6 6-6"/></svg>',L=d.createElement('div');L.className='mpaqs';
  L.innerHTML='<button type="button" data-f="fplayers" hidden><span>Les joueurs</span>'+FL+'</button><button type="button" data-f="fonl" hidden><span>La salle</span>'+FL+'</button>';M.appendChild(L);
  [['fplayers','À plusieurs'],['fonl','En ligne']].forEach(function(q){var n=$(q[0]),f=d.createElement('div');if(!n)return;f.className='mfeu f-'+q[0];f.innerHTML='<div role="dialog" aria-label="'+q[1]+'"><header><b>'+q[1]+'</b><button type="button">C’est bon</button></header></div>';f.firstChild.appendChild(n);M.appendChild(f);F[q[0]]=f;
    f.addEventListener('click',function(e){if(e.target===f||e.target.closest('header button'))ferme()})});
  var ouvre=function(k){ferme();if(F[k]){F[k].classList.add('on');F[k].firstChild.scrollTop=0;tap()}},ferme=function(){var o=M.querySelector('.mfeu.on');if(o)o.classList.remove('on');nomme();return!!o};
  PC.feuille=ferme;
  var nomme=function(){var m=M.querySelector('#fmodes button[aria-pressed=true]').getAttribute('data-m');L.children[0].hidden=m!=='multi';L.children[1].hidden=m!=='online'};
  L.addEventListener('click',function(e){var b=e.target.closest('button');if(b)ouvre(b.getAttribute('data-f'))});
  $('fmodes').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var m=b.getAttribute('data-m');setTimeout(function(){nomme();if(m==='multi')ouvre('fplayers');else if(m==='online')ouvre('fonl');else ferme();mesureMenu()},0)});
  /* la bande : une image par thématique, celle qui s'arrête devant la lampe est choisie */
  var D=[].filter.call($('fdecks').querySelectorAll('button'),function(b){return!b.hidden&&b.getAttribute('data-k')}),V=d.createElement('div'),I=-1,auto=0,Q=[];
  V.className='mban';V.setAttribute('role','radiogroup');V.setAttribute('aria-label','Les thématiques');V.innerHTML='<div class="mru"></div>';
  D.forEach(function(b){var x=d.createElement('button'),n=(b.querySelector('em').textContent.match(/\d+$/)||[''])[0];x.type='button';x.className='mth t-'+b.getAttribute('data-k')+(b.id==='fmon'?' defi':'');x.setAttribute('role','radio');
    x.innerHTML='<b></b><small></small>';x.firstChild.textContent=b.querySelector('b').textContent;x.lastChild.textContent=b.id==='fmon'?'Défi du mois':n+' films';V.firstChild.appendChild(x);Q.push(x)});
  M.insertBefore(V,M.querySelector('.mrow'));
  var mil=function(i){return Q[i].offsetTop-V.offsetTop+Q[i].offsetHeight/2-V.clientHeight/2-(Q[0].offsetParent===V?-V.offsetTop:0)},
    pose=function(i,doux){if(!V.clientHeight)return;auto=doux?Date.now()+700:Date.now()+60;V.scrollTo({top:mil(i),behavior:doux&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'smooth':'instant'})},
    choisi=function(){for(var i=0;i<D.length;i++)if(D[i].getAttribute('aria-pressed')==='true')return i;return 0},
    marque=function(i){I=i;Q.forEach(function(x,k){x.setAttribute('aria-checked',String(k===i));x.tabIndex=k===i?0:-1});var s=D[i].querySelector('span:not(.mc)'),p=M.querySelector('.mdit');if(p&&s){p.firstChild.textContent=s.textContent;p.lastChild.textContent=''}},
    prend=function(i,vib){if(i===I)return;marque(i);if(D[i].getAttribute('aria-pressed')!=='true')D[i].click();if(vib)tap()},
    ajuste=function(){Q.forEach(function(x){x.style.removeProperty('--re');for(var r=1,b=x.firstChild;r>.55&&(b.scrollWidth>b.clientWidth+1||b.offsetHeight+x.lastChild.offsetHeight>x.clientHeight*(x.classList.contains('t-comedies')?.66:.86));){r-=.05;x.style.setProperty('--re',r.toFixed(2))}})},
    H0=0,cale2=function(){var h=V.clientHeight;if(!h)return;if(h!==H0){H0=h;ajuste();pose(I<0?choisi():I)}};
  var fin=0,lit=function(){if(Date.now()<auto){clearTimeout(fin);fin=setTimeout(lit,auto-Date.now()+20);return}var y=V.scrollTop,m=0,e=1e9;Q.forEach(function(x,k){var q=Math.abs(mil(k)-y);if(q<e){e=q;m=k}});prend(m,1)},main=function(){auto=0;vu=2};
  V.addEventListener('scroll',lit,{passive:true});V.addEventListener('touchstart',main,{passive:true});V.addEventListener('wheel',main,{passive:true});
  V.addEventListener('click',function(e){var x=e.target.closest('.mth'),i=Q.indexOf(x);if(i<0||i===I)return;prend(i,1);pose(i,1)});
  V.addEventListener('keydown',function(e){var k={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(!k)return;e.preventDefault();var i=Math.max(0,Math.min(Q.length-1,I+k));prend(i);pose(i,1);Q[i].focus({preventScroll:true})});
  $('fdecks').addEventListener('click',function(){var i=choisi();if(i!==I){marque(i);pose(i)}});
  marque(choisi());var vu=0;
  window.addEventListener('pc-menu',function(){nomme();marque(choisi());cale2();if(!vu&&V.clientHeight){vu=1;if(I>0&&!ENTRY){pose(I-1);auto=Date.now()+1300;setTimeout(function(){if(vu===1){pose(I,1);auto=Date.now()+900}},420)}}});
  if(d.fonts&&d.fonts.ready)d.fonts.ready.then(function(){if(V.clientHeight)ajuste()});
  nomme()
})()}
/* ---------- parties à plusieurs : couleurs des joueurs, disposition au choix ---------- */
if(PAGE==='frise'&&$('ftable')){
  var COLS=['#c8ff2e','#ff4d8d','#5b7bff','#ffd23f','#2ee6c8','#ff8a3d','#b07bff','#ff4d5e'],ORD=[];
  var col=function(n){var i=ORD.indexOf(n);if(i<0){i=0;for(var k=0;k<n.length;k++)i=(i*31+n.charCodeAt(k))%8}return COLS[i%8]};
  var ini=function(n){var w=n.trim().split(/\s+/);return (w.length>1&&/^\d+$/.test(w[w.length-1])?w[w.length-1]:n.trim().charAt(0)).toUpperCase()};
  var av=function(n){return '<i class="pc-av" style="--c:'+col(n)+'">'+ini(n)+'</i>'};
  /* choix de la disposition */
  var LAY=ls('pc-layout')||(window.PC_PASS?'tour':'table');
  var fp=$('fplayers');if(fp){fp.insertAdjacentHTML('afterbegin','<p class="gstep pc-first">La disposition</p><div class="pc-lays">'
    +'<button type="button" data-l="tour" class="pc-mode"><svg class="pc-mi" viewBox="0 0 72 48"><rect x="26" y="5" width="20" height="36" rx="4" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M33 36h6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path d="M8 24c3-5 8-7 13-6M64 24c-3-5-8-7-13-6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path d="M18 14l3 4-5 1M54 14l-3 4 5 1" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg><b class="pc-mt">Chacun son tour</b><span class="pc-ms">On se passe le téléphone</span><i class="pc-ck"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i></button>'
    +'<button type="button" data-l="table" class="pc-mode"><svg class="pc-mi" viewBox="0 0 72 48"><rect x="16" y="10" width="40" height="28" rx="9" fill="currentColor" fill-opacity=".15" stroke="currentColor" stroke-width="2.5"/><rect x="29" y="18" width="14" height="12" rx="2.5" fill="currentColor"/><circle cx="36" cy="4" r="3.2" fill="currentColor"/><circle cx="36" cy="44" r="3.2" fill="currentColor"/><circle cx="8" cy="24" r="3.2" fill="currentColor"/><circle cx="64" cy="24" r="3.2" fill="currentColor"/></svg><b class="pc-mt">Autour de la table</b><span class="pc-ms">Tablette posée au milieu</span><i class="pc-ck"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i></button></div>');
    var setLay=function(l){LAY=l;ls('pc-layout',l);[].forEach.call(fp.querySelectorAll('.pc-lays button'),function(x){x.setAttribute('aria-pressed',String(x.getAttribute('data-l')===l))})};
    setLay(LAY);fp.querySelector('.pc-lays').addEventListener('click',function(e){var x=e.target.closest('button');if(x){setLay(x.getAttribute('data-l'));tap()}})}
  var fs=$('fstart');if(fs)fs.addEventListener('click',function(){ORD=[].map.call(d.querySelectorAll('#fpls input'),function(i){return (i.value.trim()||i.placeholder||'').trim()});
    window.PC_PASS=LAY==='tour';B.classList.toggle('pc-pass',window.PC_PASS)},true);
  B.classList.toggle('pc-pass',LAY==='tour');window.PC_PASS=LAY==='tour';
  /* sièges de la table : la couleur de chaque joueur */
  var seats=function(){var t=$('ftseats');if(!t)return;[].forEach.call(t.querySelectorAll('.tseat'),function(se){var n=(se.querySelector('.tsh b')||{}).textContent||'';se.style.setProperty('--c',col(n))})};
  new MutationObserver(function(){var t=$('ftseats');if(t&&!t.__pc){t.__pc=1;new MutationObserver(seats).observe(t,{childList:true});seats()}}).observe(B,{childList:true});
  var busy=false;
  var deco=function(){if(busy)return;busy=true;
    var t=$('ftable');if(t&&t.querySelector('.seat')){var h='';
      [].forEach.call(t.querySelectorAll('.seat'),function(se){var n=(se.querySelector('.sh b')||{}).textContent||'',sp=se.querySelectorAll('.sh span'),c=sp[0]?sp[0].textContent:'',k=se.querySelector('.sh .k'),tok=k?k.textContent.replace(/\D/g,''):'0';
        h+='<div class="ps'+(se.classList.contains('next')?' nx':'')+'" style="--c:'+col(n)+'">'+av(n)+'<div class="pn"><b>'+n.replace(/</g,'&lt;')+'</b><span>'+c+' · ★ '+tok+'</span></div><div class="pk">'+(se.querySelector('.sl')||{}).innerHTML+'</div>'+(se.classList.contains('next')?'<em>Suivant</em>':'')+'</div>'});
      t.innerHTML='<div class="pt">'+h+'</div>'}
    var m=$('fmine'),nm=m&&m.querySelector('b span');if(nm&&!m.querySelector('.pc-av')){var n2=nm.textContent;m.style.setProperty('--c',col(n2));m.insertAdjacentHTML('afterbegin',av(n2));$('fplay').style.setProperty('--pcc',col(n2))}
    busy=false};
  new MutationObserver(deco).observe($('ftable'),{childList:true});new MutationObserver(deco).observe($('fmine'),{childList:true});
  var ft=$('fturn');
  if(ft){new MutationObserver(function(){if(!ft.classList.contains('on'))return;var n=$('fturnn').textContent,c=col(n),box=ft.firstElementChild;
    ft.style.setProperty('--c',c);var a=box.querySelector('.pc-av');if(a)a.remove();box.insertAdjacentHTML('afterbegin',av(n));
    var first=/premier/i.test($('fturnk').textContent);$('fturnk').textContent=first?'Premier joueur':'Passe le téléphone à';
    var m2=/(\d+)\s+film/.exec($('fturnp').textContent),got=m2?+m2[1]:0,G=parseInt(($('fgoal')||{}).textContent.replace(/\D/g,''),10)||10,dots='';
    for(var k=0;k<G;k++)dots+='<i class="'+(k<got?'on':'')+'"></i>';var ex=box.querySelector('.pc-dots');if(ex)ex.remove();$('fturnp').insertAdjacentHTML('afterend','<div class="pc-dots">'+dots+'</div>');
    $('fgo').textContent=first?'C’est parti':'Je suis prêt';tap('MEDIUM')}).observe(ft,{attributes:true,attributeFilter:['class']})}
}
if(P.App){P.App.addListener('backButton',back);
  P.App.addListener('pause',function(){try{var a=window.__pcAC;a&&a.suspend()}catch(e){}})}
})();
