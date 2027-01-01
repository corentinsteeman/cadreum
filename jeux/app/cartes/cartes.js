/* Moteur ! : les cartes. Les packs, leur ouverture, l'album, les collections et les échanges entre amis.
   Ce qu'on garde sur l'appareil : pc-cartes (les cartes reçues et données, les collections récompensées), et des compteurs
   qui ne font que monter (bobines dépensées, bobines de revente, packs gagnés, packs ouverts) : deux appareils se rejoignent sans rien perdre. */
{
const LG_FR = CARTES_LANGUE.l === 'fr', $ = (i) => document.getElementById(i), C = self.CARTE, D = self.DESSIN, esc = C.esc, W = self.CARTES_LANGUE, T = W.t, nf = (n) => n.toLocaleString(W.nl);
const pl = (n, un, des) => T((LG_FR ? n > 1 : n !== 1) ? des : un, nf(n)), ls = PC.ls, num = (k) => +ls(k) || 0, plus = (k, n) => ls(k, String(num(k) + n));
const plat = (s) => s.toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const track = (p) => { try { self.PCAcct.track('cartes/' + p); } catch { /* sans statistiques */ } };

/* ————— le catalogue ————— */
let F, G, P, L, LF, DRAP, TI, COLS, CIN, ACT, PAR, K, PACKS, OUV, nF = 0, nC = 0, pret = false, panne = false, voulu = null;                       // voulu : le paquet qui attend le catalogue pour s'ouvrir
const noms = (l) => (l || []).map((i) => G[i]), enum_ = (l) => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + W.et + l[l.length - 1];
const fam = (c) => c < nF ? 'f' : P[c - nF][0] ? 'a' : 'c', FAMILLE = { f: 'film', a: 'acteur', c: 'cineaste' }, rang = (c) => D.FAMILLES[fam(c)].r;
const p0 = (c) => P[c - nF][0];
const renom = (c) => c < nF ? F[c][8] : P[c - nF][9], titre = (i) => (TI && TI[i]) || F[i][0], REV = { f: 5, a: 15, c: 50 };
const nomDe = (c) => { if (c < nF) return titre(c); const p = P[c - nF]; return (p[2] ? p[2] + ' ' : '') + p[3]; };
/* une carte s'écrit « 3ab » pour un film, « _1f » pour une personne : la place dans le catalogue, qui ne change jamais */
const cle = (c) => c < nF ? c.toString(36) : '_' + (c - nF).toString(36), deCle = (k) => { k = String(k || ''); const i = k[0] === '_' ? nF + parseInt(k.slice(1), 36) : parseInt(k, 36); return i >= 0 && i < nC && (k[0] === '_') === (i >= nF) ? i : -1; };
const choix = (l, n) => l.length <= n ? l : l.slice().sort((a, b) => F[b][8] - F[a][8]).slice(0, n).sort((a, b) => a - b);
/* titre original : celui du catalogue, ou le titre français quand la carte est lue dans une autre langue */
const original = (i) => { const f = F[i]; let o = f[9] || ''; if (!o && TI && TI[i] && (f[14] || []).some((x) => LF.l[x] === 'français')) o = f[0]; return o && plat(o) !== plat(titre(i)) ? o : /[^\u0000-\u036f]/.test(o) ? o : ''; };
function objet(c, plein) {
  if (c < nF) { const f = F[c]; return { q: 'f', k: f[0], fam: maFamille(c), t: titre(c), y: f[1], g: L.g[f[2]], d: enum_(noms(f[3])), a: noms(f[4]).slice(0, 3), c: f[5].length ? L.c[f[5][0]] : '', pays: f[5].length ? LF.c[f[5][0]] : '', du: f[6], ot: original(c), pr: (f[10] || []).map((x) => L.pc[x]).filter(Boolean), mu: noms(f[11])[0], ph: noms(f[12])[0], num: c + 1 }; }
  const p = P[c - nF], l = choix(p[11], p[0] ? 9 : 14), t = D.courts(l.map(titre));
  return { q: p[0] ? 'a' : 'c', role: L.role[p[0]][p[10]], p: p[2], n: p[3], g: L.g[p[4]], y: p[5], c: L.c[p[6]] || '', pays: LF.c[p[6]] || '', vie: W.vie(p[7], p[10]), num: p[12], an: [F[p[11][0]][1], F[p[11][p[11].length - 1]][1]], av2: p[13] >= 0 ? G[p[13]] : '', pr: p[0] ? [] : D.palmares(p[11].flatMap((k) => (F[k][10] || []).map((x) => L.pc[x]))), total: p[11].length, f: l.map((k, j) => [t[j], F[k][1], plein || a(k) ? 1 : 0]) };
}
const dessine = (o, k) => o.q === 'f' ? D.film(o, k) : o.q === 'a' ? D.acteur(o, k) : D.cineaste(o, k), recto = (c, k, plein) => dessine(objet(c, plein), k || .5);
/* une carte manquante : son titre en gris, son numéro, son année de sortie ou de naissance (dans sa famille) ou son studio et son pays (ailleurs) */
const manque = (c, page) => {
  const f = c < nF, x = f && maFamille(c), t = nomDe(c).toLocaleUpperCase('fr'), bas = !f ? page && ne(c) ? String(ne(c)) : D.mots().num + ' ' + P[c - nF][12] : page ? String(F[c][1]) : x.n.toLocaleUpperCase('fr'), an = C.css('anton'), g = '#92929c'; let k = 0, l;
  /* composé d'un seul corps ; au-delà de sept mots, coupé au fil des lignes */
  if (C.mots(t).length < 8) { const u = C.uni(t, 'anton', 244, 226, { max: 46, lignes: 5, lh: 1.18 }); k = u.s[0]; l = u.l; }
  else for (const z of [36, 31, 26, 21]) { l = D.lignes(t, 'anton', k = z, 244, z > 21 ? 0 : 9); if (l.length * z * 1.18 <= 232 && l.every((x) => C.mes('anton', x).av * z <= 246)) break; }
  const y = 194 - (l.length * k * 1.18) / 2 + k * 1.02;
  return `<svg viewBox="0 0 300 440" role="img" aria-label="${esc(f ? T('Carte manquante : {0}, {1}, {2} sur {3}', nomDe(c), x.nom, nf(x.i), nf(x.t)) : T('Carte manquante : {0}', nomDe(c)))}" style="display:block"><path d="${D.ticket(4, 14, 11, 336)}" fill="#141417" stroke="#4a4a52" stroke-width="3" stroke-dasharray="9 8"/><path d="M20 336H280" stroke="#4a4a52" stroke-width="3" stroke-dasharray="9 8"/>${f ? `<text x="278" y="49" text-anchor="end" ${an} font-size="29" fill="${g}">${nf(x.i)}<tspan ${C.css('archivo8')} font-size="19"> / ${nf(x.t)}</tspan></text>` : ''}${l.map((z, i) => `<text x="150" y="${(y + i * k * 1.18).toFixed(1)}" text-anchor="middle" ${an} font-size="${k.toFixed(1)}" fill="${g}">${esc(z)}</text>`).join('')}<text x="150" y="${page && f ? 402 : 400}" text-anchor="middle" ${an} font-size="${Math.min(page && f ? 38 : 34, 252 / C.mes('anton', bas).av).toFixed(1)}" fill="${g}">${esc(bas)}</text></svg>`;
};
function verso(c) {
  const o = objet(c), li = (l, s) => l.map((x) => s[x]).join(', ');
  if (c < nF) { const f = F[c], la = li(f[14] || [], L.l); o.fiche = [[T('Réalisation'), noms(f[3]).join(', '), 2], [T('Scénario'), noms(f[13]).join(', '), 2], [T('D’après'), LG_FR ? f[17] || '' : ''], [T('Avec'), noms(f[4]).join(', '), 4], [T('Musique'), noms(f[11]).join(', '), 2], [T('Image'), noms(f[12]).join(', '), 2], [T('Pays'), li(f[5], L.c), 2], [T((f[14] || []).length > 1 ? 'Langues' : 'Langue'), la.replace(/^./, (x) => x.toUpperCase()), 2], [T('Durée'), f[6] ? D.duree(f[6]) : ''], [T('Entrées'), f[15] ? T('{0} en France', nf(f[15])) : ''], [T('Palmarès'), li(f[10] || [], L.p), 4], [T('Saga'), li(f[16] || [], L.s), 2]]; o.cols = colsDe(c).filter((x) => !grande(x)).sort((x, y) => !!y.f - !!x.f || x.l.length - y.l.length).slice(0, 5).map((x) => [x.n, trouves(x.l) + ' / ' + nf(x.l.length)]); return D.verso(o, 1); }
  const p = P[c - nF]; o.fiche = choix(p[11], 16).map((k) => [String(F[k][1]), titre(k), 1]); o.tit = T('Repères'); o.cols = [[T('Du premier au dernier film'), o.an[0] === o.an[1] ? o.an[0] + '' : o.an.join('-')], [T('Genre principal'), D.mots().genre(o.g)]].concat(o.av2 ? [[T(p[0] ? 'Souvent chez' : 'Souvent avec'), o.av2]] : []).concat(o.pr.length ? [[T('Prix de ses films'), o.pr.slice(0, 2).join(', ')]] : []); return D.verso(o, 1);
}
/* ————— les familles : un film d'Hollywood rejoint son studio, les autres leur pays. Un grand nom se découpe en périodes,
   et une famille nombreuse en séries de 20 cartes ; un reste de moins de 10 cartes finit la dernière série. ————— */
const PAGE = 20, code = (s) => plat(s).replace(/ /g, '-');
let FA = [], PLACE = [], NOMS = new Map();
function familles() {
  FA = LF.fa.map(([r, st, s, a, b]) => { const pays = typeof r === 'number', fr = pays ? LF.c[r] : r, x = { fr, st, n: pays ? L.c[r] : T(r), l: [], s, a, b, c: code(fr) }; x.k = 'e.' + x.c + ['', '-' + a, '-avant-' + b, '-depuis-' + a, '-' + a + '-' + b][s]; return x; });
  PLACE = F.map((f, i) => FA[f[19]].l.push(i)); NOMS = new Map();
  FA.forEach((x) => {
    const y = x.l.map((i) => F[i][1]), t = x.l.length, n = Math.max(1, Math.floor(t / PAGE) + (t % PAGE >= PAGE / 2 ? 1 : 0));
    x.lab = W.periode(x.s, x.a, x.b, Math.min(...y), Math.max(...y)); x.nom = x.s ? x.n + ', ' + x.lab.replace(/^./, (z) => z.toLowerCase()) : x.n;
    x.pages = Array.from({ length: n }, (_, p) => x.l.slice(p * PAGE, p === n - 1 ? t : (p + 1) * PAGE));
    if (!NOMS.has(x.c)) NOMS.set(x.c, { c: x.c, n: x.n, st: x.st, fr: x.fr, f: [], l: [] }); const g = NOMS.get(x.c); g.f.push(x); g.l.push(...x.l);
  });
}
/* ————— les cinéastes et les acteurs se rangent comme les films : un pays, puis une génération, de la plus ancienne à la plus jeune.
   Une génération est une décennie de naissance ; les décennies de moins de 12 cartes se regroupent, et un pays de moins de trois cartes rejoint ses voisins. ————— */
const AILLEURS = { Afrique: 'Afrique du Sud,Algérie,Angola,Bénin,Botswana,Burkina Faso,Cameroun,Cap-Vert,Comores,Côte d’Ivoire,Égypte,Eswatini,Éthiopie,Gabon,Ghana,Guinée,Guinée équatoriale,Guinée-Bissau,Kenya,Libye,Madagascar,Mali,Maroc,Mauritanie,Mozambique,Namibie,Niger,Nigeria,Ouganda,République centrafricaine,République démocratique du Congo,République du Congo,Rwanda,Sénégal,Soudan,Tchad,Togo,Tunisie', Amérique: 'Argentine,Bolivie,Brésil,Canada,Chili,Colombie,Costa Rica,Cuba,Équateur,Guatemala,Haïti,Jamaïque,Mexique,Panama,Paraguay,Pérou,Porto Rico,République dominicaine,Uruguay,Venezuela', Asie: 'Afghanistan,Arabie saoudite,Arménie,Azerbaïdjan,Bangladesh,Bhoutan,Cambodge,Chine,Corée du Nord,Corée du Sud,Émirats arabes unis,Hong Kong,Inde,Indonésie,Irak,Iran,Israël,Japon,Jordanie,Kazakhstan,Kirghizistan,Liban,Malaisie,Mongolie,Népal,Ouzbékistan,Pakistan,Palestine,Philippines,Qatar,Singapour,Syrie,Tadjikistan,Taïwan,Thaïlande,Vietnam,Yémen' };
const continent = (fr) => 'Ailleurs en ' + (Object.keys(AILLEURS).find((k) => AILLEURS[k].split(',').includes(fr)) || 'Europe'), ne = (c) => +(/\d{4}/.exec(P[c - nF][7] || '') || [0])[0];
let GENS = [];
function generations() {
  GENS = [];
  for (const q of ['c', 'a']) {
    const M = new Map(), N = new Map(); P.forEach((p, i) => { if ((p[0] ? 'a' : 'c') === q) { const k = LF.c[p[6]]; if (!M.has(k)) M.set(k, { fr: k, n: L.c[p[6]], l: [] }); M.get(k).l.push(nF + i); } });
    for (const g of M.values()) { const k = g.l.length < 3 ? continent(g.fr) : g.fr; if (!N.has(k)) N.set(k, { fr: k, n: k === g.fr ? g.n : T(k), l: [] }); N.get(k).l.push(...g.l); }
    for (const g of N.values()) {
      g.l.sort((x, y) => (ne(x) || 9999) - (ne(y) || 9999) || P[x - nF][3].localeCompare(P[y - nF][3], 'fr') || x - y);
      const lot_ = [], sans = g.l.filter((c) => !ne(c)), D_ = new Map(); g.l.forEach((c) => { const d = Math.floor(ne(c) / 10) * 10; if (ne(c)) (D_.get(d) || D_.set(d, []).get(d)).push(c); });
      if (g.l.length < 24) lot_.push({ s: 0, a: 0, b: 0, l: g.l });
      else {
        let u = null; for (const [d, l] of [...D_].sort((x, y) => x[0] - y[0])) { if (!u) lot_.push(u = { a: d, b: d, l: [] }); u.l.push(...l); u.b = d; if (u.l.length >= 12) u = null; }
        if (u && lot_.length > 1) { lot_.pop(); const z = lot_[lot_.length - 1]; z.b = u.b; z.l.push(...u.l); }
        const m = lot_.length; lot_.forEach((z, i) => { z.s = m === 1 ? 0 : z.a === z.b ? 1 : !i ? 2 : i === m - 1 ? 3 : 4; }); if (sans.length) lot_.length > 1 && sans.length > 2 ? lot_.push({ s: 5, a: 0, b: 0, l: sans }) : lot_[lot_.length - 1].l.push(...sans);
      }
      const G_ = { c: q + '-' + code(g.fr), n: g.n, fr: g.fr, q, f: [], l: g.l };
      lot_.forEach((z) => { const t = z.l.length, n = Math.max(1, Math.floor(t / PAGE) + (t % PAGE >= PAGE / 2 ? 1 : 0)), lab = W.gen(z.s, z.a, z.b + (z.s === 2 ? 10 : 0), ne(z.l[0]), Math.max(...z.l.map(ne))), x = { fr: g.fr, q, n: g.n, l: z.l, s: z.s, c: G_.c, lab, k: 'n.' + G_.c + ['', '-' + z.a, '-avant-' + (z.b + 10), '-depuis-' + z.a, '-' + z.a + '-' + z.b, '-sans-date'][z.s] };
        x.nom = T({ c: 'Cinéastes', a: 'Acteurs' }[q]) + ', ' + g.n + (z.s ? ', ' + lab.replace(/^./, (y) => y.toLowerCase()) : ''); x.pages = Array.from({ length: n }, (_, p) => z.l.slice(p * PAGE, p === n - 1 ? t : (p + 1) * PAGE)); G_.f.push(x); GENS.push(x); });
      NOMS.set(G_.c, G_);
    }
  }
}
const famDe = (c) => FA[F[c][19]], pageDe = (c) => { const x = famDe(c); return Math.min(x.pages.length - 1, Math.floor((PLACE[c] - 1) / PAGE)); };
const maFamille = (c) => { const x = famDe(c); return { n: x.n, s: x.lab, i: PLACE[c], t: x.l.length, e: x.fr, nom: x.nom }; };
const grande = (x) => x.t === 'e' && x.f.pages.length > 1;
/* les autres collections : palmarès, sagas, thèmes, pays, genres, décennies.
   Leur clé vient du nom français, pour rester la même d'une version à l'autre et d'une langue à l'autre. */
const MINI = { p: 5, s: 3, t: 8, c: 6, h: 1, d: 1 }, FAM_COL = { p: 'Palmarès', s: 'Sagas', t: 'Thèmes', c: 'Pays', h: 'Genres', d: 'Décennies', q: 'Filmographies' };
const emp = (s) => { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
function monte() {
  const M = new Map(), aj = (t, id, n, c) => { const k = t + '.' + id; let x = M.get(k); if (!x) M.set(k, x = { k, n, t, l: [] }); x.l.push(c); };
  const ps = LF.pp.map((x) => x && code(x)), ss = LF.s.map(code), ts = LF.t.map(code), cs = LF.c.map(code);
  F.forEach((f, i) => { const g = L.g[f[2]], vus = new Set(); (f[10] || []).forEach((x) => { if (ps[x] && !vus.has(ps[x])) { vus.add(ps[x]); aj('p', ps[x], L.pp[x], i); } }); (f[18] || []).forEach((x) => aj('t', ts[x], L.t[x], i)); (f[16] || []).forEach((x) => aj('s', ss[x], L.s[x], i)); f[5].forEach((x) => aj('c', cs[x], L.c[x], i)); if (W.genres[g]) aj('h', g, W.genres[g], i); const d = Math.floor(f[1] / 10) * 10; if (d >= 1920) aj('d', d, T('Les années {0}', d), i); });
  const e = FA.concat(GENS).flatMap((x) => [{ k: x.k, n: x.nom, t: 'e', l: x.l, f: x }].concat(x.pages.length < 2 ? [] : x.pages.map((l, p) => ({ k: x.k + '.' + (p + 1), n: T('{0}, cartes {1} à {2}', x.nom, nf(p * PAGE + 1), nf(p * PAGE + l.length)), t: 'pg', l, f: x, p }))));
  return e.concat([...M.values()].filter((x) => x.l.length >= MINI[x.t]));
}
let DE = null, PARCLE = null;
const colsDe = (c) => { if (!DE) { DE = new Map(); COLS.forEach((x) => x.l.forEach((i) => { if (!DE.has(i)) DE.set(i, []); DE.get(i).push(x); })); } return DE.get(c) || []; };
const filmo = (c) => ({ k: 'q.' + cle(c), n: nomDe(c), t: 'q', l: P[c - nF][11], tete: c });
const collection = (k) => { if (!k) return null; if (k[0] === 'q') { const c = deCle(k.slice(2)); return c >= nF ? filmo(c) : null; } if (!PARCLE) PARCLE = new Map(COLS.map((x) => [x.k, x])); return PARCLE.get(k) || null; };
const nomCol = (x) => x.t === 'q' ? W.films(x.n) : x.n;
/* finir une collection donne un pack, plus gros si elle est longue */
const RECOMP = (n) => n >= 15 ? 'tapis' : n >= 6 ? 'avant' : 'seance';

/* ————— ce que le joueur possède ————— */
let R = new Map(), Q = new Map(), FINI = new Set(), brut = '', tSync = 0, vers = 0, versF = 0;            // R : clé → [reçues, parties] ; Q : carte → combien il en a
const a = (c) => Q.has(c), qte = (c) => Q.get(c) || 0, trouves = (l) => { let n = 0; for (const c of l) if (Q.has(c)) n++; return n; };
function lit() { brut = ls('pc-cartes') || ''; const o = PCCol.lire(brut); R = o.c; FINI = o.k; Q = new Map(); R.forEach((v, k) => { const c = deCle(k), n = v[0] - v[1]; if (c >= 0 && n > 0) Q.set(c, n); }); neufLit(); }
function ecrit() {
  vers++; brut = PCCol.texte(R, FINI); ls('pc-cartes', brut); neufEcrit(); pastille(arrivees); let ci = 0, ac = 0; Q.forEach((n, c) => { if (c >= nF) P[c - nF][0] ? ac++ : ci++; });
  [['n', Q.size], ['c', ci], ['a', ac], ['f', FINI.size]].forEach(([k, n]) => { if (n > num('pc-cartes-' + k)) ls('pc-cartes-' + k, String(n)); });
  stars(); clearTimeout(tSync); if (self.PCAcct && PCAcct.me()) tSync = setTimeout(synchro, 2500);
}
/* les cinéastes les plus connus qu'il possède : écrits au dos de la carte de membre, dans les stats */
function stars() { ls('cartes-stars', [...Q.keys()].filter((c) => c >= nF && !P[c - nF][0]).sort((x, y) => renom(y) - renom(x)).slice(0, 3).map((c) => P[c - nF][3]).join('|')); }
function synchro() { const s0 = PC.pts(); PCAcct.sync().then(() => { if (s0 >= 0 && PC.pts() < 0) avis(T('Ces bobines étaient déjà dépensées sur un autre appareil. Ton solde remonte à chaque partie.')); if ((ls('pc-cartes') || '') !== brut) { lit(); if (libre()) montre(); } else if (PC.pts() !== s0 && vue[0] === 'packs' && libre() && $('achats')) $('achats').innerHTML = rayons(); bourse(); }, () => { tFrais = 0; }); }
/* en arrivant et en revenant sur la page : ce qui a été dépensé sur un autre appareil est su avant d'acheter ici */
let tFrais = 0; const frais = () => { if (pret && self.PCAcct && PCAcct.me() && Date.now() - tFrais > 15000) { tFrais = Date.now(); synchro(); } };
document.addEventListener('visibilitychange', () => { if (!document.hidden && libre()) frais(); }); addEventListener('online', () => { if (libre()) frais(); });
/* les cartes jamais touchées brillent, celles qui n'ont pas encore rejoint leur page attendent qu'on l'ouvre pour se poser dans leur case. Gardé sur l'appareil, sans passer par le compte */
let NEUF = new Set(), POSE = new Set(), arrivees = num('cartes-nb');
const neufLit = () => { [NEUF, POSE] = ['cartes-neuf', 'cartes-pose'].map((k) => new Set((ls(k) || '').split('.').filter(Boolean).map(deCle).filter((c) => c >= 0 && a(c)))); };
const neufEcrit = () => { ls('cartes-neuf', [...NEUF].slice(-60).map(cle).join('.')); ls('cartes-pose', [...POSE].slice(-300).map(cle).join('.')); };
const pastille = (n) => { arrivees = n; ls('cartes-nb', String(n)); const b = $('nba'); if (b) { b.hidden = !n; b.textContent = n ? '+' + nf(n) : ''; } };
const prend = (c) => { if (!a(c)) { NEUF.add(c); POSE.add(c); arrivees++; } const k = cle(c), v = R.get(k) || [0, 0]; R.delete(k); R.set(k, [v[0] + 1, v[1]]); const n = qte(c) + 1; Q.delete(c); Q.set(c, n); };
const rend = (c, n) => { const k = cle(c), v = R.get(k); if (!v) return; v[1] += n || 1; const q = v[0] - v[1]; if (q > 0) Q.set(c, q); else { Q.delete(c); NEUF.delete(c); POSE.delete(c); } };
const doubles = () => [...Q].filter(([, n]) => n > 1).map(([c]) => c), prixDoubles = (l) => l.reduce((s, c) => s + (qte(c) - 1) * REV[fam(c)], 0);
function revend(l) { const g = prixDoubles(l); if (!g) return 0; let nv = 0; l.forEach((c) => { nv += qte(c) - 1; rend(c, qte(c) - 1); }); plus('pc-rev', g); plus('pc-nb-vendu', nv); ecrit(); bourse(true); SON.rare(2); return g; }
/* les packs gratuits : la Séance du jour, ceux des collections finies et ceux du podium de la semaine */
const jourLibre = () => (ls('pc-cartes-jour') || '') < PC.day(), cadeaux = (k) => PC.cadeaux(k);
const moyen = (k) => k === 'seance' && jourLibre() ? 'jour' : cadeaux(k) ? 'cadeau' : PC.pts() >= PACKS.PK[k].prix ? 'points' : '';

/* ————— le tirage : 81 % de films, 14 % d'acteurs, 5 % de cinéastes. Sur quatre films, deux viennent des plus connus, un de tout le catalogue
   et un de la série où le joueur a déjà le plus de cartes, toujours une qui lui manque : au pur hasard, aucune série de 20 ne se finirait, même en 150 Tapis rouges ————— */
const pris1 = (l) => l[Math.floor(Math.random() * l.length)];
/* les séries commencées, celle où il a le plus de cartes d'abord ; à égalité, la plus connue */
let SERIES = null;
function commencees() {
  if (!SERIES) SERIES = FA.flatMap((x) => x.pages).map((l) => ({ l, r: l.reduce((z, c) => z + F[c][8], 0) / l.length / 100 }));
  return SERIES.map(({ l, r }) => ({ l, r, n: trouves(l) })).filter((x) => x.n && x.n < x.l.length).sort((x, y) => y.n + y.r - x.n - x.r);
}
function tire(k) {
  const n = PACKS.PK[k].n, l = new Set(), TX = PACKS.TAUX, S = commencees(), suit = () => { for (const x of S) { const r = x.l.filter((c) => !a(c) && !l.has(c)); if (r.length) return pris1(r); } return pris1(PAR.connus); };
  while (l.size < n) { const x = Math.random(), y = Math.random(); l.add(x < TX.cineaste ? pris1(PAR.c) : x < TX.cineaste + TX.acteur ? pris1(PAR.a) : y < .25 ? suit() : y < .75 ? pris1(PAR.connus) : pris1(PAR.f)); }
  return [...l];
}
/* la star du pack : le cinéaste d'abord, sinon l'acteur, sinon le film le plus connu */
function mise(k, l, avant) {
  const r = l.slice().sort((x, y) => rang(y) - rang(x) || renom(y) - renom(x)), s = r[0], o = objet(s, 1), d = { cle: 'x', pack: k, fam: FAMILLE[fam(s)], carte: o, double: avant.has(s), graine: 3 + Math.floor(Math.random() * 9e4) * 2, autres: r.slice(1, 5).map((c) => FAMILLE[fam(c)]) };
  d.r = d.fam; d.star = s; d.pays = o.pays;
  if (s < nF) { const ds = F[s][3], x = famDe(s); d.seul = ds.length === 1; d.mots = [o.c, String(o.y)]; d.titre = o.t; if (x.st) d.studio = { n: x.n, s: String(o.y), e: D.encres(x.fr) }; if (ds.length === 1) { const i = CIN.get(ds[0]), p = i !== undefined && P[i - nF]; if (p) d.signe = [p[2], p[3]].filter(Boolean); else { const m = G[ds[0]].split(' '), z = m.pop(); d.signe = [m.join(' '), z].filter(Boolean); } } else d.signe = noms(ds).slice(0, 3); } else { const p = P[s - nF]; d.mots = [o.c, o.role]; d.lien = objet(p[11].slice().sort((x, y) => F[y][8] - F[x][8])[0]); d.titre = o.p && (o.p + o.n).length < 13 ? o.p + ' ' + o.n : o.n; }
  return d;
}

/* ————— les sons, fabriqués sur place ————— */
const SON = (() => {
  let c, g, bruit;
  const ok = () => { if (ls('cadreum-frise-son') === '0') return false; try { if (!c) { c = new (self.AudioContext || self.webkitAudioContext)(); self.__pcAC = c; g = c.createDynamicsCompressor(); const m = c.createGain(); m.gain.value = 1.3; g.connect(m); m.connect(c.destination); bruit = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } if (c.state === 'suspended') c.resume(); return true; } catch { return false; } };
  const note = (f, t, d, v, type, f2) => { const o = c.createOscillator(), e = c.createGain(), z = c.currentTime + t; o.type = type || 'triangle'; o.frequency.setValueAtTime(f, z); if (f2) o.frequency.exponentialRampToValueAtTime(f2, z + d); e.gain.setValueAtTime(.0001, z); e.gain.exponentialRampToValueAtTime(v, z + .012); e.gain.exponentialRampToValueAtTime(.0001, z + d); o.connect(e); e.connect(g); o.start(z); o.stop(z + d + .05); };
  const souffle = (t, d, v, f0, f1, q) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), e = c.createGain(), z = c.currentTime + t; s.buffer = bruit; s.loop = true; b.type = 'bandpass'; b.Q.value = q || .8; b.frequency.setValueAtTime(f0, z); b.frequency.exponentialRampToValueAtTime(f1, z + d); e.gain.setValueAtTime(.0001, z); e.gain.exponentialRampToValueAtTime(v, z + Math.min(.08, d * .3)); e.gain.exponentialRampToValueAtTime(.0001, z + d); s.connect(b); b.connect(e); e.connect(g); s.start(z, Math.random()); s.stop(z + d + .05); };
  const joue = (f) => (...x) => { if (ok()) try { f(...x); } catch { /* sans son */ } };
  return {
    reveil: joue(() => {}),
    tourne: joue(() => souffle(0, .2, .15, 620, 2300, .9)),
    dechire: joue((p) => souffle(0, .1, .26 + p * .3, 1400 + p * 2600, 2600 + p * 3200, 1.2)),
    boum: joue(() => { note(120, 0, .55, .8, 'sine', 36); souffle(0, .5, .5, 4200, 260, .5); [1318, 1760, 2349].forEach((f, i) => note(f, .06 + i * .05, .5, .07, 'sine')); }),
    info: joue((i) => { souffle(0, .05, .5, 2600, 900, 1.6); note(190, 0, .09, .4, 'sine', 70); souffle(0, .22, .12, 500, 2400); note([392, 494, 587][i], .05, .36, .24); note([784, 988, 1175][i], .07, .32, .07, 'sine'); }),
    star: joue((f) => { note(98, 0, .7, .7, 'sine', 41); souffle(0, .7, .42, 5200, 380, .5); const n = { film: [523, 659, 784], acteur: [523, 659, 784, 1047], cineaste: [523, 659, 784, 1047, 1319, 1568] }[f]; n.forEach((x, i) => { note(x, .08 + i * .075, .85, .2); note(x * 2, .1 + i * .075, .6, .05, 'sine'); }); if (f === 'cineaste') for (let i = 0; i < 9; i++) note(2093 + Math.random() * 2600, .6 + i * .07, .35, .035, 'sine'); }),
    carte: joue((i) => { souffle(0, .08, .42, 2400, 900, 1.4); note(520 + i * 26, .02, .14, .2); }),
    pose: joue(() => { souffle(0, .07, .5, 700, 180, .8); note(165, 0, .12, .5, 'sine', 72); }),
    file: joue((i) => { souffle(0, .1, .16, 900, 3200, 1.3); note(620 + i * 22, .03, .09, .07); }),
    tampon: joue(() => { note(110, 0, .28, .9, 'sine', 42); souffle(0, .14, .6, 1600, 160, .6); [659, 988, 1319].forEach((x, i) => note(x, .12 + i * .07, .5, .13)); }),
    rare: joue((r) => (r === 3 ? [784, 1047, 1319, 1568] : [659, 988]).forEach((x, i) => note(x, i * .07, .5, .17))),
  };
})();
const vibre = (m) => { try { navigator.vibrate?.(m); } catch { /* rien */ } };

/* ————— l'ouverture : une ligne de temps qu'on déroule du doigt, puis d'un toucher à l'autre ————— */
let O = null;
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches, vite = () => ls('pc-cartes-vite') === '1';
const taille = () => { const e = Math.min(innerWidth / 390, innerHeight / 844); $('scene').style.transform = `scale(${e}) translate(-50%,-50%)`; return e; };
addEventListener('resize', () => { if (!$('ouv').hidden) taille(); });
let force = null;                                                                     // tirage imposé, pour les essais
function achete(k) {
  if (!pret) { voulu = k; if (panne) charge(); return avancee(); }
  const m = moyen(k), pk = PACKS.PK[k]; if (!m && !force) { avis(pl(pk.prix - PC.pts(), 'Encore {0} bobine pour ce pack.', 'Encore {0} bobines pour ce pack.')); return; }
  const avant = new Set(Q.keys()), l = force || tire(k); force = null;
  if (m === 'jour') ls('pc-cartes-jour', PC.day()); else if (m === 'cadeau') plus('pc-cadu-' + k, 1); else if (m === 'points') plus('pc-dep', pk.prix);
  l.forEach(prend); PLACES.clear(); plus('pc-packs-' + k, 1); ['f', 'a', 'c'].forEach((x) => { const n = l.filter((c) => fam(c) === x).length; if (n) plus('pc-tir-' + x, n); });
  const gagnes = recompense(l); ecrit(); bourse(true); track('pack-' + k + (m === 'points' ? '' : '-offert'));
  const vol = !calme && libre() && vue[0] === 'packs' && PQ[MAN.devant] === k && document.querySelector('.pq.av:not(.dos)'), v0 = vol && vol.getBoundingClientRect();
  const d = mise(k, l, avant), s = OUV.ouverture(d); SON.reveil();
  document.documentElement.style.overflow = 'hidden'; EV = null; $('cont').hidden = true;
  $('ouv').hidden = false; $('nuit').style.backgroundImage = `radial-gradient(ellipse 90% 62% at 50% 52%,${pk.fond2}80,transparent 78%)`;
  const lu = $('lueur'); lu.style.transition = 'none'; lu.style.opacity = 0; lu.style.background = `radial-gradient(ellipse 90% 62% at 50% 52%,${s.fond[0]},${s.fond[1]} 78%)`;
  $('scene').innerHTML = `<style>${s.css}</style>${s.html}<div id="doigt"></div>`; OUV.peins($('scene'), d); const ech = taille(); setTimeout(() => { if (!$('ouv').hidden) document.body.classList.add('plein'); }, calme ? 0 : 320);
  $('suite').hidden = true; $('suite').textContent = T('Voir les {0} cartes', l.length); $('passer').hidden = true;
  $('aide').hidden = false; $('aide').innerHTML = `${T('Déchire le pack')}<small>${T('Glisse le doigt sur le haut du pack, ou touche-le')}</small>`;
  const A = $('scene').getAnimations({ subtree: true }).filter((x) => x.effect.getTiming().iterations === 1), t = s.t;
  O = { d, k, l, avant, gagnes, t, A, ech, etat: 'attente', p: 0, x: null, fait: new Set(), der: 0 }; A.forEach((x) => x.pause()); heure(.25);
  /* le paquet du manège s'avance jusqu'à la scène d'ouverture */
  if (!calme) $('nuit').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
  if (v0) {
    const q = $('scene').querySelector('.pk'), v1 = q.getBoundingClientRect(), m = getComputedStyle(q).transform, c = (r) => [(r.left + r.right) / 2, (r.top + r.bottom) / 2], [x0, y0] = c(v0), [x1, y1] = c(v1); vol.style.visibility = 'hidden';
    q.animate([{ transform: `translate(${((x0 - x1) / ech).toFixed(1)}px,${((y0 - y1) / ech).toFixed(1)}px) ${m === 'none' ? '' : m} scale(${(vol.offsetWidth / v1.width).toFixed(4)})` }, { transform: m }], { duration: 480, easing: 'cubic-bezier(.35,0,.12,1)' }).onfinish = () => { vol.style.visibility = ''; };
    [$('aide'), $('doigt')].forEach((e) => e && e.animate([{ opacity: 0 }, { opacity: 0, offset: .6 }, { opacity: 1 }], { duration: 720 }));
  }
  if (calme) finOuv();
}
const heure = (x) => { O.h = x; O.A.forEach((b) => { b.currentTime = x * 1000; }); };
const allume = (d, o) => { const l = $('lueur'); l.style.transition = `opacity ${d}s ease-out`; l.style.opacity = o === undefined ? 1 : o; };
function part(x) { const o = O; o.etat = 'joue'; $('passer').hidden = false; $('aide').hidden = true; $('doigt')?.remove(); if (x !== undefined) heure(x); o.A.forEach((b) => b.play()); requestAnimationFrame(suit); }
/* suit l'heure de l'animation : sons, vibrations, fin */
function suit() {
  const o = O; if (!o || o.etat !== 'joue') return; const x = (o.A[0].currentTime || 0) / 1000, t = o.t; o.h = x;
  const e = (k, q, f) => { if (x >= q && !o.fait.has(k)) { o.fait.add(k); if (x < q + .5) f(); } };
  if (x < t.bou && x - o.der > .07) { o.der = x; SON.dechire(Math.max(0, (x - t.sec) / (t.bou - t.sec))); }
  e('bou', t.bou, () => { allume(.35, vite() ? 1 : .3); SON.boum(); vibre(40); if (vite()) heure(t.st - .02); });
  if (!vite()) t.i.forEach((q, i) => e('i' + i, q, () => { SON.info(i); vibre(12); }));
  e('st', t.st, () => { allume(.25); SON.star(o.d.r); vibre(o.d.r === 'cineaste' ? [60, 40, 120] : 60); });
  allege(x); if (x >= t.fin + .3) return finOuv();
  requestAnimationFrame(suit);
}
/* ce qui a fini de jouer s'en va : la mémoire graphique du téléphone est comptée, et la carte touchée en a besoin */
const retire = (q) => $('scene').querySelectorAll(q).forEach((e) => e.remove());
function allege(x) { const o = O, t = o.t; if (!o.l1 && x > t.bou + 1.1) { o.l1 = 1; retire('.lu0,.lu1,.lu2'); } if (!o.l2 && x > t.st + .12) { o.l2 = 1; retire('.po,.pv,.pbo'); } }
function finOuv() { const o = O; if (!o || o.etat === 'fini') return; if (!o.fait.has('st')) SON.star(o.d.r); o.etat = 'fini'; $('doigt')?.remove(); $('aide').hidden = true; $('passer').hidden = true; allume(0); retire('.lu0,.lu1,.lu2,.po,.pv,.pbo,.ond,.ecl'); heure(o.t.T); $('suite').hidden = false; }
/* toucher l'écran avance d'une étape */
function etape() { const o = O, t = o.t, l = (vite() ? [t.bou, t.st] : [t.bou, ...t.i, t.re, t.fin]).filter((q) => q > o.h + .06); heure(l.length ? l[0] : t.fin + .3); }
/* la page des packs ne compte plus tant que l'ouverture la recouvre */
{ const vu = () => { if ($('ouv').hidden && $('cont').hidden) document.body.classList.remove('plein'); }, m = new MutationObserver(vu); ['ouv', 'cont'].forEach((i) => m.observe($(i), { attributes: true, attributeFilter: ['hidden'] })); }
const zone = $('ouv');
zone.addEventListener('pointerdown', (e) => { if (!O || e.target.closest('button')) return; O.x = e.clientX; O.x0 = e.clientX; O.t0 = performance.now(); if (O.etat === 'attente') { SON.reveil(); try { zone.setPointerCapture(e.pointerId); } catch { /* sans capture */ } } });
zone.addEventListener('pointermove', (e) => { const o = O; if (!o || o.etat !== 'attente' || o.x === null) return; const p = Math.min(1, Math.abs(e.clientX - o.x0) / (215 * o.ech)); if (Math.abs(p - o.p) < .004) return; if (p > .06) $('doigt')?.remove(); if (Math.abs(p - o.p) > .035 || p - o.der > .035) SON.dechire(p); o.p = p; heure(o.t.sec + (o.t.bou - o.t.sec) * p); if (p >= 1) { vibre(20); o.der = 99; part(o.t.bou - .01); } });
const leve = (ev) => { const o = O; if (!o || o.x === null) return; const bouge = o.p > .05; o.x = null; if (o.etat === 'joue') { if (performance.now() - o.t0 < 400) etape(); return; } if (o.etat === 'fini') { const s = $('scene').querySelector('.sta'), r = s && s.getBoundingClientRect(); if (r && ev && ev.type === 'pointerup' && performance.now() - o.t0 < 500 && ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom) ouvre(o.d.star, s); return; } if (o.etat !== 'attente') return; if (!bouge || o.p > .55) return part(o.t.sec + (o.t.bou - o.t.sec) * o.p); const rev = () => { if (O !== o || o.etat !== 'attente' || o.x !== null) return; o.p = Math.max(0, o.p - .09); heure(o.p ? o.t.sec + (o.t.bou - o.t.sec) * o.p : .25); if (o.p) requestAnimationFrame(rev); }; rev(); };
zone.addEventListener('pointerup', leve); zone.addEventListener('pointercancel', leve);
$('passer').onclick = () => finOuv(); $('suite').onclick = () => contenu();

/* une collection de trois cartes ou plus, enfin complète : un pack offert */
function recompense(l) {
  const V = new Map(); l.forEach((c) => colsDe(c).forEach((x) => V.set(x.k, x))); Q.forEach((n, c) => { if (c >= nF && P[c - nF][11].length >= 3) V.set('q.' + cle(c), filmo(c)); });
  return [...V.values()].filter((x) => x.l.length >= 3 && !FINI.has(emp(x.k)) && x.l.every(a)).map((x) => { FINI.add(emp(x.k)); const k = RECOMP(x.l.length); plus('pc-cad-' + k, 1); track('collection'); return { x, k }; });
}

/* ————— le contenu du pack, sur un seul écran : une carte en grand, et le reste du paquet tenu en main dessous.
   On glisse, ou on touche une carte de la main : elle monte et se retourne. Les écarts tournent en rond, la main reste pleine des deux côtés.
   Dans la main, chaque carte a sa petite image ; la grande n'est dessinée que pour celles qui montent, pour ne pas peser sur le téléphone. ————— */
const etiquettePack = (k) => PACKS.PK[k].titre, UNPACK = (k) => T({ seance: 'une Séance', avant: 'une Avant-première', tapis: 'un Tapis rouge' }[k]);
let EV = null;
const evEcart = (i, x) => { const n = EV.n, k = ((i - x) % n + n) % n; return k > n / 2 ? k - n : k; }, evIci = () => ((Math.round(EV.p) % EV.n) + EV.n) % EV.n;
function contenu() {
  const o = O, star = o.d.star, l = [star].concat(o.l.filter((c) => c !== star).sort((x, y) => rang(x) - rang(y) || x - y)), fl = (d) => `<button type="button" class="fl ${d < 0 ? 'gauche' : 'droite'}" data-pas="${d}" aria-label="${T(d < 0 ? 'Carte précédente' : 'Carte suivante')}">${d < 0 ? FLG : FLD}</button>`;
  $('cont').firstElementChild.innerHTML = `<div class="evh"><h2>${etiquettePack(o.k)}</h2><div id="evd"><button class="evp" type="button" id="tout">${T('Tout retourner')}</button></div></div><div class="ev" id="ev"><div id="evf"></div><div id="evg"></div>${fl(-1)}${fl(1)}<div class="evc" id="evc" aria-live="polite"><b></b><em></em></div><div id="evn"></div></div><div class="evb" id="pied"></div>`;
  $('scene').textContent = ''; $('ouv').hidden = true; $('cont').hidden = false; O = null;
  EV = { o, l, n: l.length, p: 0, cible: null, vus: new Set([star]), P: [], G: new Map(), im: 0, son: 0, d: null, dit: -1 };
  $('evf').innerHTML = l.map((c, i) => `<div class="evk petite" data-i="${i}"><span>${i ? D.dos(1, rang(c)) : recto(c, .5, 1)}</span></div>`).join(''); EV.P = [...$('evf').children];
  evPied(false); evMesure(); evPeint(); [1, EV.n - 1].forEach(evGrande);
  if (!calme) $('evf').animate([{ transform: 'translateY(60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.2,.9,.25,1.08)', fill: 'backwards' });
  incline(true); const z = $('ev'); z.onpointerdown = evPrend; z.onpointermove = evGlisse; z.onpointerup = z.onpointercancel = evLache; z.onpointerleave = evDroit;
  z.onclick = (e) => { const b = e.target.closest('[data-pas]'); if (b) evVa(+b.dataset.pas); else if (!e.detail && e.target.closest('.grande')) evOuvre(); };
  $('tout').onclick = () => { const e = EV, r = l.map((c, i) => i).filter((i) => !e.vus.has(l[i])).sort((x, y) => Math.abs(evEcart(x, e.p)) - Math.abs(evEcart(y, e.p))); $('tout').disabled = true; r.forEach((i, j) => setTimeout(() => { if (EV === e) evMontre(i); }, j * (e.n > 10 ? 80 : 130))); };
}
/* les tailles : la grande carte prend les deux tiers de la hauteur, la main le reste, et le compteur passe entre les deux */
function evMesure() {
  const z = $('ev'); if (!z || !EV) return; const W_ = z.clientWidth, H = z.clientHeight, R_ = 440 / 300, e = EV; e.W = W_; e.H = H; e.R = R_;
  e.w = Math.round(Math.min(W_ * .27, H * .165)); e.b = Math.round(Math.min(W_ * .76, H * .655 / R_, (H - e.w * (R_ + .34) - 44) / R_)); e.m = (e.n - 1) / 2; e.f0 = e.w * .56; e.L = Math.min(W_ / 2 - e.w * .34, e.w * .74 * e.m); e.r = W_ * 1.25;
  z.style.setProperty('--w', e.w + 'px'); z.style.setProperty('--b', e.b + 'px'); z.querySelectorAll('.fl').forEach((f) => { f.style.top = e.b * R_ / 2 - 28 + 'px'; }); $('evc').style.top = e.b * R_ + 9 + 'px';
  const h = $('cont').querySelector('h2'); h.style.fontSize = ''; for (let s = 25; s > 13 && h.scrollWidth > h.clientWidth; s--) h.style.fontSize = s + 'px';
}
/* la place d'une carte selon son écart à celle du milieu */
function evPose(k) {
  const e = EV, a_ = Math.abs(k), s = k < 0 ? -1 : 1, dx = s * (a_ <= 1 ? e.f0 * a_ : e.f0 + (e.L - e.f0) * ((a_ - 1) / Math.max(1, e.m - 1)) ** .86), q = { x: e.W / 2 + dx, y: e.H - e.w * e.R * .5 - e.w * .34 + e.r - Math.sqrt(e.r * e.r - dx * dx), r: Math.asin(dx / e.r) * 57.296, s: e.w, o: Math.min(1, Math.max(0, e.m + .5 - a_) * 2) };
  if (a_ >= 1) return q; let t = Math.min(1, (1 - a_) / .84); t = t * t * (3 - 2 * t); const m = (x, y) => x + (y - x) * t;
  return { x: m(q.x, e.W / 2), y: m(q.y, e.b * e.R / 2 + 4), r: m(q.r, 0), s: m(q.s, e.b), o: 1 };
}
function evGrande(i) {
  const e = EV; let g = e.G.get(i); if (g) return g; const c = e.l[i], v = e.vus.has(c);
  g = document.createElement('button'); g.type = 'button'; g.className = `evk grande r${rang(c)}${v ? '' : ' dos'}`; g.dataset.i = i; g.style.visibility = 'hidden'; g.setAttribute('aria-label', v ? T('{0}, voir la carte', nomDe(c)) : T('Retourner la carte'));
  g.innerHTML = `<span class="tour"><span class="face">${recto(c, 1, 1)}<span class="reflet"></span></span><span class="face">${D.dos(1, rang(c))}</span></span>`; $('evg').append(g); e.G.set(i, g); return g;
}
function evPeint() {
  const e = EV, n = Math.round(e.p), ici = evIci();
  for (let i = 0; i < e.n; i++) {
    const k = evEcart(i, e.p), a_ = Math.abs(k), q = evPose(k), haut = a_ < 1, P_ = e.P[i], g = haut ? evGrande(i) : e.G.get(i), vp = haut || q.o < .01 ? 'hidden' : 'visible', z = String(Math.round(1000 - a_ * 50));
    if (P_.style.visibility !== vp) P_.style.visibility = vp;
    if (!haut) { P_.style.transform = `translate(${(q.x - e.w / 2).toFixed(1)}px,${(q.y - e.w * e.R / 2).toFixed(1)}px) rotate(${q.r.toFixed(2)}deg)`; P_.style.opacity = q.o.toFixed(2); if (P_.style.zIndex !== z) P_.style.zIndex = z; if (g) { if (a_ > 2.5) { g.remove(); e.G.delete(i); } else g.style.visibility = 'hidden'; } } else { g.style.visibility = FC && FC.de === g ? 'hidden' : 'visible'; g.style.zIndex = z; g.style.transform = `translate(${(q.x - e.b / 2).toFixed(1)}px,${(q.y - e.b * e.R / 2).toFixed(1)}px) rotate(${q.r.toFixed(2)}deg) scale(${(q.s / e.b).toFixed(4)})`; g.tabIndex = i === ici ? 0 : -1; }
  }
  const f = Math.abs(e.p - n); if (f < .28) evMontre(ici); $('evc').style.opacity = Math.max(0, 1 - f * 6).toFixed(2);
  if (e.dit !== ici && f < .28) { e.dit = ici; evDit(); }
}
function evDit() { const e = EV, c = e.l[e.dit], [b, m] = $('evc').children, d = e.o.avant.has(c); b.textContent = `${e.dit + 1} / ${e.n}`; m.textContent = T(!d ? 'Nouvelle' : e.vendu ? 'Vendue' : 'Double'); m.className = d ? 'dbl' : ''; }
/* la carte se montre : en grand elle se retourne, dans la main elle change de face */
function evMontre(i) {
  const e = EV, c = e.l[i]; if (e.vus.has(c)) return; e.vus.add(c); const g = e.G.get(i), P_ = e.P[i].firstElementChild, r = rang(c);
  if (g) { g.classList.remove('dos'); if (r > 1) g.classList.add('ecl'); g.setAttribute('aria-label', T('{0}, voir la carte', nomDe(c))); }
  P_.innerHTML = recto(c, .5, 1); if (!calme && !g) P_.animate([{ transform: 'scaleX(.05)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
  SON.carte(e.son++ % 14); if (r > 1) { SON.rare(r); vibre(25); }
  if (e.vus.size === e.n) setTimeout(() => { if (EV === e) bilan(e.o); }, 450);
}
const evOuvre = () => { const c = EV.l[evIci()]; if (EV.vus.has(c)) ouvre(c, EV.G.get(evIci())); };
function evAnime() { const e = EV; if (!e || e.cible === null || $('cont').hidden) { if (e) e.im = 0; return; } const d = e.cible - e.p; e.p += calme ? d : d * .18; if (Math.abs(d) < .003 || calme) { e.p = e.cible; e.cible = null; } evPeint(); if (e.cible === null) { e.im = 0; [1, -1].forEach((x) => evGrande((evIci() + x + e.n) % e.n)); } else e.im = requestAnimationFrame(evAnime); }
function evVers(x) { EV.cible = x; if (!EV.im) EV.im = requestAnimationFrame(evAnime); }
function evVa(d) { evVers(Math.round(EV.cible === null ? EV.p : EV.cible) + d); }
function evPrend(ev) {
  const e = EV; if (!e || e.d || ev.target.closest('[data-pas],.note')) return; const k = ev.target.closest('.evk'), i = k ? +k.dataset.i : -1, t = performance.now();
  e.d = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, t0: t, m: 0, p: e.p, lx: ev.clientX, lt: t, v: 0, b: 0, i, main: ev.clientY - $('ev').getBoundingClientRect().top > e.b * e.R + 6 }; e.cible = null; try { $('ev').setPointerCapture(ev.pointerId); } catch { /* sans capture */ } evIncline(ev);
}
/* la grande carte suit le doigt, ou la souris qui passe dessus */
function evIncline(ev) {
  const e = EV, r = $('ev').getBoundingClientRect(), i = evIci(), g = e.G.get(i), x = (ev.clientX - r.left - (e.W - e.b) / 2) / e.b, y = (ev.clientY - r.top - 4) / (e.b * e.R), d = e.d;
  if (calme || !g || g.classList.contains('dos') || (d ? d.main || d.i !== i : x < 0 || x > 1 || y < 0 || y > 1)) return evDroit();
  const b = (v) => Math.max(0, Math.min(1, v)); evPenche(g, b(x), b(y), 1);
}
function evPenche(g, X, Y, f, o) {
  const e = EV; if (!g || g.classList.contains('dos')) return; if (e.inc && e.inc !== g) evDroit(); e.inc = g; const s = g.style; g.classList.add('vif'); s.setProperty('--ix', ((.5 - Y) * 20 * f).toFixed(1) + 'deg'); s.setProperty('--iy', ((X - .5) * 26 * f).toFixed(1) + 'deg'); s.setProperty('--rx', (100 - X * 100).toFixed(1) + '%'); s.setProperty('--ry', (100 - Y * 100).toFixed(1) + '%'); s.setProperty('--rf', o === undefined ? '.5' : o.toFixed(2));
}
function evDroit() { const g = EV && EV.inc; if (!g) return; EV.inc = null; g.classList.remove('vif'); g.style.setProperty('--ix', '0deg'); g.style.setProperty('--iy', '0deg'); }
function evGlisse(ev) {
  const e = EV, d = e && e.d; if (e && !d && ev.pointerType === 'mouse') return ev.target.closest('.note,[data-pas]') ? evDroit() : evIncline(ev); if (!d || ev.pointerId !== d.id) return; evIncline(ev); const t = performance.now(), dx = ev.clientX - d.x; if (Math.abs(dx) > 6) d.b = 1; if (Math.abs(ev.clientY - d.y) > 9) d.m = 1; if (!d.b) return;
  d.v = .7 * d.v + .3 * (ev.clientX - d.lx) / Math.max(1, t - d.lt); d.lx = ev.clientX; d.lt = t; e.p = d.p - dx / (d.main ? e.W * .115 : e.W * .42); if (!e.pe) e.pe = requestAnimationFrame(() => { e.pe = 0; if (EV === e) evPeint(); });
}
function evLache(ev) {
  const e = EV, d = e && e.d; if (!d || ev.pointerId !== d.id) return; e.d = null; evDroit(); const de = Math.round(d.p);
  if (!d.b) { if (ev.type === 'pointerup' && d.i === evIci() && Math.abs(e.p - de) < .2) { evVers(de); return d.m || performance.now() - d.t0 > 500 ? undefined : evOuvre(); } return evVers(de + (d.i >= 0 && ev.type === 'pointerup' ? evEcart(d.i, de) : 0)); }
  const x = e.p - d.v * (d.main ? 3.2 : 1.3); if (d.main) return evVers(Math.round(x)); let c = Math.max(de - 1, Math.min(de + 1, Math.round(x))); if (c === de && Math.abs(e.p - d.p) > .2) c += e.p > d.p ? 1 : -1; evVers(c);
}
addEventListener('resize', () => { if (EV && !$('cont').hidden) { evMesure(); evPeint(); } });
/* les deux boutons du bas : ranger, et ouvrir la suite (le pack gagné d'abord) */
function evPied(fin) {
  const k = EV.o.k, m = moyen(k), kg = fin && ['tapis', 'avant', 'seance'].find((q) => EV.o.gagnes.some((y) => y.k === q) && cadeaux(q));
  $('pied').innerHTML = `<button class="${m || kg ? 'gris' : 'vert'}" type="button" id="range">${T(m || kg ? 'Ranger' : 'Ranger mes cartes')}</button>${kg ? `<button class="vert" type="button" id="gagne">${T('Ouvrir le pack gagné')}</button>` : m ? `<button class="vert" type="button" id="encore">${T(k === 'tapis' ? 'En ouvrir un autre' : 'En ouvrir une autre')}${m === 'points' ? `<span class="px">${nf(PACKS.PK[k].prix)} ${piece(20)}</span>` : ''}</button>` : ''}`;
  $('pied').classList.toggle('un', !(m || kg)); if ($('encore')) $('encore').onclick = () => achete(k); if ($('gagne')) $('gagne').onclick = () => achete(kg); $('range').onclick = range;
}
/* ranger : les cartes encore à l'écran filent vers l'onglet Album, qui compte les nouvelles */
let enVol = 0;
function range() {
  const e = EV; if (calme || !e || enVol) { ferme(); return va('album'); }
  const r = $('evf').getBoundingClientRect(), i = evIci(), g = e.G.get(i), z = document.createElement('div'), L_ = e.P.map((n, j) => ({ n, j, k: Math.abs(evEcart(j, e.p)) })).filter((x) => x.j !== i && x.n.style.visibility !== 'hidden' && +x.n.style.opacity > .2).sort((x, y) => x.k - y.k); if (g) { evDroit(); L_.unshift({ n: g, j: i, k: 0 }); }
  const neuves = e.l.filter((c) => !e.o.avant.has(c)).length, n0 = Math.max(0, arrivees - neuves); z.id = 'vol'; z.innerHTML = '<i></i><div></div>'; const d = z.lastChild; d.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;--w:${e.w}px;--b:${e.b}px`;
  L_.slice().reverse().forEach((x) => d.append(x.n)); document.body.append(z); enVol = 1; ferme(); va('album'); pastille(n0); z.firstChild.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, fill: 'forwards' });
  const b = document.querySelector('#seg [data-va=album]'), q = b.getBoundingClientRect(), X = q.left + q.width / 2 - r.left, Y = q.top + q.height / 2 - r.top, pas = Math.min(46, 620 / L_.length); let vus = 0;
  L_.forEach((x, k) => {
    const w = x.n.offsetWidth, h = x.n.offsetHeight, de = x.n.style.transform;
    x.n.animate([{ transform: de, opacity: 1 }, { opacity: 1, offset: .82 }, { transform: `translate(${(X - w / 2).toFixed(1)}px,${(Y - h / 2).toFixed(1)}px) rotate(${k % 2 ? 16 : -14}deg) scale(${(26 / w).toFixed(3)})`, opacity: .2 }], { duration: 520, delay: k * pas, easing: 'cubic-bezier(.55,-.08,.6,.96)', fill: 'both' }).onfinish = () => {
      x.n.remove(); vus++; SON.file(k % 14); b.animate([{ transform: 'none' }, { transform: 'scale(1.09)' }, { transform: 'none' }], { duration: 170 }); const n = Math.round(neuves * vus / L_.length); if (n) pastille(n0 + n); if (vus === L_.length) { vibre(18); z.remove(); enVol = 0; setTimeout(() => { if (vue[0] === 'album' && !enVol) pastille(0); }, 2400); }
    };
  });
  setTimeout(() => { if (z.isConnected) { z.remove(); enVol = 0; } }, 2600);
}
/* tout est retourné : les doubles à revendre, et ce que le paquet a fait gagner, une ligne à la fois */
function bilan(o) {
  if ($('cont').hidden || !EV || EV.o !== o) return; const db = o.l.filter((c) => o.avant.has(c)), rv = prixDoubles(db), e = EV;
  $('evd').innerHTML = rv ? `<button class="evp" type="button" id="rev">${T(db.length > 1 ? 'Revendre mes doubles' : 'Revendre mon double')}<b>+${nf(rv)}</b>${piece(17)}</button>` : '';
  if (rv) $('rev').onclick = () => { const n = revend(db); e.vendu = 1; $('evd').innerHTML = ''; evDit(); evMesure(); evPied(true); avis(T('+{0} bobines', nf(n))); };
  const ob = PC.objVerif(), g = o.gagnes.slice().sort((x, y) => x.x.l.length - y.x.l.length), L_ = [], f = g[g.length - 1]; if (ob.length) bourse(true);
  if (g.length) L_.push(`<button type="button" class="note" data-k="${esc(f.x.k)}">${pochette(f.k)}<span>${g.length > 1 ? T('{0} collections complètes', g.length) : esc(nomCol(f.x))}</span><em>${g.length > 1 ? T('+{0} packs', g.length) : T('Complète')}</em></button>`);
  if (ob.length) L_.push(`<div class="note">${PC.objetsDe([ob[0].k])[0]}<span>${ob.length > 1 ? T('{0} objectifs atteints', ob.length) : (self.PC_T || String)(ob[0].t)}</span><em>+${nf(ob.reduce((s, x) => s + x.b, 0))} ${piece(18)}</em></div>`);
  evPied(true); evMesure(); if (g.length) { SON.star('cineaste'); vibre([40, 40, 80]); }
  (function suite() { if (EV !== e || !$('evn')) return; $('evn').innerHTML = L_.shift() || ''; if ($('evn').firstChild) setTimeout(suite, 4200); })();
}
function ferme() { EV = null; incline(false); $('cont').hidden = true; $('ouv').hidden = true; $('scene').textContent = ''; O = null; document.documentElement.style.overflow = ''; }
const libre = () => $('ouv').hidden && $('cont').hidden && !document.querySelector('dialog[open]');

/* ————— les écrans ————— */
let vue = ['packs'], onglet = 'f', lot = null;
const MAT = { cineaste: { nom: T('Cinéaste'), f: 'linear-gradient(100deg,#b87a14 0%,#ffe58c 20%,#d6951a 40%,#fff6cf 58%,#dba636 78%,#ffdf73 100%)', c: '#ffd95e' }, acteur: { nom: T('Acteur'), f: 'linear-gradient(100deg,#b9b4d8 0%,#ffffff 24%,#a9bfe8 48%,#f6d3ea 72%,#c9c4ea 100%)', c: '#e3e0f6' }, film: { nom: T('Film'), f: '#ffd60a', c: '#ffd60a' } };
const piece = (s) => PC.piece(s);
let affiche = 0;
function bourse(anime) { const n = PC.pts(), b = $('sous'); if (!b) return; if (!anime || calme || n === affiche) { affiche = n; b.textContent = PC.nf(n); return; } const d = affiche, t0 = performance.now(); affiche = n; const pas = (t) => { const x = Math.min(1, (t - t0) / 600); b.textContent = PC.nf(Math.round(d + (n - d) * x)); if (x < 1 && affiche === n) requestAnimationFrame(pas); }; requestAnimationFrame(pas); }
const HAUT = new Map();                                                                // où l'on était dans chaque écran
function va(...v) { if (pret) HAUT.set(JSON.stringify(vue), scrollY); vue = v; try { sessionStorage.setItem('pc-cartes-vue', JSON.stringify(v)); } catch { /* rien */ } montre(); if ($('ici')) $('ici').scrollIntoView(); else scrollTo(0, 0); veille(); if (vue[0] === 'collection') setTimeout(vers1, 260, $('vue').firstElementChild); }
/* une carte attend plus bas qu'on la pose : la page y descend */
function vers1(z) { const e = z && z.isConnected && $('vue').querySelector('.cc.vide'), r = e && scrollY < 4 && e.getBoundingClientRect(); if (r && r.bottom > innerHeight - 80) scrollTo({ top: r.top + scrollY - innerHeight * .46, behavior: calme ? 'auto' : 'smooth' }); }
/* revenir en arrière retrouve l'endroit qu'on avait quitté */
const remonte = (...v) => { const y = HAUT.get(JSON.stringify(v)) || 0; va(...v); while (lot && document.documentElement.scrollHeight < y + innerHeight) if (!lot()) lot = null; scrollTo(0, y); veille(); };
function montre() {
  const [v, x] = vue, c = pret && v === 'collection' && collection(x), g = pret && v === 'famille' && NOMS.get(x), racine = v === 'packs' || v === 'album';
  $('seg').hidden = !racine; $('retour').hidden = racine; $('titre').hidden = racine; $('titre').textContent = c ? c.f ? c.f.n : nomCol(c) : g ? g.n : v === 'aide' ? T('Comment ça marche') : ''; { const h = $('titre'); h.style.fontSize = ''; for (let z = 23; z > 12 && h.scrollWidth > h.clientWidth + 1; z--) h.style.fontSize = z + 'px'; }
  document.querySelectorAll('#seg button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.va === v)));
  if (!pret && v !== 'packs') { $('vue').innerHTML = `<p class="doux" id="charge" style="padding:36vh 0;text-align:center">${T('Chargement des cartes…')}</p>`; if (panne) charge(); return avancee(); }
  $('vue').className = v === 'aide' ? '' : 'large'; lot = null; if (oeil) oeil.disconnect(); oeil = null; bourse(); ({ packs: vPacks, album: vAlbum, collection: () => vCollection(c), famille: () => vFamille(g), aide: vAide }[v] || vPacks)(); veille(); if (v === 'album' && !enVol) pastille(0); else pastille(arrivees);
}
/* ————— les packs : le manège est dans packs.js ; ici, la cagnotte et ce qu'on peut ouvrir ————— */
const { PQ, FLG, FLD } = self.MANEGE; let MAN = null;
const boutonPack = (k) => MAN.bouton(k, moyen(k), PC.pts(), cadeaux(k), (cl, h, st) => `<button class="${cl}" type="button" data-pack="${k}"${st || ''}>${h}</button>`);
/* la largeur d'un paquet : le plus grand qui laisse voir le bouton sans faire défiler */
const largeurPq = () => { const h = innerHeight - $('vue').getBoundingClientRect().top - scrollY - document.querySelector('.bas').offsetHeight - 188 - ECH.length * 62; return Math.round(Math.min(Math.max(236, Math.min(innerWidth < 620 ? 410 : 440, h)) * .625, innerWidth * .61)); };
const rayons = () => MAN.achats((q) => boutonPack(q) + (q === 'seance' && !jourLibre() ? `<p>${T('Ta prochaine Séance offerte arrive demain.')}</p>` : ''));
let mesure = [0, 0], direct = false;                                                    // direct : on vient ouvrir un paquet, il est déjà devant
function vPacks() {
  if (MAN.devant < 0) MAN.devant = Math.max(0, cadeaux('tapis') ? 2 : cadeaux('avant') ? 1 : 0);
  $('vue').innerHTML = `${ECH.map((e) => `<button type="button" class="avisech" data-ech="${esc(e.id)}"><span><b>${esc(e.fromName || T('Un ami'))}</b> ${T(e.cadeau ? 't’offre une carte' : 'te propose un échange')}</span><em>${T(e.cadeau ? 'Ouvrir' : 'Voir')}</em></button>`).join('')}${MAN.html(largeurPq())}
<div class="achats" id="achats">${rayons()}</div>
<button class="ligne parr" type="button" data-hub="#amis">${piece(34)}<span>${T('Parraine un ami')}<small>${T('{0} bobines chacun', PC.nf(PC.PAR))}</small></span><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
<button class="ligne" type="button" data-va="aide"><span>${T('Comment ça marche')}</span><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
<button class="ligne" type="button" id="vite" role="switch" aria-checked="${vite()}"><span>${T('Ouverture rapide')}<small>${T('La carte sort juste après la déchirure')}</small></span><i class="sw"></i></button>`;
  mesure = [innerWidth, innerHeight]; MAN.monte(direct ? '' : 'tour'); direct = false; $('vite').onclick = () => { const v = !vite(); ls('pc-cartes-vite', v ? '1' : '0'); $('vite').setAttribute('aria-checked', String(v)); };
}
addEventListener('resize', () => { if (vue[0] !== 'packs' || !$('manege') || !libre() || (innerWidth === mesure[0] && Math.abs(innerHeight - mesure[1]) < 130)) return; montre(); });
/* album */
/* les exemplaires en trop dépassent derrière la carte ; au-delà de quatre, leur nombre s'écrit */
const dedans = (c, page) => { const n = qte(c); if (!n) return manque(c, page); const at = page && POSE.has(c); return `<span class="cc${n > 1 ? ' pil p' + Math.min(4, n) : ''}${NEUF.has(c) ? ' neuve' : ''}${at ? ' vide' : ''}">${at ? `<span class="casev">${manque(c, page)}</span>` : ''}${recto(c)}${n > 4 ? `<span class="x2">×${n}</span>` : ''}</span>`; };
const case_ = (c, leg, page) => `<button type="button" data-c="${c}">${dedans(c, page)}${leg ? `<span class="legende">${esc(nomDe(c))}</span>` : ''}</button>`;
/* ————— les rangées : les cartes défilent du doigt, avec le pack à gagner au bout de chaque série.
   On ne dessine que ce qui approche de l'écran : la France des années 2000 compte 518 cartes. ————— */
const lots = (x) => x.f && x.t === 'e' ? x.f.pages : [x.l], PLACES = new Map(), FAITS = new WeakSet();
const pochette = (k) => `<img src="cartes/mini-${k}-${W.l}.webp" width="300" height="480" alt="" decoding="async">`;
const prime = (l, de, x) => { const n = trouves(l), t = l.length, k = RECOMP(t), ok = n === t && !(x.t === 'q' && !a(x.tete)), dit = ok ? T('Tu as déjà gagné ce pack.') : lots(x).length > 1 ? T('Réunis les cartes {0} à {1} pour gagner {2}.', nf(de), nf(de + t - 1), UNPACK(k)) : T(x.t === 'q' && !a(x.tete) ? 'Trouve sa carte et tous ses films pour gagner {0}.' : 'Réunis toutes ces cartes pour gagner {0}.', UNPACK(k)); return `<button type="button" class="prime${ok ? ' ok' : ''}" data-dit="${esc(dit)}" aria-label="${esc(dit)}" style="--v:${(n / t * 100).toFixed(1)}%">${pochette(k)}<b>${ok ? T('Gagné') : nf(n) + ' / ' + nf(t)}</b></button>`; };
const ruban = (x) => `<div class="rubb"><button type="button" class="fl gauche" data-fl="-1" aria-label="${T('Cartes précédentes')}" disabled>${FLG}</button><div class="rub" data-r="${esc(x.k)}"></div><button type="button" class="fl droite" data-fl="1" aria-label="${T('Cartes suivantes')}">${FLD}</button></div>`;
function tend(el) {
  if (FAITS.has(el)) return; FAITS.add(el); const x = collection(el.dataset.r); if (!x) return;
  const S = x.t === 'q' ? [x.tete] : [], L_ = lots(x), deb = []; let de = 1; L_.forEach((l) => { deb.push(S.length); S.push(...l); if (l.length >= 3) S.push(prime(l, de, x)); de += l.length; });
  el.innerHTML = S.map((c) => typeof c === 'number' ? `<button type="button" data-c="${c}"></button>` : c).join('');
  const B = el.children, pas = B.length > 1 ? B[1].offsetLeft - B[0].offsetLeft : 1, vus = new Set(), [g, d] = [el.previousElementSibling, el.nextElementSibling]; let im = 0;
  const peint = () => { im = 0; const z = el.scrollLeft, l = el.clientWidth, n = Math.min(S.length, Math.ceil((z + l + 320) / pas)); for (let i = Math.max(0, Math.floor((z - 320) / pas)); i < n; i++) if (!vus.has(i)) { vus.add(i); if (typeof S[i] === 'number') { B[i].innerHTML = dedans(S[i], x.f); attend(B[i]); } } PLACES.set(x.k, z); g.disabled = z < 4; d.disabled = z + l > el.scrollWidth - 4; };
  /* la rangée s'ouvre sur la première carte trouvée de la série la plus avancée, avec un bout de la carte d'avant */
  let z = PLACES.get(x.k); if (z === undefined) { const p = L_.length > 1 ? avance(x.f) : 0, i = L_[p].findIndex(a); z = i > 0 || p > 0 && i === 0 ? (deb[p] + i) * pas - 40 : 0; }
  if (z) el.scrollLeft = z; peint(); el.addEventListener('scroll', () => { if (!im) im = requestAnimationFrame(peint); }, { passive: true });
}
/* une série en entier, dans la vue d'une période */
function plein(el) { if (FAITS.has(el)) return; FAITS.add(el); [...el.children].forEach((b) => { b.innerHTML = dedans(+b.dataset.c, 1); }); attend(el); }
let oeil = null;
/* ————— une carte neuve se pose dans sa case la première fois qu'on ouvre sa page. La dernière d'une série déclenche le tampon ————— */
let oeilP = null, FILE = [], pose1 = 0;
function attend(z) {
  const l = z.querySelectorAll('.cc.vide:not(.vu)'); if (!l.length) return;
  if (!oeilP) oeilP = new IntersectionObserver((m) => { m.forEach((e) => { if (e.isIntersecting) { oeilP.unobserve(e.target); FILE.push(e.target); } }); if (!pose1 && FILE.length) pose1 = setTimeout(posee, 380); }, { rootMargin: '-60px 0px -70px 0px', threshold: .6 });
  l.forEach((e) => { e.classList.add('vu'); oeilP.observe(e); });
}
function posee() {
  pose1 = 0; FILE = FILE.filter((e) => e.isConnected); const s = FILE.shift(); if (!s) return; const b = s.parentNode, c = +b.dataset.c, k = s.querySelector('.casev'), v = s.querySelector('svg.carte'), rub = b.closest('.rub'), fin = () => { k.remove(); finie(b); };
  POSE.delete(c); neufEcrit(); s.classList.remove('vide'); pose1 = setTimeout(posee, Math.max(70, Math.min(170, 1500 / (FILE.length + 1)))); if (calme) return fin(); b.style.zIndex = 3;
  v.animate(rub ? [{ transform: 'scale(.5) rotate(-9deg)', opacity: 0 }, { transform: 'scale(1.04)', opacity: 1, offset: .7 }, { transform: 'none' }] : [{ transform: 'translateY(-30px) scale(1.55) rotate(-8deg)', opacity: 0 }, { opacity: 1, offset: .4 }, { transform: 'none', opacity: 1 }], { duration: rub ? 300 : 330, easing: rub ? 'ease-out' : 'cubic-bezier(.5,0,.8,.45)' }).onfinish = () => { b.style.zIndex = ''; fin(); SON.pose(); vibre(9); s.animate([{ transform: 'none' }, { transform: 'scale(.95)' }, { transform: 'scale(1.015)' }, { transform: 'none' }], { duration: 240 }); };
}
/* une série vient-elle de se remplir sous les yeux du joueur ? */
function finie(b) {
  const g = b.closest('.lazy') || b.closest('#coule'), rub = b.closest('.rub'), plat_ = (l) => l.every((c) => a(c) && !POSE.has(c));
  if (rub) { let p = b; while (p && !p.classList.contains('prime')) p = p.nextElementSibling; if (!p) return; const l = []; for (let q = p.previousElementSibling; q && !q.classList.contains('prime'); q = q.previousElementSibling) l.push(+q.dataset.c); if (plat_(l)) { p.classList.add('fete'); SON.rare(3); vibre([20, 40, 30]); } return; }
  const x = g && g.id === 'coule' && collection(vue[1]), l = g ? x ? x.l : [...g.children].map((q) => +q.dataset.c) : []; if (l.length > 2 && plat_(l)) setTimeout(() => tampon(g), 260);
}
/* le reflet traverse la page, le tampon tombe, puis il rejoint l'en-tête de la série */
const TAMPON = () => `<em class="tamp">${T('Complet')}</em>`;
function tampon(g) {
  const h = g.closest('.lot') ? g.closest('.lot').querySelector('.lott') : $('vue').querySelector('.tetec'); if (!g.isConnected || !h) return; if (calme) return h.classList.remove('att');
  const z = document.createElement('div'); z.className = 'fini'; z.innerHTML = `<i></i>${TAMPON()}`; g.append(z); const s = z.lastChild, r = g.getBoundingClientRect(), y = Math.max(r.top, 70), b = Math.min(r.bottom, innerHeight - 90); s.style.top = ((y + b) / 2 - r.top).toFixed(0) + 'px';
  z.firstChild.animate([{ transform: 'translateX(-130%) skewX(-18deg)' }, { transform: 'translateX(330%) skewX(-18deg)' }], { duration: 950, easing: 'cubic-bezier(.4,0,.4,1)', fill: 'both' });
  s.animate([{ transform: 'translate(-50%,-50%) rotate(-3deg) scale(3)', opacity: 0 }, { transform: 'translate(-50%,-50%) rotate(-11deg) scale(1)', opacity: 1 }], { duration: 260, delay: 620, easing: 'cubic-bezier(.6,0,.9,.4)', fill: 'both' }).onfinish = () => { SON.tampon(); vibre([35, 30, 20]); g.animate([{ translate: '0 0' }, { translate: '0 4px' }, { translate: '0 -2px' }, { translate: '0 0' }], { duration: 220 }); };
  setTimeout(() => { if (!z.isConnected) return; h.classList.remove('att'); const q = h.querySelector('.tamp'), u = q.getBoundingClientRect(), w = s.getBoundingClientRect(); q.style.opacity = 0; s.animate([{ transform: 'translate(-50%,-50%) rotate(-11deg)' }, { transform: `translate(calc(-50% + ${(u.left + u.width / 2 - w.left - w.width / 2).toFixed(0)}px),calc(-50% + ${(u.top + u.height / 2 - w.top - w.height / 2).toFixed(0)}px)) rotate(-5deg) scale(${(q.offsetWidth / s.offsetWidth).toFixed(3)})` }], { duration: 460, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' }).onfinish = () => { q.style.opacity = ''; z.remove(); }; }, 2300);
}
const remplit = (el) => el.classList.contains('rub') ? tend(el) : plein(el);
function veille() {
  if (!oeil) oeil = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) { oeil.unobserve(e.target); remplit(e.target); } }), { rootMargin: '700px 0px' });
  $('vue').querySelectorAll('.rub,.lazy').forEach((el) => { if (FAITS.has(el)) return; const q = el.getBoundingClientRect(); if (q.top < innerHeight + 60 && q.bottom > -60) remplit(el); else oeil.observe(el); });
}
function coule(l, f, pas) { const z = $('coule'); let i = 0; const suite = () => { const n = l.slice(i, i + pas); if (!n.length) return false; i += pas; z.insertAdjacentHTML('beforeend', n.map(f).join('')); attend(z); return true; }; suite(); lot = suite; guette(); }
const guette = () => { while (lot && $('coule') && $('coule').getBoundingClientRect().bottom < innerHeight + 900) if (!lot()) { lot = null; break; } };
addEventListener('scroll', guette, { passive: true });
let INDEX = null; const cherche = (q) => { if (!INDEX) INDEX = Array.from({ length: nC }, (_, c) => ' ' + plat(nomDe(c) + (c < nF && F[c][9] ? ' ' + F[c][9] : ''))); const m = plat(q).split(' ').filter(Boolean); if (!m.length) return []; const l = []; for (let c = 0; c < nC; c++) if (m.every((x) => INDEX[c].includes(' ' + x))) l.push(c); return l.sort((x, y) => a(y) - a(x) || renom(y) - renom(x)).slice(0, 120); };
let mot = '';
function vAlbum() {
  const tous = [...Q.keys()], nb = { f: 0, a: 0, c: 0 }, db = doubles(); tous.forEach((c) => nb[fam(c)]++); if (onglet === 'd' && !db.length) onglet = 'f';
  if (!tous.length) { $('vue').innerHTML = `<div class="rienalbum"><h2>${T('Ton album est vide')}</h2><p class="doux">${T('Ouvre un premier pack pour le commencer.')}</p><button class="vert" type="button" data-va="packs">${T('Voir les packs')}</button></div>`; return; }
  const O_ = [['f', T('Films') + ' ' + nf(nb.f)], ['c', T('Cinéastes') + ' ' + nf(nb.c)], ['a', T('Acteurs') + ' ' + nf(nb.a)]].concat(db.length ? [['d', T('Doubles') + ' ' + nf(db.length)]] : []);
  $('vue').innerHTML = `<div class="tetea"><p class="doux"><b>${pl(tous.length, '{0} carte', '{0} cartes')}</b> ${T('sur {0}', nf(nC))}</p><input id="rech" type="search" placeholder="${esc(T('Chercher une carte'))}" aria-label="${esc(T('Chercher une carte'))}" autocomplete="off" value="${esc(mot)}"></div><div class="onglets" id="ong">${O_.map(([k, t]) => `<button type="button" data-onglet="${k}" aria-pressed="${k === onglet}">${t}</button>`).join('')}</div><div id="corps"></div>`;
  const o = $('ong'); o.scrollLeft += o.querySelector('[aria-pressed=true]').getBoundingClientRect().right + 16 - o.getBoundingClientRect().right; /* l'onglet choisi reste visible */
  const corps = () => {
    lot = null; $('ong').hidden = !!mot; const z = $('corps');
    if (mot) { const l = cherche(mot); z.innerHTML = l.length ? '<div id="coule" class="grille"></div>' : `<p class="rien">${T('Aucune carte de ce nom.')}</p>`; if (l.length) coule(l, (c) => case_(c, 1), 36); return; }
    if (onglet === 'f') return vFilms(z, tous); if (onglet !== 'd' && nb[onglet]) return vGens(z, tous, onglet);
    const l = onglet === 'd' ? db.sort((x, y) => rang(y) - rang(x) || qte(y) - qte(x)) : [];
    if (!l.length) { z.innerHTML = `<p class="rien">${onglet === 'c' ? T('Aucun cinéaste pour l’instant : {0} cartes sur 100 en sont un.', Math.round(PACKS.TAUX.cineaste * 100)) : T('Rien ici pour l’instant.')}</p>`; return; }
    z.innerHTML = `${onglet === 'd' ? `<div class="vente"><p>${T('Touche un double pour l’offrir, l’échanger ou le revendre.')}</p><button class="gris" type="button" id="revt">${T('Tout revendre')}<span class="px or">+${nf(prixDoubles(l))} ${piece(19)}</span></button></div>` : ''}<div id="coule" class="grille"></div>`;
    coule(l, (c) => case_(c), 36); if ($('revt')) $('revt').onclick = () => { const n = revend(doubles()); avis(T('+{0} bobines', nf(n))); onglet = 'f'; montre(); };
  };
  corps(); let tr = 0; $('rech').oninput = () => { clearTimeout(tr); tr = setTimeout(() => { mot = $('rech') ? $('rech').value.trim() : ''; corps(); }, 160); };
}
/* l'onglet Films : l'index de l'album, les studios puis les pays, ceux qu'on a commencés d'abord */
const seule = (g) => g.f.length === 1;
const tuileF = (g, n) => { const e = D.encres(g.fr); return `<button type="button" class="tf${n ? '' : ' non'}" data-g="${g.c}" style="--a:${e[0]};--b:${e[1]}"><b>${esc(g.n)}</b><span>${nf(n)} / ${nf(g.l.length)}</span><i style="--v:${(n / g.l.length * 100).toFixed(1)}%"></i></button>`; };
function vFilms(z, tous) {
  const der = tous.filter((c) => c < nF).reverse().slice(0, 12), G2 = [...NOMS.values()].filter((g) => !g.q).map((g) => ({ g, n: trouves(g.l) })).sort((x, y) => y.n - x.n || (x.g.fr === 'Indépendants') - (y.g.fr === 'Indépendants') || x.g.n.localeCompare(y.g.n, W.nl));
  z.innerHTML = `${der.length ? `<h2 class="esp">${T('Derniers films reçus')}</h2><div class="file">${der.map((c) => case_(c)).join('')}</div>` : ''}${[[1, 'Les studios d’Hollywood'], [0, 'Les pays']].map(([st, t]) => { const l = G2.filter((x) => !!x.g.st === !!st); return `<h2 class="esp">${T(t)}<small>${T('{0} sur {1}', nf(l.filter((x) => x.n).length), nf(l.length))}</small></h2><div class="tfs">${l.map((x) => tuileF(x.g, x.n)).join('')}</div>`; }).join('')}`;
}
/* les onglets Cinéastes et Acteurs : les derniers reçus, puis un ticket par pays, ceux qu'on a commencés d'abord */
function vGens(z, tous, q) {
  const der = tous.filter((c) => c >= nF && fam(c) === q).reverse().slice(0, 12), l = [...NOMS.values()].filter((g) => g.q === q).map((g) => ({ g, n: trouves(g.l) })).sort((x, y) => y.n - x.n || /^Ailleurs/.test(x.g.fr) - /^Ailleurs/.test(y.g.fr) || x.g.n.localeCompare(y.g.n, W.nl));
  z.innerHTML = `<h2 class="esp">${T(q === 'c' ? 'Derniers cinéastes reçus' : 'Derniers acteurs reçus')}</h2><div class="file">${der.map((c) => case_(c)).join('')}</div><h2 class="esp">${T('Les pays')}<small>${T('{0} sur {1}', nf(l.filter((x) => x.n).length), nf(l.length))}</small></h2><p class="sousc">${T('Dans chaque pays, les cartes vont de la génération la plus ancienne à la plus jeune.')}</p><div class="tfs">${l.map((x) => tuileF(x.g, x.n)).join('')}</div>`;
}
/* un studio ou un pays : ses périodes, chacune avec sa rangée de cartes à faire défiler */
function vFamille(g) {
  if (!g) return va('album'); const e = D.encres(g.fr), n = trouves(g.l);
  $('vue').innerHTML = `<div class="tetec"><p class="doux">${T(g.q ? { c: 'Cinéastes', a: 'Acteurs et actrices' }[g.q] : g.st ? 'Studio' : 'Pays')}</p><p class="gros">${nf(n)} / ${nf(g.l.length)}</p></div><div class="fil"><i style="width:${(n / g.l.length * 100).toFixed(1)}%"></i></div><p class="sousc">${T('Réunis toutes les cartes placées avant un pack pour le gagner.')}</p><div class="periodes" style="--a:${e[0]};--b:${e[1]};--c:${D.clair(e)}">${g.f.map((x) => `<section><button type="button" class="per" data-k="${x.k}"><b>${esc(x.lab)}</b><span>${nf(trouves(x.l))} / ${nf(x.l.length)}</span>${FLD}</button>${ruban(collection(x.k))}</section>`).join('')}</div>`;
}
/* la série à montrer d'abord : la plus avancée qui n'est pas finie */
const avance = (x) => { let b = 0, v = -1; x.pages.forEach((l, p) => { const n = trouves(l) / l.length; if (n < 1 && n > v) { v = n; b = p; } }); return b; };
/* une collection ; une période se déroule d'un seul tenant, série après série */
function vCollection(x0) {
  if (!x0) return va('album'); const x = x0.t === 'pg' ? collection(x0.f.k) : x0, n = trouves(x.l), t = x.l.length, q = x.t === 'q', f = x.f, L_ = lots(x), S = L_.length > 1, fini = n === t;
  $('vue').innerHTML = `<div class="tetec${x.l.some((c) => POSE.has(c)) ? ' att' : ''}"><p class="doux">${f ? f.q && !f.s ? T({ c: 'Cinéastes', a: 'Acteurs et actrices' }[f.q]) : f.lab : T(FAM_COL[x.t])}</p>${fini && !S ? TAMPON() : ''}<p class="gros">${nf(n)} / ${nf(t)}</p></div><div class="fil"><i style="width:${(n / t * 100).toFixed(1)}%"></i></div><p class="sousc">${t >= 3 ? fini ? T('Collection complète.') : S ? T('Chaque série complète rapporte un pack.') : T(q && !a(x.tete) ? 'Trouve sa carte et tous ses films pour gagner {0}.' : 'Complète-la pour gagner {0}.', UNPACK(RECOMP(t))) : ''}</p>${S ? L_.map((l, p) => { const m = trouves(l); return `<section class="lot"${x0.p === p && p ? ' id="ici"' : ''}><div class="lott${m === l.length ? ' ok' : ''}${l.some((c) => POSE.has(c)) ? ' att' : ''}"><h2>${T('Cartes {0} à {1}', nf(p * PAGE + 1), nf(p * PAGE + l.length))}</h2><span>${nf(m)} / ${nf(l.length)}</span>${m === l.length ? TAMPON() : pochette(RECOMP(l.length))}</div><div class="grille page lazy">${l.map((c) => `<button type="button" data-c="${c}"></button>`).join('')}</div></section>`; }).join('') : `<div id="coule" class="grille${f ? ' page' : ''}"></div>`}`;
  if (!S) coule((q ? [x.tete] : []).concat(x.l), (c) => case_(c, 0, f), 48);
}
/* tout ce qu'il faut savoir : gagner des bobines, les chances, les doubles, les collections */
function vAide() {
  const K3 = ['seance', 'avant', 'tapis'], TX = PACKS.TAUX, tir = ['f', 'a', 'c'].map((k) => num('pc-tir-' + k)), t = tir.reduce((x, y) => x + y, 0), pc = (n) => (n / t * 100).toFixed(1).replace('.', W.vir) + W.pct, op = K3.map((k) => num('pc-packs-' + k));
  const g = (x, d, n) => `<div class="gain"><span><b>${T(x)}</b>${d ? `<small>${T(d)}</small>` : ''}</span><em>${n}${/%/.test(n) ? '' : ' ' + piece(21)}</em></div>`;
  $('vue').innerHTML = `<h2>${T('Gagner des bobines')}</h2>${g('Finir une partie', 'le même barème pour tous les jeux, selon ton score et le niveau', T('5 à 78'))}${g('Première partie du jour', '', '20')}${g('Changer de jeu', 'chaque nouveau jeu de la journée', '10')}${g('Réussir un défi du jour', 'il y en a trois', '40')}${g('Réussir les trois défis', 'en plus des trois fois 40', '60')}${g('Jouer plusieurs jours de suite', 'sur les bobines de chaque partie', T('+5 à 30 %'))}${g('Revendre un double', 'film 5, acteur 15, cinéaste 50', T('5 à 50'))}${g('Gagner un défi contre un ami', 'tes bobines de la partie comptent double', '×2')}${g('Atteindre un objectif', 'cinquante objectifs à retrouver dans ta vitrine', T('50 à 1 000'))}${g('Parrainer un ami', 'dès qu’il a fini sa première partie ; lui aussi en profite', PC.nf(PC.PAR))}
<div class="bloc"><h3>${T('Le podium de la semaine')}</h3><p>${T('À partir de trois dans le classement de la semaine, le premier gagne un Tapis rouge, le deuxième une Avant-première, le troisième une Séance. Les packs arrivent le lundi.')}</p><button class="gris" type="button" data-hub="#amis">${T('Voir le classement')}</button></div>
<div class="bloc or"><h3>${T('Une Séance offerte chaque jour')}</h3><p>${T('Les bobines se gagnent en jouant, jamais avec de l’argent. Dépenser tes bobines ne fait pas baisser ton niveau.')}</p><button class="vert" type="button" data-hub="">${T('Jouer')}</button></div>
<h2 class="esp">${T('Tes chances')}</h2><table><thead><tr><th class="doux">${T('Chance d’en avoir<br>au moins un')}</th>${K3.map((k) => `<th>${PACKS.PK[k].titre.replace('-', '-<wbr>')}<br>${T('{0} cartes', PACKS.PK[k].n)}</th>`).join('')}</tr></thead><tbody>${['cineaste', 'acteur', 'film'].map((f) => `<tr><td style="color:${MAT[f].c}"><i style="background:${MAT[f].f}"></i>${MAT[f].nom}</td>${K3.map((k) => `<td>${PACKS.pc(PACKS.chance(f, PACKS.PK[k].n))}</td>`).join('')}</tr>`).join('')}</tbody></table>
<div class="bloc"><h3>${T('Pour chaque carte tirée')}</h3><div class="part" aria-hidden="true">${['film', 'acteur', 'cineaste'].map((f) => `<i style="width:${TX[f] * 100}%;background:${MAT[f].f}"></i>`).join('')}</div><div class="sous">${['film', 'acteur', 'cineaste'].map((f) => `<span style="color:${MAT[f].c}">${MAT[f].nom} ${Math.round(TX[f] * 100)}${W.pct}</span>`).join('')}</div><p>${T('Les chances sont les mêmes dans les trois packs : un pack plus cher contient simplement plus de cartes. Un film sur deux est tiré parmi les {0} plus connus.', nf(PAR.connus.length))}</p></div>
<div class="bloc"><h3>${T('Les collections')}</h3><p>${T('Un film d’Hollywood se range chez son studio, les autres dans leur pays. Les grandes familles se remplissent par séries d’une vingtaine de cartes.')}</p><p>${T('Il y a aussi les sagas, les genres et les filmographies, à retrouver en touchant une carte. Complète une série ou une collection et tu gagnes un pack : une Séance de 3 à 5 cartes, une Avant-première de 6 à 14, un Tapis rouge à partir de 15.')}</p><p>${T('Un film sur quatre vient de la série où tu as déjà le plus de cartes, et c’est toujours une carte qui te manque.')}</p></div>
<div class="bloc"><h3>${T('Les doubles')}</h3><p>${T('Un double s’échange avec un ami, un film contre un film, un acteur contre un acteur, un cinéaste contre un cinéaste. Il peut aussi s’offrir ou se revendre.')}</p></div>
${t ? `<div class="bloc"><h3>${T('Tes tirages jusqu’ici')}</h3><dl><dt>${T('Films')}</dt><dd>${nf(tir[0])} (${pc(tir[0])})</dd><dt>${T('Acteurs')}</dt><dd>${nf(tir[1])} (${pc(tir[1])})</dd><dt>${T('Cinéastes')}</dt><dd>${nf(tir[2])} (${pc(tir[2])})</dd>${K3.map((k, i) => op[i] ? `<dt>${PACKS.PK[k].titre}</dt><dd>${nf(op[i])}</dd>` : '').join('')}<dt>${T('Bobines dépensées')}</dt><dd>${nf(num('pc-dep'))}</dd></dl></div>` : ''}`;
}
/* ————— une carte touchée quitte sa place et se retourne : son verso dit tout. Le doigt l'incline, un autre toucher la retourne encore,
   et toucher à côté la renvoie d'où elle vient. Dans l'onglet Doubles, trois boutons permettent de la donner, de l'échanger ou de la revendre. ————— */
let FC = null;
function ouvre(c, de) {
  if (!a(c)) return avis(T('Il te manque cette carte.')); if (FC || de && de.closest('.vide')) return; if (NEUF.delete(c)) { neufEcrit(); document.querySelectorAll(`#vue [data-c="${c}"] .neuve`).forEach((e) => e.classList.remove('neuve')); } const double = vue[0] === 'album' && onglet === 'd' && !mot && $('cont').hidden && $('ouv').hidden && qte(c) > 1;
  $('fc').innerHTML = `<div class="nuitc" data-ferme></div><div class="vole r${rang(c)}"><div class="tour" role="button" tabindex="0" aria-label="${T('Retourner la carte')}"><div class="face">${recto(c, 1)}<div class="reflet"></div></div><div class="face">${verso(c)}<div class="reflet"></div></div>${double ? pile(c) : ''}</div></div>${double ? `<div class="act"><button class="gris" type="button" id="offrir">${T('Offrir')}</button><button class="gris" type="button" id="troc">${T('Échanger')}</button><button class="gris" type="button" id="vend">${T('Revendre')}<span class="px or">+${REV[fam(c)]} ${piece(18)}</span></button></div>` : ''}<button class="rond" type="button" data-ferme aria-label="${T('Fermer')}"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg></button>`;
  versF = vers; $('fiche').classList.toggle('db', double); $('fiche').showModal();
  const v = $('fc').querySelector('.vole'), t = v.firstElementChild, e = FC = { de, vis: de ? de.style.visibility : '', v, t, but: 180, ang: 0, vit: 0, x: .5, y: .5, cx: .5, cy: .5, im: 0, der: 0, doigt: null, touche: 0, fin: 0, k: 130, f: 16 };
  t.onpointerdown = (q) => { if (q.button || e.fin) return; e.touche = 1; e.doigt = { x: q.clientX, y: q.clientY, b: 0, t: performance.now() }; try { t.setPointerCapture(q.pointerId); } catch { /* sans capture */ } fcVise(q); };
  t.onpointermove = (q) => { const d = e.doigt; if (d && Math.hypot(q.clientX - d.x, q.clientY - d.y) > 9) d.b = 1; if (d || q.pointerType === 'mouse') { e.touche = 1; fcVise(q); } };
  const lache = (q) => { const d = e.doigt; e.doigt = null; if (q.pointerType !== 'mouse' || q.type !== 'pointerup') fcPose(.5, .5); if (q.type === 'pointerup' && d && !d.b && performance.now() - d.t < 500) fcTourne(); };
  t.onpointerup = t.onpointercancel = t.onpointerleave = (q) => { if (q.type !== 'pointerleave' || !e.doigt) lache(q); };
  t.onkeydown = (q) => { if (q.key === 'Enter' || q.key === ' ') { q.preventDefault(); fcTourne(); } };
  if (double) { $('offrir').onclick = () => offre(c); $('troc').onclick = () => echange(c); $('vend').onclick = () => { if (qte(c) < 2) return; fcSort(c); rend(c, 1); fcPile(); plus('pc-rev', REV[fam(c)]); plus('pc-nb-vendu', 1); ecrit(); bourse(true); SON.rare(2); avis(T('+{0} bobines', REV[fam(c)])); if (qte(c) < 2) setTimeout(() => { if (FC === e) fcRentre(); }, calme ? 0 : 420); }; fcPile(); }
  if (!$('ouv').hidden) setTimeout(() => { if (FC === e && !e.fin) $('ouv').classList.add('dort'); }, calme ? 0 : 300);                                    // sous la carte ouverte, le décor presque noir s'endort
  incline(true); const p = fcPlace(); if (de) de.style.visibility = 'hidden'; SON.carte(3); vibre(10);
  if (calme) { e.ang = 180; fcPeint(); return; }
  if (p) v.animate([{ transform: p }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.25,.8,.25,1)' }); else v.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'ease-out' });
  $('fc').querySelectorAll('.nuitc,.act,.rond').forEach((z, n) => z.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: n ? 220 : 0, fill: 'backwards' })); fcPeint(); fcBouge();
  /* une fois posée, elle se balance un instant : on voit qu'elle bouge */
  [[620, .78, .4], [860, .26, .58], [1120, .5, .5]].forEach(([q, x, y]) => setTimeout(() => { if (FC === e && !e.touche && !e.fin) fcPose(x, y); }, q));
}
/* les autres exemplaires, empilés derrière : trois au plus */
const pile = (c) => Array.from({ length: Math.min(3, qte(c) - 1) }, (_, i) => `<div class="ex" style="--i:${i + 1}">${recto(c, .6, 1)}</div>`).join('');
function fcPile() { const e = FC; if (e) e.t.style.setProperty('--ez', -(e.t.querySelectorAll('.ex').length * 7 + 1) + 'px'); }
/* celui qu'on revend sort de la pile et file vers la cagnotte */
function fcSort(c) {
  const e = FC, l = e.t.querySelectorAll('.ex'), n = qte(c) - 1; if (n <= l.length && l.length) l[l.length - 1].remove(); if (calme) return;
  const d = document.createElement('div'), b = $('bourse').getBoundingClientRect(), r = e.v.getBoundingClientRect(); d.className = 'parti'; d.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px`; d.innerHTML = recto(c, .6, 1); e.v.before(d);
  d.animate([{ transform: 'translate(10px,10px)' }, { transform: `translate(${r.width * .3}px,-${r.height * .12}px) rotate(9deg) scale(.9)`, offset: .4 }, { transform: `translate(${(b.left + b.width / 2 - r.left - r.width / 2).toFixed(0)}px,${(b.top + b.height / 2 - r.top - r.height / 2).toFixed(0)}px) rotate(24deg) scale(.07)`, opacity: .3 }], { duration: 620, easing: 'cubic-bezier(.45,0,.55,1)' }).onfinish = () => d.remove();
}
/* le téléphone qu'on incline déplace la lumière. La position tenue en main sert de repère, et se recale doucement */
let GY = null;
function incline(oui) { if (calme || !('DeviceOrientationEvent' in self)) return; removeEventListener('deviceorientation', penche); GY = null; if (oui) addEventListener('deviceorientation', penche); }
/* on compare la gravité, et non les angles bruts : ceux-ci sautent de 180° dès que le téléphone est tenu droit */
function penche(q) {
  if (typeof q.beta !== 'number' || typeof q.gamma !== 'number') return; const R = Math.PI / 180, cb = Math.cos(q.beta * R), lat = Math.asin(cb * Math.sin(q.gamma * R)) / R, lon = Math.atan2(Math.sin(q.beta * R), cb * Math.cos(q.gamma * R)) / R;
  if (!GY || Math.abs(lon - GY.n) > 120) GY = { l0: lat, n0: lon, l: lat, n: lon }; GY.l += (lat - GY.l) * .25; GY.n += (lon - GY.n) * .25; GY.l0 += (GY.l - GY.l0) * .005; GY.n0 += (GY.n - GY.n0) * .005;
  const b = (v) => Math.max(-1, Math.min(1, v / 15)), x = b(GY.l - GY.l0), y = b(GY.n - GY.n0), m = Math.hypot(x, y);
  if (GY.x !== undefined && Math.hypot(x - GY.x, y - GY.y) < .006) return; GY.x = x; GY.y = y;
  if (FC) { if (!FC.doigt && !FC.fin && (FC.gy || m > .12)) { FC.gy = FC.touche = 1; fcPose(.5 + x * .46, .5 + y * .46); } } else if (EV && !EV.d && EV.cible === null && !$('cont').hidden && (EV.gy || m > .12)) { EV.gy = 1; evPenche(EV.G.get(evIci()), .5 + x * .5, .5 + y * .5, .5, Math.min(.5, m * .9)); }
}
/* où elle était, vu de là où elle se pose */
function fcPlace() { const e = FC, r = e.de && e.de.isConnected && e.de.getBoundingClientRect(), g = e.v.getBoundingClientRect(); return r && r.width > 0 && r.bottom > 0 && r.top < innerHeight ? `translate(${(r.left + r.width / 2 - g.left - g.width / 2).toFixed(1)}px,${(r.top + r.height / 2 - g.top - g.height / 2).toFixed(1)}px) scale(${(r.width / g.width).toFixed(4)})` : ''; }
function fcPeint() { const e = FC, s = 1 + .05 * Math.abs(Math.sin(e.ang / 57.296)); e.t.style.transform = `rotateX(${((.5 - e.cy) * 22).toFixed(2)}deg) rotateY(${((e.cx - .5) * 28 + e.ang).toFixed(2)}deg) scale(${s.toFixed(3)})`; e.t.style.setProperty('--rx', (100 - e.cx * 100).toFixed(1) + '%'); e.t.style.setProperty('--ry', (100 - e.cy * 100).toFixed(1) + '%'); e.t.style.setProperty('--ro', Math.min(.6, .16 + Math.hypot(e.cx - .5, e.cy - .5) * .9).toFixed(2)); }
function fcBouge() { if (FC && !FC.im) { FC.der = performance.now(); FC.im = requestAnimationFrame(fcPas); } }
function fcPas(h) {
  const e = FC; if (!e) return; const d = Math.min(.05, Math.max(.001, (h - e.der) / 1000)); e.der = h; const q = 1 - Math.exp(-d / (e.doigt ? .05 : .13)); e.cx += (e.x - e.cx) * q; e.cy += (e.y - e.cy) * q;
  for (let n = 0; n < 4; n++) { e.vit += ((e.but - e.ang) * e.k - e.vit * e.f) * d / 4; e.ang += e.vit * d / 4; }
  const loin = Math.abs(e.but - e.ang) > .1 || Math.abs(e.vit) > 1 || Math.abs(e.x - e.cx) > .002 || Math.abs(e.y - e.cy) > .002; if (!loin) { e.ang = e.but; e.vit = 0; e.cx = e.x; e.cy = e.y; } fcPeint(); e.im = loin ? requestAnimationFrame(fcPas) : 0;
}
function fcPose(x, y) { const e = FC; if (!e) return; e.x = x; e.y = y; if (calme) { e.cx = x; e.cy = y; fcPeint(); } else fcBouge(); }
function fcVise(q) { const r = FC.v.getBoundingClientRect(), b = (x) => Math.max(0, Math.min(1, x)); if (!FC.fin) fcPose(b((q.clientX - r.left) / r.width), b((q.clientY - r.top) / r.height)); }
function fcTourne() { const e = FC; if (!e || e.fin) return; e.touche = 1; e.but += 180; SON.carte(3); vibre(10); if (calme) { e.ang = e.but; fcPeint(); } else fcBouge(); }
/* elle se remet à l'endroit en retournant à sa place */
function fcRentre() {
  const e = FC; if (!e || e.fin) return; e.fin = 1; $('ouv').classList.remove('dort'); const fin = () => { if (FC === e && $('fiche').open) $('fiche').close(); }; if (calme) return fin();
  e.x = e.y = .5; e.k = 320; e.f = 32; if (e.but % 360) e.but += 180; fcBouge(); const p = fcPlace();
  e.v.animate(p ? [{ transform: 'none' }, { transform: p }] : [{ transform: 'none', opacity: 1 }, { transform: 'scale(.6)', opacity: 0 }], { duration: 360, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'forwards' }).onfinish = fin;
  $('fc').querySelectorAll('.nuitc,.act,.rond').forEach((z) => z.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' })); setTimeout(fin, 700);
}
$('fiche').addEventListener('cancel', (e) => { e.preventDefault(); fcRentre(); });
$('fiche').addEventListener('close', () => { $('ouv').classList.remove('dort');
  const e = FC; FC = null; incline(!$('cont').hidden); if (e) { cancelAnimationFrame(e.im); if (e.de) e.de.style.visibility = e.vis; } document.body.append($('avis')); $('fc').textContent = '';
  if (vers !== versF && libre() && (vue[0] === 'album' || vue[0] === 'collection' || vue[0] === 'famille')) { const y = scrollY; montre(); scrollTo(0, y); }
});

/* ————— les échanges entre amis : un film contre un film, un acteur contre un acteur, un cinéaste contre un cinéaste ————— */
let ECH = []; const JOURS = (e) => (e.cadeau ? 7 : 2) * 864e5;
const paire = (g, r, tg, tr) => `<div class="paire"><div><b>${T('Tu donnes')}</b>${recto(g, 1, 1)}<small>${tg}</small></div><i aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24"><path d="M4 9h14l-4-4M20 15H6l4 4" fill="none" stroke="#0a0a0a" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg></i><div><b>${T('Tu reçois')}</b>${recto(r, 1, 1)}<small>${tr}</small></div></div>`;
const boite = (t, h) => { $('ech').lastElementChild.innerHTML = `<h1>${t}</h1>${h}`; if (!$('ech').open) $('ech').showModal(); $('ech').scrollTop = 0; };
const sansCompte = () => { if (self.PCAcct && PCAcct.me()) return false; PC.ask(T('Il te faut un compte'), T('Les échanges se font avec tes amis de Moteur !. Connecte-toi dans l’onglet Amis, c’est gratuit.'), T('Ouvrir Amis'), T('Annuler'), () => PC.go('index.html#amis')); $('fiche').close(); return true; };
/* offrir un double : le même chemin qu'un échange, sans rien demander en retour. La carte attend une semaine, puis revient */
const PAPIER = `<svg viewBox="0 0 300 440" aria-hidden="true"><defs><linearGradient id="pa1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b3263a"/><stop offset=".5" stop-color="#8a1528"/><stop offset="1" stop-color="#5b0c1b"/></linearGradient><linearGradient id="pa2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e2a01c"/><stop offset=".45" stop-color="#ffe08a"/><stop offset="1" stop-color="#d98f10"/></linearGradient><linearGradient id="pa3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#e2a01c"/></linearGradient><pattern id="pa4" width="44" height="44" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><g fill="#fff" fill-opacity=".09"><circle cx="22" cy="22" r="11"/></g><g fill="#7d1325"><circle cx="22" cy="16" r="2.6"/><circle cx="27.7" cy="20.1" r="2.6"/><circle cx="25.5" cy="26.9" r="2.6"/><circle cx="18.5" cy="26.9" r="2.6"/><circle cx="16.3" cy="20.1" r="2.6"/></g></pattern></defs><rect width="300" height="440" rx="20" fill="url(#pa1)"/><rect width="300" height="440" rx="20" fill="url(#pa4)"/><rect x="129" width="42" height="440" fill="url(#pa2)"/><rect y="171" width="300" height="42" fill="url(#pa3)"/><g stroke="#8a5600" stroke-opacity=".35" stroke-width="1.5"><path d="M129 0v440M171 0v440M0 171h300M0 213h300"/></g><g fill="#c07a08"><path d="M140 200l-46 92 27-6 14 24 26-96zM160 200l46 92-27-6-14 24-26-96z"/></g><g fill="url(#pa3)" stroke="#a86a06" stroke-width="2"><path d="M150 192C120 130 62 118 52 152c-9 32 44 54 98 40zM150 192c30-62 88-74 98-40 9 32-44 54-98 40z"/></g><g fill="#c07a08"><path d="M144 190c-22-34-58-50-70-34-10 16 28 34 70 34zM156 190c22-34 58-50 70-34 10 16-28 34-70 34z"/></g><rect x="131" y="172" width="38" height="40" rx="12" fill="#ffe9a8" stroke="#a86a06" stroke-width="2"/></svg>`;
function offre(c) {
  if (sansCompte()) return;
  $('fiche').close();
  PCAcct.pickFriend((uid, nom) => {
    boite(T('Offrir à {0}', esc(nom)), `<div class="cado"><div>${recto(c, 1, 1)}</div></div><p style="text-align:center">${T('Tu gardes ton exemplaire, et {0} reçoit ton double. Il a une semaine pour l’ouvrir, sinon la carte te revient.', esc(nom))}</p><button class="vert" type="button" id="envoie">${T('Offrir cette carte')}</button><button class="gris" type="button" data-ferme>${T('Annuler')}</button>`);
    $('envoie').onclick = () => { if (qte(c) < 2) { $('ech').close(); return; } $('envoie').disabled = true; PCAcct.ech.proposer(uid, nom, cle(c), '', 1).then(() => { rend(c, 1); ecrit(); track('cadeau-envoye'); SON.rare(2); $('ech').close(); avis(T('Carte offerte à {0}.', nom)); montre(); }, () => { $('envoie').disabled = false; avis(T('La carte n’est pas partie. Vérifie ta connexion.')); }); };
  }, { t: 'Offrir à <span>un ami</span>', s: 'Choisis à qui offrir ton double.' });
}
function echange(c) {
  if (sansCompte()) return;
  $('fiche').close();
  PCAcct.pickFriend((uid, nom) => {
    boite(T('Échange avec {0}', esc(nom)), `<p>${T('Chargement…')}</p>`);
    PCAcct.ech.ami(uid).then((p) => {
      const x = p && p.cx, l = x ? String(x.d || '').split('.').map(deCle).filter((i) => i >= 0 && fam(i) === fam(c) && !a(i)) : [];
      if (!x || !l.length) { boite(T('Échange avec {0}', esc(nom)), `<p>${x ? T({ f: '{0} n’a aucun film en double qui te manque.', a: '{0} n’a aucun acteur en double qui te manque.', c: '{0} n’a aucun cinéaste en double qui te manque.' }[fam(c)], esc(nom)) : T('{0} n’a pas encore ouvert de pack.', esc(nom))}</p><button class="vert" type="button" data-ferme>${T('Fermer')}</button>`); return; }
      boite(T('Que veux-tu en échange ?'), `<p>${T('Voici les doubles de {0} qui te manquent.', esc(nom))}</p><div class="grille" id="offre">${l.sort((i, j) => renom(j) - renom(i)).slice(0, 90).map((i) => `<button type="button" data-o="${i}">${recto(i, .5, 1)}</button>`).join('')}</div>`);
      $('offre').onclick = (e) => { const b = e.target.closest('[data-o]'); if (!b) return; const r = +b.dataset.o;
        boite(T('Échange avec {0}', esc(nom)), `${paire(c, r, T('Tu l’as en double'), T('Il te manque'))}<p>${T('{0} a deux jours pour accepter. En attendant, ta carte est mise de côté.', esc(nom))}</p><button class="vert" type="button" id="envoie">${T('Proposer l’échange')}</button><button class="gris" type="button" id="autre">${T('Choisir une autre carte')}</button>`);
        $('autre').onclick = () => echange(c);
        $('envoie').onclick = () => { $('envoie').disabled = true; PCAcct.ech.proposer(uid, nom, cle(c), cle(r)).then(() => { rend(c, 1); ecrit(); track('echange-propose'); $('ech').close(); avis(T('Échange proposé à {0}.', nom)); montre(); }, () => { $('envoie').disabled = false; avis(T('L’échange n’est pas parti. Vérifie ta connexion.')); }); }; };
    }, () => boite(T('Échange avec {0}', esc(nom)), `<p>${T('Pas de connexion internet. Réessaie plus tard.')}</p>`));
  }, { t: 'Échanger avec <span>un ami</span>', s: 'Choisis à qui proposer ta carte.' });
}
/* réponses de mes amis à mes échanges, puis propositions reçues */
function echanges() {
  if (!self.PCAcct || !PCAcct.me()) return;
  PCAcct.ech.lister().then((l) => {
    ECH = l.filter((e) => e.sens === 'recu' && !e.s2 && Date.now() - e.t < JOURS(e) && deCle(e.don) >= 0 && (e.cadeau || (deCle(e.veut) >= 0 && fam(deCle(e.don)) === fam(deCle(e.veut)))));
    l.filter((e) => e.sens === 'envoye' && (e.s2 || Date.now() - e.t > JOURS(e))).forEach((e) => { const ok = !!(e.s2 && e.s2.score === 1), c = ok && e.cadeau ? -1 : deCle(ok ? e.veut : e.don); PCAcct.ech.clore(e).then(() => { if (ok && e.cadeau) plus('pc-nb-don', 1); if (c >= 0) { prend(c); if (ok) recompense([c]); ecrit(); } const q = e.toName || T('Ton ami'); avis(ok && e.cadeau ? T('{0} a ouvert ton cadeau : {1}.', q, nomDe(deCle(e.don))) : ok ? T('{0} a accepté : {1} rejoint ton album.', q, c >= 0 ? nomDe(c) : '') : e.s2 ? T('{0} a refusé l’échange. Ta carte est revenue.', q) : T(e.cadeau ? '{0} n’a pas ouvert ton cadeau. Ta carte est revenue.' : '{0} n’a pas répondu. Ta carte est revenue.', q)); if (libre()) montre(); }, () => {}); });
    if (libre() && vue[0] === 'packs') montre(); if (location.hash === '#echanges' && ECH.length && libre()) { history.replaceState(null, '', location.pathname + location.search); recu(ECH[0]); }
  }, () => {});
}
/* un cadeau : le papier, puis la carte qui se retourne */
function cadeau(e) {
  const c = deCle(e.don), nom = e.fromName || T('Un ami'), avait = a(c);
  boite(T('{0} t’offre une carte', esc(nom)), `<div class="cado paq" id="cado"><div><div>${PAPIER}</div><div>${recto(c, 1, 1)}</div></div></div><p id="cadot" style="text-align:center" aria-live="polite"></p><button class="vert" type="button" id="oui">${T('Ouvrir')}</button>`);
  $('cado').onclick = () => $('oui') && $('oui').click();
  $('oui').onclick = () => { const b = $('oui'); if (b.disabled) return; b.disabled = true; SON.reveil(); PCAcct.ech.repondre(e, true).then(() => {
    ECH = ECH.filter((x) => x !== e); prend(c); recompense([c]); ecrit(); track('cadeau-ouvert'); $('cado').classList.add('ouvert'); $('cado').onclick = null; setTimeout(() => { SON.star(FAMILLE[fam(c)]); vibre(25); }, calme ? 0 : 330);
    $('cadot').textContent = avait ? T('{0} rejoint tes doubles.', nomDe(c)) : T('{0} rejoint ton album.', nomDe(c)); b.disabled = false; b.removeAttribute('id'); b.textContent = T('Continuer'); b.onclick = () => $('ech').close(); $('ech').addEventListener('close', () => { if (libre()) montre(); }, { once: true });
  }, (er) => { b.disabled = false; if (/denied/i.test((er && (er.code || '')) + ' ' + (er && er.message))) { ECH = ECH.filter((x) => x !== e); $('ech').close(); avis(T('Ce cadeau n’est plus disponible.')); montre(); return; } avis(T('Pas de connexion internet. Réessaie plus tard.')); }); };
}
function recu(e) {
  if (e.cadeau) return cadeau(e);
  const don = deCle(e.don), veut = deCle(e.veut), nom = e.fromName || T('Ton ami'), ok = qte(veut) > 1;
  boite(T('{0} te propose un échange', esc(nom)), `${paire(veut, don, ok ? T('Tu l’as en double') : T('Tu ne l’as plus en double'), a(don) ? T('Tu l’as déjà') : T('Il te manque'))}${ok ? `<button class="vert" type="button" id="oui">${T('Accepter l’échange')}</button>` : ''}<button class="gris" type="button" id="non">${T('Refuser')}</button>`);
  const rep = (oui) => { [$('oui'), $('non')].forEach((b) => { if (b) b.disabled = true; }); PCAcct.ech.repondre(e, oui).then(() => { ECH = ECH.filter((x) => x !== e); if (oui) { rend(veut, 1); prend(don); recompense([don]); ecrit(); SON.star(FAMILLE[fam(don)]); track('echange-accepte'); } $('ech').close(); avis(oui ? T('{0} rejoint ton album.', nomDe(don)) : T('Échange refusé.')); montre(); }, (er) => { if (/denied/i.test((er && (er.code || '')) + ' ' + (er && er.message))) { ECH = ECH.filter((x) => x !== e); $('ech').close(); avis(T('Cet échange n’est plus disponible.')); montre(); return; } [$('oui'), $('non')].forEach((b) => { if (b) b.disabled = false; }); avis(T('Pas de connexion internet. Réessaie plus tard.')); }); };
  if ($('oui')) $('oui').onclick = () => rep(true); $('non').onclick = () => rep(false);
}

let tAvis; function avis(t) { const z = document.querySelector('dialog[open]'); (z || document.body).append($('avis')); $('avis').textContent = t; $('avis').hidden = false; clearTimeout(tAvis); tAvis = setTimeout(() => { $('avis').hidden = true; }, Math.max(3200, t.length * 60)); }
document.addEventListener('click', (e) => {
  const q = (s) => e.target.closest(s); let b;
  if (b = q('[data-ferme]')) return b.closest('#fiche') ? fcRentre() : b.closest('dialog').close();
  if ((b = q('[data-pack]')) && b.closest('.rayon.on')) { const k = b.dataset.pack; return MAN.endroit(() => achete(k)); }
  if (b = q('[data-pack]')) return achete(b.dataset.pack);
  if (b = q('[data-va]')) return va(b.dataset.va);
  if (b = q('[data-hub]')) return PC.go('index.html' + b.dataset.hub);
  if (b = q('[data-ech]')) { const x = ECH.find((y) => y.id === b.dataset.ech); return x && recu(x); }
  if (b = q('[data-onglet]')) { onglet = b.dataset.onglet; return montre(); }
  if (b = q('[data-fl]')) { const z = b.parentNode.querySelector('.rub'); return z.scrollBy({ left: +b.dataset.fl * z.clientWidth * .8, behavior: calme ? 'auto' : 'smooth' }); }
  if (b = q('[data-dit]')) return avis(b.dataset.dit);
  if (b = q('[data-k]')) { $('fiche').close(); ferme(); return va('collection', b.dataset.k); }
  if (b = q('[data-g]')) { const g = NOMS.get(b.dataset.g); return g && (seule(g) ? va('collection', g.f[0].k) : va('famille', g.c)); }
  if (b = q('[data-c]')) return ouvre(+b.dataset.c, b.querySelector('svg.carte'));
});
$('retour').onclick = () => PC.back();
/* bouton Retour d'Android et flèche du haut : on remonte d'un cran */
PC.esc = () => { const d = document.querySelector('dialog[open]'); if (d) { if (d.id === 'fiche') fcRentre(); else d.close(); return true; } if (!$('ouv').hidden) { if (O && O.etat === 'fini') contenu(); else if (O && O.etat === 'joue') finOuv(); else if (O) part(O.t.sec); return true; } if (!$('cont').hidden) { ferme(); va('album'); return true; } if (vue[0] === 'collection' || vue[0] === 'famille') { const x = vue[0] === 'collection' && collection(vue[1]), g = x && x.f && NOMS.get(x.f.c); if (g && !seule(g)) remonte('famille', g.c); else remonte('album'); return true; } if (vue[0] !== 'packs') { va('packs'); return true; } return false; };

/* page retrouvée par le bouton Retour du navigateur : la cagnotte a pu changer entre-temps */
addEventListener('pageshow', (e) => { if (!e.persisted || !pret) return; lit(); if (libre()) montre(); else bourse(); });

/* ————— démarrage : les packs se montrent tout de suite, le catalogue arrive derrière. Un paquet ouvert trop tôt attend, et s'ouvre dès que tout est là ————— */
const px = (k) => (x) => Math.round(x * k * 100) / 100 + 'px';
K = { CT: C, D, T, l: W.l, P: px, F: { t: 'font-family:Anton,Impact,sans-serif;font-weight:400;text-transform:uppercase', s: 'font-family:Archivo,Arial,sans-serif', i: 'font-family:Newsreader,Georgia,serif;font-style:italic' }, MAT, mots: W.mots, vir: W.vir, pct: W.pct, ticket: (o, k) => dessine(o, k || 1), dos: (k, o) => D.dos(k || 1, { film: 1, acteur: 2, cineaste: 3 }[o.r]), drapeau: (n) => DRAP[n] };
PACKS = self.PACKS(K); MAN = self.MANEGE.cree({ PACKS, T, nf, piece, ls, calme, tourne: () => SON.tourne(), vibre, libre });
/* ce qu'on vient voir : un paquet à ouvrir, un écran demandé, ou le dernier écran vu */
{
  let v = null; try { v = JSON.parse(sessionStorage.getItem('pc-cartes-vue')); } catch { /* rien */ }
  const h = /^#(packs|album|aide)$/.exec(location.hash), o = /^#ouvrir=(seance|avant|tapis)$/.exec(location.hash);
  if (o) { try { history.replaceState(null, '', location.pathname + location.search); } catch { /* rien */ } MAN.devant = PQ.indexOf(o[1]); direct = true; if (moyen(o[1])) voulu = o[1]; }
  else if (h) vue = [h[1]]; else if (Array.isArray(v) && /^(packs|album|aide|collection|famille)$/.test(v[0])) vue = v;
}
let recus = 0; const POIDS = LG_FR ? 4482190 : 4792000, B = 'cartes/';
/* la part déjà reçue s'écrit à la place de l'écran attendu, ou dans le bouton du paquet qu'on veut ouvrir */
function avancee() {
  if (pret) return; const p = Math.min(99, Math.round(recus / POIDS * 100)), t = recus ? T('Chargement des cartes, {0} %', p) : T('Chargement des cartes…'), b = voulu && document.querySelector(`.rayon [data-pack="${voulu}"]`);
  if ($('charge')) $('charge').textContent = t; if (b) { b.textContent = t; b.classList.add('att'); b.style.setProperty('--p', p + '%'); }
}
async function lire(u) { const r = await fetch(B + u); if (!r.ok) throw new Error(u); if (!r.body) return r.json(); const d = r.body.getReader(), m = []; for (;;) { const { done, value } = await d.read(); if (done) break; m.push(value); recus += value.length; avancee(); } return JSON.parse(await new Blob(m).text()); }
bourse();
const FACES = Promise.race([Promise.all(PQ.map((k) => { const i = new Image(); i.src = PACKS.fichier(k); return i.decode().catch(() => {}); })), new Promise((r) => setTimeout(r, 2500))]);
if (vue[0] === 'packs') FACES.then(() => { if (!pret && vue[0] === 'packs' && !$('manege')) { montre(); avancee(); } });
function charge() {
  panne = false; recus = 0; $('avis').hidden = true;
  return Promise.all(['metriques.json', 'listes.json', 'noms.json', 'personnes.json', 'films.json', 'drapeaux.json'].map(lire).concat(LG_FR ? [null, null] : [lire('listes-' + W.l + '.json'), lire('titres-' + W.l + '.json')])).then(async ([m, l, g, p, f, dr, l2, ti]) => {
    C.M(m); LF = l; L = l2 || l; TI = ti; G = g; P = p; F = f; DRAP = dr; nF = F.length; nC = nF + P.length; D.langue(W.dessin);
    familles(); generations(); CIN = new Map(); ACT = new Map(); P.forEach((x, i) => (x[0] ? ACT : CIN).set(x[1], nF + i)); COLS = monte();
    PAR = { f: [], a: [], c: [], connus: [] }; for (let i = 0; i < nC; i++) { PAR[fam(i)].push(i); if (i < nF && F[i][8] >= 80) PAR.connus.push(i); }
    OUV = self.OUVERTURE(K, PACKS); lit(); stars();
    /* les séries de cinéastes et d'acteurs déjà complètes avant d'être rangées ainsi : leur pack est dû */
    const dus = recompense([...Q.keys()].filter((c) => c >= nF)); if (dus.length) { ecrit(); setTimeout(() => avis(T('Tu gagnes {0}.', UNPACK(dus[0].k))), 900); }
    document.documentElement.style.setProperty('--m', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 440' preserveAspectRatio='none'><path d='${D.ticket(0, 16, 11, 336)}'/></svg>`)}")`);
    if (vue[0] === 'packs') await FACES;
    pret = true; if (vue[0] === 'packs' && $('manege')) { $('achats').innerHTML = rayons(); bourse(); } else montre();
    echanges(); const k = voulu; voulu = null; if (k && vue[0] === 'packs' && PQ[MAN.devant] === k && moyen(k)) MAN.endroit(() => achete(k)); else frais();
    /* les lettrages arrivent d'avance, pour que les cartes ne clignotent pas */
    if (!PC.native && navigator.connection && navigator.connection.saveData) return;
    const po = [...new Set(Object.values(C.P).map((x) => (x[2] ? 'italic ' : '') + x[1] + " 20px '" + x[0] + "'"))]; const tour = () => { const n = po.splice(0, 5); if (n.length) Promise.all(n.map((x) => document.fonts.load(x).catch(() => {}))).then(() => setTimeout(tour, 60)); }; setTimeout(tour, 400);
  }).catch((e) => {
    /* sans connexion : le prochain toucher réessaie */
    panne = true; voulu = null; const t = T('Les cartes n’ont pas pu se charger. Vérifie ta connexion et réessaie.'); if ($('charge')) $('charge').textContent = t; else { if ($('achats')) $('achats').innerHTML = rayons(); avis(t); } console.error(e);
  });
}
charge();
self.PCCartes = { get pret() { return pret; }, get Q() { return Q; }, get O() { return O; }, get cols() { return COLS; }, get n() { return [nF, nC]; }, achete, mise, tire, objet, recto, verso, collection, colsDe, get fa() { return FA; }, get gens() { return GENS; }, a, get noms() { return NOMS; }, trouves, cle, deCle, prend, ecrit, lit, montre, va, SON, recu, revend: () => revend(doubles()), impose: (l) => { force = l; }, ouverture: (d) => OUV.ouverture(d) };
}
