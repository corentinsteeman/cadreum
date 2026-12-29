/* La carte elle-même : 300 × 440, un ticket en deux morceaux. Haut : le carton-titre. Bas : le talon, couleurs inversées.
   Trois familles, sans hiérarchie à l'intérieur : un film a deux encres, un acteur est argenté, un cinéaste est doré. */
(function(racine){
'use strict';
const C=racine.CARTE||(typeof require!=='undefined'&&require('./carte.js'));const {P,mes,pile,uni,esc,css,r1,r2}=C;
/* mots imprimés sur les cartes ; langue(…) les remplace en anglais ou en espagnol, voir langue.js */
let L={un:'un film de',avec:'avec',mu:'musique',ph:'image',f1:'film',fn:'films',sav:'souvent avec',sch:'souvent chez',ses:'Ses collections',num:'N°',nl:'fr-FR',en:y=>'En '+y,de:(a,b)=>'De '+a+' à '+b,duree:m=>!m?'':m>=60?Math.floor(m/60)+' h '+String(m%60).padStart(2,'0'):m+' min',dos:'Carte de dos',verso:n=>'Verso de la carte '+n,film:'Film',
 serie:(g,d)=>g==='muet'?'Films muets':(SERIES[g]||'Drames')+(d<1930?' d’avant 1930':' des années '+d),genre:g=>(GENRES[g]||GENRES.drame).n,plur:{'Palme d’or':'Palmes d’or','Oscar':'Oscars','Lion d’or':'Lions d’or','Ours d’or':'Ours d’or','César':'César','Grand Prix':'Grands Prix','Magritte':'Magritte','Louis-Delluc':'Louis-Delluc','Léopard d’or':'Léopards d’or','Grand Prix du jury':'Grands Prix du jury'}};
/* époques : [fond, encre, seconde encre] ; sombre : fonds des cartes à dorure */
const EPOQUES=[
 {a:0,nom:'Le muet',t:[['#d8a13e','#20140a','#8a3b1c','V'],['#24406f','#f4e6c8','#e2a94a','S'],['#a8434c','#fdebd6','#2a0d12','V'],['#3f6b50','#f3ead0','#e6b566','V'],['#16120e','#eee2c6','#b98d4f','S'],['#e9dfc6','#2a1c10','#a8434c','C']],s:['#1a130c','#17263f','#3a1418']},
 {a:1930,nom:'L’argentique',t:[['#101013','#f2f0ea','#8d8f96','S'],['#dedcd6','#141417','#8b1e2b','C'],['#5e636b','#ffffff','#17181b','V'],['#33363c','#e4e5e8','#a9b0bb','S'],['#c4c6ca','#1a1b1f','#5b1a22','C'],['#7a1f2b','#f4ece4','#17181b','V']],s:['#0d0d10','#23252b','#2c1216']},
 {a:1950,nom:'Le Technicolor',t:[['#d3202b','#ffe7b0','#5d0a14','V'],['#0b8d90','#ffeacb','#053c44','V'],['#f3b40c','#8b0f22','#ffffff','C'],['#1d3191','#ffd54a','#e2354a','S'],['#f07f9d','#5a0d2c','#fff0d8','C'],['#0f5b36','#ffe38a','#e2354a','S']],s:['#5c0a16','#101c5c','#06343a']},
 {a:1960,nom:'La Nouvelle Vague',t:[['#f5f3ee','#1b3dc4','#e3342a','C'],['#1b3dc4','#ffffff','#ffd60a','S'],['#e3342a','#ffffff','#101014','V'],['#ffd60a','#111114','#e3342a','V'],['#ff93b5','#b9131f','#ffffff','C'],['#101014','#ffd60a','#e3342a','S']],s:['#0f1f6b','#5e0f14','#121216']},
 {a:1970,nom:'L’Eastmancolor',t:[['#d96c28','#331408','#ffd9a0','V'],['#623317','#f6c86f','#d96c28','S'],['#cda32a','#3a220a','#8d2b1c','V'],['#6a6d33','#f8eac5','#2c2d12','S'],['#8f2c1d','#f6d29f','#e38b2e','S'],['#e9cda6','#7d2c12','#cda32a','C']],s:['#30150a','#2b2c12','#4a130b']},
 {a:1980,nom:'Le néon',t:[['#1b1145','#ff5aa8','#43e3ff','S'],['#ff3f80','#1b1145','#ffe14f','V'],['#0c1c52','#47e4ff','#ff5aa8','S'],['#5b21b8','#ffe14f','#ff5aa8','V'],['#00a3a1','#ffffff','#1b1145','V'],['#ffd9ea','#5b21b8','#ff3f80','C'],['#14161f','#ff7b3b','#47e4ff','S']],s:['#150c38','#0a1540','#331040']},
 {a:1990,nom:'Le vidéoclub',t:[['#0f3f3b','#ecf3c9','#e5673f','S'],['#5c1021','#ffdcb4','#e5673f','S'],['#1c3558','#f3c47e','#ffffff','S'],['#357a43','#fff6cc','#123318','V'],['#c9543a','#fff3df','#3b1009','V'],['#2a2b30','#d9ff43','#ffffff','S'],['#ecdfc0','#1c3558','#c9543a','C'],['#e2b33c','#2a2b30','#ffffff','V']],s:['#0a2a27','#3a0912','#12223a']},
 {a:2000,nom:'Le numérique',t:[['#0d4f64','#ffb76f','#ffffff','S'],['#ff8b3d','#0a2c39','#ffffff','V'],['#7fabc1','#0d2230','#ffffff','C'],['#1d2935','#a2d7ea','#ff8b3d','S'],['#9aa756','#1b220d','#fdf6d8','V'],['#b54229','#ffe9cc','#2c0d06','V'],['#e6edf0','#0d4f64','#ff8b3d','C']],s:['#08313f','#141d26','#4a170c']},
 {a:2010,nom:'Le pastel',t:[['#f4b4c1','#6c1838','#ffffff','C'],['#a5d8cf','#0e4d4a','#ffffff','C'],['#ffdf86','#7b3c00','#e4577a','V'],['#cab6e6','#3b1d70','#ffffff','C'],['#ff9c74','#4c1129','#fff0dc','V'],['#1e2b5f','#ffb6ca','#a5d8cf','S'],['#4c1129','#ffb98f','#a5d8cf','S'],['#0e4d4a','#ffdf86','#f4b4c1','S']],s:['#3d1029','#141d47','#0b3431']},
 {a:2020,nom:'Aujourd’hui',t:[['#dba268','#371a07','#ffffff','C'],['#ff5da0','#fff7cd','#5a0d38','V'],['#2458dc','#ffe3ba','#ff8d6b','V'],['#ebe6dc','#b52519','#14362d','C'],['#14362d','#f3bc60','#ff8d6b','S'],['#f05b08','#ffffff','#40160a','V'],['#2b1230','#ff9fc4','#f3bc60','S']],s:['#0e2923','#122a70','#421306']}];
const HUMEUR={horreur:'S',policier:'SSV',sf:'S',comedie:'VVC',animation:'VVC',romance:'CCV',musical:'V',guerre:'S',western:'VS',histoire:'SV',fantastique:'S',aventure:'V',heros:'V',docu:'CCS',muet:'SVC',drame:'SVC',action:'VS',thriller:'S',espion:'SV'};
const teinte=(ep,g,h)=>{const q=HUMEUR[g]||'SVC',z=q[(h>>>3)%q.length],l=ep.t.filter(x=>x[3]===z);const L=l.length?l:ep.t;return L[(h>>>8)%L.length]};
const epoque=y=>{let e=EPOQUES[0];for(const x of EPOQUES)if(y>=x.a)e=x;return e};
/* genres : police(s), composition */
const GENRES={
 western:{n:'Western',s:()=>['ultra','pile',{haut:1,max:92}]},
 horreur:{n:'Horreur',s:()=>['grenze','uni',{max:104,lh:.84}]},
 sf:{n:'Science-fiction',s:()=>['michroma','grille',{haut:1}]},
 animation:{n:'Animation',s:y=>[y<2000?'lilita':'titan','pile',{max:92,egal:1.7}]},
 comedie:{n:'Comédie',s:()=>['caprasimo','pile',{max:88,egal:1.55}]},
 musical:{n:'Film musical',s:()=>['limelight','pile',{max:74,egal:1.5}]},
 romance:{n:'Romance',s:y=>[y<1975?'yesteryear':'sansita','uni',{max:82,lh:.9,penche:-6}]},
 policier:{n:'Policier',s:y=>[y<1960?'sixcaps':'league','pile',{haut:1,max:170,gap:.07}]},
 thriller:{n:'Thriller',s:()=>['bigshoulders','pile',{haut:1,max:150,gap:.07}]},
 espion:{n:'Espionnage',s:()=>['jost','pile',{haut:1,max:96,egal:1.5}]},
 action:{n:'Action',s:()=>['passion','pile',{haut:1,max:130,gap:.08}]},
 heros:{n:'Super-héros',s:()=>['bangers','pile',{haut:1,max:120,penche:-5}]},
 guerre:{n:'Guerre',s:()=>['stencil','pile',{haut:1,max:100}]},
 histoire:{n:'Histoire',s:()=>['cinzel','uni',{haut:1,max:60,lh:1.08,centre:1,ls:.03}]},
 fantastique:{n:'Fantastique',s:()=>['cinzeldeco','uni',{max:56,lh:1.05,centre:1}]},
 aventure:{n:'Aventure',s:()=>['berkshire','uni',{max:80,lh:.92,penche:-4}]},
 docu:{n:'Documentaire',s:()=>['courier','uni',{max:52,lh:.98}]},
 muet:{n:'Film muet',s:()=>['fell','uni',{max:62,lh:.98,centre:1}]},
 drame:{n:'Drame',s:y=>y<1950?['abril','uni',{max:80,lh:.92}]:y<1960?['playfair','uni',{max:78,lh:.92}]:y<1970?['syne','pile',{max:92,egal:1.6,gap:.12}]:y<1980?['young','uni',{max:74,lh:.94}]:y<1990?['gloock','uni',{max:80,lh:.92}]:y<2000?['archivoblack','pile',{max:92,egal:1.6}]:y<2010?['bodoni','uni',{max:76,lh:.94}]:y<2020?['josefin','uni',{haut:1,max:72,lh:.98}]:['instrument','uni',{max:92,lh:.86}]}};
const FAMILLES={f:{n:'Film',p:'Films',r:1},a:{n:'Acteur',p:'Acteurs',r:2},c:{n:'Cinéaste',p:'Cinéastes',r:3}};
const SERIES={western:'Westerns',horreur:'Films d’horreur',sf:'Science-fiction',animation:'Films d’animation',comedie:'Comédies',musical:'Films musicaux',romance:'Romances',policier:'Policiers',thriller:'Thrillers',espion:'Espionnage',action:'Films d’action',heros:'Super-héros',guerre:'Films de guerre',histoire:'Films historiques',fantastique:'Fantastique',aventure:'Aventures',docu:'Documentaires',drame:'Drames'};
const serie=(g,y)=>{const d=y<1930?1890:Math.floor(y/10)*10;return {k:g==='muet'?'muet':g+d,n:L.serie(g,d)}};
/* palmarès d'un cinéaste : les prix de ses films, comptés */
const palmares=l=>{const M=new Map();for(const x of l)if(x)M.set(x,(M.get(x)||0)+1);const K=Object.keys(L.plur);return [...M].sort((a,b)=>K.indexOf(a[0])-K.indexOf(b[0])).map(([x,n])=>n>1?n+' '+(L.plur[x]||x):x)};
/* titres courts d'une filmographie : sans leur sous-titre, sauf quand deux films porteraient alors le même nom */
const courts=l=>{const c=l.map(t=>t.split(/\s*:\s/)[0]),n=new Map();c.forEach(x=>n.set(x,(n.get(x)||0)+1));return l.map((t,i)=>n.get(c[i])>1&&t.length>c[i].length?t.slice(c[i].length).replace(/^\s*:\s*/,''):c[i])};
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0};
const duree=m=>L.duree(m);
let U=0,PRE='c';const prefixe=x=>{PRE=x;U=0};
const OR=['#7a4a06','#f7d774','#fff6cf','#d39a26','#f9e08c','#8a570c'],AG=['#7d8296','#e9e4f7','#ffffff','#a9b9dc','#f6d9ea','#8a86a8'];
const ORL=['#cf9730','#f7d774','#fff6cf','#dba636','#f9e08c','#c98f24'],AGL=['#c3c0da','#e9e4f7','#ffffff','#b4c2e2','#f6d9ea','#bdb9d6'];
const metal=(id,m,y0,y1)=>`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y0}" x2="300" y2="${y1}">${m.map((c,i)=>`<stop offset="${[0,.22,.42,.6,.8,1][i]}" stop-color="${c}"/>`).join('')}</linearGradient>`;
/* tracé du ticket : coins arrondis, deux encoches */
const ticket=(i,r,e,Y)=>{const a=i,b=300-i,c=440-i;return `M${a+r} ${a}H${b-r}A${r} ${r} 0 0 1 ${b} ${a+r}V${Y-e}A${e} ${e} 0 0 0 ${b} ${Y+e}V${c-r}A${r} ${r} 0 0 1 ${b-r} ${c}H${a+r}A${r} ${r} 0 0 1 ${a} ${c-r}V${Y+e}A${e} ${e} 0 0 0 ${a} ${Y-e}V${a+r}A${r} ${r} 0 0 1 ${a+r} ${a}Z`};
const T=(x,y,s,p,c,t,o)=>{o=o||{};return `<text x="${r1(x)}" y="${r1(y)}" font-size="${r2(s)}" ${css(p)} fill="${c}"${o.a?` text-anchor="${o.a}"`:''}${o.ls?` letter-spacing="${r2(o.ls)}"`:''}${o.tl?` textLength="${r1(o.tl)}" lengthAdjust="spacingAndGlyphs"`:''}${o.op?` opacity="${o.op}"`:''}${o.x||''}>${esc(t)}</text>`};
/* générique de bas d'affiche : petites mentions, grands noms */
function generique(L,W,s,pn,pl){const it=[];for(const [a,b] of L){const m=mes(pl,a).av*s*.7,n=mes(pn,b,.02).av*s;it.push({a,b,m,n,w:m+3+n})}const li=[];let c=[],w=0;for(const i of it){const z=w+(c.length?8:0)+i.w;if(c.length&&z>W){li.push([c,w]);c=[i];w=i.w}else{c.push(i);w=z}}if(c.length)li.push([c,w]);return li}
function filigrane(t,c,Y,op){const u=t.toLocaleUpperCase('fr')+'   ',s=11,w=mes('league',u,.12).av*s+s*.12*3;const l=u.repeat(Math.min(40,Math.ceil(420/w)+1));let z='';for(let i=0;i<Math.ceil(Y/14.5);i++)z+=`<text x="${r1(-((i*w*.37)%w))}" y="${r1(11+i*14.5)}" font-size="${s}" ${css('league')} letter-spacing="1.32" xml:space="preserve">${esc(l)}</text>`;return `<g fill="${c}" opacity="${op}" aria-hidden="true">${z}</g>`}
const numero=(n,c)=>{const t=String(n),w=mes('anton',t).av*22;return T(280,35,22,'anton',c,t,{a:'end'})+T(280-w-5,34,12.5,'archivo8',c,L.num,{a:'end'})};
const LATIN=/[\u0370-\u1fff\u2e80-\uffff]/;
function film(o,k){const id=PRE+(++U),h=hash((o.k||o.t)+o.y),ep=epoque(o.y),ge=GENRES[o.g]||GENRES.drame,[fond,encre,trois]=teinte(ep,o.g,h),Y=336;
 const X=20,W=260;let [p,mode,op]=ge.s(o.y);op=Object.assign({},op);
 const gen=[[L.un,o.d]].concat((o.a||[]).slice(0,3).map((x,i)=>[i?'':L.avec,x])).concat(o.mu?[[L.mu,o.mu]]:[]).concat(o.ph?[[L.ph,o.ph]]:[]).map(([a,b])=>[a,b.toLocaleUpperCase('fr')]);
 const GS=14,gl=generique(gen,W,GS,'league','league');const GH=gl.length*(GS+2.6);
 const [t1,t2]=scinde(o.t);let SB=null;if(t2){SB=uni(t2,p,W,64,{max:op.haut?21:23,lh:1.04,haut:op.haut,lignes:3});if(SB.s[0]<11.5)SB=uni(t2,'archivo8',W,60,{max:15,lh:1.22,lignes:4}),SB.p='archivo8'}
 const hautZ=50,basZ=Y-20-GH-(o.ot?26:12),HT=basZ-hautZ,H=HT-(SB?SB.h+13:0);
 let B;if(mode==='grille'){B=grille(t1,p,W,H);if(!B.gr)op.ls=.06}else if(mode==='pile')B=pile(t1,p,W,H,op);else B=uni(t1,p,W,H,op);
 /* place du bloc : en haut, au milieu ou en bas, selon la carte */
 const libre=Math.max(0,H-B.h),v=op.centre?.5:[0,.5,1][(h>>>5)%3];let y=hautZ+libre*v,S='',O='';
 const lig=[];
 if(B.gr){for(const g of B.gr)lig.push([g[0],y+g[1],g[2],g[3],{}])}
 else B.l.forEach((x,i)=>{const m=B.m[i],s=B.s[i];if(B.lh){if(i===0)y+=m.h*s;else y+=B.lh}else y+=m.h*s;const w=m.w*s;let xx=X-m.l*s;if(op.centre)xx=X+(W-w)/2-m.l*s;else if(B.lh&&(h>>>9)%3===1&&!op.penche)xx=X+W-w-m.l*s;lig.push([xx,y,s,x,{tl:x.length>1?m.av*s:0,ls:op.ls?op.ls*s:0}]);if(!B.lh){y+=m.b*s+(i<B.l.length-1?B.g(i):0)}});
 const ls0=lig.length;if(SB){let yy=lig.reduce((a,l)=>Math.max(a,l[1]),0)+(B.gr?0:B.m[B.m.length-1].b*B.s[B.s.length-1])+13;const ps=SB.p||p;SB.l.forEach((x,i)=>{const m=SB.m[i],s=SB.s[i];yy+=i?SB.lh:m.h*s;const xx=op.centre?X+(W-m.w*s)/2-m.l*s:(B.lh&&!B.gr&&(h>>>9)%3===1&&!op.penche)?X+W-m.w*s-m.l*s:X-m.l*s;lig.push([xx,yy,s,x,{tl:x.length>1?m.av*s:0,p:ps}])})}
 O=lig.slice(0,ls0).map(([x,y,s,t,q])=>T(x+Math.max(1.6,s*.045),y+Math.max(1.6,s*.045),s,p,trois,t,q)).join('');
 S=lig.map(([x,y,s,t,q])=>T(x,y,s,q.p||p,encre,t,q)).join('');
 const tour=op.penche?` transform="rotate(${op.penche} 150 ${r1(hautZ+H/2)})"`:'';
 let fantome='';const nl=o.ot&&LATIN.test(o.ot);let grand='';
 if(nl){const vide=[hautZ,hautZ+libre*v-10,hautZ+libre*v+B.h+12+(SB?SB.h+13:0),basZ+22];const a=vide[1]-vide[0],b=vide[3]-vide[2];const [y0,y1]=a>b?[vide[0],vide[1]]:[vide[2],vide[3]];const n=[...o.ot].length,la=/[\u1100-\u11ff\u2e80-\u9fff\uac00-\ud7af\uff00-\uffef]/.test(o.ot)?1:/[\u0590-\u07ff]/.test(o.ot)?.5:/[\u0900-\u0dff]/.test(o.ot)?.62:/[A-ZА-ЯΑ-Ω]{2}/.test(o.ot)?.8:.64;const s=Math.min(76,W/(n*la),(y1-y0)*.8);if(s>=21)grand=`<text x="150" y="${r1((y0+y1)/2+s*.36)}" font-size="${r1(s)}" text-anchor="middle" font-family="'Moteur Monde','Noto Serif JP','Noto Serif KR','Noto Serif SC','Noto Serif','Noto Naskh Arabic','Noto Serif Devanagari','Noto Serif Bengali','Noto Serif Hebrew','Noto Serif Thai',serif" font-weight="900" fill="${trois}">${esc(o.ot)}</text>`}
 else if(libre>H*.5){const c=[...o.t.replace(/^(le |la |les |l’|l'|un |une |the )/i,'')][0].toLocaleUpperCase('fr'),m=mes(p,c),s=Math.min(330/m.h,330/m.w);fantome=`<g opacity=".1">${T(150-(m.l+m.w/2)*s,Y/2+m.h*s/2,s,p,encre,c)}</g>`}
 let g='';let gy=Y-14-GH+GS;for(const [c,w] of gl){let x=150-w/2;c.forEach((i,n)=>{if(n)x+=8;if(i.a){g+=T(x,gy,GS*.7,'league',encre,i.a,{op:.85});x+=i.m+3}else x+=0;g+=T(x,gy,GS,'league',encre,i.b,{ls:.02*GS});x+=i.n});gy+=GS+2.6}
 const ot=grand?grand:o.ot?(()=>{let x=o.ot,w=mes('news',x).av;if(w*10.5>262){x=x.split(/\s*[:–]\s+/)[0];w=mes('news',x).av;if(w*10.5>262){x=coupe(x,'news',10.5,258,0);w=mes('news',x).av}}return T(150,Y-14-GH-9,Math.min(13.5,262/w),'news',encre,x,{a:'middle'})})():'';
 const se=o.se||[serie(o.g,o.y).n,0],nb=se[1]?se[1].toLocaleString(L.nl)+' '+(se[1]>1?L.fn:L.f1):'',ns=Math.min(14.5,(nb?252-mes('archivo8',nb).av*12:260)/mes('anton',se[0]).av);
 return `<svg class="carte r1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 440" width="${r1(300*k)}" height="${r1(440*k)}" role="img" aria-label="${esc(o.t)}, ${esc(o.d)}, ${o.y}. ${L.film}." style="display:block;flex:none">
<defs><clipPath id="${id}c"><path d="${ticket(0,16,11,Y)}"/></clipPath></defs>
<g clip-path="url(#${id}c)"><rect width="300" height="440" fill="${fond}"/>
${fantome}<g${tour}>${O}${S}</g>
${T(20,34,12.5,'archivo8',encre,L.genre(GENRES[o.g]?o.g:'drame'))}${numero(o.num,encre)}
${ot}${g}
<rect y="${Y}" width="300" height="${440-Y}" fill="${encre}"/>
${T(20,Y+44,31,'anton',fond,String(o.y))}
${(o.pr||[]).slice(0,2).map((x,i)=>T(280,Y+29+i*16,12.5,'archivo8',fond,x,{a:'end'})).join('')}${T(94,Y+29,12.5,'archivo8',fond,o.c)}${T(94,Y+45,12.5,'archivo',fond,duree(o.du))}
${T(20,Y+81,ns,'anton',fond,se[0])}${nb?T(280,Y+80,12,'archivo8',fond,nb,{a:'end'}):''}
</g>
<path d="${ticket(7.5,10,11,Y)}" fill="none" stroke="${encre}" stroke-width="1.4" opacity=".9"/>
<path d="M16 ${Y}H284" stroke="${fond}" stroke-width="2.600" stroke-dasharray="1.500 6" stroke-linecap="round" fill="none"/>
</svg>`.replace(/(\.\d)00"/g,'$1"')}
const mots1=t=>t.split(/\s+/);
function scinde(t){let m=t.match(/^(.{2,}?)\s*[:–]\s+(.{3,})$/);if(m)return [m[1],m[2]];m=t.match(/^(.{4,}?),\s+((?:épisode|chapitre|partie|volet|volume|vol\.|\d+e partie|première partie|deuxième partie|le film|l’intégrale|une histoire|un film|episode|chapter|part |the movie|episodio|capítulo|parte |la película).*)$/i);if(m)return [m[1],m[2]];return [t,'']}
/* lettres réparties d'un bord à l'autre, pour la science-fiction */
function grille(t,p,W,H){const u=t.toLocaleUpperCase('fr').replace(/\s+/g,' ').trim(),L=u.split(' '),l=[...u.replace(/ /g,'')].length;let R=null;
 const net=/^[\p{L}\p{N}\-’ ]+$/u.test(u);
 if(net&&L.length===1){if(l<=5||u.includes('-'))R=[u];else{let n=0;for(const k of [4,3,5])if(l%k===0&&l/k<=5&&l/k>=2){n=k;break}if(!n&&l>9)n=l<=10?5:Math.ceil(l/(l<=14?3:4));if(n){R=[];const c=[...u];for(let i=0;i<l;i+=n)R.push(c.slice(i,i+n).join(''));if(R[R.length-1].length<2)R=null}if(!R)R=[u]}}
 else if(net&&L.length<=4&&L.every(m=>[...m].length<=9)){const g=L.filter(m=>[...m].length>=3);if(g.length>=L.length-1)R=L}
 if(R){const nb=Math.max(...R.map(x=>[...x].length)),cw=W/nb;const s=Math.min(78,cw*(nb<=5?.92:1.02),H/(R.length*1.02));const pas=Math.min(H/R.length,s*1.18);const gr=[];R.forEach((x,i)=>{const c=[...x],n=c.length,m=c.map(z=>mes(p,z).w*s),tot=m.reduce((a,b)=>a+b,0),es=n>1?(W-tot)/(n-1):0;let X=20;
   const petitmot=n<=3&&nb>=6;const e2=petitmot?Math.min(es,s*.45):es;c.forEach((z,k)=>{gr.push([X-mes(p,z).l*s,pas*i+s*.8,s,z]);X+=m[k]+e2})});return {gr,h:pas*(R.length-1)+s*.8}}
 return uni(t,p,W,H,{haut:1,max:32,lh:1.42,ls:.06})}
/* cadre commun aux deux familles de personnes */
function coque(id,o,k,r,fond,encre,fo,Y,haut,talon,aria){const plein=fo?`url(#${id}m)`:encre;const tf=fo?`url(#${id}t)`:encre;
 return `<svg class="carte r${r}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 440" width="${r1(300*k)}" height="${r1(440*k)}" role="img" aria-label="${esc(aria)}" style="display:block;flex:none">
<defs><clipPath id="${id}c"><path d="${ticket(0,16,11,Y)}"/></clipPath>${fo?metal(id+'m',r===3?ORL:AGL,40,300)+metal(id+'b',r===3?OR:AG,40,300)+metal(id+'t',r===3?OR:AG,440,330):''}</defs>
<g clip-path="url(#${id}c)"><rect width="300" height="440" fill="${fond}"/>${fo?`<radialGradient id="${id}l" cx=".5" cy=".36" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".13"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><rect width="300" height="${Y}" fill="url(#${id}l)"/>`:''}
${haut}<rect y="${Y}" width="300" height="${440-Y}" fill="${tf}"/>${talon}</g>
<path d="${ticket(fo?2.5:7.5,fo?14:10,11,Y)}" fill="none" stroke="${fo?`url(#${id}b)`:encre}" stroke-width="${fo?5:r===1?1.4:0}"/>
<path d="M16 ${Y}H284" stroke="${fond}" stroke-width="2.6" stroke-dasharray="1.5 6" stroke-linecap="round" fill="none"/></svg>`}
/* talon d'une personne : ses films, sa vie, ses prix, puis ses années et son complice */
function bas(o,te2,Y,mot){const gros=String(o.total||(o.f||[]).length),l2=o.c+(o.vie?', '+o.vie:'');const w=mes('anton',gros).av*31,x=36+w,fin=x+mes('archivo',l2).av*12.5;let z=T(20,Y+44,31,'anton',te2,gros)+T(x,Y+29,12.5,'archivo8',te2,+gros>1?L.fn:L.f1)+T(x,Y+45,12.5,'archivo',te2,l2);
 (o.pr||[]).slice(0,2).forEach((p,i)=>{if(i&&280-mes('archivo8',p).av*12.5<fin+8)return;z+=T(280,Y+29+i*16,12.5,'archivo8',te2,p,{a:'end'})});
 const an=o.an?(o.an[0]===o.an[1]?L.en(o.an[0]):L.de(o.an[0],o.an[1])):'';if(an)z+=T(20,Y+81,14.5,'anton',te2,an);
 if(o.av2){const u=o.av2.toLocaleUpperCase('fr'),wa=an?mes('anton',an).av*14.5:0,wm=mes('league',mot).av*10+3,place=250-wa-wm,s=Math.min(14.5,place/mes('league',u,.02).av);if(s>=11){z+=T(280,Y+81,s,'league',te2,u,{a:'end',ls:.02*s});z+=T(280-mes('league',u,.02).av*s-3,Y+81,10,'league',te2,mot,{a:'end',op:.85})}}
 return z}
const rang=o=>o.q?FAMILLES[o.q].r:o.t?1:/^Act/.test(o.role)?2:3;
function couleurs(o,h,r){const ep=epoque(o.y);return r>=2?[ep.s[h%ep.s.length],r===3?'#f9e08c':'#ece9f8',r===3?'#d39a26':'#a3acba']:teinte(ep,o.g,h)}
/* cinéaste : son nom en grand, puis ses films, comme un générique de fin */
function cineaste(o,k){const id=PRE+(++U),h=hash(o.n+(o.p||'')),r=3,fo=1,[fond,encre,trois]=couleurs(o,h,r),plein=fo?`url(#${id}m)`:encre,Y=336;const ge=GENRES[o.g]||GENRES.drame;let [p,,op]=ge.s(o.y);op=op||{};
 const N=(o.f||[]).length,av=o.p?1:0;const B=pile(o.n,p,260,av?84:104,{haut:op.haut,max:118,lignes:2,gap:.08});let y=52,z='';
 if(av){y+=17;z+=T(20,y,21,p,plein,op.haut?o.p.toLocaleUpperCase('fr'):o.p);y+=7}
 B.l.forEach((x,i)=>{const m=B.m[i],s=B.s[i];y+=m.h*s;const q={tl:x.length>1?m.av*s:0};z+=T(20-m.l*s,y,s,p,plein,x,q);y+=m.b*s+(i<B.l.length-1?B.g(i):0)});
 const reste=Y-14-(y+16),lg=Math.min(18,Math.max(14.2,reste/Math.max(1,Math.min(N,Math.floor(reste/14.2)))));const nb=Math.min(N,Math.floor(reste/lg));let fy=Y-14-(nb-1)*lg;if(nb*lg<reste*.7)fy=y+16+lg;
 (o.f||[]).slice(0,nb).forEach((f,i)=>{const d=f[2]===0?.42:1;z+=`<g opacity="${d}">`+T(52,fy+i*lg,12.5,'league',encre,String(f[1]),{a:'end',ls:.3})+T(62,fy+i*lg,14.5,'league',encre,coupe(f[0].toLocaleUpperCase('fr'),'league',14.5,218,.3),{ls:.3})+'</g>'});
 const te2=fo?(r===3?'#2b1a02':'#15181d'):fond;return coque(id,o,k,r,fond,encre,fo,Y,filigrane((o.p?o.p+' ':'')+o.n,'#f9e08c',Y,.075)+T(20,34,12.5,'archivo8',encre,o.role)+numero(o.num,plein)+z,bas(o,te2,Y,L.sav),(o.p?o.p+' ':'')+o.n+', '+o.role+'.')}
const coupe=(t,p,s,W,ls)=>{if(mes(p,t,ls/s).av*s+t.length*ls<=W)return t;let c=t;while(c.length>3&&mes(p,c+'…',ls/s).av*s+c.length*ls>W)c=c.slice(0,-1).trimEnd();return c+'…'};
/* acteur : son nom monte le long de la carte, comme l'enseigne verticale d'un cinéma */
function acteur(o,k){const id=PRE+(++U),h=hash(o.n+(o.p||'')),r=2,fo=1,[fond,encre,trois]=couleurs(o,h,r),plein=fo?`url(#${id}m)`:encre,Y=336;const ge=GENRES[o.g]||GENRES.drame;let [p,,op]=ge.s(o.y);op=op||{};
 const LONG=262,LARG=118;const maj=x=>op.haut?x.toLocaleUpperCase('fr'):x;const court=o.p&&(o.n.length<=3&&(o.p+o.n).length<=11);const nom=maj(court?o.p+' '+o.n:o.n),pre=maj(court?'':o.p||'');const m=mes(p,nom),s=Math.min(LARG/(m.h+m.b),LONG/m.w);const he=(m.h+m.b)*s;
 const pv=fo?`url(#${id}v)`:encre;let X=20,z=fo?`<defs><linearGradient id="${id}v" gradientUnits="userSpaceOnUse" x1="-30" y1="0" x2="290" y2="-60">${(r===3?OR:AG).slice(1).map((c,i)=>`<stop offset="${[0,.26,.5,.76,1][i]}" stop-color="${i===4?(r===3?'#d39a26':'#a9b9dc'):c}"/>`).join('')}</linearGradient></defs>`:'';let sp=0,mp=null;if(pre){mp=mes(p,pre);sp=Math.min(26,LONG/mp.w,Math.max(15,s*.34));z+=`<g transform="translate(${r1(X+mp.h*sp)} ${Y-18}) rotate(-90)">`+T(-mp.l*sp,0,sp,p,pv,pre)+'</g>';X+=(mp.h+mp.b)*sp+7}
 z+=`<g transform="translate(${r1(X+m.h*s)} ${Y-18}) rotate(-90)">`+T(-m.l*s,0,s,p,pv,nom,{tl:m.av*s})+'</g>';X+=he+16;
 const W=280-X,N=(o.f||[]).length;const lignes=[];for(const f of (o.f||[])){const t=f[0].toLocaleUpperCase('fr');let L=[''];for(const w of t.split(' ')){const e=(L[L.length-1]+' '+w).trim();if(mes('league',e,.02).av*15>W&&L[L.length-1])L.push(w);else L[L.length-1]=e}if(L.length>2)L=[L[0],coupe(L.slice(1).join(' '),'league',15,W,.3)];lignes.push([f,L.map(x=>coupe(x,'league',15,W,.3))])}
 let H=0,sel=[];for(const q of lignes){const e=q[1].length*15+16;if(H+e>Y-18-58)break;H+=e;sel.push(q)}let y=Y-18-H+11;for(const [f,L] of sel){z+=`<g opacity="${f[2]===0?.42:1}">`;L.forEach(t=>{z+=T(X,y,15,'league',encre,t,{ls:.3});y+=15});z+=T(X,y-3.5,10.5,'archivo',encre,String(f[1]),{op:.85})+'</g>';y+=16}
 const te2=fo?(r===3?'#2b1a02':'#15181d'):fond;return coque(id,o,k,r,fond,encre,fo,Y,T(20,34,12.5,'archivo8',encre,o.role)+numero(o.num,plein)+z,bas(o,te2,Y,L.sch),(o.p?o.p+' ':'')+o.n+', '+o.role+'.')}
/* texte courant coupé en lignes */
function lignes(t,p,s,W,max){const L=[];let c='';for(const w of String(t).split(' ')){const e=c?c+' '+w:w;if(c&&mes(p,e).av*s>W){L.push(c);c=w}else c=e}if(c)L.push(c);if(max&&L.length>max){const r=L.slice(0,max);r[max-1]=coupe(r[max-1]+' '+L.slice(max).join(' '),p,s,W,0);return r}return L}
/* verso : la fiche complète. L = [[mention, valeur, lignes maximum]…], cols = collections auxquelles la carte appartient */
function verso(o,k){const id=PRE+(++U),h=hash((o.k||o.t||o.n)+(o.t?o.y:(o.p||''))),r=rang(o),fo=r>=2,[fond,encre]=couleurs(o,h,r),plein=fo?`url(#${id}m)`:encre,Y=336;let z='';let y=36;
 const nom=o.t||((o.p?o.p+' ':'')+o.n);for(const l of lignes(nom.toLocaleUpperCase('fr'),'league',21,196,2)){z+=T(20,y,21,'league',encre,l,{ls:.3});y+=21}
 if(o.ot){z+=T(20,y-3,13,'news',encre,coupe(o.ot,'news',13,250,0));y+=15}
 y+=5;for(const [a,b,n] of o.fiche||[]){if(!b)continue;const l=lignes(b,'archivo8',11.6,184,n||1);if(y+l.length*13.4>Y-14)break;z+=T(20,y+9,10.4,'archivo',encre,a,{op:.72});l.forEach((x,i)=>{z+=T(96,y+9+i*13.4,11.6,'archivo8',encre,x)});y+=l.length*13.4+4.4}
 const te2=fo?(r===3?'#2b1a02':'#15181d'):fond;let b=T(20,Y+24,10.4,'archivo',te2,o.tit||L.ses,{op:.8});(o.cols||[]).slice(0,5).forEach((c,i)=>{b+=T(20,Y+40+i*13.6,11.6,'archivo8',te2,coupe(c[0],'archivo8',11.6,204,0))+T(280,Y+40+i*13.6,11.6,'archivo8',te2,c[1],{a:'end'})});
 return coque(id,o,k,r,fond,encre,fo,Y,z+numero(o.num,plein),b,L.verso(nom))}
/* dos : ce qu'on voit avant de retourner la carte */
function dos(k,r){r=r>=2?r:1;const id=PRE+(++U),fo=r>=2,Y=336,V='#c8ff2e',N='#0b0b0d';const w=mes('league','MOTEUR !',.06).av*30+3;let z='';for(let i=0;i<11;i++)z+=`<text x="${r1(-((i*w*.5)%w))}" y="${r1(33+i*30.5)}" font-size="30" ${css('league')} letter-spacing="1.8" xml:space="preserve" fill="${V}" opacity="${i%3===1?.2:.1}">${'MOTEUR !   '.repeat(5)}</text>`;
 return `<svg class="carte dos" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 440" width="${r1(300*k)}" height="${r1(440*k)}" role="img" aria-label="${L.dos}" style="display:block;flex:none"><defs><clipPath id="${id}c"><path d="${ticket(0,16,11,Y)}"/></clipPath>${fo?metal(id+'m',r===3?ORL:AGL,40,300)+metal(id+'b',r===3?OR:AG,40,300)+metal(id+'t',r===3?OR:AG,440,330):''}</defs><g clip-path="url(#${id}c)"><rect width="300" height="440" fill="${N}"/>${z}<rect y="${Y}" width="300" height="104" fill="${fo?`url(#${id}t)`:V}"/>${T(150,Y+71,56,'anton',N,'Moteur !',{a:'middle'})}</g><path d="${ticket(fo?2.5:1.5,fo?14:15,11,Y)}" fill="none" stroke="${fo?`url(#${id}b)`:V}" stroke-width="${fo?5:3}"/><path d="M16 ${Y}H284" stroke="${N}" stroke-width="2.6" stroke-dasharray="1.5 6" stroke-linecap="round"/></svg>`}
const langue=x=>{L=Object.assign({},L,x)};
const D={prefixe,langue,mots:()=>L,film,cineaste,acteur,verso,dos,lignes,EPOQUES,GENRES,FAMILLES,SERIES,serie,palmares,courts,epoque,hash,duree,ticket,teinte,couleurs,OR,AG,ORL,AGL};racine.DESSIN=D;if(typeof module!=='undefined')module.exports=D;
})(typeof window!=='undefined'?window:globalThis);
