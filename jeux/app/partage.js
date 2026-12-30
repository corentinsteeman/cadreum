/* Moteur ! : image de fin de partie à partager, pour chaque jeu (même esprit que celle de La frise) */
(function(){
var d=document,W=1080,H=1350;
function rr(x,X,Y,w,h,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()}
function fit(x,t,maxW){t=String(t);if(x.measureText(t).width<=maxW)return t;while(t.length>1&&x.measureText(t+'…').width>maxW)t=t.slice(0,-1);return t+'…'}
function lines(x,t,maxW,max){var w=String(t).split(/\s+/),out=[],l='';w.forEach(function(m){var tt=l?l+' '+m:m;if(x.measureText(tt).width<=maxW||!l)l=tt;else{out.push(l);l=m}});if(l)out.push(l);
 if(out.length>max){out=out.slice(0,max);out[max-1]=fit(x,out[max-1]+' …',maxW)}return out.map(function(s){return fit(x,s,maxW)})}
function rgba(hex,a){var h=hex.replace('#','');if(h.length===3)h=h.replace(/./g,'$&$&');var n=parseInt(h,16);return 'rgba('+(n>>16&255)+','+(n>>8&255)+','+(n&255)+','+a+')'}
function star(x,cx,cy,R,fill){x.beginPath();for(var i=0;i<10;i++){var r=i%2?R*.45:R,a=-Math.PI/2+i*Math.PI/5;x.lineTo(cx+r*Math.cos(a),cy+r*Math.sin(a))}x.closePath();x.fillStyle=fill;x.fill()}
var GC={g:'#3ccf6e',h:'#ffd23f',b:'#ff4d5e',r:'#ff4d5e',s:'#c8ff2e'};

function draw(o){
 var c=d.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d'),ac=o.ac||'#c8ff2e';
 x.fillStyle='#0a0a0a';x.fillRect(0,0,W,H);
 var g=x.createRadialGradient(W,0,0,W,0,1000);g.addColorStop(0,rgba(ac,.32));g.addColorStop(1,rgba(ac,0));x.fillStyle=g;x.fillRect(0,0,W,H);
 var g2=x.createRadialGradient(0,H,0,0,H,700);g2.addColorStop(0,rgba(ac,.10));g2.addColorStop(1,rgba(ac,0));x.fillStyle=g2;x.fillRect(0,0,W,H);
 x.textBaseline='alphabetic';
 /* en-tête : logo cadreum et niveau */
 x.textAlign='left';x.fillStyle='#fff';x.font='400 50px Anton, Impact, sans-serif';x.fillText('CADRE',72,112);var cw=x.measureText('CADRE').width;x.fillStyle='#0000ff';x.fillText('UM',72+cw,112);
 x.textAlign='right';x.fillStyle='#9e9e9e';x.font='700 24px Archivo, sans-serif';x.fillText(fit(x,(o.kicker||'Moteur !').toUpperCase(),620),W-72,104);
 /* titre du jeu, un mot en couleur */
 x.textAlign='left';var words=o.title.toUpperCase().split(' '),hi=o.hi==null?(words.length>1?words.length-1:-1):o.hi,fs=130;x.font='400 '+fs+'px Anton, Impact, sans-serif';
 while(x.measureText(words.join(' ')).width>W-144&&fs>70){fs-=6;x.font='400 '+fs+'px Anton, Impact, sans-serif'}
 var tx=72;words.forEach(function(w,i){x.fillStyle=i===hi?ac:'#fff';x.fillText(w,tx,262);tx+=x.measureText(w+' ').width});
 /* résultat */
 var y=476;
 if(o.stars!=null){for(var s=0;s<3;s++)star(x,140+s*150,y-62,66,s<o.stars?ac:'#2a2a2e')}
 else{x.fillStyle=ac;x.font='400 176px Anton, Impact, sans-serif';x.fillText(fit(x,o.big,W-144),68,y)}
 x.fillStyle='#fff';x.font='400 58px Anton, Impact, sans-serif';x.fillText(fit(x,(o.rank||'').toUpperCase(),W-144),72,y+80);
 var yy=y+80;
 if(o.sub){x.fillStyle='#d6d6d6';x.font='italic 400 36px Newsreader, Georgia, serif';lines(x,o.sub,W-144,2).forEach(function(t,k){x.fillText(t,72,y+132+k*42);yy=y+132+k*42})}
 /* zone propre à chaque jeu */
 var top=Math.max(yy+48,680),bot=1112;
 if(o.chain)chain(x,o.chain,top,bot,ac);
 else if(o.rows)rows(x,o.rows,top,bot,ac);
 else tiles(x,o,top,bot,ac);
 /* pied */
 x.textAlign='left';x.fillStyle='#e4e4e4';x.font='italic 400 40px Newsreader, Georgia, serif';x.fillText(o.cta||'Fais mieux que moi sur Moteur !',72,1170);
 x.font='700 34px Archivo, sans-serif';var u='cadreum.fr/jeux',uw=x.measureText(u).width+56;rr(x,72,1206,uw,70,35);x.fillStyle=ac;x.fill();x.fillStyle='#0a0a0a';x.fillText(u,100,1253);
 x.textAlign='right';x.fillStyle='#666';x.font='700 22px Archivo, sans-serif';x.fillText('@cs.cadreum',W-72,1253);
 return c}

/* trois chiffres et la grille des manches */
function tiles(x,o,top,bot,ac){var st=(o.stats||[]).slice(0,3),n=st.length,G0=(o.grid||[]).slice(-20),bh=(n?206:0)+(G0.length>1?(G0.length>12?64:80):0);top+=Math.max(0,((bot-top)-bh)/2-20);
 if(n){var gap=24,tw=(W-144-gap*(n-1))/n,th=160;
  st.forEach(function(s,i){var X=72+i*(tw+gap);rr(x,X,top,tw,th,26);x.fillStyle='#151518';x.fill();x.lineWidth=2;x.strokeStyle='#26262a';x.stroke();
   x.textAlign='center';x.fillStyle='#fff';x.font='400 66px Anton, Impact, sans-serif';x.fillText(fit(x,String(s[0]),tw-30),X+tw/2,top+86);
   x.fillStyle='#8d8d92';x.font='700 21px Archivo, sans-serif';x.fillText(fit(x,String(s[1]).toUpperCase(),tw-26),X+tw/2,top+128)});top+=th+46}
 var G=(o.grid||[]).slice(-20);if(G.length>1){var gs=G.length>12?40:56,gg=G.length>12?10:14,gw=G.length*gs+(G.length-1)*gg;if(gw>W-144){gs=Math.floor((W-144-(G.length-1)*8)/G.length);gg=8;gw=G.length*gs+(G.length-1)*gg}
  var gx=(W-gw)/2;x.textAlign='center';x.fillStyle='#666';x.font='700 19px Archivo, sans-serif';x.fillText('TA PARTIE, MANCHE PAR MANCHE',W/2,top);
  G.forEach(function(v,q){rr(x,gx+q*(gs+gg),top+24,gs,gs,gs/5);x.fillStyle=GC[v]||'#444';x.fill()})}}

/* Le fil rouge : de punaise en punaise, d'un acteur à l'autre */
function chain(x,ch,top,bot,ac){var n=ch.length,step=Math.min(66,(bot-top)/Math.max(1,n-1)),y0=top+Math.max(0,((bot-top)-step*(n-1))/2)-10,fsA=step<50?30:38,fsF=step<50?24:29,P=[],k,t,X=112;
 for(k=0;k<=(n-1)*20;k++){t=k/20;P.push([X+Math.sin(t*Math.PI/2)*(step<50?6:10),y0+t*step])}
 function fil(){x.beginPath();P.forEach(function(p,i){i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])});x.stroke()}
 x.save();x.lineCap='round';x.lineJoin='round';x.strokeStyle='#6e080d';x.lineWidth=12;fil();x.strokeStyle='#cb1c24';x.lineWidth=8;fil();x.strokeStyle='rgba(255,160,150,.75)';x.lineWidth=2;x.beginPath();
 for(k=4;k<(n-1)*step;k+=7){t=k/step;var q=X+Math.sin(t*Math.PI/2)*(step<50?6:10);x.moveTo(q-3.4,y0+k+2.6);x.lineTo(q+3.4,y0+k-2.6)}x.stroke();x.restore();
 ch.forEach(function(it,i){var y=y0+i*step;x.textAlign='left';
  if(it.a!=null){var end=i===0||i===n-1,r=end?23:17,g=x.createRadialGradient(X-r*.35,y-r*.4,r*.1,X,y,r);g.addColorStop(0,'#ffc4bd');g.addColorStop(.28,'#f0444b');g.addColorStop(1,'#8a0d14');x.beginPath();x.arc(X,y,r,0,7);x.fillStyle=g;x.fill();
   x.fillStyle=i===n-1?ac:'#fff';x.font='400 '+fsA+'px Anton, Impact, sans-serif';x.fillText(fit(x,it.a.toUpperCase(),W-260),172,y+fsA*.36)}
  else if(it.q){x.fillStyle='#77777e';x.font='italic 400 '+fsF+'px Newsreader, Georgia, serif';x.fillText(it.q,172,y+fsF*.33)}
  else{x.save();x.translate(X+(step<50?2:4),y);x.rotate((i%4===1?-1:1)*.05);x.fillStyle='#e6dcc4';x.fillRect(-37,-15,74,30);x.fillStyle='#9a141b';x.textAlign='center';x.font='700 22px "Courier Prime", monospace';x.fillText(String(it.y||''),0,7);x.restore();
   x.fillStyle='#efe6d2';x.font='italic 500 '+fsF+'px Newsreader, Georgia, serif';x.fillText(fit(x,it.f,W-250),172,y+fsF*.33)}})}

/* Passeport : une ligne par cinéaste */
function rows(x,R,top,bot,ac){R=R.slice(0,10);var step=Math.min(46,(bot-top)/R.length);
 R.forEach(function(r,i){var y=top+i*step+step*.62;x.beginPath();x.arc(88,y-9,9,0,7);x.fillStyle=GC[r.g]||'#444';x.fill();
  x.textAlign='left';x.fillStyle='#fff';x.font='600 29px Archivo, sans-serif';x.fillText(fit(x,r.n,500),118,y);
  x.textAlign='right';x.fillStyle=r.g==='g'?'#e4e4e4':'#8d8d92';x.font='400 29px Anton, Impact, sans-serif';x.fillText(fit(x,(r.r||'').toUpperCase(),380),W-72,y)})}

/* format story (1080 × 1920) : la publication posée au centre, marges sûres pour l'interface d'Instagram */
function story(post,ac){var c=d.createElement('canvas');c.width=1080;c.height=1920;var x=c.getContext('2d');ac=ac||'#c8ff2e';
 x.fillStyle='#0a0a0a';x.fillRect(0,0,1080,1920);
 var g=x.createRadialGradient(540,0,0,540,0,1100);g.addColorStop(0,rgba(ac,.38));g.addColorStop(1,rgba(ac,0));x.fillStyle=g;x.fillRect(0,0,1080,1920);
 var g2=x.createRadialGradient(540,1920,0,540,1920,900);g2.addColorStop(0,rgba(ac,.18));g2.addColorStop(1,rgba(ac,0));x.fillStyle=g2;x.fillRect(0,0,1080,1920);
 x.textAlign='center';x.textBaseline='alphabetic';x.fillStyle='#fff';x.font='400 74px Anton, Impact, sans-serif';x.fillText('À TOI DE JOUER',540,268);
 var W2=972,H2=Math.round(post.height*W2/post.width),X=54,Y=Math.round((1920-H2)/2)+30;
 x.save();x.shadowColor=rgba(ac,.45);x.shadowBlur=90;x.shadowOffsetY=20;rr(x,X,Y,W2,H2,44);x.fillStyle='#0a0a0a';x.fill();x.restore();
 x.save();rr(x,X,Y,W2,H2,44);x.clip();x.drawImage(post,X,Y,W2,H2);x.restore();
 x.save();rr(x,X,Y,W2,H2,44);x.lineWidth=3;x.strokeStyle=rgba(ac,.55);x.stroke();x.restore();
 x.fillStyle='#8d8d92';x.font='700 30px Archivo, sans-serif';x.fillText('Moteur ! · l’appli de jeux de cadreum',540,Y+H2+90);
 return c}

/* fenêtre d'aperçu : choix publication / story, puis partage */
var css='.psh{position:fixed;inset:0;z-index:2000;background:rgba(0,0,0,.9);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:calc(env(safe-area-inset-top) + 14px) 18px calc(env(safe-area-inset-bottom) + 18px);animation:pshin .25s ease}'
 +'@keyframes pshin{from{opacity:0}}.psh[hidden],.psh [hidden]{display:none!important}'
 +'.psh .pim{flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center}'
 +'.psh img{max-width:100%;max-height:100%;border-radius:16px;box-shadow:0 24px 60px -20px rgba(0,0,0,.9);background:#111}'
 +'.psh p{color:#b3b3b8;font:500 14px Archivo,sans-serif;margin:0}'
 +'.psh .pfm{display:flex;gap:4px;padding:4px;border-radius:999px;background:#17171a;box-shadow:inset 0 0 0 1.5px #2a2a2e}'
 +'.psh .pfm button{height:40px;padding:0 18px;border-radius:999px;border:0;background:none;color:#a9a9af;font:700 14px Archivo,sans-serif;display:flex;align-items:center;gap:7px;cursor:pointer}'
 +'.psh .pfm button svg{width:16px;height:16px}.psh .pfm button[aria-pressed="true"]{background:var(--psac,#c8ff2e);color:#0a0a0a}'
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
 box.querySelector('.pgo').onclick=function(){if(cur)send(cur.f)};
 return box}
function close(){if(box)box.hidden=true}
function canShareFiles(){try{return!!(navigator.share&&navigator.canShare&&navigator.canShare({files:[new File([new Blob(['x'])],'x.png',{type:'image/png'})]}))}catch(e){return false}}
function blobOf(cv){return new Promise(function(ok){cv.toBlob(function(b){ok(b)},'image/png')})}
function prep(f){var it=cur.items[f];if(it.p)return it.p;it.p=(f==='post'?Promise.resolve(cur.cv):Promise.resolve(story(cur.cv,cur.o.ac))).then(blobOf).then(function(b){if(!b)throw new Error('img');it.b=b;it.u=URL.createObjectURL(b);return it});return it.p}
function show(f){cur.f=f;var b=box;
 var img=b.querySelector('img'),stx=b.querySelector('.pst');stx.textContent='Préparation de l’image…';stx.hidden=false;
 prep(f).then(function(it){if(cur.f!==f)return;img.src=it.u;stx.hidden=true;
  b.querySelector('.pgo span').textContent=canShareFiles()?'Partager':'Enregistrer'},function(){stx.textContent='Impossible de créer l’image sur cet appareil.'})}
function send(f){prep(f).then(function(it){var name=(cur.o.file||'moteur')+'.png';
 if(canShareFiles()){var file=new File([it.b],name,{type:'image/png'});navigator.share({files:[file],text:cur.o.text||''}).catch(function(){})}
 else{var a=d.createElement('a');a.href=it.u;a.download=name;d.body.appendChild(a);a.click();a.remove()}})}
function fonts(){if(!(d.fonts&&d.fonts.load))return Promise.resolve();return Promise.all(['400 60px Anton','700 24px Archivo','600 24px Archivo','italic 400 36px Newsreader','italic 500 28px Newsreader'].map(function(f){return d.fonts.load(f)})).catch(function(){})}
window.PCShot={
 isOpen:function(){return!!box&&!box.hidden},close:close,draw:draw,story:story,
 open:function(o){var b=ui();b.style.setProperty('--psac',o.ac||'#c8ff2e');b.hidden=false;b.querySelector('img').removeAttribute('src');
  if(cur){['post','story'].forEach(function(f){if(cur.items[f].u)URL.revokeObjectURL(cur.items[f].u)})}
  var me=cur={o:o,f:'story',cv:null,items:{post:{},story:{}}};
  fonts().then(function(){if(cur!==me)return;me.cv=o.canvas?(typeof o.canvas==='function'?o.canvas():o.canvas):draw(o);show('story')})}};
})();
