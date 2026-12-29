/* Fabrique des cartes « carton-titre » : tout est composé avec des lettres. Aucune image. Marche dans le navigateur et dans Node. */
(function(racine){
'use strict';
let M=null;                                   // mesures des lettres, voir metriques.py
const P={                                     // police → [famille, graisse, style]
 ultra:['Ultra',400],grenze:['Grenze Gotisch',800],michroma:['Michroma',400],unbounded:['Unbounded',800],titan:['Titan One',400],lilita:['Lilita One',400],
 caprasimo:['Caprasimo',400],shrikhand:['Shrikhand',400],limelight:['Limelight',400],yesteryear:['Yesteryear',400],oleo:['Oleo Script',700],sansita:['Sansita Swashed',800],playball:['Playball',400],
 sixcaps:['Six Caps',400],league:['League Gothic',400],bigshoulders:['Big Shoulders Display',900],squada:['Squada One',400],russo:['Russo One',400],passion:['Passion One',900],bangers:['Bangers',400],
 stencil:['Saira Stencil One',400],cinzel:['Cinzel',900],cinzeldeco:['Cinzel Decorative',900],metamorphous:['Metamorphous',400],berkshire:['Berkshire Swash',400],
 abril:['Abril Fatface',400],playfair:['Playfair Display',900],gloock:['Gloock',400],young:['Young Serif',400],bodoni:['Bodoni Moda',800],dmserif:['DM Serif Display',400],instrument:['Instrument Serif',400],fraunces:['Fraunces',900],
 syne:['Syne',800],archivoblack:['Archivo Black',400],jost:['Jost',800],josefin:['Josefin Sans',700],courier:['Courier Prime',700],fell:['IM Fell Double Pica SC',400],
 anton:['Anton',400],archivo:['Archivo',600],archivo8:['Archivo',800],narrow:['Archivo Narrow',600],news:['Newsreader',400,'italic'],barlow:['Barlow Condensed',600]};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const r1=x=>Math.round(x*10)/10,r2=x=>Math.round(x*100)/100;
/* si la police n'arrive pas : une police étroite ou simple du système */
const SECOURS={sixcaps:'Impact',league:'Impact',anton:'Impact',bigshoulders:'Impact'};
const css=p=>`font-family="${P[p][0]},${SECOURS[p]||'Arial'},sans-serif" font-weight="${P[p][1]}"${P[p][2]?' font-style="'+P[p][2]+'"':''}`;
/* mesure d'une ligne, en cadratins */
function mes(p,s,ls){const g=M[p].g;let w=0,h=0,b=0,l=null,r=0;ls=ls||0;for(const c of s){const a=g[c]||g[c.normalize('NFD')[0]]||g['n'];if(l===null)l=a[3];r=w+a[4];w+=a[0]+ls*1000;if(a[2]>h)h=a[2];if(a[1]<b)b=a[1]}
 return {w:(r-l)/1000,l:(l||0)/1000,h:h/1000,b:-b/1000,av:(w-ls*1000)/1000}}
const PETITS=new Set('le la les l un une des de du d et à au aux en dans sur sous par pour ou où que qui est ce ma mon mes ton ta tes sa son ses the a of and in on il elle ne pas se y to for with el los del una con por que'.split(' '));
const petit=s=>s.toLowerCase().replace(/[’']/g,' ').split(/\s+/).every(m=>PETITS.has(m.replace(/[^\p{L}]/gu,'')));
/* syllabes approchées, pour couper un mot trop long */
function coupes(m){const v=/[aeiouyàâäéèêëîïôöùûüœæ]/i,R=[];for(let i=2;i<m.length-2;i++){const a=m[i-1],b=m[i],c=m[i+1];if(!v.test(b)&&/\p{L}/u.test(b)&&v.test(c)&&!(/[cpst]/i.test(a)&&/h/i.test(b))&&!(/[bcdfgptv]/i.test(a)&&/[rl]/i.test(b)&&!v.test(a)))R.push(i)}return R}
function mots(t){return t.replace(/\s+([!?:;»])/g,'\u00a0$1').replace(/«\s+/g,'«\u00a0').split(/[ ]+/).filter(Boolean)}
function partitions(n,max){const R=[];const N=1<<(n-1);for(let k=0;k<N;k++){let c=0;for(let x=k;x;x&=x-1)c++;if(c+1<=max)R.push(k)}return R}
/* titre empilé : chaque ligne prend toute la largeur */
function pile(t,p,W,H,o){o=o||{};const U=o.haut?s=>s.toLocaleUpperCase('fr'):s=>s;let L=mots(U(t));
 while(L.length>9){let k=0,b=1e9;for(let i=0;i<L.length-1;i++){const z=L[i].length+L[i+1].length+(petit(L[i])?-3:0);if(z<b){b=z;k=i}}L.splice(k,2,L[k]+' '+L[k+1])}
 const n=L.length,seuil=o.max||150,gap=o.gap||.09;let best=null;const V=partitions(n,o.lignes||6);const essai=[];
 for(const k of V){const l=[];let c=L[0];for(let i=1;i<n;i++){if(k>>(i-1)&1){l.push(c);c=L[i]}else c+=' '+L[i]}l.push(c);essai.push(l)}
 if(o.coupe&&n<=2)for(let i=0;i<n;i++)if(L[i].length>=(o.coupe===true?9:o.coupe))for(const q of coupes(L[i])){const l=L.slice();l.splice(i,1,L[i].slice(0,q),L[i].slice(q));l.casse=1;essai.push(l)}
 for(const l of essai){const m=l.map(x=>mes(p,x,o.ls));const pt=l.map(petit);let s=m.map(a=>Math.min(seuil,W/a.w));
  const gros=Math.max(...s.filter((_,i)=>!pt[i]),0)||Math.max(...s);s=s.map((x,i)=>pt[i]?Math.min(x,gros*.46,34):x);
  if(o.egal){const z=Math.min(...s.filter((_,i)=>!pt[i]));s=s.map((x,i)=>pt[i]?Math.min(x,z*.6):Math.min(x,z*o.egal))}
  const g=i=>Math.max(3,Math.min(s[i],s[i+1])*gap);let h=0;l.forEach((_,i)=>{h+=(m[i].h+m[i].b)*s[i]+(i<l.length-1?g(i):0)});
  const q=Math.min(1,H/h);let aire=0;l.forEach((_,i)=>{aire+=m[i].w*s[i]*q*(m[i].h+m[i].b)*s[i]*q});
  let note=aire/(W*H);const lt=s.map((x,i)=>x*q);const mn=Math.min(...lt.filter((_,i)=>!pt[i]));note-=(mn<17?.35:mn<24?.1:0);
  l.forEach((x,i)=>{if(!pt[i]&&i<l.length-1&&PETITS.has((x.split(' ').pop()||'').toLowerCase().replace(/[^\p{L}]/gu,'')))note-=.12});if(l.casse)note-=.07;{const v=lt.filter((_,i)=>!pt[i]);if(v.length>1){const q2=Math.max(...v)/Math.min(...v);if(q2>2.1)note-=Math.min(.3,(q2-2.1)*.16)}}note-=Math.max(0,l.length-4)*.03;
  if(!best||note>best.note)best={note,l,m,s:lt,h:h*q,g:i=>g(i)*q}}
 return best}
/* titre composé d'un seul corps, centré ou à gauche */
function uni(t,p,W,H,o){o=o||{};const U=o.haut?s=>s.toLocaleUpperCase('fr'):s=>s;const L=mots(U(t));while(L.length>10){L.splice(0,2,L[0]+' '+L[1])}const n=L.length;let best=null;const lh=o.lh||1.02;
 for(const k of partitions(n,o.lignes||6)){const l=[];let c=L[0];for(let i=1;i<n;i++){if(k>>(i-1)&1){l.push(c);c=L[i]}else c+=' '+L[i]}l.push(c);const m=l.map(x=>mes(p,x,o.ls));const w=Math.max(...m.map(a=>a.w));let s=Math.min(o.max||90,W/w);const h=m[0].h+m[m.length-1].b+(l.length-1)*lh;s=Math.min(s,H/h);
  let note=s-l.length*1.2;l.forEach((x,i)=>{if(i<l.length-1&&PETITS.has((x.split(' ').pop()||'').toLowerCase().replace(/[^\p{L}]/gu,'')))note-=s*.2;if(petit(x))note-=s*.25});const mm=Math.min(...m.map(a=>a.w))/w;note+=mm*s*.12;
  if(!best||note>best.note)best={note,l,m,s:l.map(()=>s),h:h*s,lh:lh*s}}
 return best}
const C={M:m=>{M=m},P,mes,pile,uni,esc,css,r1,r2,petit,mots};
racine.CARTE=C;if(typeof module!=='undefined')module.exports=C;
})(typeof window!=='undefined'?window:globalThis);
