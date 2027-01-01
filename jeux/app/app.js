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
/* ---------- le geste, montré une seule fois par jeu ----------
   Une main gantée mime le mouvement pendant deux secondes, par-dessus la partie, sans rien bloquer : le premier vrai toucher la fait partir.
   PC.geste(jeu, attente, plan) ; le plan rend {t:'touche', l:[éléments]}, {t:'glisse', de, a, el}, {t:'coupe', l:[[x0,y0,x1,y1]]} ou {t:'tourne', x, y, r, f} */
PC.main='<svg viewBox="0 0 110 150" aria-hidden="true"><defs><linearGradient id="gm1" x1="0" y1="0" x2="1" y2=".35"><stop offset=".25" stop-color="#fffdf6"/><stop offset="1" stop-color="#d9cfc0"/></linearGradient><linearGradient id="gm2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a2f4a"/><stop offset="1" stop-color="#17121f"/></linearGradient></defs>'
 +'<path d="M30 112h56l9 38H21z" fill="url(#gm2)"/><path d="M29 104h58a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H29a5 5 0 0 1-5-5v-8a5 5 0 0 1 5-5z" fill="#c8ff2e"/><circle cx="76" cy="133" r="4" fill="#ffd75e"/>'
 +'<path d="M26 15a10 10 0 0 1 20 0v36c1-4 4-6.500 8.500-6.500S62 47 63 51c1.500-3.500 4.500-5.500 8.500-5.500S79 48 80 52.500c1.500-2.500 4-4 7-4 5 0 8.500 3.500 8.500 9V76c0 16-7 22-9 30H31c-2-9-8-13-14-23L6.500 66.500c-2.700-4.700-1-9.500 3-11.500 4-2 8-.5 10.500 3l6 8.500z" fill="url(#gm1)"/>'
 +'<path d="M46 52v14M63 53v13M80 55v11" stroke="#b9ad9b" stroke-width="2.400" stroke-linecap="round" fill="none"/><path d="M42 86c8 3 24 3 33-1" stroke="#c9bdab" stroke-width="2.400" stroke-linecap="round" fill="none"/><path d="M31 15a5 5 0 0 1 4-4.500" stroke="#fff" stroke-width="2.600" stroke-linecap="round" fill="none"/></svg>';
/* tout avance sur une même horloge, image par image : la main, ce qu'elle déplace et sa trace restent ensemble. Si le téléphone accroche,
   l'horloge attend au lieu de sauter (0,6 s en tout, pas plus : sur un téléphone lent le geste garde sa durée), et le geste ne commence qu'une fois l'écran fluide */
PC.geste=function(k,ms,plan){var cle='pc-geste-'+k,calme=matchMedia('(prefers-reduced-motion:reduce)').matches,W=innerWidth,essais=0,G=null,joue=0;if(ls(cle))return;
 var c=function(r){return{x:r.left+r.width*.56,y:r.top+r.height*.58}},dans=function(e){return e.target.closest&&e.target.closest('#gplay,#fplay,.hc')},
  /* le joueur a déjà commencé : il n'a plus besoin qu'on lui montre */
  hate=function(e){if(G||!dans(e))return;joue=1;ls(cle,'1');d.removeEventListener('pointerdown',hate,true)},
  fin=function(v){if(!G)return;var g=G;G=null;d.removeEventListener('pointerdown',stop,true);if(g.el){g.el.style.translate=g.el.style.scale=''}if(g.p.fin)g.p.fin();g.v.remove();if(!v||calme)return g.z.remove();g.z.style.transition='opacity .13s';g.z.style.opacity=0;setTimeout(function(){g.z.remove()},140)},stop=function(){fin(1)};
 d.addEventListener('pointerdown',hate,true);
 setTimeout(function va(){var j=d.getElementById('gplay')||d.getElementById('fplay');if(joue||ls(cle)||!j||j.hidden)return;var p=d.hidden||d.querySelector('.pc-dlg,.pc-lvup.on')?null:plan(1);if(!p){if(essais++<12)setTimeout(va,300);else d.removeEventListener('pointerdown',hate,true);return}
  /* on attend trois images de suite sans accroc, une seconde et demie au plus */
  var bon=0,d0=performance.now(),av=d0;requestAnimationFrame(function f(n){if(joue)return;bon=n-av<40?bon+1:0;av=n;if(bon<4&&n-d0<1500)return requestAnimationFrame(f);p=j.hidden?null:plan();if(p)montre(p);else if(essais++<12)setTimeout(va,300)})},ms);
 function montre(p){d.removeEventListener('pointerdown',hate,true);ls(cle,'1');W=innerWidth;
  var z=d.createElement('div'),m=d.createElement('div'),ve=d.createElement('div'),H=[],L=[],T=p.t==='touche'?2150:p.t==='coupe'?2050:2350,M=null,
   B=function(x){return Math.max(0,Math.min(1,x))},io=function(x){return x*x*(3-2*x)},out=function(x){return 1-Math.pow(1-x,3)},li=function(x){return x},
   /* d'où vient le bras : du bas à droite ; de la gauche près du bord droit ; couché, un peu au-dessus du doigt, tout en bas (sinon l'écran coupe la main) */
   pente=function(x,y){var bas=innerHeight-y<150,g=x>W-(bas?66:128);return bas?(g?104:-104):g?22:-16},
   h=function(t,x,y,s,o,r,e){H.push({t:t,x:x,y:y,s:s,o:o,r:r,e:e||io})},
   bloc=function(c,s){var i=d.createElement('i');i.className=c;if(s)i.style.cssText=s;i.style.opacity=0;z.insertBefore(i,m);return i},
   onde=function(t,x,y){var i=bloc('gs-o','left:'+x+'px;top:'+y+'px');L.push(function(n){var k=(n-t)/620;if(k<0||k>1){i.style.opacity=0;return}i.style.opacity=k<.12?k/.12:1-(k-.12)/.88;i.style.transform='translate(-50%,-50%) scale('+(.25+.75*out(k)).toFixed(3)+')'})},
   lueur=function(t,r,el){var q=el&&getComputedStyle(el).borderRadius,b=r.width>W-6?(k==='duel'?W*.115:7):0,i=bloc('gs-l','left:'+(r.left+b)+'px;top:'+r.top+'px;width:'+(r.width-2*b)+'px;height:'+r.height+'px;border-radius:'+(q&&q!=='0px'?q:'12px'));L.push(function(n){var k=(n-t)/560;i.style.opacity=k<0||k>1?0:k<.2?k/.2:1-(k-.2)/.8})},
   trait=function(t,du,a,b,f){var l=Math.hypot(b.x-a.x,b.y-a.y),i=bloc('gs-t','left:'+a.x+'px;top:'+a.y+'px;width:'+l+'px;transform-origin:0 50%'),an=Math.atan2(b.y-a.y,b.x-a.x)*57.2958;L.push(function(n){var k=(n-t)/du;if(k<0){i.style.opacity=0;return}i.style.transform='translateY(-50%) rotate('+an.toFixed(2)+'deg) scaleX('+f(B(k)).toFixed(4)+')';i.style.opacity=k<1?1:1-B((n-t-du-90)/330)})};
  z.className='gst';ve.className='gst-v';z.setAttribute('aria-hidden','true');m.className='gs-m';m.innerHTML=PC.main;m.style.opacity=ve.style.opacity=0;z.appendChild(m);d.body.appendChild(ve);d.body.appendChild(z);G={z:z,p:p,v:ve,el:null};d.addEventListener('pointerdown',stop,true);
  if(calme){var q0=p.l?p.t==='coupe'?{x:p.l[0][0],y:p.l[0][1]}:c(p.l[0].getBoundingClientRect()):p.de?c(p.de.getBoundingClientRect()):{x:p.x,y:p.y};m.style.transform='translate('+q0.x+'px,'+q0.y+'px) rotate('+pente(q0.x,q0.y)+'deg)';m.style.opacity=ve.style.opacity=1;setTimeout(function(){fin()},2000);return}
  var entre=function(o,r){var s=r<0?1:-1;h(0,o.x+46*s,o.y+70,1,0,r);h(240,o.x+8*s,o.y+14,1,1,r)},sort=function(t,o,r){var s=r<0?1:-1;h(t,o.x+3*s,o.y+5,1,1,r);h(T,o.x+36*s,o.y+56,1,0,r)};
  if(p.t==='touche'){var l=p.l.slice(0,2),D=[420,1230];l.forEach(function(e,i){var r=e.getBoundingClientRect(),o=c(r),s=D[i],a=pente(o.x,o.y);if(!i)entre(o,a);h(s-90,o.x,o.y,1,1,a);h(s,o.x,o.y,.84,1,a);h(s+130,o.x,o.y,1,1,a);onde(s,o.x,o.y);lueur(s-10,r,e);if(i===l.length-1)sort(s+430,o,a)})}
  else if(p.t==='glisse'){var a=c(p.de.getBoundingClientRect()),rb=p.a&&p.a.getBoundingClientRect?p.a.getBoundingClientRect():null,X=p.dx,Y=p.dy,b={x:a.x+X,y:a.y+Y},ra=pente(a.x,a.y),rc=pente(b.x,b.y);M=G.el=p.el||p.de;if(Math.abs(ra)>40)ra=-16;if(Math.abs(rc)>40)rc=-16;
   entre(a,ra);h(340,a.x,a.y,1,1,ra);h(430,a.x,a.y,.86,1,ra);h(560,a.x,a.y-4,.86,1,ra);h(1320,b.x,b.y,.86,1,rc);h(1440,b.x,b.y,1,1,rc);h(1760,b.x+3,b.y+5,1,1,rc);h(2090,b.x+36,b.y+56,1,0,rc);onde(430,a.x,a.y);onde(1430,b.x,b.y);if(rb&&rb.width<400)lueur(1400,rb,p.a);
   var kf=p.k||1;L.push(function(n){var x=0,y=0,s=1,q;if(n<430);else if(n<560){q=io((n-430)/130);y=-4*q;s=1+.04*q}else if(n<1320){q=io((n-560)/760);x=X*q;y=-4+(Y+4)*q;s=1.04}else if(n<1440){q=io((n-1320)/120);x=X;y=Y;s=1.04+(kf-1.04)*q}else if(n<1760){x=X;y=Y;s=kf}else if(n<2120){q=io((n-1760)/360);x=X*(1-q);y=Y*(1-q);s=kf+(1-kf)*q}M.style.translate=x.toFixed(1)+'px '+y.toFixed(1)+'px';M.style.scale=s.toFixed(3)})}
  else if(p.t==='coupe'){p.l.forEach(function(q,i){var s=380+i*720,A={x:q[0],y:q[1]},Z={x:q[2],y:q[3]},r=i?22:-16;if(!i)entre(A,r);h(s-70,A.x,A.y,1,1,r);h(s,A.x,A.y,.88,1,r);h(s+230,Z.x,Z.y,.88,1,r,io);h(s+350,Z.x,Z.y,1,1,r);trait(s,230,A,Z,io);if(i===p.l.length-1)sort(T-430,Z,r)})}
  else if(p.t==='tourne'){var x=p.x,y=p.y,r=p.r,P0={x:x+r,y:y},P1={x:x-r,y:y},P2={x:x-r*.2,y:y+r*.24};entre(P0,-16);h(430,P0.x,P0.y,.86,1,-16);h(1130,P1.x,P1.y,.86,1,-16,io);h(1240,P1.x,P1.y,1,1,-16);onde(430,P0.x,P0.y);trait(430,700,P0,P1,io);h(1560,P2.x,P2.y,1,1,-16);h(1650,P2.x,P2.y,.84,1,-16);h(1780,P2.x,P2.y,1,1,-16);onde(1650,P2.x,P2.y);sort(T-330,P2,-16);if(p.f)L.push(function(n){if(n>=430)p.f(io(B((n-430)/700)))})}
  L.push(function(n){ve.style.opacity=Math.min(B(n/280),B((T-n)/420));for(var i=1;i<H.length-1&&H[i].t<n;)i++;var a=H[i-1],b=H[i],q=b.e(B((n-a.t)/Math.max(1,b.t-a.t))),v=function(u){return a[u]+(b[u]-a[u])*q};m.style.opacity=v('o').toFixed(3);m.style.transform='translate('+v('x').toFixed(1)+'px,'+v('y').toFixed(1)+'px) rotate('+v('r').toFixed(1)+'deg) scale('+v('s').toFixed(3)+')'});
  var n=0,av=0,marge=600;requestAnimationFrame(function f(w){if(!G||G.z!==z)return;if(av){var e=w-av,x=Math.min(Math.max(0,e-34),marge);marge-=x;n+=e-x}av=w;if(n>=T||innerWidth!==W)return fin();L.forEach(function(g){g(n)});requestAnimationFrame(f)})}};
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
  o.addEventListener('click',function(e){if(e.target===o||e.target.closest('.pc-no'))close();if(e.target.closest('.pc-yes')){close();cb(true)}});
  PC._dlg=close}
PC.ask=ask;

/* ---------- Carrière : XP communs à tous les jeux ---------- */
/* cinquante niveaux, pas un de plus */
var NMAX=50;PC.NMAX=NMAX;
function lvl(x){var n=1;while(n<NMAX&&x>=50*n*(n+1))n++;return n}
PC.lvl=lvl;PC.need=function(n){return 50*n*(n+1)};PC.base=function(n){return 50*(n-1)*n};
/* on entre en salle, puis sur le plateau, et on monte en grade : un nouveau nom tous les cinq niveaux */
var TITLES=[[1,'Spectateur'],[5,'Figurant'],[10,'Clapman'],[15,'Perchiste'],[20,'Cadreur'],[25,'Monteur'],[30,'Scénariste'],[35,'Chef opérateur'],[40,'Réalisateur'],[45,'Maître du cinéma'],[50,'Légende du cinéma']];
function title(L){var t=TITLES[0][1];TITLES.forEach(function(x){if(L>=x[0])t=x[1]});return t}
function nextTitle(L){for(var i=0;i<TITLES.length;i++)if(TITLES[i][0]>L)return TITLES[i];return null}
PC.title=title;PC.nextTitle=nextTitle;PC.TITLES=TITLES;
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
   60 bobines pour un sans-faute, × .8 en novice, × 1.3 en cinéphile ; 5 au moins si la partie a duré 20 secondes ; rien si elle est perdue tout de suite */
PC.bareme=function(note,lv,duree){var x=Math.round(60*Math.max(0,Math.min(1,note||0))*({1:.8,2:1,3:1.3}[lv]||1));return duree>=20?Math.max(5,x):x};
/* ev = {g: jeu, x: bobines de base (PC.bareme), r: réussite 0-1, s: score, win, lv: niveau} */
function award(ev){var D=today(),lines=[],serie=0,base=Math.max(0,Math.round(ev.x||0)),tot=base,first=!D.games[ev.g];
 /* perdue tout de suite : ni bobines, ni bonus, ni défi du jour */
 if(!base){var x0=+ls('pc-xp')||0;PC.gain=0;show(0,[[0,'Joue un peu plus longtemps pour en gagner']],x0,x0,[]);return}
 lines.push([base,GAMES[ev.g]||'Partie']);
 var R=J('pc-run')||{s:0,best:0,last:''},d0=day();
 if(D.n===0){if(R.last===day(1))R.s++;else if(R.last===day(2)&&R.s>0&&jFree(day(1))){var JK=jk();JK.u=JK.u.concat(day(1)).slice(-30);ls('pc-joker',JSON.stringify(JK));R.s++;lines.push([0,'Joker : ta série est sauvée'])}else if(R.last!==d0)R.s=1;R.last=d0;R.best=Math.max(R.best||0,R.s);ls('pc-run',JSON.stringify(R));tot+=20;lines.push([20,'Première partie du jour'])}
 else if(first){tot+=10;lines.push([10,'Nouveau jeu du jour'])}
 if(R.s>1){var m=Math.round(base*Math.min(.3,(R.s-1)*.05));if(m>0){tot+=m;serie=m;lines.push([m,'Série de '+R.s+' jours'])}}
 D.games[ev.g]=(D.games[ev.g]||0)+1;D.n++;
 var done=[];D.q.forEach(function(q){var Q=QP[q.id];if(q.p>=Q.n)return;q.p+=Q.f(ev,{first:first});if(q.p>=Q.n){done.push(Q.t);tot+=QR;lines.push([QR,'Défi : '+Q.t])}});
 if(!D.all&&D.q.every(function(q){return q.p>=QP[q.id].n})){D.all=true;tot+=QALL;lines.push([QALL,'Les 3 défis du jour'])}
 ls('pc-day',JSON.stringify(D));
 var xp0=+ls('pc-xp')||0,xp=xp0+tot;ls('pc-xp',String(xp));ls('pc-lvseen',String(lvl(xp)));ls('pc-games',String((+ls('pc-games')||0)+1));
 var G=J('pc-xpg')||{};G[ev.g]=(G[ev.g]||0)+tot;ls('pc-xpg',JSON.stringify(G));
 var GP=J('pc-gpl')||{};GP[ev.g]=(GP[ev.g]||0)+1;ls('pc-gpl',JSON.stringify(GP));
 /* les sans-faute, par jeu, et à part ceux du niveau Cinéphile */
 if(ev.r>=1){var EX=J('pc-ex')||{};EX[ev.g]=(EX[ev.g]||0)+1;if(ev.lv===3)EX[ev.g+'3']=(EX[ev.g+'3']||0)+1;ls('pc-ex',JSON.stringify(EX))}
 var HI=J('pc-hist')||{},hd=HI[D.d]||{x:0,n:0};hd.x+=tot;hd.n++;HI[D.d]=hd;var hk=Object.keys(HI).sort();while(hk.length>120)delete HI[hk.shift()];ls('pc-hist',JSON.stringify(HI));
 if(D.all&&!D.allc){D.allc=1;ls('pc-day',JSON.stringify(D));ls('pc-allq',String((+ls('pc-allq')||0)+1))}
 /* ce qu'un défi gagné contre un ami double : la partie elle-même, sans les primes du jour */
 PC.gain=base+serie;
 /* un objectif atteint s'annonce ici, mais il se paie et se fête à l'accueil : une partie ne rapporte que ce que vaut la partie */
 PC.objNeufs().slice(0,3).forEach(function(o){lines.push([0,'Objectif : '+o.t,1])});
 show(tot,lines,xp0,xp,done)}
PC.award=award;
/* la coupe des écrans de fin, commune à tous les jeux */
PC.trophee=function(r){var lvl=r>=1?0:r>=.8?1:r>=.6?2:3,col=['#ffd23f','#c8ff2e','#8fa2ff','#8d8d92'][lvl];
 return '<defs><radialGradient id="tg"><stop offset="0" stop-color="'+col+'" stop-opacity=".45"/><stop offset="1" stop-color="'+col+'" stop-opacity="0"/></radialGradient></defs><circle cx="75" cy="62" r="62" fill="url(#tg)"/>'
 +'<g fill="'+col+'"><path d="M48 24h54v20c0 18-12 30-27 30S48 62 48 44z"/><path d="M48 30H34c0 16 8 24 18 24M102 30h14c0 16-8 24-18 24" fill="none" stroke="'+col+'" stroke-width="6"/><rect x="69" y="72" width="12" height="18"/><rect x="54" y="90" width="42" height="10" rx="3"/><rect x="48" y="102" width="54" height="12" rx="3"/></g><text x="75" y="56" text-anchor="middle" font-family="Anton,sans-serif" font-size="26" fill="#0a0a0a">'+(lvl+1)+'</text>'
 +'<g fill="#fff"><path d="M24 30l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M124 22l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></g>'};
/* fin de partie : les bobines gagnées, d'où elles viennent, et la piste des packs, dans l'écran de fin lui-même */
function show(tot,lines,xp0,xp,done){var L0=lvl(xp0),L=lvl(xp),o=PC.packs(),n=o.n,n0=n-tot,calme=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
 var k=o.jour?'seance':o.cad||o.max,go=k?(o.jour?'Ouvrir ma Séance offerte':({seance:'Ouvrir une Séance',avant:'Ouvrir une Avant-première',tapis:'Ouvrir un Tapis rouge'})[k]):'';
 [].forEach.call(d.querySelectorAll('.pc-pts'),function(x){x.remove()});
 var t=d.createElement('section');t.className='pc-pts';
 t.innerHTML='<div class="pp-h"><span class="pp-c">'+PC.piece(38)+'</span><b>'+(tot?'+'+nb(tot)+(tot>1?' bobines':' bobine'):'0 bobine')+'</b></div><ul>'+lines.map(function(l,i){return '<li'+(l[2]?' class="pp-ob"':'')+' style="animation-delay:'+(1000+i*160)+'ms"><span>'+l[1]+'</span><em>'+(l[0]?'+'+nb(l[0]):'')+'</em></li>'}).join('')+'</ul>'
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

/* ---------- les bobines et les packs de cartes ---------- */
/* tout ce qui a été gagné en jouant, plus les doubles revendus et les parrainages, moins les packs achetés : des compteurs qui ne font que monter */
PC.PAR=1000;PC.parN=function(){var s=ls('pc-parrain');return s?s.split('.').length:0};
/* « pc-duo » : les défis entre amis déjà réglés, « id~bobines » séparés par des points (0 si perdu). Comme les objectifs, une liste : la réunir entre deux appareils ne compte rien deux fois */
PC.duoN=function(s){var n=0;String(s==null?ls('pc-duo')||'':s).split('.').forEach(function(x){n+=+(x.split('~')[1]||0)||0});return n};
/* il peut passer sous zéro : les mêmes bobines dépensées sans réseau sur deux appareils sont dues deux fois, et les parties suivantes les remboursent */
PC.pts=function(){return (+ls('pc-xp')||0)+(+ls('pc-rev')||0)+PC.PAR*PC.parN()+PC.objN()+PC.duoN()-(+ls('pc-dep')||0)};
/* un nombre écrit comme dans la langue du joueur */
PC.nf=function(n){if(Math.round(n)<0)return '\u2212'+PC.nf(-n);var L=window.PC_LANG||'fr';n=String(Math.round(n));return n.length<5&&L==='es'?n:n.replace(/\B(?=(\d{3})+(?!\d))/g,L==='en'?',':L==='es'?'.':'\u202f')};
/* un code de parrainage reçu : il ne sert qu'à un nouveau joueur, une seule fois, et attend sa première partie et sa connexion */
PC.parNeuf=function(){return (+ls('pc-xp')||0)<1000&&('.'+(ls('pc-parrain')||'')+'.').indexOf('.m.')<0};
PC.parCode=function(c,n){c=String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length!==6||!PC.parNeuf())return null;ls('pc-par-code',c);ls('pc-par-de',String(n||'').replace(/[<>&"]/g,'').trim().slice(0,16)||null);return c};
if(PAGE==='hub')(function(){var h=/[#&]ami=([A-Za-z0-9]{6})(?:&de=([^&]{1,90}))?/.exec(location.hash),n='';if(!h)return;try{n=decodeURIComponent(h[2]||'')}catch(e){}PC.parCode(h[1],n)})();
function nb(n){return PC.nf(n)}
/* les semaines gagnées entre amis : « lundi~place », une place par semaine. Le podium vaut un pack, offert comme ceux des collections */
PC.semL=function(s){var W={};String(s==null?ls('pc-sem')||'':s).split('.').forEach(function(x){var p=x.split('~'),r=+p[1]||0;if(r&&(!W[p[0]]||r<W[p[0]]))W[p[0]]=r});return Object.keys(W).map(function(k){return W[k]})};
PC.cadeaux=function(k){var n={tapis:1,avant:2,seance:3}[k];return Math.max(0,(+ls('pc-cad-'+k)||0)+PC.semL().filter(function(r){return r===n}).length-(+ls('pc-cadu-'+k)||0))};
/* la pièce : une bobine de film en or */
PC.piece=function(s){var t='';for(var i=0;i<5;i++){var a=(-90+72*i)*Math.PI/180;t+='<circle cx="'+(12+5.7*Math.cos(a)).toFixed(2)+'" cy="'+(12+5.7*Math.sin(a)).toFixed(2)+'" r="2.15"/>'}
 return '<svg class="pc-pi" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11.4" fill="#7a4b00"/><circle cx="12" cy="12" r="10.1" fill="#dd9a10"/><circle cx="12" cy="11.4" r="9.4" fill="#ffd247"/><g fill="#7a4b00">'+t+'<circle cx="12" cy="12" r="1.6"/></g></svg>'};
/* ---------- les objectifs de la vitrine ---------- */
/* cinquante objectifs, rangés sur dix-huit objets qui s'allument. [clé, nom, ce qu'il faut faire, bobines gagnées, sur le jeton, où on en est, combien il en faut].
   Ils demandent des semaines ou des mois : le premier de chaque objet n'est jamais donné. « pc-obj » garde la liste de ceux déjà payés, « clé~bobines » : la réunir entre deux appareils ne paie rien deux fois,
   et changer un montant ne touche pas à ce qui a été gagné. Un objectif dont on change le seuil change de clé */
var OBJ=[
 ['ticket','Séances',[
  ['n25','Abonné','Termine 25 parties',50,'25',function(s){return s.n},25],
  ['n150','Pilier de la salle','Termine 150 parties',150,'150',function(s){return s.n},150],
  ['n500','Carte illimitée','Termine 500 parties',300,'500',function(s){return s.n},500],
  ['n1001','Mille et une séances','Termine 1 001 parties',500,'1001',function(s){return s.n},1001],
  ['n2000','Premier rang','Termine 2 000 parties',750,'2000',function(s){return s.n},2000],
  ['n3500','Fauteuil à ton nom','Termine 3 500 parties',1000,'3500',function(s){return s.n},3500]]],
 ['clap','Tous les jeux',[
  ['j9','Grand écart','Joue aux 9 jeux le même jour',100,'9',function(s){return s.jj},9],
  ['j30','Marathon','Termine 30 parties le même jour',150,'#eclair',function(s){return s.jour},30],
  ['j50','Festivalier','Termine 50 parties à chacun des 9 jeux',500,'9×50',function(s){return s.cinq},9]]],
 ['flamme','Jours d’affilée',[
  ['r10','Assidu','Joue 10 jours d’affilée',100,'10',function(s,n){return s.run>=n?n:s.suite},10],
  ['r30','Un mois à l’affiche','Joue 30 jours d’affilée',300,'30',function(s,n){return s.run>=n?n:s.suite},30],
  ['r100','Cent jours en salle','Joue 100 jours d’affilée',600,'100',function(s,n){return s.run>=n?n:s.suite},100],
  ['r365','Un an en salle','Joue 365 jours d’affilée',1000,'365',function(s,n){return s.run>=n?n:s.suite},365]]],
 ['agenda','Défis du jour',[
  ['q15','La quinzaine','Réussis les 3 défis du jour 15 fois',150,'15',function(s){return s.all},15],
  ['q60','Toute la saison','Réussis les 3 défis du jour 60 fois',400,'60',function(s){return s.all},60],
  ['q200','Programme complet','Réussis les 3 défis du jour 200 fois',800,'200',function(s){return s.all},200]]],
 ['bobine','La frise',[
  ['f30','Abonné à la frise','Réussis 30 frises du jour',200,'30',function(s){return s.fr},30],
  ['fp15','Palme d’or','Réussis 15 frises du jour sans faute',300,'#palme',function(s){return s.parf},15],
  ['f200','Historien du cinéma','Réussis 200 frises du jour',800,'200',function(s){return s.fr},200]]],
 ['camera','Qui a filmé ça ?',[
  ['qf10','Œil de lynx','Fais 10 fois 10/10 à Qui a filmé ça ?',200,'×10',function(s){return s.sf('quiz',s.g(['qaf3-filmo-1','qaf3-filmo-2','qaf3-filmo-3','qaf3-robot-1','qaf3-robot-2','qaf3-robot-3'],'g')>=10)},10],
  ['qf5','Regard d’auteur','Fais 5 fois 10/10 à Qui a filmé ça ?, niveau Cinéphile',300,'#etoile',function(s){return s.sf('quiz3',s.g(['qaf3-filmo-3','qaf3-robot-3'],'g')>=10)},5]]],
 ['loupe','L’intrus',[
  ['in10','Démasqué','Fais 10 fois 10/10 à L’intrus',200,'×10',function(s){return s.sf('intrus',s.g(['pc-intrus-1','pc-intrus-2','pc-intrus-3'],'g')>=10)},10],
  ['in5','Fin limier','Fais 5 fois 10/10 à L’intrus, niveau Cinéphile',300,'#etoile',function(s){return s.sf('intrus3',s.g(['pc-intrus-3'],'g')>=10)},5]]],
 ['boites','La frise d’un auteur',[
  ['au20','Œuvre complète','Termine 20 fois La frise d’un auteur sans erreur',200,'20',function(s){return s.sf('auteur')},20]]],
 ['enseigne','Duel',[
  ['du30','30 images par seconde','30 bonnes réponses dans un Duel',200,'30',function(s){return s.g(['pc-duel-0','pc-duel-1','pc-duel-2','pc-duel-3'],'g')},30]]],
 ['boussole','Plus ou moins',[
  ['pm25','Boussole du box-office','Atteins 25 d’affilée à Plus ou moins',150,'25',function(s){return s.pm},25],
  ['pm50','Oracle du box-office','Atteins 50 d’affilée à Plus ou moins',400,'50',function(s){return s.pm},50]]],
 ['seau','À ras bord',[
  ['ab23','Le compte est bon','Obtiens 23 étoiles à À ras bord',150,'23',function(s){return s.ab},23],
  ['ab5','Pas une goutte','Obtiens 5 fois les 25 étoiles à À ras bord',500,'×5',function(s){return s.sf('arasbord',s.ab>=25)},5]]],
 ['metro','Correspondances',[
  ['m20','Correspondances','Relie 20 duos de suite à Correspondances',200,'20',function(s){return s.g(['pc-6d-2','pc-6d-3','pc-6d-4'],'sc')},20],
  ['m10','Chef de gare','Relie 10 duos de suite au niveau Cinéphile',300,'#etoile',function(s){return s.g(['pc-6d-4'],'sc')},10]]],
 ['globe','Passeport',[
  ['pp10','Douanier','Fais 10 fois 10/10 à Passeport',200,'×10',function(s){return s.sf('passeport',s.g(['pc-pp-1','pc-pp-3','pc-pp-5'],'sc')>=10)},10],
  ['pp5','Tour du monde','Fais 5 fois 10/10 à Passeport, niveau Cinéphile',300,'#etoile',function(s){return s.sf('passeport3',s.g(['pc-pp-5'],'sc')>=10)},5]]],
 ['cartes','Cartes',[
  ['c100','Collectionneur','Réunis 100 cartes différentes',50,'100',function(s){return s.c('n')},100],
  ['c750','Ciné-club','Réunis 750 cartes différentes',200,'750',function(s){return s.c('n')},750],
  ['c3000','Cinémathèque','Réunis 3 000 cartes différentes',500,'3000',function(s){return s.c('n')},3000],
  ['c10000','Patrimoine mondial','Réunis 10 000 cartes différentes',1000,'10k',function(s){return s.c('n')},10000]]],
 ['album','Collections',[
  ['k5','Archiviste','Termine 5 collections de cartes',200,'5',function(s){return s.c('f')},5],
  ['k30','Conservateur','Termine 30 collections de cartes',500,'30',function(s){return s.c('f')},30]]],
 ['porte','Cinéastes et acteurs',[
  ['ci25','Carré d’or','Réunis 25 cinéastes',100,'25',function(s){return s.c('c')},25],
  ['ci200','Politique des auteurs','Réunis 200 cinéastes',400,'200',function(s){return s.c('c')},200],
  ['ac500','Directeur de casting','Réunis 500 acteurs et actrices',400,'500',function(s){return s.c('a')},500]]],
 ['lunettes','Amis',[
  ['am5','La bande','Ajoute 5 amis',100,'5',function(s){return s.ami},5],
  ['do10','Beau geste','Offre 10 cartes à tes amis',100,'#cadeau',function(s){return +ls('pc-nb-don')||0},10],
  ['de10','Face à face','Gagne 10 défis contre tes amis',150,'#coupe',function(s){return s.def},10],
  ['de50','Champion du quartier','Gagne 50 défis contre tes amis',400,'50',function(s){return s.def},50],
  ['se5','Tête d’affiche','Termine 5 fois premier de la semaine entre amis',400,'1er',function(s){return PC.semL().filter(function(r){return r===1}).length},5]]],
 ['coupe','Carrière',[
  ['lv20','Premier rôle','Atteins le niveau 20',200,'20',function(s){return s.lv},20],
  ['lv35','Haut de l’affiche','Atteins le niveau 35',500,'35',function(s){return s.lv},35],
  ['legende','Étoile sur le trottoir','Atteins le niveau 50',1000,'50',function(s){return s.lv},50]]]];
/* jusqu'à la 1.58, la liste ne gardait que la clé : voici ce que chacun payait, objectifs plus faciles de la 1.56 compris. Ces bobines-là restent dans la cagnotte */
var OBA={n25:100,n150:300,n500:800,n1001:1500,n2000:2500,n3500:4000,j9:150,j30:400,j50:1500,r10:200,r30:800,r100:2500,r365:6000,q15:500,q60:1500,q200:4000,f30:600,fp15:1000,f200:4000,qf10:500,qf5:1000,in10:500,in5:1000,au20:800,du30:600,pm25:600,pm50:2500,ab23:500,ab5:3000,m20:800,m10:1500,pp10:500,pp5:1000,c100:150,c750:600,c3000:2000,c10000:6000,k5:800,k30:2500,ci25:300,ci200:1500,ac500:1500,am5:300,do10:300,de10:400,de50:1500,se5:1500,lv20:800,lv35:2500,legende:5000,seance:50,abonne:100,pilier:250,illimite:500,rang:1000,mille:2500,ecart:100,marathon:200,festival:600,fidele:75,assidu:200,mois:1000,cent:4000,complete:75,quinzaine:600,saison:2500,palme:150,friseur:400,historien:2000,lynx:150,auteurs:600,masque:200,limier:600,oeuvre:250,images:400,boussole:200,oracle:800,compte:300,goutte:2000,relie:200,gare:800,douane:200,monde:600,pack:50,cent2:150,mille2:1500,patrimoine:5000,col:200,conserve:1000,or:100,politique:800,casting:500,affiche:100,geste:100,face:150,champion:700,tete:500,role:300,haut:1200};
function objEtat(){var GP=J('pc-gpl')||{},HI=J('pc-hist')||{},HF=J('cadreum-frise-hist')||{},jo=J('cadreum-frise-jour'),s={n:+ls('pc-games')||0,ex:J('pc-ex')||{},run:(J('pc-run')||{}).best||0,suite:PC.run().s,all:+ls('pc-allq')||0,lv:lvl(+ls('pc-xp')||0),jour:0,fr:0,parf:0,ami:+ls('pc-amis-n')||0,def:0};
 if(jo&&jo.n&&!HF[jo.n])HF[jo.n]=jo;
 var DJ=J('pc-day')||{};s.jj=DJ.d===day()?Object.keys(GAMES).filter(function(g){return(DJ.games||{})[g]>0}).length:0;s.cinq=Object.keys(GAMES).filter(function(g){return GP[g]>=50}).length;
 Object.keys(HI).forEach(function(k){s.jour=Math.max(s.jour,+(HI[k]||{}).n||0)});Object.keys(HF).forEach(function(k){var r=HF[k];if(r&&r.won&&!r.arch){s.fr++;if(r.lives===3)s.parf++}});
 s.g=function(l,f){var m=0;l.forEach(function(k){var v=J(k);if(v)m=Math.max(m,+v[f]||0)});return m};s.c=function(k){return +ls('pc-cartes-'+k)||0};
 /* les sans-faute ne se comptent que depuis la 1.56 : un record d'avant en vaut un */
 s.sf=function(k,avant){return Math.max(+s.ex[k]||0,avant?1:0)};
 s.pm=s.g([1,2,3,4,5,6].map(function(i){return 'pc-pm-'+i}),'sc');s.ab=s.g([1,2,3,4,5,6].map(function(i){return 'pc-ab-'+i}),'sc');
 s.def=(ls('pc-duo')||'').split('.').filter(function(x){return +(x.split('~')[1]||0)>0}).length;return s}
function objPris(){var l=ls('pc-obj');return l?l.split('.').map(function(x){return x.split('~')[0]}):[]}
/* ce que les objectifs ont rapporté en tout */
PC.objN=function(t){var G={},n=0,k;String(t==null?ls('pc-obj')||'':t).split('.').forEach(function(x){var p=x.split('~'),b=p.length>1?+p[1]||0:OBA[p[0]]||0;G[p[0]]=Math.max(G[p[0]]||0,b)});for(k in G)n+=G[k];return n};
/* la vitrine entière : chaque objet, chaque objectif, où on en est */
PC.objectifs=function(){var s=objEtat(),P=objPris();return OBJ.map(function(g){return{c:g[0],t:g[1],l:g[2].map(function(o){var v=Math.min(o[6],Math.max(0,+o[5](s,o[6])||0)),f=P.indexOf(o[0])>=0;return{k:o[0],t:o[1],d:o[2],b:o[3],m:o[4],v:f?o[6]:v,n:o[6],fait:f||v>=o[6]}})}})};
/* ceux qui viennent d'être atteints et ne sont pas encore payés */
PC.objNeufs=function(){var P=objPris(),N=[];PC.objectifs().forEach(function(g){g.l.forEach(function(o){if(o.fait&&P.indexOf(o.k)<0)N.push(o)})});return N.sort(function(a,b){return b.b-a.b})};
/* les paie, et les rend */
PC.objVerif=function(){var N=PC.objNeufs(),l=ls('pc-obj');if(N.length)ls('pc-obj',(l?l+'.':'')+N.map(function(o){return o.k+'~'+o.b}).join('.'));return N};
/* les dix-huit objets : deux planches de dessins, allumés et éteints (decors-src/vitrine) */
var VITN=OBJ.map(function(g){return g[0]}),ICO={cadeau:'<rect x="4" y="11" width="16" height="9.5" rx="1.5"/><path d="M3 7.500h18V11H3zM12 7.500v13M12 7.500C8 7.5 6.5 3.5 9 3.500c2 0 3 2.5 3 4zM12 7.500c4 0 5.5-4 3-4-2 0-3 2.5-3 4z"/>',coche:'<path d="M5 12.5l4.5 4.5L19 7.5" stroke-width="3"/>',coupe:'<path d="M7 4h10v5.500a5 5 0 0 1-10 0zM7 5.500H3.500c0 3.5 1.3 5.3 3.8 5.500M17 5.500h3.500c0 3.5-1.3 5.3-3.8 5.500M12 14.500V18M8 20.500h8"/>',duo:'<circle cx="8.5" cy="8.5" r="3.3"/><path d="M2.5 19.500c0-3.8 2.6-6 6-6s6 2.2 6 6"/><path d="M15.5 5.500a3.3 3.3 0 0 1 0 6.200M17.5 14c2.4.7 4 2.7 4 5.5"/>',eclair:'<path d="M13.5 3L6 13.5h5L10 21l8-11h-5.2z"/>',etoile:'<path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2-5.6-3.100L6.4 20l1.2-6.200L3 9.500l6.3-.8z" fill="currentColor"/>',palme:'<path d="M9 20C4.6 17.5 3.5 11 6.5 5M15 20c4.4-2.5 5.5-9 2.5-15M5.2 9.500L2.8 8M4.9 13l-2.7-.3M6.2 16.500L3.7 17.600M18.8 9.500L21.2 8M19.1 13l2.7-.3M17.8 16.500l2.5 1.100M8.5 21h7"/><path d="M12 7.500l1.2 2.5 2.7.4-2 1.9.5 2.7-2.4-1.300L9.6 15l.5-2.7-2-1.9 2.7-.4z" fill="currentColor" stroke="none"/>'};
PC.objet=function(c,off){var i=VITN.indexOf(c);return '<i class="vob'+(off?' n':'')+'" style="background-position:'+i%6*20+'% '+Math.floor(i/6)*50+'%" aria-hidden="true"></i>'};
/* les objets de quelques objectifs, sans répéter le même */
PC.objetsDe=function(l){var r=[];l.forEach(function(k){OBJ.forEach(function(g){if(r.indexOf(g[0])<0&&g[2].some(function(o){return o[0]===k}))r.push(g[0])})});return r.map(function(c){return PC.objet(c)})};
/* ce qui est écrit sur un jeton : un nombre, ou un petit dessin */
PC.jeton=function(m){return m.charAt(0)==='#'?'<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICO[m.slice(1)]+'</svg>':'<span'+(m.length>2?' class="l'+m.length+'"':'')+'>'+m+'</span>'};
var PK={seance:{prix:100,un:'une Séance',x:15,l:52},avant:{prix:175,un:'une Avant-première',x:50,l:59},tapis:{prix:300,un:'un Tapis rouge',x:85,l:68}},PKS=['seance','avant','tapis'];
PC.PK=PK;
/* où en est le joueur : packs offerts, packs à sa portée, prochain pack à atteindre */
PC.packs=function(){var n=PC.pts(),o={n:n,jour:(ls('pc-cartes-jour')||'')<day(),cad:null,max:null,suiv:null};
 PKS.forEach(function(k){if(PC.cadeaux(k))o.cad=k;if(n>=PK[k].prix)o.max=k;else if(!o.suiv)o.suiv=k});return o};
PC.phrase=function(o){var m=o.suiv&&PK[o.suiv].prix-o.n;
 return o.jour?'Ta Séance du jour est offerte':o.cad?({seance:'Une Séance gagnée t’attend',avant:'Une Avant-première gagnée t’attend',tapis:'Un Tapis rouge gagné t’attend'})[o.cad]
  :o.suiv?'Encore '+m+(m>1?' bobines pour ':' bobine pour ')+PK[o.suiv].un:o.n>=600?'De quoi ouvrir '+Math.floor(o.n/300)+' Tapis rouges':'De quoi ouvrir un Tapis rouge'};
/* la piste : la cagnotte avance vers les trois packs */
var RP=[[0,0],[100,15],[175,50],[300,85],[450,100]];
function part(n){n=Math.max(0,n);for(var i=1;i<RP.length;i++)if(n<=RP[i][0]){var a=RP[i-1],b=RP[i];return a[1]+(b[1]-a[1])*(n-a[0])/(b[0]-a[0])}return 100}
PC.piste=function(n0,n,o){var G=window.PC_LANG||'fr';o=o||{};
 return '<span class="pc-piste" aria-hidden="true">'+PKS.map(function(k){var q=PK[k],don=k==='seance'&&o.jour||k===o.cad,ok=don||n>=q.prix;
  return '<img class="'+(ok?'ok':'')+(ok&&!don&&n0<q.prix?' neuf':'')+'" src="cartes/mini-'+k+'-'+G+'.webp" alt="" width="'+q.l+'" height="'+Math.round(q.l*1.6)+'" style="left:'+q.x+'%;margin-left:-'+q.l/2+'px">'}).join('')
  +'<span class="pp-f"><i style="width:'+part(n0).toFixed(1)+'%" data-l="'+part(n).toFixed(1)+'%"></i></span>'
  +PKS.map(function(k){var q=PK[k],don=k==='seance'&&o.jour||k===o.cad;return '<span class="pp-p'+(don||n>=q.prix?' ok':'')+'" style="left:'+q.x+'%">'+(don?'<b class="don">'+(k==='tapis'?'offert':'offerte')+'</b>':q.prix+PC.piece(16))+'</span>'}).join('')+'</span>'};
/* la cagnotte affichée en haut des écrans de jeu */
function bourse(){return '<button type="button" class="pcbo" aria-label="Tes bobines et tes cartes">'+PC.piece(23)+'<b>'+nb(PC.pts())+'</b></button>'}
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
    if(end&&played&&!rewarded){rewarded=true;played=false;var L=window.PC_LAST||{},ev={g:PAGE,r:L.r!=null?L.r:.5,s:L.s||0,win:!!L.win,lv:L.lv};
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
