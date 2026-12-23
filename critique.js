/* cadreum : bande-annonce sur place + citations à partager */
(function(){
var L=(document.documentElement.lang||'fr').slice(0,2),T={
fr:{x:'Fermer',o:'Ouvrir sur ',s:'Partager cette phrase',i:'Image pour ta story',p:'Partager',d:'Télécharger l’image',c:'Critique',r:'La critique complète sur'},
en:{x:'Close',o:'Open on ',s:'Share this quote',i:'Image for your story',p:'Share',d:'Download the image',c:'Review',r:'Read the full review on'},
es:{x:'Cerrar',o:'Abrir en ',s:'Compartir esta frase',i:'Imagen para tu historia',p:'Compartir',d:'Descargar la imagen',c:'Crítica',r:'La crítica completa en'}};
T=T[L]||T.fr;
var st=document.createElement('style');st.textContent=
"dialog.cd{border:0;padding:0;margin:auto;background:#0a0a0a;color:#fff;max-width:none;max-height:none;font-family:'Archivo',Arial,sans-serif}dialog.cd::backdrop{background:rgba(0,0,0,.86)}"+
"dialog.cd .cb{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 16px;font-size:15px;font-weight:600}dialog.cd button,dialog.cd a.cl{font:700 15px 'Archivo',Arial,sans-serif;cursor:pointer}"+
"dialog.cd .cx{background:#fff;color:#0a0a0a;border:0;border-radius:999px;min-height:44px;padding:0 20px}dialog.cd .ct{color:#fff;font-weight:600;text-underline-offset:3px}"+
"dialog.ba{width:min(1100px,calc(100vw - 24px),calc((100vh - 110px)*1.778))}dialog.ba iframe{display:block;width:100%;aspect-ratio:16/9;border:0;background:#000}"+
"dialog.ci{width:min(400px,calc(100vw - 24px))}dialog.ci canvas{display:block;height:min(62vh,600px);width:auto;max-width:calc(100% - 32px);aspect-ratio:9/16;margin:0 auto}dialog.ci .cf{display:flex;gap:10px;padding:16px;flex-wrap:wrap}"+
"dialog.ci .cf button,dialog.ci .cf a{flex:1 1 150px;min-height:48px;display:flex;align-items:center;justify-content:center;border:0;border-radius:999px;text-decoration:none;padding:0 16px}dialog.ci .c1{background:#00f;color:#fff}dialog.ci .c2{background:#fff;color:#0a0a0a}"+
".cq{display:inline-flex;align-items:center;gap:9px;min-height:44px;margin-top:18px;padding:0 20px;border:2px solid #00f;border-radius:999px;background:none;color:#00f;font:700 15px/1 'Archivo',Arial,sans-serif;letter-spacing:0;text-transform:none;cursor:pointer}.cq:hover{background:#00f;color:#fff}.cq svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.5}"+
".verdict .cq{margin-top:12px;border-color:#fff;color:#fff}.verdict .cq:hover{background:#fff;color:#0a0a0a}.cq:focus-visible,dialog.cd :focus-visible{outline:3px solid #c8ff2e;outline-offset:2px}";
document.head.appendChild(st);
function box(cls,label){var d=document.createElement('dialog');d.className='cd '+cls;d.setAttribute('aria-label',label);
 d.innerHTML='<div class="cb"><span></span><button type="button" class="cx">'+T.x+'</button></div>';
 d.querySelector('.cx').onclick=function(){d.close()};d.addEventListener('click',function(e){if(e.target===d)d.close()});
 d.addEventListener('close',function(){d.remove();document.documentElement.style.overflow=''});
 document.body.appendChild(d);document.documentElement.style.overflow='hidden';return d}
var ok='HTMLDialogElement' in window;
/* le bouton Retour attend que l'entête soit passée */
var he=document.querySelector('header.hero');if(he){st.textContent+='.a-back.att{opacity:0!important;visibility:hidden;pointer-events:none}';
 var av=function(){var b=document.querySelector('.a-back');if(b)b.classList.toggle('att',he.getBoundingClientRect().bottom+110>innerHeight)};addEventListener('scroll',av,{passive:true});addEventListener('resize',av);addEventListener('load',av);setTimeout(av,0);setTimeout(av,400);av()}
/* bande-annonce */
document.querySelectorAll('a.ba-btn[data-ba]').forEach(function(a){a.addEventListener('click',function(e){
 if(!ok||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();
 var k=a.dataset.ba.split(':'),yt=k[0]==='yt',d=box('ba',a.textContent.replace('▶','').trim()),f=document.createElement('iframe'),l=document.createElement('a');
 f.src=yt?'https://www.youtube-nocookie.com/embed/'+k[1]+'?autoplay=1&rel=0':'https://player.allocine.fr/'+k[1]+'.html';
 f.allow='autoplay; fullscreen; encrypted-media; picture-in-picture';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';f.title=a.textContent.replace('▶','').trim();
 l.className='ct';l.href=a.href;l.target='_blank';l.rel='noopener';l.textContent=T.o+(yt?'YouTube':'AlloCiné');
 d.querySelector('.cb span').appendChild(l);d.appendChild(f);d.showModal()})});
/* citations */
var h1=document.querySelector('h1'),film=h1?h1.textContent.trim():'';
function lignes(c,t,w){var o=[],l='';t.split(/ +/).forEach(function(m){var n=l?l+' '+m:m;if(c.measureText(n).width>w&&l){o.push(l);l=m}else l=n});o.push(l);return o}
function dessine(cv,q){var c=cv.getContext('2d'),W=1080,H=1920,M=90;cv.width=W;cv.height=H;
 c.fillStyle='#0000ff';c.fillRect(0,0,W,H);c.textBaseline='alphabetic';
 c.fillStyle='#fff';c.font='700 34px Archivo,Arial,sans-serif';c.fillText(T.c.toUpperCase(),M,300);
 var s=78,t=film.toUpperCase(),fl;do{c.font=s+'px Anton,Impact,sans-serif';fl=lignes(c,t,W-2*M);s-=4}while(fl.length>2&&s>44);s+=4;
 c.fillStyle='#c8ff2e';var y=300+s*1.25;fl.forEach(function(x){c.fillText(x,M,y);y+=s*1.12});
 var top=y+10,bas=1560,z=150,ql,u=q.toUpperCase();do{c.font=z+'px Anton,Impact,sans-serif';ql=lignes(c,u,W-2*M);z-=4}while((ql.length*(z+4)*1.14>bas-top||ql.some(function(x){return c.measureText(x).width>W-2*M}))&&z>40);z+=4;
 var h=ql.length*z*1.14,y0=top+(bas-top-h)/2+z*.95;c.fillStyle='#fff';ql.forEach(function(x,i){c.fillText(x,M,y0+i*z*1.14)});
 c.fillRect(M,1600,W-2*M,4);c.font='600 34px Archivo,Arial,sans-serif';c.fillText(T.r,M,1660);
 c.font='66px Anton,Impact,sans-serif';c.fillText('CADREUM.FR',M,1745);c.textAlign='right';c.font='600 34px Archivo,Arial,sans-serif';c.fillText('@cs.cadreum',W-M,1741);c.textAlign='left'}
function ouvre(q){var d=box('ci',T.i);d.querySelector('.cb span').textContent=T.i;
 var cv=document.createElement('canvas');cv.setAttribute('role','img');cv.setAttribute('aria-label',q);d.appendChild(cv);var f=document.createElement('div');f.className='cf';d.appendChild(f);d.showModal();
 var fonts=document.fonts?Promise.all([document.fonts.load('80px Anton'),document.fonts.load('600 34px Archivo'),document.fonts.load('700 34px Archivo')]).catch(function(){}):Promise.resolve();
 fonts.then(function(){dessine(cv,q);cv.toBlob(function(b){if(!b)return;
  var n='cadreum-'+location.pathname.split('/').pop().replace('.html','')+'.png',F=null;try{F=new File([b],n,{type:'image/png'})}catch(e){}
  if(F&&navigator.canShare&&navigator.canShare({files:[F]})){var p=document.createElement('button');p.type='button';p.className='c1';p.textContent=T.p;p.onclick=function(){navigator.share({files:[F]}).catch(function(){})};f.appendChild(p)}
  var a=document.createElement('a');a.className='cl '+(f.children.length?'c2':'c1');a.href=URL.createObjectURL(b);a.download=n;a.textContent=T.d;f.appendChild(a)},'image/png')})}
if(ok){var zones=[].slice.call(document.querySelectorAll('article blockquote'));if(!zones.length)zones=[].slice.call(document.querySelectorAll('.verdict .vt'));
 zones.forEach(function(z){var p=z.querySelector('.vp')||z,q=p.textContent.replace(/\s+/g,' ').replace(/'/g,'’').trim(),b=document.createElement('button');
 b.type='button';b.className='cq';b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3m0 0L7 8m5-5 5 5M5 13v7h14v-7"/></svg>'+T.s;b.onclick=function(){ouvre(q)};
 var w=document.createElement('div');w.className='cqw';w.appendChild(b);z.appendChild(w)})}
})();
