/* Les trois paquets. Leurs faces sont des images : une pochette souple modélisée, imprimée et éclairée en studio (dossier paquets/ du dépôt).
   Chaque fichier porte trois cases de même taille : l'avers, le dos avec ses chances, et la forme de la feuille métallique, qui sert de pochoir à ses reflets. */
self.PACKS=function(K){const {P}=K,T=K.T||(x=>x),NOM=(K.mots||{}).packs||{seance:'Séance',avant:'Avant-première',tapis:'Tapis rouge'};
const PK={seance:{prix:100,n:5,fond2:'#1f55c9'},avant:{prix:175,n:10,fond2:'#6430d2'},tapis:{prix:300,n:20,fond2:'#b3152c'}};
for(const k in PK)PK[k].titre=NOM[k];
const fichier=id=>`${K.base||''}cartes/pack-${id}-${K.l||'fr'}.webp`,toile=(id,i)=>`url(${fichier(id)}) ${i*50}% 0/300% 100% no-repeat`,pochoir=(id,i)=>`-webkit-mask:${toile(id,i)};mask:${toile(id,i)}`;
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
return {pack,dos,parts,pochoir,fichier,DP,PK,TAUX,chance,moyenne,pc}};

/* ————— le manège : les trois paquets en rond, qu'on fait tourner du doigt. Celui de devant se retourne d'un toucher, ses chances sont imprimées au dos.
   Il sert à l'onglet « Cartes » de l'appli et à la page des jeux du site ; son style est dans packs.css. ————— */
self.MANEGE = (() => {
const FL = (d) => `<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`, FLG = FL('M15 5l-7 7 7 7'), FLD = FL('M9 5l7 7-7 7');
const PQ = ['seance', 'avant', 'tapis'], N = PQ.length, $ = (i) => document.getElementById(i);
/* T traduit, nf écrit un nombre, piece dessine la pièce, ls garde sur l'appareil ; tourne (le son), vibre et libre (rien ne couvre les paquets) sont facultatifs */
const cree = ({ PACKS, T, nf, piece, ls, calme, tourne = () => {}, vibre = () => {}, libre = () => true }) => {
  const m = { devant: -1, deplie() {}, endroit: (apres) => apres() }; let entre = false;
  m.html = (w) => { const k = w / 300; return `<div class="manege" id="manege" style="--w:${w}px"><div class="feux" aria-hidden="true">${PQ.map((q) => `<i style="--c:${PACKS.PK[q].fond2}"></i>`).join('')}</div><span class="sol" aria-hidden="true"></span>
${PQ.map((q, i) => `<button type="button" class="pq" data-pq="${i}" aria-label="${PACKS.PK[q].titre}, ${T('{0} cartes', PACKS.PK[q].n)}. ${T('Chance d’en avoir<br>au moins un').replace('<br>', ' ')}${PACKS.DP}${[['cineaste', 'Cinéaste'], ['acteur', 'Acteur']].map(([f, n]) => T(n) + ' ' + PACKS.pc(PACKS.chance(f, PACKS.PK[q].n))).join(', ')}"><span class="flot"><span class="tour3"><span class="dv">${PACKS.pack(q, k)}<i class="eclat" style="${PACKS.pochoir(q, 2)}"><b></b><b></b></i><i class="voile" style="${PACKS.pochoir(q, 0)}"></i></span><span class="ds">${PACKS.dos(q, k)}</span></span></span></button>`).join('')}
<button type="button" class="fl gauche" id="pqg" aria-label="${T('Paquet précédent')}">${FLG}</button><button type="button" class="fl droite" id="pqd" aria-label="${T('Paquet suivant')}">${FLD}</button></div>
<button type="button" class="retour3" id="tourne"><svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11a8 8 0 0 1 14-4.4L20.5 9M20.5 4v5h-5M20 13a8 8 0 0 1-14 4.4L3.5 15M3.5 20v-5h5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${T('Retourner le paquet')}</span></button>`; };
  /* ce qu'il y a sous chaque paquet : un rayon par paquet, celui de devant seul visible */
  m.achats = (f) => PQ.map((q, i) => `<section class="rayon${i === m.devant ? ' on' : ''}"${i === m.devant ? '' : ' inert'}>${f(q)}</section>`).join('');
  /* le bouton d'un paquet. moyen dit ce qui l'ouvre : « jour » (la Séance offerte), « cadeau » (un pack gagné), « points », ou rien s'il en manque ; balise écrit l'élément */
  m.bouton = (k, moyen, pts, cadeaux, balise) => {
    const p = PACKS.PK[k].prix;
    if (moyen === 'jour') return balise('vert', T('Ouvrir, c’est offert'));
    if (moyen === 'cadeau') return balise('vert', T('Ouvrir le pack gagné') + (cadeaux > 1 ? `<span class="px">×${cadeaux}</span>` : ''));
    if (moyen) return balise('vert', `${T('Acheter')} ${nf(p)} ${piece(21)}`);
    return balise('loin', `<span>${T('Encore {0}', nf(p - pts))} ${piece(18)}</span>`, ` style="--p:${(Math.max(0, pts) / p * 100).toFixed(1)}%"`);
  };
  /* entree : « tour » (les paquets arrivent en tournant, la première fois), « plie » (celui de devant est seul, les autres sortent de derrière lui à l'appel de deplie), ou rien */
  m.monte = (entree) => {
    const z = $('manege'), B = [...z.querySelectorAll('.pq')], H = [...z.querySelectorAll('.feux i')], A = () => [...$('achats').children]; let pos = m.devant, an = 0, x0 = null, p0 = 0, xd = 0, td = 0, vit = 0, bouge = false, actif = -1, vise = -1, pli = entree === 'plie' && !calme ? 0 : 1, sort = pli === 1;
    const ecart = (i) => ((i - pos + N / 2) % N + N) % N - N / 2, pas = () => Math.min(z.clientWidth * .44, 420);
    const pose = () => {
      const R = Math.min(z.clientWidth * .43, 400) * pli;
      B.forEach((b, i) => { const d = ecart(i), t = d * 2 * Math.PI / N, s = Math.sin(t), c = Math.cos(t); b.style.transform = `translate3d(${(s * R).toFixed(1)}px,0,${((c - 1) * 250).toFixed(1)}px) rotateY(${(-s * 20).toFixed(1)}deg)`; b.style.zIndex = 20 + Math.round(c * 10); b.style.setProperty('--o', ((1 - c) / 1.5 * .55).toFixed(3)); b.style.setProperty('--d', Math.min(1, Math.abs(d)).toFixed(3)); H[i].style.opacity = Math.max(0, 1 - Math.abs(d) * 1.2).toFixed(3); });
      const k = vise >= 0 ? vise : (Math.round(pos) % N + N) % N; if (k === actif) return; actif = m.devant = k;
      B.forEach((b, i) => { b.classList.toggle('av', i === k); if (i !== k && b.classList.contains('dos')) dos(b, false, 420); }); A().forEach((x, i) => { x.classList.toggle('on', i === k); x.inert = i !== k; }); z.classList.remove('lu');
    };
    const va = (cible, ms) => { cancelAnimationFrame(an); const d = pos, e = cible - d, t0 = performance.now(); if (calme || !e) { pos = cible; return pose(); } const f = (t) => { if (!z.isConnected) return; const x = Math.min(1, Math.max(0, (t - t0) / (ms || 480))); pos = d + e * (1 - Math.pow(1 - x, 3)); pose(); if (x < 1) an = requestAnimationFrame(f); else vise = -1; }; an = requestAnimationFrame(f); };
    /* le tour d'un paquet sur lui-même : il s'avance un peu, tourne toujours dans le même sens, et finit devant (0) ou sur son dos (180) */
    const pivote = (b, vers, ms, apres) => {
      const q = b.querySelector('.tour3'), de = b.a || 0, z0 = b.z || 0, z1 = vers % 360 ? 80 : 0, t0 = performance.now(), met = (g, h) => { b.a = g; b.z = h; q.style.transform = g || h ? `translateZ(${h.toFixed(1)}px) rotateY(${g.toFixed(2)}deg)` : ''; };
      cancelAnimationFrame(b.r); if (calme) { met(vers % 360, z1); if (apres) apres(); return; }
      const f = (t) => { if (!z.isConnected) return; const x = Math.min(1, Math.max(0, (t - t0) / ms)), y = Math.pow(x, .74), e = y * y * (3 - 2 * y); if (x < 1) { met(de + (vers - de) * e, z0 + (z1 - z0) * e + 24 * Math.sin(Math.PI * x)); b.r = requestAnimationFrame(f); } else { met(vers % 360, z1); if (apres) apres(); } }; b.r = requestAnimationFrame(f);
    };
    const dos = (b, o, ms, apres) => { b.classList.toggle('dos', o); if (b.classList.contains('av')) z.classList.toggle('lu', o); pivote(b, o ? 180 : 360, ms || 720, apres); };
    const retourne = () => { m.deplie(); const b = B[m.devant]; dos(b, !b.classList.contains('dos')); ls('pc-packs-dos', '9'); tourne(); vibre(8); };
    /* les premières fois, le paquet fait un tour sur lui-même pour montrer qu'il a un dos */
    const montreDos = (ms) => { const vu = +ls('pc-packs-dos') || 0; if (vu < 3) setTimeout(() => { const b = B[m.devant], suite = () => z.isConnected && x0 === null && libre() && b.classList.contains('av') && !b.classList.contains('dos'); if (!suite()) return; ls('pc-packs-dos', String(vu + 1)); pivote(b, 180, 900, () => setTimeout(() => { if (suite()) pivote(b, 360, 900); }, 750)); }, ms); };
    m.endroit = (apres) => { const b = B[m.devant]; if (b.classList.contains('dos')) dos(b, false, 300, apres); else apres(); };
    m.deplie = () => { if (sort) return; sort = true; const t0 = performance.now(), f = (t) => { if (!z.isConnected) return; const x = Math.min(1, Math.max(0, (t - t0) / 850)); pli = 1 - Math.pow(1 - x, 3); pose(); if (x < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); montreDos(1500); };
    z.onpointerdown = (e) => { if (e.button || e.target.closest('.fl')) return; m.deplie(); x0 = xd = e.clientX; p0 = pos; td = e.timeStamp; vit = 0; bouge = false; vise = -1; cancelAnimationFrame(an); };
    z.onpointermove = (e) => { if (x0 === null) return; const dx = e.clientX - x0; if (!bouge) { if (Math.abs(dx) < 7) return; bouge = true; try { z.setPointerCapture(e.pointerId); } catch { /* sans capture */ } } vit = .7 * (e.clientX - xd) / Math.max(1, e.timeStamp - td) + .3 * vit; xd = e.clientX; td = e.timeStamp; pos = p0 - dx / pas(); pose(); };
    const lache = () => { if (x0 === null) return; x0 = null; const n = Math.round(p0); va(bouge ? Math.max(n - 1, Math.min(n + 1, Math.round(pos - vit * 170 / pas()))) : Math.round(pos)); if (bouge) tourne(); };
    z.onpointerup = lache; z.onpointercancel = lache;
    z.onclick = (e) => { if (bouge) { bouge = false; return; } if (e.target.closest('.fl')) { m.deplie(); return va(Math.round(pos) + (e.target.closest('.droite') ? 1 : -1)); } const b = e.target.closest('.pq'); if (!b) return; const i = +b.dataset.pq; if (i === m.devant) retourne(); else { va(Math.round(pos) + Math.round(ecart(i))); tourne(); } };
    z.onkeydown = (e) => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) { e.preventDefault(); m.deplie(); va(Math.round(pos) + s); } };
    $('tourne').onclick = retourne;
    if (entree !== 'tour' || entre || calme) return pose();
    entre = true; const cible = vise = m.devant; pos = cible - 1.3; pose(); va(cible, 1100); montreDos(1300);
  };
  return m;
};
return { PQ, FLG, FLD, cree };
})();
