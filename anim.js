/* cadreum — couche d'animation (barre de lecture, apparitions, bandeau, aperçus, cartes) */
(function(){
var d=document,b=d.body;if(!b||d.getElementById('anim-css'))return;
var R=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var FINE=window.matchMedia&&matchMedia('(hover: hover) and (pointer: fine)').matches;
var me=d.currentScript||d.querySelector('script[src$="anim.js"]');
var root=me?(me.getAttribute('src')||'').replace(/anim\.js.*$/,''):'';
var E='cubic-bezier(.2,.7,.2,1)';
var css='@media(max-width:700px){.hero .kicker{margin-bottom:.9em!important}.hero.has-still .bg{clip-path:inset(0 0 2px 0);transform:none!important}.hero.has-still::after{height:calc(56.25vw + 3px)!important;background:linear-gradient(0deg,#0a0a0a 0%,#0a0a0a 4%,rgba(10,10,10,0) 50%)!important}}'
+'@media(min-width:701px) and (max-width:980px){nav .links{gap:14px!important}nav .srch{max-width:130px!important}nav .srch input{width:100%!important;min-width:0!important}}'
+'.a-prog{position:fixed;top:0;left:0;right:0;height:3px;background:#c8ff2e;transform-origin:0 50%;transform:scaleX(0);z-index:1000;pointer-events:none}'
+'.rv{opacity:0;transform:translateY(28px);transition:opacity .7s '+E+',transform .8s '+E+'!important;transition-delay:var(--rd,0s)!important}'
+'.rv.in{opacity:1;transform:none}'
+'.rv-clip{clip-path:inset(0 0 100% 0);transform:translateY(40%);transition:clip-path .9s cubic-bezier(.7,0,.2,1),transform .9s cubic-bezier(.7,0,.2,1)}'
+'.rv-clip.in{clip-path:inset(-20% -5% -20% -5%);transform:none}'
+'.a-w{display:inline-block;opacity:0;transform:translateY(.45em);animation:a-up .9s '+E+' forwards;animation-delay:calc(var(--i)*65ms + .12s)}'
+'.a-f{opacity:0;animation:a-up .9s '+E+' forwards;animation-delay:var(--dl,.5s);transform:translateY(14px)}'
+'@keyframes a-up{to{opacity:1;transform:none}}'
+'.hero .bg{animation:a-kb 2.6s '+E+' backwards;will-change:transform}'
+'@keyframes a-kb{from{transform:scale(1.14);opacity:.2}}'
+'#mastTitle span{animation:a-rec 2.6s ease-in-out infinite}'
+'.hero h1 .a-w{display:inline-block;color:inherit}'
+'@keyframes a-rec{50%{text-shadow:0 0 .22em rgba(92,92,255,.95),0 0 .6em rgba(0,0,255,.6)}}'
+'.a-tick{position:relative;background:#c8ff2e;color:#0a0a0a;overflow:hidden;white-space:nowrap;border-top:2px solid #0a0a0a;border-bottom:2px solid #0a0a0a}'
+'.a-tick .tr{display:inline-flex;align-items:center;animation:a-mq var(--dur,70s) linear infinite;will-change:transform}'
+'.a-tick:hover .tr{animation-play-state:paused}'
+'.a-tick a{display:inline-flex;align-items:center;gap:12px;padding:15px 0;font-family:"Anton",Impact,sans-serif;text-transform:uppercase;font-size:clamp(20px,2.1vw,30px);line-height:1;color:#0a0a0a;text-decoration:none}'
+'.a-tick a b{font-weight:400;transition:color .2s}.a-tick a:hover b{color:#0000ff}'
+'.a-tick a span{font-family:"Archivo",sans-serif;font-weight:700;font-size:15px;letter-spacing:1px;color:#0000ff}'
+'.a-tick i{font-style:normal;margin:0 26px;font-size:18px}'
+'.a-tick .lb{font-family:"Archivo",sans-serif;font-weight:700;font-size:12px;letter-spacing:.14em;text-transform:uppercase;background:#0a0a0a;color:#c8ff2e;padding:5px 10px;border-radius:3px;margin:0 22px 0 10px}'
+'@keyframes a-mq{to{transform:translateX(-50%)}}'
+'.a-peek{position:fixed;left:0;top:0;width:300px;aspect-ratio:16/10;pointer-events:none;z-index:60;opacity:0;transition:opacity .25s;border-radius:4px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.35);background:#0a0a0a}'
+'.a-peek.on{opacity:1}.a-peek img{width:100%;height:100%;object-fit:cover;display:block}'
+'.row .go{transition:transform .3s '+E+'}.row:hover .go{transform:translateX(10px)}'
+'.row .t{transition:color .25s}.row:hover .t{color:#0000ff}'
+'.ccard,.dcard{position:relative;isolation:isolate}'
+'.ccard::after,.dcard::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .35s;z-index:-1;background:radial-gradient(460px circle at var(--mx,50%) var(--my,50%),rgba(200,255,46,.20),transparent 60%)}'
+'.dcard::after{z-index:0;background:radial-gradient(460px circle at var(--mx,50%) var(--my,50%),rgba(255,255,255,.16),transparent 60%)}'
+'.dcard>*{position:relative;z-index:1}'
+'.ccard:hover::after,.dcard:hover::after{opacity:1}'
+'.ccard:hover{box-shadow:0 0 0 1px #c8ff2e,0 18px 50px rgba(200,255,46,.12)}'
+'.links a.nl{background:linear-gradient(currentColor,currentColor) 0 100%/0 2px no-repeat;padding-bottom:3px;transition:background-size .3s '+E+',color .2s}'
+'.links a.nl:hover{background-size:100% 2px}'
+'.more,.allbtn,.cmore a,.dmore a,.handle{transition:transform .25s '+E+',background .2s,color .2s}'
+'.more:hover,.allbtn:hover,.cmore a:hover,.dmore a:hover,.handle:hover{transform:translateY(-2px) scale(1.04)}'

+'@media (max-width:760px){.a-tick{display:none}}'
+'.a-back{position:fixed;left:14px;bottom:14px;z-index:1500;display:inline-flex;align-items:center;gap:8px;font:700 14px Archivo,Arial,sans-serif;color:#fff;background:#0000ff;border:2px solid #fff;border-radius:999px;padding:10px 16px 10px 13px;box-shadow:0 8px 24px rgba(0,0,0,.3);cursor:pointer;transition:transform .25s '+E+',opacity .3s,background .2s}'
+'.a-back:hover{background:#0a0a0a}.a-back b{font-size:18px;line-height:1;transition:transform .25s}.a-back:hover b{transform:translateX(-3px)}'
+'.a-back.s-critiques{background:#0000ff;color:#fff}.a-back.s-cineastes{background:#c8ff2e;color:#0a0a0a;border-color:#0a0a0a}.a-back.s-dossiers{background:#e3263a;color:#fff}'
+'.a-back:not([class*=s-]){background:#0a0a0a}.a-back.s-critiques:hover{background:#0a0a0a}.a-back.s-cineastes:hover{background:#fff}.a-back.s-dossiers:hover{background:#0a0a0a}'
+'@media (max-width:760px){nav{transition:transform .35s '+E+'}nav.a-nh{transform:translateY(-100%)}}'
+'.a-back.hid{transform:translateY(80px);opacity:0;pointer-events:none}'
+'@media (prefers-reduced-motion:reduce){.a-tick{overflow-x:auto}.a-tick .tr{animation:none}#mastTitle span{animation:none}.hero .bg{animation:none}}';
var st=d.createElement('style');st.id='anim-css';st.textContent=css;d.head.appendChild(st);

/* 1. Barre de progression de lecture */
var bar=d.createElement('div');bar.className='a-prog';b.appendChild(bar);
var pt=false;function prog(){pt=false;var h=d.documentElement.scrollHeight-innerHeight;bar.style.transform='scaleX('+(h>0?Math.min(1,scrollY/h):0)+')'}
addEventListener('scroll',function(){if(!pt){pt=true;requestAnimationFrame(prog)}},{passive:true});addEventListener('resize',prog);prog();

/* 1b. Bouton retour (toutes les pages sauf l'accueil) */
if(!d.querySelector('header.mast')){
  var bk=d.createElement('button');bk.type='button';bk.className='a-back';var bl=(d.documentElement.lang||'fr').slice(0,2),bt={en:['Back','Back to the previous page'],es:['Volver','Volver a la página anterior']}[bl]||['Retour','Revenir à la page précédente'];bk.setAttribute('aria-label',bt[1]);bk.innerHTML='<b>←</b>'+bt[0];if(innerWidth<=760||/\/(dossiers|cineastes)|\/critiques(\.html)?$/.test(location.pathname)){/* dosBack */var bv=function(){var c=scrollY<260;bk.style.opacity=c?'0':'';bk.style.visibility=c?'hidden':''};addEventListener('scroll',bv,{passive:true});bv()}
  bk.addEventListener('click',function(){var r=d.referrer,same=false;try{same=r&&new URL(r).origin===location.origin}catch(e){}
    if(same&&history.length>1){history.back();return}
    var m=location.pathname.match(/\/(critiques|cineastes|dossiers)\/[^\/]+$/);location.href=root+(m?m[1]+'.html':'index.html')});
  var sec=(location.pathname.match(/(critiques|cineastes|dossiers)(\.html|\/)/)||[])[1];
  if(sec)bk.classList.add('s-'+sec);
  b.appendChild(bk);
  var ly=scrollY,bt2=false;addEventListener('scroll',function(){if(bt2)return;bt2=true;requestAnimationFrame(function(){bt2=false;var y=scrollY;if(Math.abs(y-ly)>8){bk.classList.toggle('hid',y>ly&&y>300);ly=y}})},{passive:true});
}
/* 0. Téléphone : points des carrousels, recherche qui se déplie */
(function(){var n=d.querySelector('nav .links');if(!n)return;
['.ug','.cg','.dg'].forEach(function(s){var g=d.querySelector(s);if(!g||innerWidth>760)return;var p=d.createElement('div');p.className='mdots';p.setAttribute('aria-hidden','true');for(var i=0;i<g.children.length;i++)p.appendChild(d.createElement('i'));g.parentNode.insertBefore(p,g.nextSibling);
var u=function(){var c=g.children,k=0,m=1e9,x0=g.getBoundingClientRect().left+20;for(var i=0;i<c.length;i++){var x=Math.abs(c[i].getBoundingClientRect().left-x0);if(x<m){m=x;k=i}}if(g.scrollLeft>g.scrollWidth-g.clientWidth-6)k=c.length-1;[].forEach.call(p.children,function(e,i){e.classList.toggle('on',i===k)})};g.addEventListener('scroll',u,{passive:true});u()});
var f=n.querySelector('.srch'),q=f&&f.querySelector('input');if(q)q.addEventListener('input',function(){f.classList.toggle('plein',!!q.value)});
})();
/* 1c. Menu qui se cache en descendant sur téléphone */
var nv=d.querySelector('nav');
if(nv&&window.matchMedia){
  var mq=matchMedia('(max-width:760px)'),ny=scrollY,nt=false;
  addEventListener('scroll',function(){if(nt)return;nt=true;requestAnimationFrame(function(){nt=false;var y=scrollY;
    if(!mq.matches||nv.contains(d.activeElement)||y<140){nv.classList.remove('a-nh');ny=y;return}
    if(Math.abs(y-ny)>8){nv.classList.toggle('a-nh',y>ny);ny=y}})},{passive:true});
}
/* 2. Bandeau défilant des dernières critiques (accueil) */
var mast=d.querySelector('header.mast');
if(false&&mast&&typeof CRITIQUES!=='undefined'){
  var L=CRITIQUES.slice().sort(function(a,c){return (c.sortie||'').localeCompare(a.sortie||'')}).slice(0,14);
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var stars=function(n){n=+n||0;return '★'.repeat(Math.floor(n))+(n%1?'½':'')};
  var one='<span class="lb">Dernières critiques</span>'+L.map(function(c){return '<a href="'+root+esc(c.page)+'"><b>'+esc(c.titre)+'</b>'+(c.note?'<span>'+stars(c.note)+'</span>':'')+'</a><i>✦</i>'}).join('');
  var tk=d.createElement('div');tk.className='a-tick';tk.setAttribute('aria-label','Dernières critiques');
  tk.innerHTML='<div class="tr"><div style="display:inline-flex;align-items:center">'+one+'</div><div style="display:inline-flex;align-items:center" aria-hidden="true">'+one+'</div></div>';
  mast.parentNode.insertBefore(tk,mast.nextSibling);
  var tr=tk.firstChild;var sp=function(){tr.style.setProperty('--dur',Math.max(30,tr.scrollWidth/2/70)+'s')};
  (d.fonts&&d.fonts.ready?d.fonts.ready:Promise.resolve()).then(sp);sp();
}
if(R)return;

/* 3. Ouverture des pages article : titre mot à mot, image qui se pose */
var h1=d.querySelector('.hero h1');
if(h1){var i=0;(function split(n){Array.prototype.slice.call(n.childNodes).forEach(function(c){
  if(c.nodeType===3){if(!c.nodeValue.trim())return;var f=d.createDocumentFragment();c.nodeValue.split(/(\s+)/).forEach(function(w){if(!w)return;if(/^\s+$/.test(w)){f.appendChild(d.createTextNode(w));return}var s=d.createElement('span');s.className='a-w';s.style.setProperty('--i',i++);s.textContent=w;f.appendChild(s)});n.replaceChild(f,c)}
  else if(c.nodeType===1&&!/^(BR|IMG|SVG)$/.test(c.tagName))split(c)})})(h1);
  var dl=.25+i*.065;d.querySelectorAll('.hero .kicker,.hero .hook,.hero .meta,.hero .by,.hero .stars').forEach(function(e,k){if(e.closest('h1'))return;e.classList.add('a-f');e.style.setProperty('--dl',(k<1&&e.classList.contains('kicker')?0:dl+k*.08)+'s')});
  var bg=d.querySelector('.hero .bg');
  if(bg&&!bg.closest('.hero').classList.contains('has-still')){var hero=bg.closest('.hero'),bt=false;var par=function(){bt=false;var y=scrollY;if(y<hero.offsetHeight+200)bg.style.transform='translateY('+(y*.28)+'px)'};addEventListener('scroll',function(){if(!bt){bt=true;requestAnimationFrame(par)}},{passive:true})}
}

/* 4. Apparitions au défilement */
var SEL='.une .ucard,.list .row,.cgrid .ccard,.dgrid .dcard,.allbtn,.cmore,.dmore,section.about .wrap>*,section.part,.credits,section.lire,section.cta,article.card,.frow,article.era,.fgrid>*,.shead';
var CLIP='section .head h3,.block>h2,.block .shead h2,section>.wrap>h2.anton';
var els=[],TG=new Map();
d.querySelectorAll(SEL).forEach(function(e){if(e.closest('nav,.hero,header.mast,footer'))return;var pa=e.parentElement;if(pa&&/auto|scroll/.test(getComputedStyle(pa).overflowX))return;e.classList.add('rv');els.push(e)});
d.querySelectorAll(CLIP).forEach(function(e){if(e.closest('nav,.hero,header.mast,footer')||e.classList.contains('rv'))return;e.classList.add('rv-clip');els.push(e)});
if('IntersectionObserver' in window){
  var io=new IntersectionObserver(function(en){var k=0;en.forEach(function(x){if(!x.isIntersecting)return;io.unobserve(x.target);(TG.get(x.target)||[]).forEach(function(e){
    e.style.setProperty('--rd',Math.min(k++,6)*0.08+'s');e.classList.add('in');
    setTimeout(function(){e.classList.remove('rv','rv-clip','in');e.style.removeProperty('--rd')},1500)})})},{rootMargin:'0px 0px -8% 0px',threshold:.08});
  els.forEach(function(e){var t=(e.classList.contains('rv-clip')&&e.parentElement)||e;if(!TG.has(t)){TG.set(t,[]);io.observe(t)}TG.get(t).push(e)});
}else els.forEach(function(e){e.classList.remove('rv','rv-clip')});

if(!FINE)return;

/* 5. Cartes : lumière qui suit la souris et léger relief */
d.querySelectorAll('.ccard,.dcard').forEach(function(c){
  c.addEventListener('pointermove',function(ev){if(c.classList.contains('rv'))return;var r=c.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width,y=(ev.clientY-r.top)/r.height;
    c.style.setProperty('--mx',(x*100)+'%');c.style.setProperty('--my',(y*100)+'%');
    c.style.transition='transform .15s ease-out,background .2s';c.style.transform='perspective(1000px) rotateX('+((.5-y)*5)+'deg) rotateY('+((x-.5)*6)+'deg) translateY(-4px)'});
  c.addEventListener('pointerleave',function(){c.style.transition='transform .5s '+E+',background .2s';c.style.transform=''});
});

/* 6. Aperçu d'image au survol des critiques */
var M=window.CIMG||{},pk=d.createElement('div');pk.className='a-peek';pk.innerHTML='<img alt="">';b.appendChild(pk);
var im=pk.firstChild,cur=null,tx=0,ty=0,x=0,y=0,raf=0,vx=0;
function img(h){if(!h)return '';var k=h.replace(/^(\.\.\/)+/,'').replace(/^\//,'');if(M[k])return M[k];var m=k.match(/critiques\/([^\/]+)\.html$/);return m?root+'critiques/img/'+m[1]+'.webp':''}
function loop(){var nx=x+(tx-x)*.18,ny=y+(ty-y)*.18;vx=nx-x;x=nx;y=ny;pk.style.transform='translate('+(x+36)+'px,'+(y-94)+'px) rotate('+Math.max(-8,Math.min(8,vx*.6))+'deg)';raf=cur?requestAnimationFrame(loop):0}
d.addEventListener('pointerover',function(ev){var r=ev.target.closest&&ev.target.closest('.list .row');if(r===cur)return;cur=r;
  if(!r){pk.classList.remove('on');return}
  var s=img(r.getAttribute('href'));if(!s){pk.classList.remove('on');return}
  tx=ev.clientX;ty=ev.clientY;if(!raf){x=tx;y=ty;raf=requestAnimationFrame(loop)}
  im.onload=function(){if(cur===r)pk.classList.add('on')};im.onerror=function(){pk.classList.remove('on')};
  if(im.getAttribute('src')!==s)im.src=s;else if(im.complete&&im.naturalWidth)pk.classList.add('on')});
d.addEventListener('pointermove',function(ev){tx=ev.clientX;ty=ev.clientY},{passive:true});
addEventListener('scroll',function(){if(cur){pk.classList.remove('on');cur=null}},{passive:true});
})();
