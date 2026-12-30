/* La page des jeux montre les packs comme l'onglet « Cartes » de l'appli : le même manège (app/cartes/packs.js), avec la cagnotte gardée par ce navigateur.
   Le bouton mène à l'appli, qui ouvre aussitôt le paquet (cartes.html#ouvrir=…). Sans JavaScript, il reste une image et un lien. */
{
const W = self.CARTES_LANGUE, T = W.t, $ = (i) => document.getElementById(i), Z = $('cartes'), APP = Z.dataset.app, calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { /* stockage refusé */ } return null; }, num = (k) => +ls(k) || 0;
const nf = (n) => n.toLocaleString(W.nl), piece = (s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><use href="#bobine"/></svg>`;

/* ————— la cagnotte, comptée comme dans l'appli : PC.pts et PC.day (app.js), moyen (cartes.js) ————— */
const points = () => { const p = ls('pc-parrain'); return Math.max(0, num('pc-xp') + num('pc-rev') + 1500 * (p ? p.split('.').length : 0) - num('pc-dep')); };
const jour = () => { const d = new Date(), z = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };
const offerte = () => ls('pc-cartes-jour') !== jour(), cadeaux = (k) => Math.max(0, num('pc-cad-' + k) - num('pc-cadu-' + k));
const moyen = (k) => k === 'seance' && offerte() ? 'jour' : cadeaux(k) ? 'cadeau' : points() >= PACKS.PK[k].prix ? 'points' : '';

/* ————— dès qu'on joue avec les paquets, le catalogue de l'appli se charge d'avance : l'ouverture part plus vite ————— */
let parti = false;
const avance = () => {
  if (parti || (navigator.connection && navigator.connection.saveData)) return; parti = true;
  ['metriques', 'listes', 'noms', 'personnes', 'films', 'drapeaux'].concat(W.l === 'fr' ? [] : ['listes-' + W.l, 'titres-' + W.l]).forEach((f) => { const l = document.createElement('link'); l.rel = 'prefetch'; l.as = 'fetch'; l.crossOrigin = 'anonymous'; l.href = `${APP}cartes/${f}.json`; document.head.append(l); });
};

const PACKS = self.PACKS({ P: (k) => (x) => Math.round(x * k * 100) / 100 + 'px', T, l: W.l, mots: W.mots, vir: W.vir, pct: W.pct, base: APP });
const M = self.MANEGE.cree({ PACKS, T, nf, piece, ls, calme, tourne: avance }), PQ = self.MANEGE.PQ;
M.devant = cadeaux('tapis') ? 2 : cadeaux('avant') ? 1 : 0;

/* le bouton ouvre le paquet dans l'appli ; s'il manque des points, il mène aux jeux, qui en rapportent */
const lien = (k) => (cl, h, st) => cl === 'vert' ? `<a class="vert" href="${APP}cartes.html?lang=${W.l}#ouvrir=${k}">${h}</a>` : `<a class="loin" href="#jeux"${st}>${h}</a>`;
let dit = '';
const cagnotte = () => {
  const n = points(), e = [n, jour(), offerte(), ...PQ.map(cadeaux)].join(); if (e === dit) return; dit = e; $('sous').textContent = nf(n);
  $('achats').innerHTML = M.achats((k) => M.bouton(k, moyen(k), n, cadeaux(k), lien(k)) + (k === 'seance' && !offerte() ? `<p>${T('Ta prochaine Séance offerte arrive demain.')}</p>` : ''));
};

let large = 0;
const pose = (entree) => { large = $('manege').clientWidth; $('tourniquet').innerHTML = M.html(Math.round(Math.min(240, large * .61))); M.monte(entree); };
const image = (k) => { const i = new Image(); i.src = PACKS.fichier(k); return i.decode().catch(() => {}); };
const quand = (marge, part) => new Promise((ok) => { new IntersectionObserver((l, o) => { if (l.some((e) => e.isIntersecting)) { o.disconnect(); ok(); } }, { rootMargin: marge, threshold: part }).observe(Z); });

cagnotte();
/* les grandes images n'arrivent que si on approche ; le paquet de devant d'abord, puis les deux autres sortent de derrière lui quand le bloc est sous les yeux */
quand('600px 0px', 0).then(async () => {
  await image(PQ[M.devant]); pose('plie'); addEventListener('resize', () => { if ($('manege').clientWidth !== large) pose(); });
  await Promise.all(PQ.map(image)); await quand('0px', .5); M.deplie();
});
/* hors de l'écran, les paquets se reposent ; de retour, la cagnotte est relue : on a pu jouer, se connecter ou changer de jour entre-temps */
new IntersectionObserver((l) => { const v = l[l.length - 1].isIntersecting; Z.classList.toggle('dort', !v); if (v) cagnotte(); }).observe(Z);
addEventListener('pageshow', cagnotte); addEventListener('storage', cagnotte); document.addEventListener('visibilitychange', () => { if (!document.hidden) cagnotte(); });
$('achats').addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') avance(); });
}
