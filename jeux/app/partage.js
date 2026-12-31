/* Moteur ! : l'image de fin de partie à partager, au format story (1080 × 1920).
   Chaque jeu refait peint la sienne avec son propre décor (« peint », dans sa page) ; les autres ont une affiche simple, à leur couleur.
   Tout se dessine dans un carré de 390 de large, comme l'écran d'un téléphone : 390 × 693,3. */
(function(){
var d=document,L=390,H=1920/1080*390,E=1080/390,SER="400 {s}px 'Instrument Serif',Georgia,serif",JOST="400 {s}px Jost,Archivo,sans-serif",JO5="500 {s}px Jost,Archivo,sans-serif",JO6="600 {s}px Jost,Archivo,sans-serif",CREME='#fff1d8';
function T(s){return window.PC_T?PC_T(s):s}
function rr(x,X,Y,w,h,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()}
var IM={};function image(u){return IM[u]||(IM[u]=new Promise(function(ok){var i=new Image();i.onload=function(){ok(i)};i.onerror=function(){ok(null)};i.src=u}))}
/* un texte dans une boîte : il rétrécit et passe à la ligne pour tenir. o : police, c couleur, al (left, center, right), max taille, n lignes, h hauteur, lh interligne, haut capitales, bas : y donne la dernière ligne */
function txt(x,t,X,Y,w,o){t=String(t);var q=DEC.cale(t,w,o.h||999,{police:o.p||SER,haut:!!o.haut,max:o.max,lignes:o.n||1,lh:o.lh||1.06}),p=q.t*(o.lh||1.06),y=Y+q.t*.36-(o.haut3?0:0);
 x.font=(o.p||SER).replace('{s}',q.t);x.fillStyle=o.c||CREME;x.textAlign=o.al||'center';x.textBaseline='alphabetic';y=o.mil?Y-(q.l.length-1)*p/2+q.t*.34:o.bas?Y-(q.l.length-1)*p:Y+q.t*.78;
 q.l.forEach(function(l,k){x.fillText(l,X,y+k*p)});return{b:y+(q.l.length-1)*p+q.t*.22,t:q.t,n:q.l.length,w:Math.max.apply(null,q.l.map(function(l){return x.measureText(l).width}))}}
/* un grain de papier sur les aplats */
function grain(x,f){var c=d.createElement('canvas');c.width=c.height=256;var g=c.getContext('2d'),I=g.createImageData(256,256),p=I.data;for(var i=0;i<p.length;i+=4){var v=Math.random()*255;p[i]=p[i+1]=p[i+2]=v;p[i+3]=(f||.07)*255}g.putImageData(I,0,0);x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='overlay';x.fillStyle=x.createPattern(c,'repeat');x.fillRect(0,0,1080,1920);x.restore()}
/* une image qui couvre tout, calée en haut (0), au milieu (.5) ou en bas (1) */
function couvre(x,i,v){if(!i)return;var k=Math.max(L/i.naturalWidth,H/i.naturalHeight),w=i.naturalWidth*k,h=i.naturalHeight*k;x.drawImage(i,(L-w)/2,(H-h)*(v==null?.5:v),w,h)}
/* la signature, la même partout */
function pied(x,y,c,c2,mot){x.fillStyle=c;x.textAlign='center';x.textBaseline='alphabetic';x.font=SER.replace('{s}',25);x.fillText('Moteur !',L/2,y);x.fillStyle=c2||c;x.font=JO5.replace('{s}',15.5);x.fillText(mot||'cadreum.fr/jeux',L/2,y+21)}
var K={L:L,H:H,T:T,rr:rr,image:image,txt:txt,grain:grain,couvre:couvre,pied:pied,SER:SER,JOST:JOST,JO5:JO5,JO6:JO6,CREME:CREME};

/* ——— l'affiche simple : une couleur, un grand résultat, les manches, trois chiffres ——— */
var TON={'La frise':['#2f7560','#0e2c2e','#ffd58c','#bfe3d2'],'Qui a filmé ça ?':['#93345f','#2f1130','#ffd08a','#f4c0d6'],'L’intrus':['#a9443a','#3d121c','#ffd58c','#f5c3b2'],'Plus ou moins':['#8d6424','#33200f','#ffe0a0','#ecd3a4'],'À ras bord':['#b8672f','#491d17','#ffe2a8','#f7d0ac']};
function simple(x,o){var C=TON[o.title]||['#34506e','#121a30','#ffd58c','#c3d4e8'],g=x.createRadialGradient(L/2,H*.32,20,L/2,H*.32,H*.78);g.addColorStop(0,C[0]);g.addColorStop(1,C[1]);x.fillStyle=g;x.fillRect(0,0,L,H);
 var y=txt(x,T(o.title),L/2,o.films?56:82,L-48,{max:o.films?58:62}).b+4;y=txt(x,T(o.rank||''),L/2,y,L-60,{max:32,n:2,c:C[2]}).b;
 if(o.films)y=films(x,o,y+18,C);
 else{y=txt(x,o.big,L/2,y+22,L-60,{max:150,lh:1}).b+2;
  var G=(o.grid||[]).slice(-20),n=G.length,w=Math.min(22,(L-88)/n-5);if(n>1){var X=(L-n*(w+5)+5)/2;G.forEach(function(v,i){rr(x,X+i*(w+5),y,w,7,3.5);x.fillStyle=v==='g'||v==='s'?C[2]:v==='h'?C[3]:'rgba(255,241,216,.22)';x.fill()});y+=46}
  (o.stats||[]).forEach(function(s,i){var Y=y+18+i*37;txt(x,T(String(s[1])),L/2-10,Y,150,{p:JOST,max:17,c:C[3],al:'right',mil:1});txt(x,String(s[0]),L/2+10,Y,150,{max:26,al:'left',mil:1})})}
 pied(x,H-64,CREME,C[3]);grain(x,.09)}
/* La frise : les années dans l'ordre, un film par ligne. La frise du jour garde ses titres pour elle */
function films(x,o,y,C){[].concat(o.sub||[]).forEach(function(s,i){y=txt(x,s,L/2,y+(i?4:-7),L-50,{p:JOST,max:16.5,c:C[3]}).b});y+=10;var F=o.films,h=H-108-y,e=Math.min(37,h/Math.max(F.length,6)),k=(h-e*F.length)*.4;
 if(o.grid){var n=o.grid.length,w=Math.min(20,(L-88)/n-5),X=(L-n*(w+5)+5)/2;for(var i=0;i<n;i++){rr(x,X+i*(w+5),y-2,w,6,3);x.fillStyle=o.grid[i]==='r'?'rgba(255,241,216,.22)':C[2];x.fill()}y+=14;k=0;e=Math.min(e,(H-108-y)/Math.max(F.length,6))}
 F.forEach(function(f,i){var Y=y+k+e*(i+.5);txt(x,f[0],122,Y,100,{max:e*.74,al:'right',mil:1,c:C[2]});if(f[1])txt(x,f[1],138,Y,L-160,{max:e*.62,al:'left',mil:1,h:e*.98,n:2,lh:.98});else{x.fillStyle='rgba(255,241,216,.2)';rr(x,138,Y-3,96+(i*37)%70,6,3);x.fill()}});return y}

function toile(o){var c=d.createElement('canvas');c.width=1080;c.height=1920;var x=c.getContext('2d');x.imageSmoothingQuality='high';x.setTransform(E,0,0,E,0,0);
 return polices(o).then(function(){return o.peint?o.peint(x,K):simple(x,o)}).catch(function(e){if(!o.peint)throw e;x.setTransform(E,0,0,E,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';simple(x,o)}).then(function(){return c})}
function polices(o){if(!(d.fonts&&d.fonts.load))return Promise.resolve();return Promise.all([["400 40px 'Instrument Serif'",'Aéčő'],['400 17px Jost','Aéčő'],['500 17px Jost','Aéčő'],['600 17px Jost','Aéčő']].concat(o.polices||[]).map(function(f){return d.fonts.load(f[0],f[1])})).catch(function(){})}

/* fenêtre d'aperçu, puis partage */
var css='.psh{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.9);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:calc(env(safe-area-inset-top) + 14px) 18px calc(env(safe-area-inset-bottom) + 18px);animation:pshin .25s ease}'
 +'@keyframes pshin{from{opacity:0}}.psh[hidden],.psh [hidden]{display:none!important}'
 +'.psh .pim{flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center}'
 +'.psh img{max-width:100%;max-height:100%;border-radius:16px;box-shadow:0 24px 60px -20px rgba(0,0,0,.9);background:#111}'
 +'.psh p{color:#b3b3b8;font:500 14px Archivo,sans-serif;margin:0}'
 +'.psh .pb{display:flex;gap:10px;width:100%;max-width:420px}'
 +'.psh .pb button{flex:1;height:56px;border-radius:16px;display:flex;align-items:center;justify-content:center;gap:9px;font:400 21px/1 Anton,Impact,sans-serif;text-transform:uppercase;border:0;cursor:pointer}'
 +'.psh .pgo{background:var(--psac,#c8ff2e);color:#0a0a0a}.psh .px{background:#1c1c20;color:#fff;box-shadow:inset 0 0 0 1.5px #2c2c31;flex:0 0 56px!important;font-family:Archivo,sans-serif!important;font-size:20px!important}'
 +'.psh .pgo svg{width:20px;height:20px}';
var box=null,cur=null;
function ui(){if(box)return box;var st=d.createElement('style');st.textContent=css;d.head.appendChild(st);
 box=d.createElement('div');box.className='psh';box.hidden=true;box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','Image de ta partie');
 box.innerHTML=''
  +'<p class="pst">Préparation de l’image…</p><div class="pim"><img alt="Image de ta partie"></div>'
  +'<div class="pb"><button type="button" class="px" aria-label="Fermer">✕</button><button type="button" class="pgo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg><span>Partager</span></button></div>';
 d.body.appendChild(box);box.querySelector('.px').onclick=close;box.addEventListener('click',function(e){if(e.target===box)close()});
 box.querySelector('.pgo').onclick=function(){if(cur)send()};
 return box}
function close(){if(box)box.hidden=true}
function canShareFiles(){try{return!!(navigator.share&&navigator.canShare&&navigator.canShare({files:[new File([new Blob(['x'])],'x.png',{type:'image/png'})]}))}catch(e){return false}}
function blobOf(cv){return new Promise(function(ok){cv.toBlob(function(b){ok(b)},'image/png')})}
function prep(){var it=cur.it;if(it.p)return it.p;it.p=toile(cur.o).then(blobOf).then(function(b){if(!b)throw new Error('img');it.b=b;it.u=URL.createObjectURL(b);return it});return it.p}
function show(){var b=box,me=cur,img=b.querySelector('img'),stx=b.querySelector('.pst');stx.textContent='Préparation de l’image…';stx.hidden=false;
 prep().then(function(it){if(cur!==me)return;img.src=it.u;stx.hidden=true;b.querySelector('.pgo span').textContent=canShareFiles()?'Partager':'Enregistrer'},function(){stx.textContent='Impossible de créer l’image sur cet appareil.'})}
function send(){prep().then(function(it){var name=(cur.o.file||'moteur')+'.png';
 if(canShareFiles()){var file=new File([it.b],name,{type:'image/png'});navigator.share({files:[file],text:cur.o.text||''}).catch(function(){})}
 else{var a=d.createElement('a');a.href=it.u;a.download=name;d.body.appendChild(a);a.click();a.remove()}})}
window.PCShot={
 isOpen:function(){return!!box&&!box.hidden},close:close,toile:toile,
 open:function(o){var b=ui();b.style.setProperty('--psac',o.ac||'#c8ff2e');b.hidden=false;b.querySelector('img').removeAttribute('src');
  if(cur&&cur.it.u)URL.revokeObjectURL(cur.it.u);cur={o:o,it:{}};show()}};
})();
