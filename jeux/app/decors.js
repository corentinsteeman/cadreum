/* Moteur ! : outils des décors. Images chargées d'avance, textes qui tiennent dans leur cadre, bruitages fabriqués sur place (aucun fichier son). */
(function(){
'use strict';
var W=window,d=document,D=W.DEC={};
D.calme=!!(W.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);
/* ——— images ——— */
var vus={};
D.charge=function(L){return Promise.all(L.map(function(u){return vus[u]||(vus[u]=new Promise(function(ok){var i=new Image();i.decoding='async';i.onload=function(){(i.decode?i.decode():Promise.resolve()).then(ok,ok)};i.onerror=function(){ok()};i.src=u;D._g=D._g||[];D._g.push(i)}))}))};
/* attend les images, mais jamais plus que ms */
D.pret=function(L,ms){return Promise.race([D.charge(L),new Promise(function(ok){setTimeout(ok,ms||900)})])};
/* ——— un texte dans un cadre : la plus grande taille qui tient, sur 1 à n lignes équilibrées ——— */
var cv=d.createElement('canvas').getContext('2d');
D.large=function(t,f,s){cv.font=(f||'400 {s}px Anton,Impact,sans-serif').replace('{s}',s||100);return cv.measureText(t).width/(s||100)};
D.cale=function(t,l,h,o){o=o||{};var f=o.police||'400 {s}px Anton,Impact,sans-serif',lh=o.lh||1.06,M=o.max||999,U=o.haut===false?t:t.toLocaleUpperCase(d.documentElement.lang||'fr'),m=U.replace(/\s+([!?:;»])/g,'\u00a0$1').split(/ +/),n=m.length,B=null,lim=Math.min(o.lignes||3,n);
 var w=m.map(function(x){return D.large(x,f)}),sp=D.large('n n',f)-D.large('nn',f);
 for(var k=1;k<=lim;k++){/* coupe en k lignes en rendant la plus longue aussi courte que possible */
  var best=null;(function r(i,L,max){if(best&&max>=best.m)return;if(L.length===k){if(i===n)best={L:L.slice(),m:max};return}var s=0;for(var j=i;j<n-(k-L.length-1);j++){s+=w[j]+(j>i?sp:0);if(L.length===k-1&&j<n-1)continue;L.push([i,j]);r(j+1,L,Math.max(max,s));L.pop()}})(0,[],0);
  if(!best)continue;var s=Math.min(l/best.m,h/(k*lh),M);if(!B||s>B.s*1.04)B={s:s,L:best.L.map(function(x){return m.slice(x[0],x[1]+1).join(' ')})}}
 return {t:Math.floor(B.s*10)/10,l:B.L}};
D.esc=function(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
/* ——— bruitages ——— */
var C=null,G=null,N=null;
D.son=function(){try{if(localStorage.getItem('cadreum-frise-son')==='0')return null}catch(e){}var ua=navigator.userActivation;if(!C&&ua&&!ua.hasBeenActive)return null;try{if(!C){C=new(W.AudioContext||W.webkitAudioContext)();G=C.createDynamicsCompressor();var m=C.createGain();m.gain.value=.9;G.connect(m);m.connect(C.destination);N=C.createBuffer(1,C.sampleRate*2,C.sampleRate);var a=N.getChannelData(0);for(var i=0;i<a.length;i++)a[i]=Math.random()*2-1}if(C.state==='suspended')C.resume();return C}catch(e){return null}};
/* o : f fréquence, g fréquence d'arrivée, d durée, v volume, t départ, q finesse, ty type de filtre ou d'onde */
function bruit(o){var c=D.son();if(!c)return;var t=c.currentTime+(o.t||0),s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=N;s.loop=true;f.type=o.ty||'bandpass';f.frequency.setValueAtTime(o.f,t);if(o.g)f.frequency.exponentialRampToValueAtTime(o.g,t+o.d);f.Q.value=o.q||1;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(o.v||.2,t+(o.a||.004));g.gain.exponentialRampToValueAtTime(.0001,t+o.d);s.connect(f);f.connect(g);g.connect(G);s.start(t,Math.random()*1.4);s.stop(t+o.d+.03)}
function note(o){var c=D.son();if(!c)return;var t=c.currentTime+(o.t||0),s=c.createOscillator(),g=c.createGain();s.type=o.ty||'sine';s.frequency.setValueAtTime(o.f,t);if(o.g)s.frequency.exponentialRampToValueAtTime(o.g,t+o.d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(o.v||.2,t+(o.a||.004));g.gain.exponentialRampToValueAtTime(.0001,t+o.d);s.connect(g);g.connect(G);s.start(t);s.stop(t+o.d+.03)}
D.bruit=bruit;D.note=note;
D.sons={
 bois:function(v,t){note({f:210,g:120,d:.09,v:(v||.3),t:t});bruit({f:620,d:.05,v:(v||.3)*.8,q:1.4,t:t})},
 vole:function(v,t){bruit({f:1500,g:320,d:.32,v:v||.12,q:.8,a:.09,t:t})},
 boum:function(v,t){note({f:120,g:42,d:.3,v:v||.5,t:t});bruit({f:260,d:.12,v:(v||.5)*.5,ty:'lowpass',t:t})},
 clac:function(v,t){bruit({f:3200,d:.025,v:v||.3,q:.7,t:t});bruit({f:1500,d:.04,v:(v||.3)*.9,q:1,t:(t||0)+.055});note({f:320,g:190,d:.05,v:(v||.3)*.5,t:(t||0)+.055})},
 ciseaux:function(v,t){bruit({f:6200,g:4200,d:.05,v:v||.22,q:3,t:t});bruit({f:7400,d:.03,v:v||.22,q:4,t:(t||0)+.07})},
 tole:function(v,t,h){[1,2.76,5.4,8.93].forEach(function(k,i){note({f:(h||300)*k,d:.55/(i*.6+1),v:(v||.16)/(i+1),t:t})});bruit({f:2600,d:.05,v:(v||.16),q:.8,t:t})},
 pop:function(v,t){note({f:520+Math.random()*420,g:180,d:.045,v:v||.12,t:t});bruit({f:2400,d:.012,v:(v||.12)*.7,t:t})},
 etoile:function(n,t){var P=[523,587,659,784,880,1047,1175,1319],f=P[Math.min(n||0,7)];note({f:f,d:.9,v:.14,a:.01,t:t});note({f:f*2.004,d:.6,v:.05,a:.01,t:t});note({f:f*3.01,d:.3,v:.025,t:t})},
 feu:function(){bruit({f:420,g:900,d:1.25,v:.12,ty:'lowpass',a:.2});for(var i=0;i<26;i++)bruit({f:1800+Math.random()*4200,d:.012+Math.random()*.02,v:.05+Math.random()*.16,q:2,t:Math.random()*1.15})},
 bravo:function(n,s){n=n||70;s=s||1.5;for(var i=0;i<n;i++){var t=Math.pow(Math.random(),1.3)*s;bruit({f:900+Math.random()*1700,d:.03+Math.random()*.03,v:.035*(1-t/s*.7),q:1.1,t:t})}},
 encre:function(){D.sons.boum(.6);bruit({f:900,g:500,d:.07,v:.2,q:.8});bruit({f:2600,d:.05,v:.05,t:.13})},
 corde:function(n,v,t){var P=[147,175,196,220,262,294,349,392],f=P[Math.max(0,Math.min(n||0,7))];v=v||.26;note({f:f*1.012,g:f,d:.75,v:v,ty:'triangle',a:.003,t:t});note({f:f*2.01,d:.36,v:v*.42,a:.002,t:t});note({f:f*3.02,d:.16,v:v*.22,a:.002,t:t});bruit({f:1900,d:.022,v:v*.7,q:.9,t:t})},
 papier:function(v,t){bruit({f:3400,g:1300,d:.075,v:v||.10,q:.7,a:.012,t:t});bruit({f:5600,d:.03,v:(v||.10)*.6,q:.9,t:(t||0)+.03})},
 punaise:function(v,t){note({f:760,g:240,d:.035,v:(v||.14),t:t});bruit({f:2900,d:.018,v:(v||.14)*.9,q:.8,t:t})},
 grince:function(v,t){note({f:340,g:460,d:.16,v:v||.03,ty:'sawtooth',t:t});note({f:470,g:330,d:.2,v:v||.03,ty:'sawtooth',t:(t||0)+.17})}
};
D.vibre=function(p){try{if(navigator.vibrate)navigator.vibrate(p)}catch(e){}};
/* ——— animation à la main : f(avancement 0→1) pendant ms ——— */
D.anime=function(ms,f,fin){if(D.calme)ms=Math.min(ms,1);var t0=performance.now(),z=0;(function g(){if(z)return;var k=Math.max(0,Math.min(1,(performance.now()-t0)/ms));f(k);if(k<1)requestAnimationFrame(g);else if(fin)fin()})();return function(){z=1}};
D.doux=function(k){return k*k*(3-2*k)};D.sort=function(k){return 1-Math.pow(1-k,3)};D.rebond=function(k){var c=1.70158;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};
/* un nombre écrit à la façon de la langue */
D.nb=function(n,o){return n.toLocaleString({en:'en-GB',es:'es-ES'}[W.PC_LANG]||'fr-FR',o)};
D.hasard=function(a,b){return a+Math.random()*(b-a)};
/* des confettis aux couleurs du décor : or, crème et un peu de rouge */
if(W.J&&d.body&&d.body.classList.contains('net'))W.J.CONF=['#ffd58c','#fff1d8','#d9a04a','#d8434b','#f6e3b8'];
if(W.J&&d.body&&d.body.classList.contains('affiche'))W.J.CONF=['#e2695b','#fff1d2','#7fd0b8','#efb052','#e0919f'];
})();
