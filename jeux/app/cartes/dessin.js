/* La carte elle-même : 300 × 440, un ticket en deux morceaux. Haut : le carton-titre. Bas : le talon, couleurs inversées.
   Trois familles, sans hiérarchie à l'intérieur : un film a les deux encres de son studio ou de son pays, un acteur est argenté, un cinéaste est doré. */
(function(racine){
'use strict';
const C=racine.CARTE||(typeof require!=='undefined'&&require('./carte.js'));const {P,mes,pile,uni,esc,css,r1,r2}=C;
/* mots imprimés sur les cartes ; langue(…) les remplace en anglais ou en espagnol, voir langue.js */
let L={un:'un film de',avec:'avec',mu:'musique',ph:'image',f1:'film',fn:'films',sav:'souvent avec',sch:'souvent chez',ses:'Ses collections',num:'N°',nl:'fr-FR',en:y=>'En '+y,de:(a,b)=>'De '+a+' à '+b,duree:m=>!m?'':m>=60?Math.floor(m/60)+' h '+String(m%60).padStart(2,'0'):m+' min',dos:'Carte de dos',verso:n=>'Verso de la carte '+n,film:'Film',
 genre:g=>(GENRES[g]||GENRES.drame).n,plur:{'Palme d’or':'Palmes d’or','Oscar':'Oscars','Lion d’or':'Lions d’or','Ours d’or':'Ours d’or','César':'César','Grand Prix':'Grands Prix','Magritte':'Magritte','Louis-Delluc':'Louis-Delluc','Léopard d’or':'Léopards d’or','Grand Prix du jury':'Grands Prix du jury'}};
/* époques : les fonds sombres des cartes dorées et argentées */
const EPOQUES=[{a:0,s:['#1a130c','#17263f','#3a1418']},{a:1930,s:['#0d0d10','#23252b','#2c1216']},{a:1950,s:['#5c0a16','#101c5c','#06343a']},{a:1960,s:['#0f1f6b','#5e0f14','#121216']},{a:1970,s:['#30150a','#2b2c12','#4a130b']},{a:1980,s:['#150c38','#0a1540','#331040']},{a:1990,s:['#0a2a27','#3a0912','#12223a']},{a:2000,s:['#08313f','#141d26','#4a170c']},{a:2010,s:['#3d1029','#141d47','#0b3431']},{a:2020,s:['#0e2923','#122a70','#421306']}];
const epoque=y=>{let e=EPOQUES[0];for(const x of EPOQUES)if(y>=x.a)e=x;return e};
/* encres d'une famille : [fond, encre, seconde encre]. Un pays prend celles de son drapeau, un studio a les siennes. */
const ENCRES={};'A24=f2f2ef,111114,ff6a3d|Allied Artists=6b2f1a,f6dfb4,e08a3f|American International=e8571e,1a0a04,ffe14a|Apple=e8e8ec,1b1b1f,8c8f96|Blue Sky=cfe9ff,0f4f8c,ffffff|Blumhouse=d9d9de,8c0d12,17171a|Cannon=b80d28,fff3d6,17171a|Columbia=f3c3b2,4a1328,ffffff|Disney=a9d4ff,1c2a78,ffffff|DreamWorks=101b3c,dfe8ff,6f8fe0|DreamWorks Animation=7fd0c9,123a4a,ffffff|Embassy=52642f,fff3cf,1c220b|First National=20140a,e3c58f,8a5a2b|Focus Features=c9d8cf,1f3b2f,ffffff|Fox=e9a820,2b1402,ffffff|Illumination=ffe14a,1d3a8f,ffffff|Indépendants=3a3f47,e9eaee,0f1013|Laika=3b2a4d,f2c9e8,9d7ab5|Lionsgate=2b1c10,e8a54b,7a3c14|Lucasfilm=0b1d3a,ffe27a,3f7bd0|Marvel Studios=1f2430,ff6f61,ffffff|MGM=6f500e,fff0c4,241903|Miramax=ece4d4,5b1a2e,c08a5a|Neon=ff4fa0,1c0616,ffffff|Netflix=4a0d14,ffdcd6,d9413a|New Line=0c0c10,ff5a4a,7a1410|Orion=0a1226,8fd0ff,e6b566|Paramount=113c4f,ffd9a8,e9774f|Pixar=ffb72b,3b1d70,ffffff|Republic=1f3d63,f2d9a2,c2452d|RKO=dfe2e6,17181c,b8232f|Samuel Goldwyn=d8c28a,3a1f0c,ffffff|Searchlight=f0e2ff,4a1f86,b98be8|Sony Classics=efe9df,3a3a42,b98d4f|Touchstone=26619e,fff3d0,0e2a47|TriStar=e6edf0,0d4f64,ff8b3d|United Artists=263b2c,f1e9c9,e07a3f|Universal=1b1b20,c8e86a,6f7f2a|Warner Bros.=3a1427,ffb76b,e2566e|Afghanistan=17171a,ffffff,d32011|Afrique du Sud=005a37,ffb81c,000000|Ailleurs en Afrique=e7b04a,2a1305,ffffff|Ailleurs en Amérique=0f4f4a,ffe08a,ff7b5a|Ailleurs en Asie=3a2a5c,ffd9a8,ff8d6b|Ailleurs en Europe=dcd6c8,22305a,c2452d|Albanie=d41a1f,ffffff,101014|Algérie=ffffff,006233,d21034|Allemagne=ffffff,17171a,e8a800|Arabie saoudite=ffffff,165d31,b9dcc5|Argentine=8cc6ef,17315c,f6b40e|Australie=00573f,ffcd00,ffffff|Autriche=ffffff,c8102e,e9b9bf|Bangladesh=006a4e,ffffff,f42a41|Belgique=17171a,ffd23a,e5353f|Bénin=fcd116,00593a,e8112d|Bolivie=f9e300,00581f,d52b1e|Bosnie-Herzégovine=001489,ffcd00,ffffff|Brésil=ffd92e,0a5f35,1c46b0|Bulgarie=ffffff,007a56,d62612|Burkina Faso=b5121f,ffe14a,009e49|Cambodge=032ea1,ffffff,e00025|Cameroun=005743,fcd116,ce1126|Canada=d62a20,fff6ee,6b0a08|Chili=d3261a,ffffff,0033a0|Chine=ffd21a,b3140a,ffffff|Colombie=ffcd00,003087,c8102e|Corée du Sud=ffffff,17305f,d6263a|Côte d’Ivoire=f77f00,1d1204,009e60|Croatie=ffffff,d81429,171796|Cuba=002a8f,ffffff,cb1515|Danemark=c60c30,ffffff,f2a0ad|Égypte=c8a24a,17171a,b5121f|Émirats arabes unis=17171a,ffffff,00843d|Empire russe=f2c94c,17171a,ffffff|Espagne=ab101c,ffcf4a,470509|Estonie=101014,6fb1ee,ffffff|Éthiopie=fcdd09,0a5a24,da121a|Finlande=ffffff,003580,8fb3e6|France=1f3fbf,ffffff,f0434f|Géorgie=ffffff,d8001a,17171a|Grèce=0d5eaf,ffffff,9cc7f2|Guinée-Bissau=a30d1e,fcd116,009e49|Hong Kong=c0173a,ffe9cf,3d0610|Hongrie=ffffff,477050,cd2a3e|Inde=f58a1f,0f3d1f,ffffff|Indonésie=ce1126,ffffff,ffb3bb|Irak=ffffff,17171a,007a3d|Iran=0b7d4d,ffffff,d0313a|Irlande=0b7a48,ffffff,ff883e|Islande=0b4ea2,ffffff,e2313f|Israël=ffffff,0038b8,7ea3e8|Italie=0f6e43,fff6e6,e04a3a|Japon=f7f2e6,c4122d,1d1a1a|Jordanie=007a3d,ffffff,ce1126|Kazakhstan=00a3c4,0d2a33,ffd84a|Kenya=8c0d0d,ffffff,2e9d42|Kirghizistan=c20a22,ffef00,ffffff|Lettonie=8c2332,ffffff,d8a0a8|Liban=ffffff,ce1126,00a651|Lituanie=00513a,fdb913,c1272d|Luxembourg=ffffff,c8202f,00a3e0|Macédoine du Nord=c0101a,ffe600,5a0508|Malaisie=010066,ffcc00,cc0001|Mali=fcd116,08571f,ce1126|Maroc=b91f27,ffe7c2,006233|Mauritanie=006233,ffc400,d01c1f|Mexique=fffaf0,006847,ce1126|Mongolie=a81d25,f9cf02,015197|Mozambique=17171a,fce100,009639|Népal=d4123a,ffffff,003893|Niger=e8671b,10240f,ffffff|Nigeria=006b45,ffffff,9fe0c0|Norvège=ffffff,ba0c2f,00205b|Nouvelle-Zélande=101014,ffffff,8d8f96|Pakistan=01411c,ffffff,9bd3ae|Palestine=17171a,ffffff,0f9a52|Pays-Bas=ff7a1a,1a1a40,ffffff|Pérou=ffffff,d0101f,ffb3bb|Philippines=0038a8,fcd116,ce1126|Pologne=f4f4f6,cf1f3a,9aa0a8|Portugal=8f1414,ffe14a,046a38|République démocratique du Congo=0a66c8,ffffff,f7d618|Roumanie=fcd116,002b7f,ce1126|Royaume-Uni=c91f34,ffffff,14245c|Russie=ffffff,1d3fa0,d52b1e|Sénégal=0a6038,ffe14a,e2313b|Serbie=c0323a,ffffff,0c4076|Singapour=ffffff,d81f36,8c8f96|Slovaquie=0b4ea2,ffffff,ee1c25|Slovénie=ffffff,005da4,ed1c24|Soudan=d21034,ffffff,007229|Suède=0a4c94,ffd23a,ffffff|Suisse=d32a1e,ffffff,2a0605|Syrie=ffffff,17171a,ce1126|Taïwan=10178f,ffffff,ff3b3b|Tchad=002664,fecb00,c60c30|Tchécoslovaquie=11457e,ffffff,d7141a|Tchéquie=ffffff,11457e,d7141a|Thaïlande=2d2a4a,ffffff,f4364c|Tunisie=ffffff,d0021b,f0b8be|Turquie=d90a17,ffffff,5c0207|Ukraine=ffd500,004a9c,ffffff|URSS=b3171c,ffd65a,4d0508|Uruguay=ffffff,1f6fb8,fcd116|Venezuela=8a1020,ffcc00,2a5bd7|Vietnam=b80d28,ffdf3a,5c0510|Yougoslavie=1c3f94,ffffff,e0a92e'.split('|').forEach(x=>{const [n,c]=x.split('=');ENCRES[n]=c.split(',').map(y=>'#'+y)});
const encres=n=>ENCRES[n]||['#3a3f47','#e9eaee','#0f1013'],clair=e=>lum(e[0])>lum(e[1])?e[0]:e[1];
const lum=h=>[1,3,5].reduce((a,i,k)=>{const v=parseInt(h.substr(i,2),16)/255;return a+[.2126,.7152,.0722][k]*(v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4))},0),contraste=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
/* une carte sur trois porte les couleurs à l'envers, comme un maillot extérieur */
const maillot=(o,h)=>{const e=encres(o.fam&&o.fam.e);return h%3?e:[e[1],e[0],e[2]]};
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
/* place dans la famille, en haut à droite : 25 / 62 */
const rangee=(f,c)=>{const t=' / '+f.t.toLocaleString(L.nl),w=mes('anton',t).av*15;return T(280,35,15,'anton',c,t,{a:'end',x:' xml:space="preserve"'})+T(280-w,35,22,'anton',c,f.i.toLocaleString(L.nl),{a:'end'})};
function talon(o,c,Y){const n=o.fam.n.toLocaleUpperCase('fr'),m=mes('anton',n),s=Math.min(39,260/m.w),y=String(o.y),w=mes('archivo8',y).av*13.5,pr=o.pr||[],pi=[o.c===o.fam.n?'':o.c,duree(o.du)].filter(Boolean).join(', '),lp=pr[1]?mes('archivo8',pr[1]).av*12.5+10:0;
 return T(20-m.l*s,Y+34.5+mes('anton','H').h*s/2,s,'anton',c,n)+T(20,Y+70,13.5,'archivo8',c,o.fam.s)+(pr[0]?T(280,Y+70,12.5,'archivo8',c,pr[0],{a:'end'}):'')
  +T(20,Y+87.5,13.5,'archivo8',c,y)+T(29+w,Y+87.5,13,'archivo',c,coupe(pi,'archivo',13,251-w-lp,0))+(pr[1]?T(280,Y+87.5,12.5,'archivo8',c,pr[1],{a:'end'}):'')}
function film(o,k){const id=PRE+(++U),h=hash((o.k||o.t)+o.y),ge=GENRES[o.g]||GENRES.drame,[fond,encre,trois]=maillot(o,h),Y=336;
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
 if(nl){const vide=[hautZ,hautZ+libre*v-10,hautZ+libre*v+B.h+12+(SB?SB.h+13:0),basZ+22];const a=vide[1]-vide[0],b=vide[3]-vide[2];const [y0,y1]=a>b?[vide[0],vide[1]]:[vide[2],vide[3]];const n=[...o.ot].length,la=/[\u1100-\u11ff\u2e80-\u9fff\uac00-\ud7af\uff00-\uffef]/.test(o.ot)?1:/[\u0590-\u07ff]/.test(o.ot)?.5:/[\u0900-\u0dff]/.test(o.ot)?.62:/[A-ZА-ЯΑ-Ω]{2}/.test(o.ot)?.8:.64;const s=Math.min(76,W/(n*la),(y1-y0)*.8);if(s>=21)grand=`<text x="150" y="${r1((y0+y1)/2+s*.36)}" font-size="${r1(s)}" text-anchor="middle" font-family="'Moteur Monde','Noto Serif JP','Noto Serif KR','Noto Serif SC','Noto Serif','Noto Naskh Arabic','Noto Serif Devanagari','Noto Serif Bengali','Noto Serif Hebrew','Noto Serif Thai',serif" font-weight="900" fill="${contraste(trois,fond)>=2.8?trois:encre}">${esc(o.ot)}</text>`}
 else if(libre>H*.5){const c=[...o.t.replace(/^(le |la |les |l’|l'|un |une |the )/i,'')][0].toLocaleUpperCase('fr'),m=mes(p,c),s=Math.min(330/m.h,330/m.w);fantome=`<g opacity=".1">${T(150-(m.l+m.w/2)*s,Y/2+m.h*s/2,s,p,encre,c)}</g>`}
 let g='';let gy=Y-14-GH+GS;for(const [c,w] of gl){let x=150-w/2;c.forEach((i,n)=>{if(n)x+=8;if(i.a){g+=T(x,gy,GS*.7,'league',encre,i.a,{op:.85});x+=i.m+3}else x+=0;g+=T(x,gy,GS,'league',encre,i.b,{ls:.02*GS});x+=i.n});gy+=GS+2.6}
 const ot=grand?grand:o.ot?(()=>{let x=o.ot,w=mes('news',x).av;if(w*10.5>262){x=x.split(/\s*[:–]\s+/)[0];w=mes('news',x).av;if(w*10.5>262){x=coupe(x,'news',10.5,258,0);w=mes('news',x).av}}return T(150,Y-14-GH-9,Math.min(13.5,262/w),'news',encre,x,{a:'middle'})})():'';
 return `<svg class="carte r1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 440" width="${r1(300*k)}" height="${r1(440*k)}" role="img" aria-label="${esc(o.t)}, ${esc(o.d)}, ${o.y}. ${L.film}, ${esc(o.fam.nom)}." style="display:block;flex:none">
<defs><clipPath id="${id}c"><path d="${ticket(0,16,11,Y)}"/></clipPath></defs>
<g clip-path="url(#${id}c)"><rect width="300" height="440" fill="${fond}"/>
${fantome}<g${tour}>${O}${S}</g>
${T(20,34,12.5,'archivo8',encre,L.genre(GENRES[o.g]?o.g:'drame'))}${rangee(o.fam,encre)}
${ot}${g}
<rect y="${Y}" width="300" height="${440-Y}" fill="${encre}"/>
${talon(o,fond,Y)}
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
function couleurs(o,h,r){const ep=epoque(o.y);return r>=2?[ep.s[h%ep.s.length],r===3?'#f9e08c':'#ece9f8',r===3?'#d39a26':'#a3acba']:maillot(o,h)}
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
 return coque(id,o,k,r,fond,encre,fo,Y,z+(fo?numero(o.num,plein):rangee(o.fam,encre)),b,L.verso(nom))}
/* dos : ce qu'on voit avant de retourner la carte */
function dos(k,r){r=r>=2?r:1;const id=PRE+(++U),fo=r>=2,Y=336,V='#c8ff2e',N='#0b0b0d';const w=mes('league','MOTEUR !',.06).av*30+3;let z='';for(let i=0;i<11;i++)z+=`<text x="${r1(-((i*w*.5)%w))}" y="${r1(33+i*30.5)}" font-size="30" ${css('league')} letter-spacing="1.8" xml:space="preserve" fill="${V}" opacity="${i%3===1?.2:.1}">${'MOTEUR !   '.repeat(5)}</text>`;
 return `<svg class="carte dos" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 440" width="${r1(300*k)}" height="${r1(440*k)}" role="img" aria-label="${L.dos}" style="display:block;flex:none"><defs><clipPath id="${id}c"><path d="${ticket(0,16,11,Y)}"/></clipPath>${fo?metal(id+'m',r===3?ORL:AGL,40,300)+metal(id+'b',r===3?OR:AG,40,300)+metal(id+'t',r===3?OR:AG,440,330):''}</defs><g clip-path="url(#${id}c)"><rect width="300" height="440" fill="${N}"/>${z}<rect y="${Y}" width="300" height="104" fill="${fo?`url(#${id}t)`:V}"/>${T(150,Y+71,56,'anton',N,'Moteur !',{a:'middle'})}</g><path d="${ticket(fo?2.5:1.5,fo?14:15,11,Y)}" fill="none" stroke="${fo?`url(#${id}b)`:V}" stroke-width="${fo?5:3}"/><path d="M16 ${Y}H284" stroke="${N}" stroke-width="2.6" stroke-dasharray="1.5 6" stroke-linecap="round"/></svg>`}
const langue=x=>{L=Object.assign({},L,x)};
const D={prefixe,langue,mots:()=>L,film,cineaste,acteur,verso,dos,lignes,EPOQUES,GENRES,FAMILLES,encres,clair,palmares,courts,epoque,hash,duree,ticket,couleurs,OR,AG,ORL,AGL};racine.DESSIN=D;if(typeof module!=='undefined')module.exports=D;
})(typeof window!=='undefined'?window:globalThis);
