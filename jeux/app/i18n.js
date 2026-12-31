/* Moteur ! : langues (français par défaut, anglais, espagnol).
   Choix : ?lang= (page du site d'où l'on vient), sinon réglage « pc-lang », sinon la langue du téléphone.
   Les textes du jeu restent écrits en français dans le code ; ce script les remplace à l'écran
   d'après le dictionnaire i18n-<langue>.js (clés exactes + motifs à trous), et traduit les titres
   de films directement dans les données. */
(function(){
var W=window,d=document;
/* cookies bloqués : le navigateur refuse la mémoire du site. On garde alors tout le temps de la visite, sinon les jeux ne démarrent pas */
var VOL=false;['localStorage','sessionStorage'].forEach(function(n){try{W[n].getItem('pc-lang')}catch(e){VOL=true;var M={},has=Object.prototype.hasOwnProperty;try{Object.defineProperty(W,n,{configurable:true,value:{getItem:function(k){return has.call(M,k)?M[k]:null},setItem:function(k,v){M[k]=String(v)},removeItem:function(k){delete M[k]},clear:function(){M={}},key:function(i){var c=Object.keys(M)[i];return c==null?null:c},get length(){return Object.keys(M).length}}})}catch(z){}}});
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}return null}
/* la page d'où l'on vient décide (?lang=) ; à défaut le dernier choix, puis la langue du téléphone */
var q=/[?&]lang=(fr|en|es)\b/.exec(location.search),F=W.PC_FORCE_LANG||(q?q[1]:''),garde=false;
if(F){ls('pc-lang',F);garde=!VOL&&ls('pc-lang')===F;
 /* choix retenu : l'adresse redevient propre, sinon un changement de langue dans les réglages serait annulé au rechargement */
 if(q&&garde)try{history.replaceState(history.state,'',location.pathname+location.search.replace(/([?&])lang=\w+&?/,'$1').replace(/[?&]$/,'')+location.hash)}catch(e){}}
function pick(){if(F)return F;var s=ls('pc-lang');if(s==='fr'||s==='en'||s==='es')return s;
 var n=String((navigator.languages&&navigator.languages[0])||navigator.language||'fr').toLowerCase();
 return /^fr/.test(n)?'fr':/^es/.test(n)?'es':'en'}
var L=pick();W.PC_LANG=L;d.documentElement.lang=L;
W.PC_setLang=function(l){ls('pc-lang',l);if(!VOL&&ls('pc-lang')===l&&!/[?&]lang=/.test(location.search))location.reload();else location.replace(location.pathname+'?lang='+l+location.hash)};
/* navigateur qui ne garde rien en mémoire : la langue voyage dans l'adresse */
W.PC_lien=function(u){u=String(u);if(!F||garde||/^[a-z]+:|[?&]lang=/i.test(u)||!/\.html(?=$|[?#])/.test(u))return u;return u.replace(/^([^?#]*)(\?[^#]*)?/,function(_,p,s){return p+(s?s+'&':'?')+'lang='+L})};
if(L==='fr'){W.PC_T=function(s){return s};return}
var SRC=(d.currentScript&&d.currentScript.src)||'';var BASE=SRC.replace(/[^\/]*$/,'');
d.write('<script src="'+BASE+'i18n-'+L+'.js?v=4"><\/script><script src="'+BASE+'i18n-'+L+'-titres.js?v=4"><\/script>');
var NOTR=new Set(),D=null,P=null,TT=null,H=null,CACHE=new Map(),SPACE=/[\s\u00a0\u202f]+/g;
function norm(s){return s.replace(SPACE,' ').trim()}
function esc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}
function ready(){if(D){if(W.PC_TITRES&&TT!==W.PC_TITRES){TT=W.PC_TITRES;CACHE.clear()}return true}var I=W.PC_I18N;if(!I)return false;D=I.k||{};H=I.h||{};
 P=Object.keys(I.p||{}).map(function(k){var parts=k.split(/\{(\d+#?)\}/),re='^',order=[];
   for(var i=0;i<parts.length;i++){if(i%2)re+=/#$/.test(parts[i])?'([\\d\\s\\u00a0\\u202f.,]*\\d)':'((?:(?!\\. ).){1,140}?)';else re+=esc(parts[i]).replace(/ /g,'[\\s\\u00a0\\u202f]+')}
   return [new RegExp(re+'$'),I.p[k],parts.filter(function(_,i){return i%2===0}).join('').length]}).sort(function(a,b){return b[2]-a[2]});
 TT=W.PC_TITRES||{};return true}
function core(n){if(D[n]!=null)return D[n];
 if(/^\d/.test(n)||n.length>1){for(var i=0;i<P.length;i++){var m=P[i][0].exec(n);if(m)return P[i][1].replace(/\{(\d+)#?\}/g,function(_,j){var v=m[+j]||'';var t=v&&tr0(v);return t!=null?t:v})}}
 if(/[.!?…] \S/.test(n)){var bits=n.split(/(?<=[.!?…]) (?=\S)/);if(bits.length>1){var ch=false,o=bits.map(function(b){var r=D[b]!=null?D[b]:null;if(r==null){for(var i=0;i<P.length;i++){var m=P[i][0].exec(b);if(m){r=P[i][1].replace(/\{(\d+)#?\}/g,function(_,j){var v=m[+j]||'';var t=v&&tr0(v);return t!=null?t:v});break}}}if(r!=null){ch=true;return r}return b});if(ch)return o.join(' ')}}
 return null}
function tr0(s){var n=norm(s);if(!n)return null;if(CACHE.has(n))return CACHE.get(n);/* jamais de titre de film ici : les titres sont traduits dans les donnees, et un prenom (Jessie, Lorenzo) peut etre un titre */
 if(D[n]==null&&NOTR.has(n)){CACHE.set(n,null);return null}var r=core(n);CACHE.set(n,r);return r}
function T(s){if(s==null||!ready())return s;s=String(s);var r=tr0(s);if(r==null)return s;
 var a=/^[\s\u00a0\u202f]*/.exec(s)[0],b=/[\s\u00a0\u202f]*$/.exec(s)[0];return (a?' ':'')+r+(b?' ':'')}
W.PC_T=T;
/* ---- écran ---- */
var SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,NOSCRIPT:1};var AT=['placeholder','aria-label','title','alt'];
function txt(t){var p=t.parentNode;if(!p||SKIP[p.nodeName]||(p.closest&&p.closest('[data-notr]')))return;var v=t.nodeValue;if(!v||!/[A-Za-zÀ-ÿ]/.test(v))return;var r=T(v);if(r!==v)t.nodeValue=r}
function hkey(e){return e.innerHTML.replace(/&nbsp;|\u00a0|\u202f/g,' ').replace(/\s+/g,' ').replace(/ (class|style|id|aria-hidden)="[^"]*"/g,'').trim()}
function el(e){if(e.nodeType!==1||(SKIP[e.nodeName]&&e.nodeName!=='TEXTAREA'))return;
 if(e.firstElementChild&&e.childElementCount<5&&!(e.closest&&e.closest('[data-notr]'))){var h=e.innerHTML;if(h.length<400&&/[A-Za-zÀ-ÿ]/.test(h)){var k=hkey(e);if(H[k]!=null){var tpl=H[k],kids=e.children,i=0;e.innerHTML=tpl.replace(/<(\w+)>/g,function(m,t){var c=kids[i++];return c&&c.tagName.toLowerCase()===t?c.outerHTML.slice(0,c.outerHTML.indexOf('>')+1):m})}}}for(var i=0;i<AT.length;i++){var v=e.getAttribute(AT[i]);if(v){var r=T(v);if(r!==v)e.setAttribute(AT[i],r)}}
 if(e.nodeName==='INPUT'&&(e.type==='button'||e.type==='submit')&&e.value){var r2=T(e.value);if(r2!==e.value)e.value=r2}}
function walk(n){if(!ready())return;if(n.nodeType===3)return txt(n);if(n.nodeType!==1&&n.nodeType!==9&&n.nodeType!==11)return;if(SKIP[n.nodeName])return;
 if(n.nodeType===1)el(n);var w=d.createTreeWalker(n,5,null),c;while((c=w.nextNode())){if(c.nodeType===3)txt(c);else el(c)}}
var mo=new MutationObserver(function(ms){if(!ready())return;for(var i=0;i<ms.length;i++){var m=ms[i];
 if(m.type==='childList'){for(var j=0;j<m.addedNodes.length;j++)walk(m.addedNodes[j])}
 else if(m.type==='characterData')txt(m.target);else if(m.type==='attributes')el(m.target)}});
mo.observe(d.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:AT.concat(['value'])});
d.addEventListener('DOMContentLoaded',function(){walk(d.documentElement);if(d.title)d.title=T(d.title)});
/* ---- dessins (images à partager) et textes envoyés hors de la page ---- */
try{var CP=CanvasRenderingContext2D.prototype;['fillText','strokeText','measureText'].forEach(function(f){var o=CP[f];CP[f]=function(t){var a=[].slice.call(arguments);a[0]=T(t);return o.apply(this,a)}})}catch(e){}
function TL(t){return typeof t==='string'?t.split('\n').map(function(l){return T(l)}).join('\n'):t}
W.PC_TL=TL;
function shareFix(o){if(!o)return o;var r={};for(var k in o)r[k]=(k==='title'||k==='text'||k==='dialogTitle'||k==='body')?TL(o[k]):o[k];return r}
try{var cb=navigator.clipboard;if(cb&&cb.writeText){var wt=cb.writeText.bind(cb);cb.writeText=function(t){return wt(TL(t))}}}catch(e){}
try{if(navigator.share){var ns=navigator.share.bind(navigator);navigator.share=function(o){return ns(shareFix(o))}}}catch(e){}
W.PC_shareFix=shareFix;
['alert','confirm','prompt'].forEach(function(f){var o=W[f];if(o)W[f]=function(m){var a=[].slice.call(arguments);a[0]=T(m);return o.apply(W,a)}});
/* ---- données des jeux : titres de films traduits à l'arrivée ---- */
var AND=L==='es'?' y ':' and ';
function ti(t,y){if(!ready())return t;var k=norm(String(t));var r=String((y!=null&&TT[k+'|'+y])||TT[k]||t).replace(/[\s\u00a0\u202f]+([:;!?])/g,'$1');NOTR.add(k);NOTR.add(norm(String(r)));return r}
function who(s){if(typeof s!=='string')return s;var r=s.replace(/ et /g,AND);NOTR.add(norm(s));NOTR.add(norm(r));return r}
function clue(s){var r=T(s);return r}
/* le titre français reste attaché au film : les tirages communs (frise du jour, défis entre amis) doivent donner les mêmes films dans les trois langues */
function orig(a,t){a.o=t;return a}
var FIX={
 FRISE:function(v){for(var k in v)if(Array.isArray(v[k]))v[k]=v[k].map(function(x){return Array.isArray(x)?orig([ti(x[0],x[2]),who(x[1])].concat(x.slice(2)),x[0]):x});return v},
 QAF:function(v){var g=v&&v.g;if(g)for(var k in g){var c=g[k];if(!Array.isArray(c))continue;
   if(typeof c[0]==='string')c[0]=who(c[0]);if(Array.isArray(c[1]))c[1]=c[1].map(function(f){return orig([f[0],ti(f[1],f[0])].concat(f.slice(2)),f[1])});
   for(var i=2;i<c.length;i++)if(Array.isArray(c[i]))c[i]=c[i].map(function(s){return typeof s==='string'?clue(s):s})}return v},
 ENTREES:function(v){if(Array.isArray(v))v.forEach(function(e){if(e&&e.t){e.t=ti(e.t,e.y);e.d=who(e.d)}});return v},
 CAST:function(v){if(v&&Array.isArray(v.f))v.f=v.f.map(function(f){return Array.isArray(f)?[ti(f[0],f[1])].concat(f.slice(1)):f});return v},
 CINEASTES:function(v){if(typeof v!=='string')return v;return v.split('\n').map(function(l){var p=l.split('|');if(p.length<5)return l;
   p[0]=who(p[0]);p[3]=p[3].split(';').map(function(f){var m=/^(.*) \((\d{4})\)$/.exec(f);return m?ti(m[1],m[2])+' ('+m[2]+')':f}).join(';');if(p[4])p[4]=T(p[4]);return p.join('|')}).join('\n')},
 PAYS:function(v){if(typeof v!=='string')return v;var DN=null;try{DN=new Intl.DisplayNames([L],{type:'region'})}catch(e){}
   return v.split('\n').map(function(l){var p=l.split('|');if(p.length<2)return l;var n=null;try{n=DN&&DN.of(p[0])}catch(e){}if(n&&n!==p[0])p[1]=n;else p[1]=T(p[1]);return p.join('|')}).join('\n')}
};
Object.keys(FIX).forEach(function(name){var val;try{Object.defineProperty(W,name,{configurable:true,enumerable:true,get:function(){return val},set:function(v){try{val=FIX[name](v)}catch(e){val=v}}})}catch(e){}});
W.PC_titre=ti;W.PC_fixQAF=FIX.QAF;
})();
