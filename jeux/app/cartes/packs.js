/* Les trois paquets. Leurs faces sont des images : une pochette souple modélisée, imprimée et éclairée en studio (dossier paquets/ du dépôt).
   Chaque fichier porte trois cases de même taille : l'avers, le dos avec ses chances, et la forme de la feuille métallique, qui sert de pochoir à ses reflets. */
self.PACKS=function(K){const {P}=K,T=K.T||(x=>x),NOM=(K.mots||{}).packs||{seance:'Séance',avant:'Avant-première',tapis:'Tapis rouge'};
const PK={seance:{prix:100,n:5,fond2:'#1f55c9'},avant:{prix:175,n:10,fond2:'#6430d2'},tapis:{prix:300,n:20,fond2:'#b3152c'}};
for(const k in PK)PK[k].titre=NOM[k];
const fichier=id=>`cartes/pack-${id}-${K.l||'fr'}.webp`,toile=(id,i)=>`url(${fichier(id)}) ${i*50}% 0/300% 100% no-repeat`,pochoir=(id,i)=>`-webkit-mask:${toile(id,i)};mask:${toile(id,i)}`;
const face=(id,i)=>`<i aria-hidden="true" style="position:absolute;inset:0;background:${toile(id,i)}"></i>`,boite=(k,h,a)=>`<div style="position:relative;flex:none;width:${P(k)(300)};height:${P(k)(480)}"${a||''}>${h}</div>`;
const pack=(id,k)=>boite(k||1,face(id,0));
/* le dos dit les chances : elles sont dans l'image, et ici pour les lecteurs d'écran */
const FAM=[['cineaste','Cinéaste'],['acteur','Acteur'],['film','Film']],DP=(K.l||'fr')==='fr'?' : ':': ';
const dos=(id,k)=>boite(k||1,face(id,1),` role="img" aria-label="${T('Chance d’en avoir<br>au moins un').replace(/<br>/i,' ')}${DP}${FAM.map(([f,n])=>T(n)+' '+pc(chance(f,PK[id].n))).join(', ')}. ${T('Pour chaque carte tirée')}${DP}${FAM.map(([f,n])=>T(n)+' '+pc(TAUX[f]*100)).join(', ')}."`);
/* le paquet en deux morceaux, pour l'animation d'ouverture : la bande du haut et le corps au bord déchiré ; ils se recouvrent d'un cheveu pour que rien ne se voie avant la déchirure */
function parts(id,k){const p=P(k),Y=68,bord=d=>Array.from({length:21},(_,i)=>i*5+'% '+p(Y+d+(i%2?2.6:-2.2))),m=q=>`<div style="position:absolute;inset:0;-webkit-clip-path:polygon(${q});clip-path:polygon(${q})">${face(id,0)}</div>`;return {bas:m(bord(0)+',100% 100%,0 100%'),haut:m('0 0,100% 0,'+bord(.8).reverse())}}
/* une carte tirée : 81 % film, 14 % acteur, 5 % cinéaste. Le pack ne change que le nombre de tirages. Si ces taux changent, les dos sont à réimprimer (paquets/LISEZMOI.md). */
const TAUX={cineaste:.05,acteur:.14,film:.81};
const chance=(fam,n)=>(1-Math.pow(1-TAUX[fam],n))*100,moyenne=(fam,n)=>TAUX[fam]*n;
const pc=v=>(v>=99.95?'100':v<10&&v%1>.05?v.toFixed(1).replace('.',K.vir||','):Math.round(v)+'')+(K.pct||' %');
return {pack,dos,parts,pochoir,DP,PK,TAUX,chance,moyenne,pc}};
