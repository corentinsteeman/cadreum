/* Moteur ! : outils communs des jeux express */
(function(){
var J=window.J={};
var $=J.$=function(i){return document.getElementById(i)};
J.R=function(){return window.PC&&PC.rnd?PC.rnd():Math.random()};
J.sh=function(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(J.R()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a};
J.pick=function(a){var r=(a===J.GOOD||a===J.BAD)?Math.random():J.R();return a[Math.floor(r*a.length)]};
J.esc=function(t){var d=document.createElement('div');d.textContent=t;return d.innerHTML};
J.get=function(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
J.set=function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
/* son */
var AC=null;function on(){return localStorage.getItem('cadreum-frise-son')!=='0'}
J.tone=function(f,d,type,v,f2,dl){if(!on())return;try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();var t=AC.currentTime+(dl||0),o=AC.createOscillator(),g=AC.createGain();o.type=type||'triangle';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v||.16,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.02)}catch(e){}};
J.good=function(n){var b=523*(1+Math.min(n||0,6)*.06);J.tone(b,.12);J.tone(b*1.26,.12,0,.15,0,.08);J.tone(b*1.5,.22,0,.15,0,.16);if(navigator.vibrate)navigator.vibrate(25)};
J.bad=function(){J.tone(220,.28,'sawtooth',.08,110);if(navigator.vibrate)navigator.vibrate([60,40,60])};
J.tick=function(){J.tone(1320,.03,'square',.03)};
J.fanfare=function(){J.tone(523,.15);J.tone(659,.15,0,.15,0,.12);J.tone(784,.3,0,.15,0,.24)};
/* effets */
J.stamp=function(txt,sub,ok){var v=$('gverdict');v.innerHTML=txt+(sub?'<small>'+sub+'</small>':'');v.className='verdict '+(ok?'good':'bad');void v.offsetWidth;v.classList.add('on')};
J.confetti=function(n){var C=J.CONF||['#c8ff2e','#2b4bff','#ff4d5e','#fff','#ffd23f'];for(var i=0;i<n;i++){var e=document.createElement('i');e.className='conf';e.style.left=Math.random()*100+'vw';e.style.background=C[i%5];e.style.animationDuration=(1.2+Math.random()*1.4)+'s';e.style.animationDelay=Math.random()*.3+'s';document.body.appendChild(e);setTimeout(function(x){return function(){x.remove()}}(e),3200)}};
J.count=function(el,n){var a=+el.textContent||0,t=performance.now();el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump');(function f(){var k=Math.min(1,(performance.now()-t)/450);el.textContent=Math.round(a+(n-a)*k);if(k<1)requestAnimationFrame(f)})()};
J.fit=function(el,max,min){var f=max;el.style.fontSize=f+'px';while(el.scrollWidth>el.clientWidth+1&&f>min){f-=.5;el.style.fontSize=f+'px'}};
J.GOOD=['Dans la boîte !','Prise unique !','Coupez, c’est parfait !','Chef-d’œuvre !','Bien vu !'];J.BAD=['Faux raccord !','Hors champ !','Prise ratée !','Navet !'];
/* avance automatique, comme dans Qui a filmé ça ? */
var autoT=null;J.auto=function(ms,fn){var b=$('autob');$('auto').classList.add('on');$('skip').classList.add('on');b.style.transition='none';b.style.width='0';void b.offsetWidth;b.style.transition='width '+ms+'ms linear';b.style.width='100%';clearTimeout(autoT);J._next=fn;autoT=setTimeout(J.next,ms)};
J.next=function(){clearTimeout(autoT);var f=J._next;J._next=null;$('auto').classList.remove('on');$('skip').classList.remove('on');if(f)f()};
J.trophy=function(r){var lvl=r>=1?0:r>=.8?1:r>=.6?2:3,col=['#ffd23f','#c8ff2e','#8fa2ff','#8d8d92'][lvl];
 return '<defs><radialGradient id="tg"><stop offset="0" stop-color="'+col+'" stop-opacity=".45"/><stop offset="1" stop-color="'+col+'" stop-opacity="0"/></radialGradient></defs><circle cx="75" cy="62" r="62" fill="url(#tg)"/>'
 +'<g fill="'+col+'"><path d="M48 24h54v20c0 18-12 30-27 30S48 62 48 44z"/><path d="M48 30H34c0 16 8 24 18 24M102 30h14c0 16-8 24-18 24" fill="none" stroke="'+col+'" stroke-width="6"/><rect x="69" y="72" width="12" height="18"/><rect x="54" y="90" width="42" height="10" rx="3"/><rect x="48" y="102" width="54" height="12" rx="3"/></g><text x="75" y="56" text-anchor="middle" font-family="Anton,sans-serif" font-size="26" fill="#0a0a0a">'+(lvl+1)+'</text>'
 +'<g fill="#fff"><path d="M24 30l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M124 22l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></g>'};
/* écran de fin commun */
J.LVN={1:'Novice',2:'Intermédiaire',3:'Cinéphile'};
/* la note qui fait les points (PC.bareme, dans app.js) : ce que le hasard donne déjà ne compte pas */
J.note=function(x,hasard,max){return Math.max(0,Math.min(1,(x-hasard)/(max-hasard)))};
J.COURT=/\((court|doc\.|moyen métrage|téléfilm|série|short|medium|TV film|series|corto|mediometraje|telefilme|segment|segmento)[^)]*\)$/i;
J.end=function(o){window.PC_LAST={r:o.ratio||0,s:+o.score||0,win:(o.ratio||0)>0,note:o.note||0,lv:o.lv};window.PC_RES={score:+o.score||0,big:String(o.big),rank:o.rank,mode:o.mode};$('gplay').hidden=true;var e=$('gend');e.hidden=false;window.scrollTo(0,0);
 $('trophy').innerHTML=J.trophy(o.ratio);$('gmode').textContent=o.mode;$('grank').textContent=o.rank;$('gfin').textContent=o.big;
 var g=$('ggrid');g.style.setProperty('--n',o.grid.length);g.innerHTML=o.grid.map(function(x,i){return '<i class="'+x+'" style="animation-delay:'+(300+i*60)+'ms"></i>'}).join('');
 o.stats.forEach(function(s,i){$('st'+i).textContent=s[0];$('sl'+i).textContent=s[1]});
 var b=J.get(o.key)||{sc:0},gb=$('gbest');
 if(o.score>(b.sc||0)){J.set(o.key,Object.assign({sc:o.score},o.save||{}));gb.textContent='Nouveau record !';gb.className='rec';J.confetti(80);J.fanfare()}
 else{gb.textContent=b.sc?'Ton record : '+o.recTxt(b):'';gb.className=''}
 if(o.ratio>=1)J.confetti(120);
 $('gshare').onclick=function(){var t=o.share+'\n'+o.grid.map(function(x){return x==='g'?'🟩':x==='h'?'🟨':'🟥'}).join('')+'\ncadreum.fr/jeux';
  if(window.PCShot){var pr=o.mode.split(' · '),gh=document.querySelector('.ghero'),ac=gh?(gh.style.getPropertyValue('--ac')||getComputedStyle(gh).getPropertyValue('--ac')).trim():'';
   PCShot.open(Object.assign({title:pr[0],kicker:'Moteur ! · '+pr.slice(1).join(' · '),ac:ac||'#c8ff2e',big:o.big,rank:o.rank,grid:o.grid,stats:o.stats,text:t,
    file:'moteur-'+pr[0].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')},o.shot||{}));return}
  if(navigator.share)navigator.share({text:t}).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){$('gshare').textContent='Copié !'}).catch(function(){})}};
J.rank=function(r){return r>=1?'Palme d’or':r>=.8?'Grand Prix':r>=.6?'Sélection officielle':r>=.4?'Un certain regard':r>=.2?'Séance de minuit':'Sortie avant le générique'};
J.levels=function(id,cb){[].forEach.call(document.querySelectorAll('#'+id+' button'),function(b){b.addEventListener('click',function(){[].forEach.call(document.querySelectorAll('#'+id+' button'),function(x){x.setAttribute('aria-pressed',String(x===b))});cb(+b.getAttribute('data-l'))})})};
})();
