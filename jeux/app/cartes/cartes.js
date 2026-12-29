/* Moteur ! : les cartes. Les packs, leur ouverture, l'album, les collections et les échanges entre amis.
   Ce qu'on garde sur l'appareil : pc-cartes (les cartes reçues et données, les collections récompensées), et des compteurs
   qui ne font que monter (points dépensés, points de revente, packs gagnés, packs ouverts) : deux appareils se rejoignent sans rien perdre. */
{
const LG_FR = CARTES_LANGUE.l === 'fr', $ = (i) => document.getElementById(i), C = self.CARTE, D = self.DESSIN, esc = C.esc, W = self.CARTES_LANGUE, T = W.t, nf = (n) => n.toLocaleString(W.nl);
const pl = (n, un, des) => T((LG_FR ? n > 1 : n !== 1) ? des : un, nf(n)), ls = PC.ls, num = (k) => +ls(k) || 0, plus = (k, n) => ls(k, String(num(k) + n));
const plat = (s) => s.toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const track = (p) => { try { self.PCAcct.track('cartes/' + p); } catch { /* sans statistiques */ } };

/* ————— le catalogue ————— */
let F, G, P, L, LF, DRAP, TI, COLS, CIN, ACT, PAR, K, PACKS, OUV, nF = 0, nC = 0, pret = false;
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
/* une carte manquante : son titre en gris, son numéro, son année (dans sa famille) ou son studio et son pays (ailleurs) */
const manque = (c, page) => {
  const f = c < nF, x = f && maFamille(c), t = nomDe(c).toLocaleUpperCase('fr'), bas = !f ? D.mots().num + ' ' + P[c - nF][12] : page ? String(F[c][1]) : x.n.toLocaleUpperCase('fr'), an = C.css('anton'), g = '#92929c'; let k = 0, l;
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
  const e = FA.flatMap((x) => [{ k: x.k, n: x.nom, t: 'e', l: x.l, f: x }].concat(x.pages.length < 2 ? [] : x.pages.map((l, p) => ({ k: x.k + '.' + (p + 1), n: T('{0}, cartes {1} à {2}', x.nom, nf(p * PAGE + 1), nf(p * PAGE + l.length)), t: 'pg', l, f: x, p }))));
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
function lit() { brut = ls('pc-cartes') || ''; const o = PCCol.lire(brut); R = o.c; FINI = o.k; Q = new Map(); R.forEach((v, k) => { const c = deCle(k), n = v[0] - v[1]; if (c >= 0 && n > 0) Q.set(c, n); }); }
function ecrit() {
  vers++; brut = PCCol.texte(R, FINI); ls('pc-cartes', brut); let ci = 0; Q.forEach((n, c) => { if (c >= nF && !P[c - nF][0]) ci++; });
  [['n', Q.size], ['c', ci], ['f', FINI.size]].forEach(([k, n]) => { if (n > num('pc-cartes-' + k)) ls('pc-cartes-' + k, String(n)); });
  clearTimeout(tSync); if (self.PCAcct && PCAcct.me()) tSync = setTimeout(synchro, 2500);
}
function synchro() { PCAcct.sync().then(() => { if ((ls('pc-cartes') || '') !== brut) { lit(); if (libre()) montre(); } bourse(); }, () => {}); }
const prend = (c) => { const k = cle(c), v = R.get(k) || [0, 0]; R.delete(k); R.set(k, [v[0] + 1, v[1]]); const n = qte(c) + 1; Q.delete(c); Q.set(c, n); };
const rend = (c, n) => { const k = cle(c), v = R.get(k); if (!v) return; v[1] += n || 1; const q = v[0] - v[1]; if (q > 0) Q.set(c, q); else Q.delete(c); };
const doubles = () => [...Q].filter(([, n]) => n > 1).map(([c]) => c), prixDoubles = (l) => l.reduce((s, c) => s + (qte(c) - 1) * REV[fam(c)], 0);
function revend(l) { const g = prixDoubles(l); if (!g) return 0; l.forEach((c) => rend(c, qte(c) - 1)); plus('pc-rev', g); ecrit(); bourse(true); SON.rare(2); return g; }
/* les packs gratuits : la Séance du jour, et ceux des collections finies */
const jourLibre = () => ls('pc-cartes-jour') !== PC.day(), cadeaux = (k) => Math.max(0, num('pc-cad-' + k) - num('pc-cadu-' + k));
const moyen = (k) => k === 'seance' && jourLibre() ? 'jour' : cadeaux(k) ? 'cadeau' : PC.pts() >= PACKS.PK[k].prix ? 'points' : '';

/* ————— le tirage : 85 % de films, 12 % d'acteurs, 3 % de cinéastes. Un film sur quatre vient du thème choisi, un sur deux des plus connus.
   Le thème donne toujours une carte qui manque : sans cela, une série de 20 films demanderait 17 Tapis rouges au lieu de 5 ————— */
const pris1 = (l) => l[Math.floor(Math.random() * l.length)];
/* un thème complet ne donnerait plus que des doubles : on revient alors à tout le cinéma. Une grande famille se remplit série après série */
const theme = () => { let x = collection(ls('pc-cartes-theme')); if (x && x.t === 'pg') ls('pc-cartes-theme', (x = collection(x.f.k)).k); if (!x || !x.l.every(a)) return x; ls('pc-cartes-theme', ''); return null; };
function tire(k) {
  const n = PACKS.PK[k].n, th = theme(), l = new Set(), TX = PACKS.TAUX, libres = (z) => z.filter((c) => !a(c) && !l.has(c)), vise = () => { const s = th.f ? libres(th.f.pages[avance(th.f)]) : [], r = s.length ? s : libres(th.l); return pris1(r.length ? r : PAR.f); };
  while (l.size < n) { const x = Math.random(); l.add(x < TX.cineaste ? pris1(PAR.c) : x < TX.cineaste + TX.acteur ? pris1(PAR.a) : th && Math.random() < .25 ? vise() : Math.random() < .5 ? pris1(PAR.connus) : pris1(PAR.f)); }
  return [...l];
}
/* la star du pack : le cinéaste d'abord, sinon l'acteur, sinon le film le plus connu */
function mise(k, l, avant) {
  const r = l.slice().sort((x, y) => rang(y) - rang(x) || renom(y) - renom(x)), s = r[0], o = objet(s, 1), d = { cle: 'x', pack: k, fam: FAMILLE[fam(s)], carte: o, double: avant.has(s), graine: 3 + Math.floor(Math.random() * 9e4) * 2, autres: r.slice(1, 5).map((c) => FAMILLE[fam(c)]) };
  d.r = d.fam; d.star = s; d.pays = o.pays;
  if (s < nF) { const ds = F[s][3], x = famDe(s); d.mots = [o.c, String(o.y)]; d.titre = o.t; if (x.st) d.studio = { n: x.n, s: String(o.y), e: D.encres(x.fr) }; if (ds.length === 1) { const i = CIN.get(ds[0]), p = i !== undefined && P[i - nF]; if (p) d.signe = [p[2], p[3]].filter(Boolean); else { const m = G[ds[0]].split(' '), z = m.pop(); d.signe = [m.join(' '), z].filter(Boolean); } } else d.signe = noms(ds).slice(0, 3); } else { const p = P[s - nF]; d.mots = [o.c, o.role]; d.lien = objet(p[11].slice().sort((x, y) => F[y][8] - F[x][8])[0]); d.titre = o.p && (o.p + o.n).length < 13 ? o.p + ' ' + o.n : o.n; }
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
    dechire: joue((p) => souffle(0, .1, .26 + p * .3, 1400 + p * 2600, 2600 + p * 3200, 1.2)),
    boum: joue(() => { note(120, 0, .55, .8, 'sine', 36); souffle(0, .5, .5, 4200, 260, .5); [1318, 1760, 2349].forEach((f, i) => note(f, .06 + i * .05, .5, .07, 'sine')); }),
    info: joue((i) => { souffle(0, .22, .2, 500, 2800); note([392, 494, 587][i], .05, .36, .24); note([784, 988, 1175][i], .07, .32, .07, 'sine'); }),
    star: joue((f) => { note(98, 0, .7, .7, 'sine', 41); souffle(0, .7, .42, 5200, 380, .5); const n = { film: [523, 659, 784], acteur: [523, 659, 784, 1047], cineaste: [523, 659, 784, 1047, 1319, 1568] }[f]; n.forEach((x, i) => { note(x, .08 + i * .075, .85, .2); note(x * 2, .1 + i * .075, .6, .05, 'sine'); }); if (f === 'cineaste') for (let i = 0; i < 9; i++) note(2093 + Math.random() * 2600, .6 + i * .07, .35, .035, 'sine'); }),
    carte: joue((i) => { souffle(0, .08, .42, 2400, 900, 1.4); note(520 + i * 26, .02, .14, .2); }),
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
  const m = moyen(k), pk = PACKS.PK[k]; if (!m && !force) { avis(pl(pk.prix - PC.pts(), 'Encore {0} point pour ce pack.', 'Encore {0} points pour ce pack.')); return; }
  const avant = new Set(Q.keys()), l = force || tire(k); force = null;
  if (m === 'jour') ls('pc-cartes-jour', PC.day()); else if (m === 'cadeau') plus('pc-cadu-' + k, 1); else if (m === 'points') plus('pc-dep', pk.prix);
  l.forEach(prend); PLACES.clear(); plus('pc-packs-' + k, 1); ['f', 'a', 'c'].forEach((x) => { const n = l.filter((c) => fam(c) === x).length; if (n) plus('pc-tir-' + x, n); });
  const gagnes = recompense(l); ecrit(); bourse(true); track('pack-' + k + (m === 'points' ? '' : '-offert'));
  const d = mise(k, l, avant), s = OUV.ouverture(d); SON.reveil();
  document.documentElement.style.overflow = 'hidden'; $('cont').hidden = true;
  $('ouv').hidden = false; $('ouv').style.backgroundImage = `radial-gradient(ellipse 90% 62% at 50% 52%,${pk.fond2}80,transparent 78%)`;
  const lu = $('lueur'); lu.style.transition = 'none'; lu.style.opacity = 0; lu.style.background = `radial-gradient(ellipse 90% 62% at 50% 52%,${s.fond[0]},${s.fond[1]} 78%)`;
  $('scene').innerHTML = `<style>${s.css}</style>${s.html}<div id="doigt"></div>`; const ech = taille();
  $('suite').hidden = true; $('suite').textContent = T('Voir les {0} cartes', l.length); $('passer').hidden = true;
  $('aide').hidden = false; $('aide').innerHTML = `${T('Déchire le pack')}<small>${T('Glisse le doigt sur le haut du pack, ou touche-le')}</small>`;
  const A = $('scene').getAnimations({ subtree: true }).filter((x) => x.effect.getTiming().iterations === 1), t = s.t;
  O = { d, k, l, avant, gagnes, t, A, ech, etat: 'attente', p: 0, x: null, fait: new Set(), der: 0 }; A.forEach((x) => x.pause()); heure(.25);
  if (calme) finOuv();
}
const heure = (x) => { O.h = x; O.A.forEach((b) => { b.currentTime = x * 1000; }); };
const allume = (d) => { const l = $('lueur'); l.style.transition = `opacity ${d}s ease-out`; l.style.opacity = 1; };
function part(x) { const o = O; o.etat = 'joue'; $('passer').hidden = false; $('aide').hidden = true; $('doigt')?.remove(); if (x !== undefined) heure(x); o.A.forEach((b) => b.play()); requestAnimationFrame(suit); }
/* suit l'heure de l'animation : sons, vibrations, fin */
function suit() {
  const o = O; if (!o || o.etat !== 'joue') return; const x = (o.A[0].currentTime || 0) / 1000, t = o.t; o.h = x;
  const e = (k, q, f) => { if (x >= q && !o.fait.has(k)) { o.fait.add(k); if (x < q + .5) f(); } };
  if (x < t.bou && x - o.der > .07) { o.der = x; SON.dechire(Math.max(0, (x - t.sec) / (t.bou - t.sec))); }
  e('bou', t.bou, () => { allume(.35); SON.boum(); vibre(40); if (vite()) heure(t.re); });
  if (!vite()) t.i.forEach((q, i) => e('i' + i, q, () => { SON.info(i); vibre(12); }));
  e('st', t.st, () => { SON.star(o.d.r); vibre(o.d.r === 'cineaste' ? [60, 40, 120] : 60); });
  if (x >= t.fin + .3) return finOuv();
  requestAnimationFrame(suit);
}
function finOuv() { const o = O; if (!o || o.etat === 'fini') return; if (!o.fait.has('st')) SON.star(o.d.r); o.etat = 'fini'; $('doigt')?.remove(); $('aide').hidden = true; $('passer').hidden = true; allume(0); heure(o.t.T); $('suite').hidden = false; }
/* toucher l'écran avance d'une étape */
function etape() { const o = O, t = o.t, l = (vite() ? [t.bou, t.re, t.st] : [t.bou, ...t.i, t.re, t.fin]).filter((q) => q > o.h + .06); heure(l.length ? l[0] : t.fin + .3); }
const zone = $('ouv');
zone.addEventListener('pointerdown', (e) => { if (!O || e.target.closest('button')) return; O.x = e.clientX; O.x0 = e.clientX; O.t0 = performance.now(); if (O.etat === 'attente') { SON.reveil(); try { zone.setPointerCapture(e.pointerId); } catch { /* sans capture */ } } });
zone.addEventListener('pointermove', (e) => { const o = O; if (!o || o.etat !== 'attente' || o.x === null) return; const p = Math.min(1, Math.abs(e.clientX - o.x0) / (215 * o.ech)); if (Math.abs(p - o.p) < .004) return; if (p > .06) $('doigt')?.remove(); if (Math.abs(p - o.p) > .035 || p - o.der > .035) SON.dechire(p); o.p = p; heure(o.t.sec + (o.t.bou - o.t.sec) * p); if (p >= 1) { vibre(20); o.der = 99; part(o.t.bou - .01); } });
const leve = () => { const o = O; if (!o || o.x === null) return; const bouge = o.p > .05; o.x = null; if (o.etat === 'joue') { if (performance.now() - o.t0 < 400) etape(); return; } if (o.etat !== 'attente') return; if (!bouge || o.p > .55) return part(o.t.sec + (o.t.bou - o.t.sec) * o.p); const rev = () => { if (O !== o || o.etat !== 'attente' || o.x !== null) return; o.p = Math.max(0, o.p - .09); heure(o.p ? o.t.sec + (o.t.bou - o.t.sec) * o.p : .25); if (o.p) requestAnimationFrame(rev); }; rev(); };
zone.addEventListener('pointerup', leve); zone.addEventListener('pointercancel', leve);
$('passer').onclick = () => finOuv(); $('suite').onclick = () => contenu();

/* une collection de trois cartes ou plus, enfin complète : un pack offert */
function recompense(l) {
  const V = new Map(); l.forEach((c) => { if (c < nF) colsDe(c).forEach((x) => V.set(x.k, x)); }); Q.forEach((n, c) => { if (c >= nF && P[c - nF][11].length >= 3) V.set('q.' + cle(c), filmo(c)); });
  return [...V.values()].filter((x) => x.l.length >= 3 && !FINI.has(emp(x.k)) && x.l.every(a)).map((x) => { FINI.add(emp(x.k)); const k = RECOMP(x.l.length); plus('pc-cad-' + k, 1); track('collection'); return { x, k }; });
}

/* ————— tout le contenu du pack : la star est retournée, les autres attendent ————— */
function contenu() {
  const o = O, n = o.l.length, star = o.d.star, reste = o.l.filter((c) => c !== star).sort((x, y) => rang(x) - rang(y) || x - y), pk = PACKS.PK[o.k];
  const carte = (c, v, w) => `<button type="button" class="c r${rang(c)}${v ? ' vue' : ''}" data-d="${c}" style="--l:${w}" aria-label="${v ? esc(T('{0}, voir la carte', nomDe(c))) : T('Retourner la carte')}"><span class="tour"><span class="face">${recto(c, 1, 1)}</span><span class="face">${D.dos(1, rang(c))}</span></span>${o.avant.has(c) ? `<span class="x2">×${qte(c)}</span>` : ''}</button>`;
  const w = n > 10 ? 'min(150px,calc(25% - 8px))' : 'min(170px,calc(33.3% - 7px))';
  $('cont').firstElementChild.innerHTML = `<h2>${pk.titre}</h2><p id="dit">${T('Touche les cartes pour les retourner')}</p><div class="tas">${carte(star, 1, 'min(190px,46vw)')}</div><div class="tas" id="tas">${reste.map((c) => carte(c, 0, w)).join('')}</div><div class="pied" id="pied"><button class="gris" type="button" id="tout">${T('Tout retourner')}</button></div>`;
  $('scene').textContent = ''; $('ouv').hidden = true; $('cont').hidden = false; $('cont').scrollTop = 0; O = null;
  const B = [...$('tas').querySelectorAll('.c')]; let i = 0;
  const montreC = (b) => { if (b.classList.contains('vue')) return; const c = +b.dataset.d; b.classList.add('vue'); b.setAttribute('aria-label', T('{0}, voir la carte', nomDe(c))); SON.carte(i++); if (rang(c) > 1) { SON.rare(rang(c)); vibre(25); } if (B.every((x) => x.classList.contains('vue'))) setTimeout(() => bilan(o), 350); };
  $('cont').querySelectorAll('.c').forEach((b) => { b.onclick = () => b.classList.contains('vue') ? ouvre(+b.dataset.d) : montreC(b); });
  $('tout').onclick = () => { $('tout').disabled = true; B.filter((b) => !b.classList.contains('vue')).forEach((b, j) => setTimeout(() => montreC(b), j * (n > 10 ? 95 : 140))); };
}
const etiquettePack = (k) => PACKS.PK[k].titre, UNPACK = (k) => T({ seance: 'une Séance', avant: 'une Avant-première', tapis: 'un Tapis rouge' }[k]);
function bilan(o) {
  if ($('cont').hidden || !$('dit')) return; const neuves = o.l.filter((c) => !o.avant.has(c)), db = o.l.filter((c) => o.avant.has(c)), k = o.k;
  $('dit').textContent = [neuves.length ? pl(neuves.length, '{0} nouvelle carte', '{0} nouvelles cartes') : '', db.length ? pl(db.length, '{0} double', '{0} doubles') : ''].filter(Boolean).join(', ');
  /* les collections que ce pack fait avancer : les plus proches de la fin d'abord */
  const V = new Map(); neuves.forEach((c) => { if (c < nF) { colsDe(c).forEach((x) => { if (!grande(x)) V.set(x.k, x); }); F[c][3].forEach((q) => { const i = CIN.get(q); if (i !== undefined && a(i)) V.set('q.' + cle(i), filmo(i)); }); } else V.set('q.' + cle(c), filmo(c)); });
  const l = [...V.values()].map((x) => { const n = trouves(x.l), t = x.l.length, av = x.l.filter((c) => o.avant.has(c)).length; return { x, a: n, n: t, av, z: n ? n / t + (x.t === 'q' ? .04 : 0) : -t / 1e4 }; }).filter((r) => (r.a > r.av || r.x.t === 'q') && r.a < r.n).sort((x, y) => y.z - x.z).slice(0, 3);
  const g = o.gagnes.slice().sort((x, y) => x.x.l.length - y.x.l.length).slice(0, 3), dessine_ = () => {
    const m = moyen(k), rv = prixDoubles(db), kg = ['tapis', 'avant', 'seance'].find((q) => o.gagnes.some((y) => y.k === q) && cadeaux(q));
    $('pied').innerHTML = `${g.map(({ x, k: q }) => `<button type="button" class="complet" data-k="${esc(x.k)}"><b>${T(x.t === 'pg' ? 'Série complète' : 'Collection complète')}</b><span>${esc(nomCol(x))}</span><small>${T('Tu gagnes {0}.', UNPACK(q))}</small></button>`).join('')}${l.length ? `<div class="avance"><h3>${T(l.some((r) => r.a) ? 'Tes collections avancent' : 'Nouvelles collections à remplir')}</h3>${l.map((r) => `<button type="button" data-k="${esc(r.x.k)}"><span><b>${esc(nomCol(r.x))}</b><b>${nf(r.a)} / ${nf(r.n)}</b></span><i class="fil"><i style="width:${(r.av / r.n * 100).toFixed(1)}%" data-l="${(r.a / r.n * 100).toFixed(1)}"></i></i></button>`).join('')}</div>` : ''}${kg ? `<button class="vert" type="button" id="gagne">${T('Ouvrir le pack gagné')}</button>` : ''}${m ? `<button class="${kg ? 'gris' : 'vert'}" type="button" id="encore">${T(k === 'tapis' ? 'En ouvrir un autre' : 'En ouvrir une autre')}${m === 'points' ? `<span class="px">${nf(PACKS.PK[k].prix)} ${piece(21)}</span>` : ''}</button>` : ''}${rv ? `<button class="gris" type="button" id="rev">${T(db.length > 1 ? 'Revendre mes doubles' : 'Revendre mon double')}<span class="px or">+${nf(rv)} ${piece(19)}</span></button>` : ''}<button class="${m || kg ? 'gris' : 'vert'}" type="button" id="range">${T('Ranger mes cartes')}</button>`;
    requestAnimationFrame(() => requestAnimationFrame(() => $('pied').querySelectorAll('[data-l]').forEach((e) => { e.style.width = e.dataset.l + '%'; })));
    if ($('encore')) $('encore').onclick = () => achete(k); if ($('gagne')) $('gagne').onclick = () => achete(kg); $('range').onclick = () => { ferme(); va('album'); };
    if ($('rev')) $('rev').onclick = () => { const n = revend(db); avis(T('+{0} points', nf(n))); $('cont').querySelectorAll('.x2').forEach((e) => e.remove()); dessine_(); };
  };
  dessine_(); if (g.length) { SON.star('cineaste'); vibre([40, 40, 80]); }
}
function ferme() { $('cont').hidden = true; $('ouv').hidden = true; $('scene').textContent = ''; O = null; document.documentElement.style.overflow = ''; }
const libre = () => $('ouv').hidden && $('cont').hidden && !document.querySelector('dialog[open]');

/* ————— les écrans ————— */
let vue = ['packs'], onglet = 'col', lot = null;
const MAT = { cineaste: { nom: T('Cinéaste'), f: 'linear-gradient(100deg,#b87a14 0%,#ffe58c 20%,#d6951a 40%,#fff6cf 58%,#dba636 78%,#ffdf73 100%)', c: '#ffd95e' }, acteur: { nom: T('Acteur'), f: 'linear-gradient(100deg,#b9b4d8 0%,#ffffff 24%,#a9bfe8 48%,#f6d3ea 72%,#c9c4ea 100%)', c: '#e3e0f6' }, film: { nom: T('Film'), f: '#ffd60a', c: '#ffd60a' } };
const piece = (s) => PC.piece(s);
let affiche = 0;
function bourse(anime) { const n = PC.pts(), b = $('sous'); if (!b) return; if (!anime || calme || n === affiche) { affiche = n; b.textContent = nf(n); return; } const d = affiche, t0 = performance.now(); affiche = n; const pas = (t) => { const x = Math.min(1, (t - t0) / 600); b.textContent = nf(Math.round(d + (n - d) * x)); if (x < 1 && affiche === n) requestAnimationFrame(pas); }; requestAnimationFrame(pas); }
const HAUT = new Map();                                                                // où l'on était dans chaque écran
function va(...v) { if (pret) HAUT.set(JSON.stringify(vue), scrollY); vue = v; try { sessionStorage.setItem('pc-cartes-vue', JSON.stringify(v)); } catch { /* rien */ } montre(); if ($('ici')) $('ici').scrollIntoView(); else scrollTo(0, 0); veille(); }
/* revenir en arrière retrouve l'endroit qu'on avait quitté */
const remonte = (...v) => { const y = HAUT.get(JSON.stringify(v)) || 0; va(...v); while (lot && document.documentElement.scrollHeight < y + innerHeight) if (!lot()) lot = null; scrollTo(0, y); veille(); };
function montre() {
  if (!pret) return; const [v, x] = vue, c = v === 'collection' && collection(x), g = v === 'famille' && NOMS.get(x), racine = v === 'packs' || v === 'album';
  $('seg').hidden = !racine; $('retour').hidden = racine; $('titre').hidden = racine; $('titre').textContent = c ? c.f ? c.f.n : nomCol(c) : g ? g.n : v === 'aide' ? T('Comment ça marche') : '';
  document.querySelectorAll('#seg button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.va === v)));
  $('vue').className = v === 'aide' ? '' : 'large'; lot = null; if (oeil) oeil.disconnect(); oeil = null; bourse(); ({ packs: vPacks, album: vAlbum, collection: () => vCollection(c), famille: () => vFamille(g), aide: vAide }[v] || vPacks)(); veille();
}
const jauge = (f, n) => { const v = PACKS.chance(f, n); return `<span class="jauge"><span>${MAT[f].nom}<b>${PACKS.pc(v)}</b></span><i style="--v:${Math.max(2.5, v).toFixed(1)}%;--c:${MAT[f].f}"></i></span>`; };
function boutonPack(k) {
  const m = moyen(k), p = PACKS.PK[k].prix, pts = PC.pts();
  if (m === 'jour') return `<button class="vert" type="button" data-pack="${k}">${T('Ouvrir, c’est offert')}</button>`;
  if (m === 'cadeau') return `<button class="vert" type="button" data-pack="${k}">${T('Ouvrir le pack gagné')}${cadeaux(k) > 1 ? `<span class="px">×${cadeaux(k)}</span>` : ''}</button>`;
  if (m) return `<button class="vert" type="button" data-pack="${k}">${T('Acheter')} ${nf(p)} ${piece(21)}</button>`;
  return `<button class="loin" type="button" data-pack="${k}" style="--p:${(pts / p * 100).toFixed(1)}%"><span>${T('Encore {0}', nf(p - pts))} ${piece(18)}</span></button>`;
}
/* ————— la vitrine : derrière chaque paquet, des stars de l'album, les acteurs à gauche et les cinéastes à droite.
   Six et six par jour : une pour la Séance, deux pour l'Avant-première, trois pour le Tapis rouge. Chaque ligne est une journée. ————— */
const VITRINE = [[
  'Alain Delon|Meryl Streep|Al Pacino|Audrey Hepburn|Robert De Niro|Marilyn Monroe',
  'Marlon Brando|Isabelle Huppert|Tom Hanks|Sophia Loren|Brad Pitt|Zendaya',
  'Jeanne Moreau|Leonardo DiCaprio|Catherine Deneuve|Sean Connery|Scarlett Johansson|Jean Gabin',
  'Jack Nicholson|Natalie Portman|Toshirō Mifune|Grace Kelly|Louis de Funès|Marion Cotillard',
  'Romy Schneider|Jean-Paul Belmondo|Kate Winslet|James Dean|Penélope Cruz|Denzel Washington',
  'Bruce Lee|Elizabeth Taylor|Keanu Reeves|Isabelle Adjani|Timothée Chalamet|Cate Blanchett',
  'Juliette Binoche|Humphrey Bogart|Emma Stone|Jackie Chan|Ingrid Bergman|Marcello Mastroianni',
  'Sigourney Weaver|Harrison Ford|Uma Thurman|Greta Garbo|Morgan Freeman|Judy Garland'], [
  'Charlie Chaplin|Jane Campion|David Lynch|Jacques Tati|Ingmar Bergman|Christopher Nolan',
  'Hayao Miyazaki|Orson Welles|Pedro Almodóvar|Jean Renoir|Kathryn Bigelow|François Truffaut',
  'David Fincher|Greta Gerwig|John Ford|Spike Lee|Jacques Demy|Wong Kar-wai',
  'Jean-Luc Godard|Chantal Akerman|Ridley Scott|Bong Joon-ho|Sofia Coppola|Guillermo del Toro',
  'Andreï Tarkovski|Fritz Lang|Peter Jackson|Céline Sciamma|James Cameron|Luchino Visconti',
  'Alfred Hitchcock|Stanley Kubrick|Quentin Tarantino|Sergio Leone|Martin Scorsese|Federico Fellini',
  'Steven Spielberg|Agnès Varda|Akira Kurosawa|Billy Wilder|Tim Burton|Francis Ford Coppola']];
const EVENTAIL = { seance: [21], avant: [27, 11], tapis: [34, 22, 9.5] };
let stars = null, ouverte = false;
function distribution() {
  const d = new Date(), j = Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5); if (stars && stars.j === j) return stars;
  const n = new Map(); P.forEach((x, i) => n.set(x[0] + nomDe(nF + i), nF + i));
  const [a, c] = VITRINE.map((l, q) => l[j % l.length].split('|').map((x) => n.get((q ? 0 : 1) + x))); let i = 0; stars = { j };
  for (const k in EVENTAIL) { const g = EVENTAIL[k], m = g.length; stars[k] = g.map((r, z) => [a[i + z], -r]).concat(g.map((r, z) => [c[i + z], g[m - 1 - z]])).filter((x) => x[0]); i += m; }
  return stars;
}
const eventail = (k) => `<div class="ev${ouverte ? '' : ' plie'}" aria-hidden="true">${distribution()[k].map(([c, r]) => `<i style="--r:${r}deg">${recto(c)}</i>`).join('')}</div>`;
/* au premier affichage, l'éventail s'ouvre dès que les lettrages de ces cartes sont là */
function deploie() {
  if (ouverte || !document.querySelector('.ev.plie')) return; const va = () => { ouverte = true; document.querySelectorAll('.ev.plie').forEach((e) => e.classList.remove('plie')); };
  requestAnimationFrame(() => requestAnimationFrame(() => Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]).then(va, va)));
}
function vPacks() {
  const th = theme(), jl = jourLibre();
  $('vue').innerHTML = `${ECH.map((e) => `<button type="button" class="avisech" data-ech="${esc(e.id)}"><span><b>${esc(e.fromName || T('Un ami'))}</b> ${T('te propose un échange')}</span><em>${T('Voir')}</em></button>`).join('')}<button class="barre" type="button" id="versth"><span>${T('Mon thème')}</span><b>${th ? esc(nomCol(th)) : T('Tout le cinéma')}</b>${th ? `<em>${nf(trouves(th.l))} / ${nf(th.l.length)}</em>` : ''}<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
<div class="rayons">${['seance', 'avant', 'tapis'].map((k) => { const p = PACKS.PK[k]; return `<section class="rayon" aria-label="${esc(p.titre)}, ${T('{0} cartes', p.n)}" style="--f1:${p.fond2};--f2:${p.fond};--l:${p.or ? 'rgba(255,214,110,.75)' : 'rgba(255,255,255,.2)'}">${eventail(k)}<div class="p">${PACKS.pack(k, 92 / 300, 0)}</div><div class="ch">${jauge('acteur', p.n)}${jauge('cineaste', p.n)}</div><small>${T('Chance d’en avoir au moins un')}</small>${boutonPack(k)}</section>`; }).join('')}</div>
<p class="sousp">${jl ? '' : T('Ta prochaine Séance offerte arrive demain.')}</p>
<button class="ligne" type="button" data-va="aide"><span>${T('Toutes les chances, et comment gagner des points')}</span><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
<button class="ligne" type="button" id="vite" role="switch" aria-checked="${vite()}"><span>${T('Ouverture rapide')}<small>${T('La carte sort juste après la déchirure')}</small></span><i class="sw"></i></button>`;
  deploie(); $('versth').onclick = themes; $('vite').onclick = () => { const v = !vite(); ls('pc-cartes-vite', v ? '1' : '0'); $('vite').setAttribute('aria-checked', String(v)); };
}
/* album */
const FL = (d) => `<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`, FLG = FL('M15 5l-7 7 7 7'), FLD = FL('M9 5l7 7-7 7');
const ligne = (x) => { const n = trouves(x.l), t = x.l.length; return `<div class="serie"><button class="h" type="button" data-k="${esc(x.k)}"><b>${esc(nomCol(x))}</b><span>${nf(n)} / ${nf(t)}</span>${FLD}</button><span class="fil"><i style="width:${(n / t * 100).toFixed(1)}%"></i></span>${ruban(x)}</div>`; };
const dedans = (c, page) => `${a(c) ? recto(c) : manque(c, page)}${qte(c) > 1 ? `<span class="x2">×${qte(c)}</span>` : ''}`;
const case_ = (c, leg, page) => `<button type="button" data-c="${c}">${dedans(c, page)}${leg ? `<span class="legende">${esc(nomDe(c))}</span>` : ''}</button>`;
/* ————— les rangées : les cartes défilent du doigt, avec le pack à gagner au bout de chaque série.
   On ne dessine que ce qui approche de l'écran : la France des années 2000 compte 518 cartes. ————— */
const lots = (x) => x.f && x.t === 'e' ? x.f.pages : [x.l], PLACES = new Map(), FAITS = new WeakSet();
const pochette = (k) => `<img src="cartes/pack-${k}-${W.l}.webp" width="204" height="327" alt="" decoding="async">`;
const prime = (l, de, x) => { const n = trouves(l), t = l.length, k = RECOMP(t), ok = n === t && !(x.t === 'q' && !a(x.tete)), dit = ok ? T('Tu as déjà gagné ce pack.') : lots(x).length > 1 ? T('Réunis les cartes {0} à {1} pour gagner {2}.', nf(de), nf(de + t - 1), UNPACK(k)) : T(x.t === 'q' && !a(x.tete) ? 'Trouve sa carte et tous ses films pour gagner {0}.' : 'Réunis toutes ces cartes pour gagner {0}.', UNPACK(k)); return `<button type="button" class="prime${ok ? ' ok' : ''}" data-dit="${esc(dit)}" aria-label="${esc(dit)}" style="--v:${(n / t * 100).toFixed(1)}%">${pochette(k)}<b>${ok ? T('Gagné') : nf(n) + ' / ' + nf(t)}</b></button>`; };
const ruban = (x) => `<div class="rubb"><button type="button" class="fl g" data-fl="-1" aria-label="${T('Cartes précédentes')}" disabled>${FLG}</button><div class="rub" data-r="${esc(x.k)}"></div><button type="button" class="fl d" data-fl="1" aria-label="${T('Cartes suivantes')}">${FLD}</button></div>`;
function tend(el) {
  if (FAITS.has(el)) return; FAITS.add(el); const x = collection(el.dataset.r); if (!x) return;
  const S = x.t === 'q' ? [x.tete] : [], L_ = lots(x), deb = []; let de = 1; L_.forEach((l) => { deb.push(S.length); S.push(...l); if (l.length >= 3) S.push(prime(l, de, x)); de += l.length; });
  el.innerHTML = S.map((c) => typeof c === 'number' ? `<button type="button" data-c="${c}"></button>` : c).join('');
  const B = el.children, pas = B.length > 1 ? B[1].offsetLeft - B[0].offsetLeft : 1, vus = new Set(), [g, d] = [el.previousElementSibling, el.nextElementSibling]; let im = 0;
  const peint = () => { im = 0; const z = el.scrollLeft, l = el.clientWidth, n = Math.min(S.length, Math.ceil((z + l + 320) / pas)); for (let i = Math.max(0, Math.floor((z - 320) / pas)); i < n; i++) if (!vus.has(i)) { vus.add(i); if (typeof S[i] === 'number') B[i].innerHTML = dedans(S[i], x.f); } PLACES.set(x.k, z); g.disabled = z < 4; d.disabled = z + l > el.scrollWidth - 4; };
  /* la rangée s'ouvre sur la première carte trouvée de la série la plus avancée, avec un bout de la carte d'avant */
  let z = PLACES.get(x.k); if (z === undefined) { const p = L_.length > 1 ? avance(x.f) : 0, i = L_[p].findIndex(a); z = i > 0 || p > 0 && i === 0 ? (deb[p] + i) * pas - 40 : 0; }
  if (z) el.scrollLeft = z; peint(); el.addEventListener('scroll', () => { if (!im) im = requestAnimationFrame(peint); }, { passive: true });
}
/* une série en entier, dans la vue d'une période */
function plein(el) { if (FAITS.has(el)) return; FAITS.add(el); [...el.children].forEach((b) => { b.innerHTML = dedans(+b.dataset.c, 1); }); }
let oeil = null;
const remplit = (el) => el.classList.contains('rub') ? tend(el) : plein(el);
function veille() {
  if (!oeil) oeil = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) { oeil.unobserve(e.target); remplit(e.target); } }), { rootMargin: '700px 0px' });
  $('vue').querySelectorAll('.rub,.lazy').forEach((el) => { if (FAITS.has(el)) return; const q = el.getBoundingClientRect(); if (q.top < innerHeight + 60 && q.bottom > -60) remplit(el); else oeil.observe(el); });
}
function coule(l, f, pas) { const z = $('coule'); let i = 0; const suite = () => { const n = l.slice(i, i + pas); if (!n.length) return false; i += pas; z.insertAdjacentHTML('beforeend', n.map(f).join('')); if (f === ligne) veille(); return true; }; suite(); lot = suite; guette(); }
const guette = () => { while (lot && $('coule') && $('coule').getBoundingClientRect().bottom < innerHeight + 900) if (!lot()) { lot = null; break; } };
addEventListener('scroll', guette, { passive: true });
let INDEX = null; const cherche = (q) => { if (!INDEX) INDEX = Array.from({ length: nC }, (_, c) => ' ' + plat(nomDe(c) + (c < nF && F[c][9] ? ' ' + F[c][9] : ''))); const m = plat(q).split(' ').filter(Boolean); if (!m.length) return []; const l = []; for (let c = 0; c < nC; c++) if (m.every((x) => INDEX[c].includes(' ' + x))) l.push(c); return l.sort((x, y) => a(y) - a(x) || renom(y) - renom(x)).slice(0, 120); };
let mot = '';
function vAlbum() {
  const tous = [...Q.keys()], nb = { f: 0, a: 0, c: 0 }, db = doubles(); tous.forEach((c) => nb[fam(c)]++); if (onglet === 'd' && !db.length) onglet = 'col';
  if (!tous.length) { $('vue').innerHTML = `<div class="vide"><h2>${T('Ton album est vide')}</h2><p class="doux">${T('Ouvre un premier pack pour le commencer.')}</p><button class="vert" type="button" data-va="packs">${T('Voir les packs')}</button></div>`; return; }
  const O_ = [['col', T('Collections')], ['f', T('Films') + ' ' + nf(nb.f)], ['c', T('Cinéastes') + ' ' + nf(nb.c)], ['a', T('Acteurs') + ' ' + nf(nb.a)]].concat(db.length ? [['d', T('Doubles') + ' ' + nf(db.length)]] : []);
  $('vue').innerHTML = `<div class="tetea"><p class="doux"><b>${pl(tous.length, '{0} carte', '{0} cartes')}</b> ${T('sur {0}', nf(nC))}</p><input id="rech" type="search" placeholder="${esc(T('Chercher une carte'))}" aria-label="${esc(T('Chercher une carte'))}" autocomplete="off" value="${esc(mot)}"></div><div class="onglets" id="ong">${O_.map(([k, t]) => `<button type="button" data-onglet="${k}" aria-pressed="${k === onglet}">${t}</button>`).join('')}</div><div id="corps"></div>`;
  const corps = () => {
    lot = null; $('ong').hidden = !!mot; const z = $('corps');
    if (mot) { const l = cherche(mot); z.innerHTML = l.length ? '<div id="coule" class="grille"></div>' : `<p class="rien">${T('Aucune carte de ce nom.')}</p>`; if (l.length) coule(l, (c) => case_(c, 1), 36); return; }
    if (onglet === 'col') { z.innerHTML = '<div id="coule" class="series"></div>'; const l = COLS.filter((x) => x.t !== 'pg').concat(tous.filter((c) => fam(c) === 'c').map(filmo)).map((x) => { const n = trouves(x.l), y = grande(x) ? x.f.pages[avance(x.f)] : x.l; return { x, n, z: n === x.l.length ? 1 : trouves(y) / y.length }; }).filter((r) => r.n || r.x.tete !== undefined).sort((p, q) => q.z - p.z || q.n - p.n).map((r) => r.x); coule(l, ligne, 8); return; }
    if (onglet === 'f') return vFilms(z, tous);
    const l = onglet === 'd' ? db.sort((x, y) => rang(y) - rang(x) || qte(y) - qte(x)) : tous.filter((c) => fam(c) === onglet).reverse();
    if (!l.length) { z.innerHTML = `<p class="rien">${T(onglet === 'c' ? 'Aucun cinéaste pour l’instant : 3 cartes sur 100 en sont un.' : 'Rien ici pour l’instant.')}</p>`; return; }
    z.innerHTML = `${onglet === 'd' ? `<div class="vente"><p>${T('Un double s’échange avec un ami ou se revend.')}</p><button class="gris" type="button" id="revt">${T('Tout revendre')}<span class="px or">+${nf(prixDoubles(l))} ${piece(19)}</span></button></div>` : ''}<div id="coule" class="grille"></div>`;
    coule(l, (c) => case_(c), 36); if ($('revt')) $('revt').onclick = () => { const n = revend(doubles()); avis(T('+{0} points', nf(n))); onglet = 'col'; montre(); };
  };
  corps(); let tr = 0; $('rech').oninput = () => { clearTimeout(tr); tr = setTimeout(() => { mot = $('rech') ? $('rech').value.trim() : ''; corps(); }, 160); };
}
/* l'onglet Films : l'index de l'album, les studios puis les pays, ceux qu'on a commencés d'abord */
const seule = (g) => g.f.length === 1;
const tuileF = (g, n) => { const e = D.encres(g.fr); return `<button type="button" class="tf${n ? '' : ' non'}" data-g="${g.c}" style="--a:${e[0]};--b:${e[1]}"><b>${esc(g.n)}</b><span>${nf(n)} / ${nf(g.l.length)}</span><i style="--v:${(n / g.l.length * 100).toFixed(1)}%"></i></button>`; };
function vFilms(z, tous) {
  const der = tous.filter((c) => c < nF).reverse().slice(0, 12), G2 = [...NOMS.values()].map((g) => ({ g, n: trouves(g.l) })).sort((x, y) => y.n - x.n || (x.g.fr === 'Indépendants') - (y.g.fr === 'Indépendants') || x.g.n.localeCompare(y.g.n, W.nl));
  z.innerHTML = `${der.length ? `<h2 class="esp">${T('Derniers films reçus')}</h2><div class="file">${der.map((c) => case_(c)).join('')}</div>` : ''}${[[1, 'Les studios d’Hollywood'], [0, 'Les pays']].map(([st, t]) => { const l = G2.filter((x) => !!x.g.st === !!st); return `<h2 class="esp">${T(t)}<small>${T('{0} sur {1}', nf(l.filter((x) => x.n).length), nf(l.length))}</small></h2><div class="tfs">${l.map((x) => tuileF(x.g, x.n)).join('')}</div>`; }).join('')}`;
}
/* un studio ou un pays : ses périodes, chacune avec sa rangée de cartes à faire défiler */
function vFamille(g) {
  if (!g) return va('album'); const e = D.encres(g.fr), n = trouves(g.l);
  $('vue').innerHTML = `<div class="tetec"><p class="doux">${T(g.st ? 'Studio' : 'Pays')}</p><p class="gros">${nf(n)} / ${nf(g.l.length)}</p></div><div class="fil"><i style="width:${(n / g.l.length * 100).toFixed(1)}%"></i></div><p class="sousc">${T('Réunis toutes les cartes placées avant un pack pour le gagner.')}</p><div class="periodes" style="--a:${e[0]};--b:${e[1]};--c:${D.clair(e)}">${g.f.map((x) => `<section><button type="button" class="per" data-k="${x.k}"><b>${esc(x.lab)}</b><span>${nf(trouves(x.l))} / ${nf(x.l.length)}</span>${FLD}</button>${ruban(collection(x.k))}</section>`).join('')}</div>`;
}
/* la série à montrer d'abord : la plus avancée qui n'est pas finie */
const avance = (x) => { let b = 0, v = -1; x.pages.forEach((l, p) => { const n = trouves(l) / l.length; if (n < 1 && n > v) { v = n; b = p; } }); return b; };
/* une collection ; une période se déroule d'un seul tenant, série après série */
function vCollection(x0) {
  if (!x0) return va('album'); const x = x0.t === 'pg' ? collection(x0.f.k) : x0, n = trouves(x.l), t = x.l.length, q = x.t === 'q', f = x.f, L_ = lots(x), S = L_.length > 1, th = ls('pc-cartes-theme') === x.k, fini = n === t;
  $('vue').innerHTML = `<div class="tetec"><p class="doux">${f ? f.lab : T(FAM_COL[x.t])}</p><p class="gros">${nf(n)} / ${nf(t)}</p></div><div class="fil"><i style="width:${(n / t * 100).toFixed(1)}%"></i></div><p class="sousc">${t >= 3 ? fini ? T('Collection complète.') : S ? T('Chaque série complète rapporte un pack.') : T(q && !a(x.tete) ? 'Trouve sa carte et tous ses films pour gagner {0}.' : 'Complète-la pour gagner {0}.', UNPACK(RECOMP(t))) : ''}</p>${q || fini && !th ? '' : `<button class="lien" type="button" id="prends">${T(th ? 'C’est ton thème. Revenir à tout le cinéma' : 'En faire mon thème')}</button>`}${S ? L_.map((l, p) => { const m = trouves(l); return `<section class="lot"${x0.p === p && p ? ' id="ici"' : ''}><div class="lott${m === l.length ? ' ok' : ''}"><h2>${T('Cartes {0} à {1}', nf(p * PAGE + 1), nf(p * PAGE + l.length))}</h2><span>${nf(m)} / ${nf(l.length)}</span>${pochette(RECOMP(l.length))}</div><div class="grille page lazy">${l.map((c) => `<button type="button" data-c="${c}"></button>`).join('')}</div></section>`; }).join('') : `<div id="coule" class="grille${f ? ' page' : ''}"></div>`}`;
  if (!S) coule((q ? [x.tete] : []).concat(x.l), (c) => case_(c, 0, f), 48);
  if ($('prends')) $('prends').onclick = () => { ls('pc-cartes-theme', th ? '' : x.k); avis(T(th ? 'Les films viennent de tout le cinéma.' : 'Un film sur quatre viendra de ce thème.')); montre(); };
}
/* tout ce qu'il faut savoir : gagner des points, les chances, les doubles, les collections */
function vAide() {
  const K3 = ['seance', 'avant', 'tapis'], TX = PACKS.TAUX, tir = ['f', 'a', 'c'].map((k) => num('pc-tir-' + k)), t = tir.reduce((x, y) => x + y, 0), pc = (n) => (n / t * 100).toFixed(1).replace('.', W.vir) + W.pct, op = K3.map((k) => num('pc-packs-' + k));
  const g = (x, d, n) => `<div class="gain"><span><b>${T(x)}</b>${d ? `<small>${T(d)}</small>` : ''}</span><em>${n}${/%/.test(n) ? '' : ' ' + piece(21)}</em></div>`;
  $('vue').innerHTML = `<h2>${T('Gagner des points')}</h2>${g('Finir une partie', 'selon le jeu, ton score et le niveau', T('5 à 100'))}${g('Première partie du jour', '', '20')}${g('Changer de jeu', 'chaque nouveau jeu de la journée', '10')}${g('Réussir un défi du jour', 'il y en a trois', '40')}${g('Réussir les trois défis', 'en plus des trois fois 40', '60')}${g('Jouer plusieurs jours de suite', 'sur les points de chaque partie', T('+5 à 30 %'))}${g('Revendre un double', 'film 5, acteur 15, cinéaste 50', T('5 à 50'))}
<div class="bloc or"><h3>${T('Une Séance offerte chaque jour')}</h3><p>${T('Les points se gagnent en jouant, jamais avec de l’argent. Ils comptent aussi pour ton niveau, qui ne baisse pas quand tu achètes un pack.')}</p><button class="vert" type="button" data-hub="">${T('Jouer')}</button></div>
<h2 class="esp">${T('Tes chances')}</h2><table><thead><tr><th class="doux">${T('Chance d’en avoir<br>au moins un')}</th>${K3.map((k) => `<th>${PACKS.PK[k].titre.replace('-', '-<wbr>')}<br>${T('{0} cartes', PACKS.PK[k].n)}</th>`).join('')}</tr></thead><tbody>${['cineaste', 'acteur', 'film'].map((f) => `<tr><td style="color:${MAT[f].c}"><i style="background:${MAT[f].f}"></i>${MAT[f].nom}</td>${K3.map((k) => `<td>${PACKS.pc(PACKS.chance(f, PACKS.PK[k].n))}</td>`).join('')}</tr>`).join('')}</tbody></table>
<div class="bloc"><h3>${T('Pour chaque carte tirée')}</h3><div class="part" aria-hidden="true">${['film', 'acteur', 'cineaste'].map((f) => `<i style="width:${TX[f] * 100}%;background:${MAT[f].f}"></i>`).join('')}</div><div class="sous">${['film', 'acteur', 'cineaste'].map((f) => `<span style="color:${MAT[f].c}">${MAT[f].nom} ${Math.round(TX[f] * 100)}${W.pct}</span>`).join('')}</div><p>${T('Les chances sont les mêmes dans les trois packs : un pack plus cher contient simplement plus de cartes. Un film sur deux est tiré parmi les {0} plus connus.', nf(PAR.connus.length))}</p></div>
<div class="bloc"><h3>${T('Les collections')}</h3><p>${T('Un film d’Hollywood se range chez son studio, les autres dans leur pays. Les grandes familles se remplissent par séries d’une vingtaine de cartes.')}</p><p>${T('Il y a aussi les sagas, les genres et les filmographies. Complète une série ou une collection et tu gagnes un pack : une Séance de 3 à 5 cartes, une Avant-première de 6 à 14, un Tapis rouge à partir de 15.')}</p><p>${T('Pour viser juste, choisis un thème, ou une période de ton album : un film sur quatre en viendra, et ce sera toujours une carte qui te manque.')}</p></div>
<div class="bloc"><h3>${T('Les doubles')}</h3><p>${T('Un double s’échange avec un ami, un film contre un film, un acteur contre un acteur, un cinéaste contre un cinéaste. Il peut aussi se revendre.')}</p></div>
${t ? `<div class="bloc"><h3>${T('Tes tirages jusqu’ici')}</h3><dl><dt>${T('Films')}</dt><dd>${nf(tir[0])} (${pc(tir[0])})</dd><dt>${T('Acteurs')}</dt><dd>${nf(tir[1])} (${pc(tir[1])})</dd><dt>${T('Cinéastes')}</dt><dd>${nf(tir[2])} (${pc(tir[2])})</dd>${K3.map((k, i) => op[i] ? `<dt>${PACKS.PK[k].titre}</dt><dd>${nf(op[i])}</dd>` : '').join('')}<dt>${T('Points dépensés')}</dt><dd>${nf(num('pc-dep'))}</dd></dl></div>` : ''}`;
}
/* thèmes */
const TU = [['p.les-palmes-d-or', 'sixcaps', '#0d2b22', '#f9e08c', 0, 'PALMES D’OR'], ['s.james-bond', 'jost', '#16120e', '#ffd21f', 0, 'JAMES|BOND'], ['h.western', 'ultra', '#8f2c1d', '#f6d29f', 0, 'WESTERN'], ['d.1980', 'michroma', '#1b1145', '#ff5aa8', 34, 'ANNÉES|1980'], ['c.japon', 'syne', '#f5f3ee', '#d3122f', 34, '日本|Japon'], ['h.horreur', 'grenze', '#16120e', '#e9b566', 0, 'Horreur'], ['c.belgique', 'archivoblack', '#101014', '#ffd60a', 0, 'Belgique'], ['e.pixar', 'lilita', '#ffb72b', '#3b1d70', 0, 'Pixar'], ['e.warner-bros-1940', 'sixcaps', '#3a1427', '#ffb76b', 0, 'WARNER 1940']];
const tuile = (id, l, p, fd, en, max, bas1, bas2) => { const m = l.map((x) => C.mes(p, x)); let s = m.map((x) => Math.min(max || 60, 148 / x.w)); const h = m.reduce((z, x, j) => z + (x.h + x.b) * s[j], 0) + (l.length - 1) * 6, q = Math.min(1, 58 / h); s = s.map((x) => x * q); let y = 14 + (60 - h * q) / 2, o = ''; const tb = Math.min(12.5, 136 / (C.mes('archivo8', bas1).av + (bas2 ? C.mes('archivo8', bas2).av : 0))).toFixed(1); l.forEach((x, j) => { y += m[j].h * s[j]; o += `<text x="${(12 - m[j].l * s[j]).toFixed(1)}" y="${y.toFixed(1)}" font-size="${s[j].toFixed(1)}" ${C.css(p).replace('sans-serif', "'Moteur Monde',sans-serif")} fill="${en}">${esc(x)}</text>`; y += m[j].b * s[j] + 6 * q; }); return `<svg viewBox="0 0 172 112" aria-hidden="true"><defs><clipPath id="${id}"><path d="M12 0H160A12 12 0 0 1 172 12V75A7 7 0 0 0 172 89V100A12 12 0 0 1 160 112H12A12 12 0 0 1 0 100V89A7 7 0 0 0 0 75V12A12 12 0 0 1 12 0Z"/></clipPath></defs><g clip-path="url(#${id})"><rect width="172" height="112" fill="${fd}"/><rect y="82" width="172" height="30" fill="${en}"/><path d="M8 82H164" stroke="${fd}" stroke-width="1.8" stroke-dasharray="1 4.2" stroke-linecap="round"/>${o}<text x="12" y="102" font-size="${tb}" ${C.css('archivo8')} fill="${fd}">${bas1}</text><text x="160" y="102" text-anchor="end" font-size="${tb}" ${C.css('archivo8')} fill="${fd}">${bas2}</text></g></svg>`; };
function themes() {
  const z = $('theme').lastElementChild, th = ls('pc-cartes-theme') || '', l = TU.map((t) => [collection(t[0]), t]).filter((t) => t[0]);
  z.innerHTML = `<h1>${T('Quels films chercher ?')}</h1><p>${T('Dans tes packs, un film sur quatre viendra de ce thème, et ce sera toujours une carte qui te manque.')}</p><div><label for="cherche">${T('Cherche parmi {0} thèmes', nf(COLS.filter((x) => x.t !== 'pg').length))}</label><input id="cherche" type="search" placeholder="${esc(T('Star Wars, vampires, Italie, Warner Bros.…'))}" autocomplete="off"></div><div class="tuiles" id="tuiles"><button type="button" data-th="" aria-pressed="${!th}" aria-label="${T('Tout le cinéma')}">${tuile('u0', T('Tout le|cinéma').split('|'), 'caprasimo', '#c8ff2e', '#0a0a0a', 0, T('sans thème'), '')}</button>${l.map(([x, t], i) => { const n = trouves(x.l); return `<button type="button" data-th="${esc(x.k)}" aria-pressed="${th === x.k}" aria-label="${esc(x.n)}">${tuile('u' + (i + 1), T(t[5]).split('|'), t[1], t[2], t[3], t[4], pl(x.l.length, '{0} film', '{0} films'), pl(n, '{0} trouvé', '{0} trouvés'))}</button>`; }).join('')}</div><div class="liste" id="liste"></div>`;
  const rg = (x) => x.f ? Math.min(...NOMS.get(x.f.c).f.map((y) => y.l.length)) + FA.indexOf(x.f) / 1000 : x.l.length, N = COLS.filter((x) => x.t !== 'pg').map((x) => [plat(x.n), x]), liste = () => { const q = plat($('cherche').value).split(' ').filter(Boolean); $('tuiles').hidden = q.length > 0; const r = N.filter(([t]) => q.every((m) => t.includes(m))).map((x) => x[1]).sort((x, y) => q.length ? rg(x) - rg(y) : (y.t === 's') - (x.t === 's') || y.l.length - x.l.length).slice(0, 40); $('liste').innerHTML = r.length ? r.map((x) => `<button type="button" data-th="${esc(x.k)}">${esc(x.n)}<span>${pl(x.l.length, '{0} film', '{0} films')}</span></button>`).join('') : `<p class="rien">${T('Aucun thème de ce nom.')}</p>`; };
  $('cherche').oninput = liste; liste(); $('theme').showModal(); $('theme').scrollTop = 0;
}
/* la carte en grand */
function ouvre(c) {
  const z = $('fiche').lastElementChild, eu = a(c), film = c < nF, n = qte(c); let s = '';
  const rangee = (t, l) => l.length ? `<div><h3>${t}</h3><div class="grille">${l.map((x) => case_(x, 1)).join('')}</div></div>` : '';
  if (film) { const f = F[c]; s = rangee(T(f[3].length > 1 ? 'Ses cinéastes' : 'Son cinéaste'), f[3].map((x) => CIN.get(x)).filter((x) => x !== undefined)) + rangee(T('Ses acteurs'), f[4].map((x) => ACT.get(x)).filter((x) => x !== undefined)) + `<div><h3>${T('Ses collections')}</h3><div class="cols">${colsDe(c).filter((x) => !grande(x)).sort((x, y) => !!y.f - !!x.f || x.l.length - y.l.length).map((x) => `<button type="button" data-k="${esc(x.k)}">${esc(x.n)} <span class="doux">${nf(trouves(x.l))} / ${nf(x.l.length)}</span></button>`).join('')}</div></div>`; } else { const l = P[c - nF][11]; s = `<div><div class="tetec"><h3>${T('Ses films')}</h3><b class="gros v">${trouves(l)} / ${l.length}</b></div><div class="fil"><i style="width:${(trouves(l) / l.length * 100).toFixed(1)}%"></i></div>${l.length >= 3 && !(eu && l.every(a)) ? `<p class="sousc">${T(eu ? 'Un film trouvé s’allume sur la carte. Réunis-les tous pour gagner {0}.' : 'Trouve sa carte et tous ses films pour gagner {0}.', UNPACK(RECOMP(l.length)))}</p>` : ''}<div class="grille">${l.slice().sort((x, y) => a(y) - a(x) || F[y][8] - F[x][8]).slice(0, 60).map((x) => case_(x, 1)).join('')}</div></div>`; }
  z.innerHTML = `<div class="grand r${rang(c)}"><div class="tour"><div class="face">${eu ? recto(c, 1) + '<div class="reflet"></div>' : manque(c)}</div>${eu ? `<div class="face">${verso(c)}<div class="reflet"></div></div>` : ''}</div>${eu ? `<button class="gris" type="button" id="verso">${T('Voir le verso')}</button>` : ''}</div><div class="liees"><div><h1>${esc(nomDe(c))}</h1><p class="doux">${n > 1 ? T('Tu as cette carte {0} fois.', n) : eu ? T('Cette carte est dans ton album.') : T('Il te manque cette carte.')}</p>${n > 1 ? `<div class="act"><button class="gris" type="button" id="troc">${T('Échanger avec un ami')}</button><button class="gris" type="button" id="vend">${T('Revendre un double')}<span class="px or">+${REV[fam(c)]} ${piece(19)}</span></button></div>` : ''}</div>${s}<button class="lien doux" type="button" id="erreur">${T('Signaler une erreur')}</button></div>`;
  if (eu) { const g = z.querySelector('.grand'), t = g.querySelector('.tour'); let cote = 0; const pose = (x, y) => { t.style.setProperty('--rx', 100 - x * 100 + '%'); t.style.setProperty('--ry', 100 - y * 100 + '%'); t.style.transform = `rotateY(${cote * 180 + (x - .5) * (cote ? -1 : 1) * 26}deg) rotateX(${(.5 - y) * 20}deg)`; }; g.onpointermove = (e) => { const r = t.getBoundingClientRect(); t.classList.add('vif'); pose(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))); }; g.onpointerleave = () => { t.classList.remove('vif'); pose(.5, .5); }; pose(.34, .4); $('verso').onclick = () => { cote = 1 - cote; t.classList.remove('vif'); pose(.5, .5); $('verso').textContent = T(cote ? 'Voir le recto' : 'Voir le verso'); }; }
  /* le signalement s'ouvre avec le nom de la carte déjà rempli */
  $('erreur').onclick = () => { try { sessionStorage.setItem('pc-sig-q-cartes', JSON.stringify([{ s: (film ? 'Film' : p0(c) ? 'Acteur' : 'Cinéaste') + ' n° ' + (film ? c + 1 : P[c - nF][12]) + ' : ' + nomDe(c) + (film ? ' (' + F[c][1] + '), ' + famDe(c).nom : ''), t: Date.now(), m: 'Cartes' }])); } catch { /* rien */ } $('fiche').close(); self.PC_SIGNAL?.open(); };
  if ($('vend')) { $('vend').onclick = () => { rend(c, 1); plus('pc-rev', REV[fam(c)]); ecrit(); bourse(true); SON.rare(2); avis(T('+{0} points', REV[fam(c)])); ouvre(c); }; $('troc').onclick = () => echange(c); }
  if (!$('fiche').open) { versF = vers; $('fiche').showModal(); } $('fiche').scrollTop = 0;
}
$('fiche').addEventListener('close', () => { if (vers !== versF && libre() && (vue[0] === 'album' || vue[0] === 'collection' || vue[0] === 'famille')) { const y = scrollY; montre(); scrollTo(0, y); } });

/* ————— les échanges entre amis : un film contre un film, un acteur contre un acteur, un cinéaste contre un cinéaste ————— */
let ECH = []; const JOURS2 = 2 * 864e5;
const paire = (g, r, tg, tr) => `<div class="paire"><div><b>${T('Tu donnes')}</b>${recto(g, 1, 1)}<small>${tg}</small></div><i aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24"><path d="M4 9h14l-4-4M20 15H6l4 4" fill="none" stroke="#0a0a0a" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg></i><div><b>${T('Tu reçois')}</b>${recto(r, 1, 1)}<small>${tr}</small></div></div>`;
const boite = (t, h) => { $('ech').lastElementChild.innerHTML = `<h1>${t}</h1>${h}`; if (!$('ech').open) $('ech').showModal(); $('ech').scrollTop = 0; };
function echange(c) {
  if (!self.PCAcct || !PCAcct.me()) { PC.ask(T('Il te faut un compte'), T('Les échanges se font avec tes amis de Moteur !. Connecte-toi dans l’onglet Amis, c’est gratuit.'), T('Ouvrir Amis'), T('Annuler'), () => PC.go('index.html#amis')); $('fiche').close(); return; }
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
    ECH = l.filter((e) => e.sens === 'recu' && !e.s2 && Date.now() - e.t < JOURS2 && deCle(e.don) >= 0 && deCle(e.veut) >= 0 && fam(deCle(e.don)) === fam(deCle(e.veut)));
    l.filter((e) => e.sens === 'envoye' && (e.s2 || Date.now() - e.t > JOURS2)).forEach((e) => { const ok = !!(e.s2 && e.s2.score === 1), c = deCle(ok ? e.veut : e.don); PCAcct.ech.clore(e).then(() => { if (c >= 0) { prend(c); if (ok) recompense([c]); ecrit(); } const q = e.toName || T('Ton ami'); avis(ok ? T('{0} a accepté : {1} rejoint ton album.', q, c >= 0 ? nomDe(c) : '') : e.s2 ? T('{0} a refusé l’échange. Ta carte est revenue.', q) : T('{0} n’a pas répondu. Ta carte est revenue.', q)); if (libre()) montre(); }, () => {}); });
    if (libre() && vue[0] === 'packs') montre(); if (location.hash === '#echanges' && ECH.length && libre()) { history.replaceState(null, '', location.pathname + location.search); recu(ECH[0]); }
  }, () => {});
}
function recu(e) {
  const don = deCle(e.don), veut = deCle(e.veut), nom = e.fromName || T('Ton ami'), ok = qte(veut) > 1;
  boite(T('{0} te propose un échange', esc(nom)), `${paire(veut, don, ok ? T('Tu l’as en double') : T('Tu ne l’as plus en double'), a(don) ? T('Tu l’as déjà') : T('Il te manque'))}${ok ? `<button class="vert" type="button" id="oui">${T('Accepter l’échange')}</button>` : ''}<button class="gris" type="button" id="non">${T('Refuser')}</button>`);
  const rep = (oui) => { [$('oui'), $('non')].forEach((b) => { if (b) b.disabled = true; }); PCAcct.ech.repondre(e, oui).then(() => { ECH = ECH.filter((x) => x !== e); if (oui) { rend(veut, 1); prend(don); recompense([don]); ecrit(); SON.star(FAMILLE[fam(don)]); track('echange-accepte'); } $('ech').close(); avis(oui ? T('{0} rejoint ton album.', nomDe(don)) : T('Échange refusé.')); montre(); }, (er) => { if (/denied/i.test((er && (er.code || '')) + ' ' + (er && er.message))) { ECH = ECH.filter((x) => x !== e); $('ech').close(); avis(T('Cet échange n’est plus disponible.')); montre(); return; } [$('oui'), $('non')].forEach((b) => { if (b) b.disabled = false; }); avis(T('Pas de connexion internet. Réessaie plus tard.')); }); };
  if ($('oui')) $('oui').onclick = () => rep(true); $('non').onclick = () => rep(false);
}

let tAvis; function avis(t) { const z = document.querySelector('dialog[open]'); (z || document.body).append($('avis')); $('avis').textContent = t; $('avis').hidden = false; clearTimeout(tAvis); tAvis = setTimeout(() => { $('avis').hidden = true; }, 3200); }
document.addEventListener('click', (e) => {
  const q = (s) => e.target.closest(s); let b;
  if (b = q('[data-ferme]')) return b.closest('dialog').close();
  if (b = q('[data-pack]')) return achete(b.dataset.pack);
  if (b = q('[data-va]')) return va(b.dataset.va);
  if (b = q('[data-hub]')) return PC.go('index.html' + b.dataset.hub);
  if (b = q('[data-ech]')) { const x = ECH.find((y) => y.id === b.dataset.ech); return x && recu(x); }
  if (b = q('[data-onglet]')) { onglet = b.dataset.onglet; return montre(); }
  if (b = q('[data-th]')) { ls('pc-cartes-theme', b.dataset.th); $('theme').close(); return montre(); }
  if (b = q('[data-fl]')) { const z = b.parentNode.querySelector('.rub'); return z.scrollBy({ left: +b.dataset.fl * z.clientWidth * .8, behavior: calme ? 'auto' : 'smooth' }); }
  if (b = q('[data-dit]')) return avis(b.dataset.dit);
  if (b = q('[data-k]')) { $('fiche').close(); ferme(); return va('collection', b.dataset.k); }
  if (b = q('[data-g]')) { const g = NOMS.get(b.dataset.g); return g && (seule(g) ? va('collection', g.f[0].k) : va('famille', g.c)); }
  if (b = q('[data-c]')) return ouvre(+b.dataset.c);
});
$('retour').onclick = () => PC.back();
/* bouton Retour d'Android et flèche du haut : on remonte d'un cran */
PC.esc = () => { const d = document.querySelector('dialog[open]'); if (d) { d.close(); return true; } if (!$('ouv').hidden) { if (O && O.etat === 'fini') contenu(); else if (O && O.etat === 'joue') finOuv(); else if (O) part(O.t.sec); return true; } if (!$('cont').hidden) { ferme(); va('album'); return true; } if (vue[0] === 'collection' || vue[0] === 'famille') { const x = vue[0] === 'collection' && collection(vue[1]), g = x && x.f && NOMS.get(x.f.c); if (g && !seule(g)) remonte('famille', g.c); else remonte('album'); return true; } if (vue[0] !== 'packs') { va('packs'); return true; } return false; };

/* page retrouvée par le bouton Retour du navigateur : la cagnotte a pu changer entre-temps */
addEventListener('pageshow', (e) => { if (!e.persisted || !pret) return; lit(); if (libre()) montre(); else bourse(); });

/* ————— démarrage : les fichiers, avec la part déjà reçue ————— */
let recus = 0; const POIDS = LG_FR ? 4482190 : 4792000, B = 'cartes/';
async function lire(u) { const r = await fetch(B + u); if (!r.ok) throw new Error(u); if (!r.body) return r.json(); const d = r.body.getReader(), m = []; for (;;) { const { done, value } = await d.read(); if (done) break; m.push(value); recus += value.length; if (!pret) $('charge').textContent = T('Chargement des cartes, {0} %', Math.min(99, Math.round(recus / POIDS * 100))); } return JSON.parse(await new Blob(m).text()); }
bourse();
Promise.all(['metriques.json', 'listes.json', 'noms.json', 'personnes.json', 'films.json', 'drapeaux.json'].map(lire).concat(LG_FR ? [null, null] : [lire('listes-' + W.l + '.json'), lire('titres-' + W.l + '.json')])).then(([m, l, g, p, f, dr, l2, ti]) => {
  C.M(m); LF = l; L = l2 || l; TI = ti; G = g; P = p; F = f; DRAP = dr; nF = F.length; nC = nF + P.length; D.langue(W.dessin);
  familles(); CIN = new Map(); ACT = new Map(); P.forEach((x, i) => (x[0] ? ACT : CIN).set(x[1], nF + i)); COLS = monte();
  PAR = { f: [], a: [], c: [], connus: [] }; for (let i = 0; i < nC; i++) { PAR[fam(i)].push(i); if (i < nF && F[i][8] >= 80) PAR.connus.push(i); }
  const px = (k) => (x) => Math.round(x * k * 100) / 100 + 'px';
  K = { CT: C, D, P: px, F: { t: 'font-family:Anton,Impact,sans-serif;font-weight:400;text-transform:uppercase', s: 'font-family:Archivo,Arial,sans-serif', i: 'font-family:Newsreader,Georgia,serif;font-style:italic' }, MAT, mots: W.mots, vir: W.vir, pct: W.pct, ticket: (o, k) => dessine(o, k || 1), dos: (k, o) => D.dos(k || 1, { film: 1, acteur: 2, cineaste: 3 }[o.r]), drapeau: (n) => DRAP[n] };
  PACKS = self.PACKS(K); OUV = self.OUVERTURE(K, PACKS); lit();
  document.documentElement.style.setProperty('--m', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 440' preserveAspectRatio='none'><path d='${D.ticket(0, 16, 11, 336)}'/></svg>`)}")`);
  let v = null; try { v = JSON.parse(sessionStorage.getItem('pc-cartes-vue')); } catch { /* rien */ } const h = /^#(packs|album|aide)$/.exec(location.hash); if (h) vue = [h[1]]; else if (Array.isArray(v) && /^(packs|album|aide|collection|famille)$/.test(v[0])) vue = v;
  pret = true; montre(); echanges();
  const ov = /^#ouvrir=(seance|avant|tapis)$/.exec(location.hash); if (ov) { try { history.replaceState(null, '', location.pathname + location.search); } catch { /* rien */ } if (moyen(ov[1])) achete(ov[1]); }
  /* les lettrages arrivent d'avance, pour que les cartes ne clignotent pas */
  if (!PC.native && navigator.connection && navigator.connection.saveData) return;
  const po = [...new Set(Object.values(C.P).map((x) => (x[2] ? 'italic ' : '') + x[1] + " 20px '" + x[0] + "'"))]; const tour = () => { const n = po.splice(0, 5); if (n.length) Promise.all(n.map((x) => document.fonts.load(x).catch(() => {}))).then(() => setTimeout(tour, 60)); }; setTimeout(tour, 400);
}).catch((e) => { $('charge').textContent = T('Les cartes n’ont pas pu se charger. Vérifie ta connexion et réessaie.'); console.error(e); });
self.PCCartes = { get Q() { return Q; }, get O() { return O; }, get cols() { return COLS; }, get n() { return [nF, nC]; }, achete, mise, tire, objet, recto, verso, collection, colsDe, get fa() { return FA; }, get noms() { return NOMS; }, trouves, cle, deCle, prend, ecrit, lit, montre, va, SON, recu, impose: (l) => { force = l; }, ouverture: (d) => OUV.ouverture(d) };
}
