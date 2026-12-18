'use strict';
/* Sport Timer — « Mon programme » : bilan de départ (objectif, douleurs, expérience, disponibilité, durée)
   et programme personnalisé sur plusieurs semaines, avec un point chaque semaine.
   Chargé après coach.js, dont il réutilise les données et fonctions. Tout reste sur l'appareil. */

/* ================= Le bilan ================= */

// Plusieurs objectifs possibles (coach.plan.goals, dans l'ordre de cette liste) : chacun ajoute sa touche au programme.
const GOALS = {
  poids: { name: 'Perdre du poids', short: 'perte de poids', desc: 'Des repos courts pour garder le cœur haut.' },
  muscle: { name: 'Prendre du muscle', short: 'prise de muscle', desc: 'Plus de séries et des charges qui montent.' },
  tonus: { name: 'Me raffermir, me tonifier', short: 'corps tonique', desc: 'Des séries un peu plus longues et des repos plus courts : un corps plus ferme, sans gros muscles.' },
  souffle: { name: 'Avoir plus de souffle', short: 'souffle', desc: 'Un cardio en plus à la fin de chaque séance, à allure régulière.' },
  dos: { name: 'Soulager et renforcer le dos', short: 'dos solide', desc: 'Gainage, muscles du dos et des fessiers, mouvements en douceur, cardio sans choc.' },
  souple: { name: 'Gagner en souplesse', short: 'souplesse', desc: 'Des étirements guidés à la fin de chaque séance.' },
  reprise: { name: 'Reprendre le sport en douceur', short: 'reprise en douceur', desc: 'Une semaine d’apprentissage en plus, avec moins de séries et des charges légères.' },
  forme: { name: 'Être en forme', short: 'forme', desc: 'L’équilibre entre force et cardio.' },
};
const goalOrder = (g) => Object.keys(GOALS).filter((k) => g.includes(k));
const goalsTitle = (g) => { const t = andList(g.map((k) => GOALS[k].short)); return t.charAt(0).toUpperCase() + t.slice(1); };
const has = (p, g) => p.goals.includes(g);
const PAINS = { dos: 'le dos', genoux: 'les genoux', epaules: 'les épaules', hanches: 'les hanches', poignets: 'les poignets et les coudes' };
const YOUR_PAIN = { dos: 'votre dos', genoux: 'vos genoux', epaules: 'vos épaules', hanches: 'vos hanches', poignets: 'vos poignets et vos coudes' };
const PAIN_SHORT = { dos: 'Dos', genoux: 'Genoux', epaules: 'Épaules', hanches: 'Hanches', poignets: 'Poignets, coudes' };
const andList = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} et ${a.at(-1)}` : a[0] || '');
const MINUTES = { 45: '45 minutes', 60: '1 heure', 75: '1 h 15' };

const BILAN = [
  { id: 'goals', multi: true, q: 'Quels sont vos objectifs ?', help: 'Cochez tout ce qui compte pour vous, puis touchez « Suivant ». Deux ou trois objectifs, c’est l’idéal.',
    opts: Object.entries(GOALS).map(([v, g]) => [v, g.name, g.desc]) },
  { id: 'pain', multi: true, q: 'Avez-vous mal quelque part ?', help: 'Une gêne ou une douleur qui revient quand vous bougez. Cochez toutes les cases qui vous concernent, puis touchez « Suivant ».',
    opts: [['dos', 'Au dos'], ['genoux', 'Aux genoux'], ['epaules', 'Aux épaules'], ['hanches', 'Aux hanches'], ['poignets', 'Aux poignets ou aux coudes'], ['aucune', 'Nulle part']] },
  { id: 'alert', when: (a) => a.pain?.some((x) => x !== 'aucune'), // pas de question sur « cette douleur » après « Nulle part »
    q: 'Cette douleur est-elle forte, récente (moins de 6 semaines), vous réveille-t-elle la nuit, ou descend-elle dans une jambe ou un bras ?',
    help: 'Ces signes demandent l’avis d’un professionnel avant de s’entraîner.',
    opts: [['non', 'Non', 'Une gêne connue, supportable, qui ne s’aggrave pas'], ['oui', 'Oui, au moins un de ces signes']] },
  { id: 'health', q: 'Êtes-vous dans l’un de ces cas ?',
    help: 'Problème de cœur ou de tension, essoufflement ou douleur dans la poitrine à l’effort, malaise récent, grossesse, ou plus de 45 ans sans sport depuis des années.',
    opts: [['non', 'Non, aucun'], ['oui', 'Oui, au moins un', 'Demandez d’abord l’avis de votre médecin. Le programme évitera les efforts violents : pas d’accélérations sur les machines de cardio, une allure régulière.']] },
  { id: 'exp', q: 'Avez-vous déjà fait de la musculation ?',
    opts: [['jamais', 'Jamais ou presque'], ['peu', 'Un peu', 'Quelques mois, ou il y a longtemps'], ['regulier', 'Régulièrement', 'Depuis plus de 6 mois, je connais le squat et le développé couché']] },
  // Pour proposer une charge sur chaque machine. Seulement si « Mon profil » ne le dit pas déjà.
  { id: 'sex', when: () => !coach.profile.sex, q: 'Vous êtes…', help: 'Pour proposer la bonne charge de départ sur chaque machine.',
    opts: [['h', 'Un homme'], ['f', 'Une femme']] },
  { id: 'bw', when: () => !coach.profile.bw, q: 'Combien pesez-vous, à peu près ?', help: 'Pour proposer la bonne charge de départ. Vous pourrez donner votre poids exact dans « Mon profil » (onglet Coaching, « Mon suivi »).',
    opts: [['55', 'Moins de 60 kg'], ['67', 'De 60 à 75 kg'], ['82', 'De 75 à 90 kg'], ['97', 'Plus de 90 kg']] },
  { id: 'days', q: 'Combien de fois par semaine pouvez-vous vous entraîner ?', help: 'À la salle ou à la maison : vous choisirez à chaque séance.',
    opts: [['2', '2 fois'], ['3', '3 fois', 'Le meilleur rythme pour progresser'], ['4', '4 fois']] },
  { id: 'minutes', q: 'Combien de temps par séance ?', help: 'Échauffement et cardio compris.',
    opts: [['45', '45 minutes'], ['60', '1 heure'], ['75', '1 h 15']] },
  { id: 'weeks', q: 'Sur combien de semaines ?', help: 'À la fin, un nouveau bilan vous proposera la suite.',
    opts: [['4', '4 semaines', 'Pour tester ou reprendre'], ['8', '8 semaines', 'Assez long pour voir des résultats'], ['12', '12 semaines', 'Une vraie transformation']] },
];

let bilan = null; // { step, a: réponses }

function openBilan() {
  const p = coach.plan;
  bilan = { step: 0, a: p ? { goals: [...p.goals], pain: p.pain.length ? [...p.pain] : ['aucune'], health: p.calm ? 'oui' : 'non', exp: p.exp, days: String(p.days), minutes: String(p.minutes), weeks: String(p.weeks) } : {} };
  document.documentElement.style.setProperty('--accent', COACH_COLOR);
  renderBilan();
  show('coach-bilan');
}

const bilanSteps = () => BILAN.filter((s) => !s.when || s.when(bilan.a));

function renderBilan() {
  const steps = bilanSteps(), s = steps[bilan.step];
  const box = $('#bilan-body');
  $('#bilan-actions').hidden = !s;
  if (!s) return renderBilanEnd();
  $('#bilan-progress').textContent = `Question ${bilan.step + 1}`; // le total change si une douleur ajoute la question d'alerte
  $('#bilan-bar').style.width = `${(bilan.step / steps.length) * 100}%`;
  const val = bilan.a[s.id];
  box.innerHTML = `<h2 class="bilan-q" tabindex="-1">${esc(s.q)}</h2>${s.help ? `<p class="muted desc">${esc(s.help)}</p>` : ''}
    <div class="list bilan-opts" role="${s.multi ? 'group' : 'radiogroup'}">${s.opts.map(([v, label, d]) => {
      const on = s.multi ? (val || []).includes(v) : val === v;
      return `<button class="item bilan-opt${on ? ' on' : ''}" data-action="bilan-pick" data-v="${v}" role="${s.multi ? 'checkbox' : 'radio'}" aria-checked="${on}">
        <span class="bilan-check" aria-hidden="true">${on ? '✓' : ''}</span>
        <span class="item-main"><span class="item-title">${esc(label)}</span>${d ? `<span class="item-sub">${esc(d)}</span>` : ''}</span></button>`;
    }).join('')}</div>`;
  $('#bilan-next').disabled = !(s.multi ? val?.length : val);
  $('#bilan-prev').textContent = bilan.step ? 'Retour' : 'Annuler';
}

function bilanPick(v) {
  const s = bilanSteps()[bilan.step];
  if (!s) return;
  if (s.multi) {
    let cur = bilan.a[s.id] || [];
    if (v === 'aucune') cur = cur.includes('aucune') ? [] : ['aucune'];
    else cur = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur.filter((x) => x !== 'aucune'), v];
    bilan.a[s.id] = cur;
    renderBilan();
  } else {
    bilan.a[s.id] = v;
    renderBilan();
    buzz(15);
    setTimeout(() => { if (bilan && bilanSteps()[bilan.step] === s) bilanNext(); }, 220);
  }
}

function bilanNext() {
  const s = bilanSteps()[bilan.step];
  // Double appui (réponse + « Suivant » presque ensemble) : déjà à la fin, rien à faire.
  if (!s) return;
  if (s.id === 'pain' && bilan.a.pain?.includes('aucune')) delete bilan.a.alert;
  // Signe d'alerte : on s'arrête là, inutile de poser la suite.
  bilan.step = s.id === 'alert' && bilan.a.alert === 'oui' ? bilanSteps().length : bilan.step + 1;
  renderBilan();
  $('#bilan-body h2')?.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function bilanPrev() {
  if (!bilan.step) { bilan = null; return openCoach(); }
  const steps = bilanSteps();
  bilan.step = bilan.step >= steps.length && bilan.a.alert === 'oui' ? steps.findIndex((x) => x.id === 'alert') : bilan.step - 1;
  renderBilan();
  $('#bilan-body h2')?.focus({ preventScroll: true });
}

function bilanAnswers() {
  const a = bilan.a;
  return {
    goals: goalOrder(a.goals || []).length ? goalOrder(a.goals) : ['forme'],
    pain: (a.pain || []).filter((x) => Object.hasOwn(PAINS, x)),
    exp: ['jamais', 'peu', 'regulier'].includes(a.exp) ? a.exp : 'jamais', calm: a.health === 'oui',
    days: clamp(+a.days || 3, 2, 4), minutes: [45, 60, 75].includes(+a.minutes) ? +a.minutes : 60, weeks: [4, 8, 12].includes(+a.weeks) ? +a.weeks : 8,
  };
}

function renderBilanEnd() {
  const box = $('#bilan-body');
  $('#bilan-bar').style.width = '100%';
  if (bilan.a.alert === 'oui') {
    $('#bilan-progress').textContent = 'Avant de commencer';
    box.innerHTML = `<h2 class="bilan-q" tabindex="-1">Faites d’abord voir cette douleur</h2>
      <p class="desc">Une douleur forte, récente, qui réveille la nuit ou qui descend dans une jambe ou un bras doit être vue par un médecin ou un kinésithérapeute avant de s’entraîner. L’appli ne remplace pas leur avis.</p>
      <p class="desc">Quand vous aurez leur accord, refaites le bilan : votre programme sera adapté à cette douleur.</p>
      <div class="bilan-end"><button class="primary big" data-action="coach">Retour au coaching</button></div>`;
    return;
  }
  const a = bilanAnswers();
  $('#bilan-progress').textContent = 'Votre programme';
  box.innerHTML = `<h2 class="bilan-q" tabindex="-1">${esc(goalsTitle(a.goals))} · ${a.weeks} semaines</h2>
    <div class="card plan-summary">${planSummaryHtml(a)}</div>
    <p class="note">Vos réponses restent sur ce téléphone. Elles ne sont envoyées nulle part.</p>
    <div class="bilan-end"><button class="primary big" data-action="plan-create">Commencer mon programme</button>
    <button class="ghost" data-action="bilan-prev">Modifier mes réponses</button></div>`;
}

// Durée réelle d'une séance type (hors semaines d'apprentissage), arrondie à 5 min.
function typicalMinutes(a) {
  const saved = coach.plan;
  coach.plan = { ...a, done: 0, adjust: 0, checks: {} };
  const w = Math.min(a.weeks - 1, 2), ests = [];
  try {
    for (let i = 0; i < a.days; i++) { const d = planSessionDef(`p-${w * a.days + i}`); if (d && !d.cardio) ests.push(estimate(d)); }
  } finally { coach.plan = saved; }
  return ests.length ? Math.round(Math.max(...ests) / 300) * 5 : a.minutes;
}

function planSummaryHtml(a) {
  const lvl = a.exp === 'regulier' ? 'Intermédiaire' : 'Débutant';
  const nLearn = learnWeeks(a);
  const typ = typicalMinutes(a);
  const learn = nLearn > 2 ? `Semaines 1 à ${nLearn}` : nLearn === 2 ? 'Semaines 1 et 2' : 'Semaine 1';
  const rows = [
    `<b>${a.days} séances par semaine</b> d’environ ${typ < a.minutes - 10 ? fmtTotal(typ * 60) + ' (moins que les ' + MINUTES[a.minutes] + ' prévues : c’est volontaire, ces séances restent douces)' : typ > a.minutes + 5 ? fmtTotal(typ * 60) + ' (plus que les ' + MINUTES[a.minutes] + ' prévues : vos objectifs demandent un peu plus de temps)' : MINUTES[a.minutes]}, niveau ${lvl}. Laissez un jour de repos entre deux séances de musculation.`,
    `<b>${learn} : apprendre les gestes</b>, avec moins de séries et des charges légères.`,
    a.weeks >= 8 ? '<b>Toutes les 4 semaines, une semaine plus légère</b> pour récupérer : c’est là que le corps progresse.' : '',
    ...a.goals.filter((g) => g !== 'reprise').map((g) => `<b>${esc(GOALS[g].name)}</b> : ${GOALS[g].desc.charAt(0).toLowerCase() + GOALS[g].desc.slice(1)}`),
    has(a, 'dos') && a.goals.length > 1 ? 'Le dos passe d’abord : les séances restent douces pour lui, les autres objectifs s’y ajoutent.' : '',
    a.pain.length ? `<b>Adapté à ${andList(a.pain.map((p) => YOUR_PAIN[p]))}</b> : les exercices qui chargent ces zones sont remplacés par des exercices plus doux. Si un exercice fait mal, passez-le.` : '',
    a.calm ? '<b>Sans effort violent</b> : le cardio se fait à allure régulière, sans fractionné. Demandez l’avis de votre médecin avant de commencer.' : '',
    has(a, 'poids') ? 'La perte de poids dépend surtout de l’alimentation : le sport aide, il ne suffit pas seul. Visez une perte lente, 0,5 kg par semaine au plus.' : '',
    has(a, 'muscle') ? 'Pour prendre du muscle, mangez assez de protéines (viande, poisson, œufs, laitages, légumineuses) et dormez bien.' : '',
    '<b>Pas de salle ce jour-là ?</b> Choisissez « À la maison » sur la carte du programme : la même séance, sans matériel (une chaise, deux bouteilles d’eau, un tapis ou une serviette).',
    'Chaque semaine, un point rapide : trop facile, trop dur, une douleur ? Le programme s’ajuste.',
  ].filter(Boolean);
  return `<ul class="plan-list">${rows.map((r) => `<li>${r}</li>`).join('')}</ul>`;
}

/* ================= Construction des séances ================= */

// Remplaçants des exercices qui chargent une zone douloureuse, du meilleur au moins bon.
const SUBS = {
  dos: { squat: ['presse', 'legExt'], deadlift: ['pontFessier', 'hipThrust'], rdl: ['legCurl', 'pontFessier'], rowBarre: ['rowPoulie', 'tirageVert'],
    militaire: ['epaulesMach', 'elevLat'], epaulesHalt: ['epaulesMach', 'elevLat'], goblet: ['presse', 'legExt'], bulgare: ['legExt', 'presse'],
    roue: ['deadBug'], russianTwist: ['deadBug'], releveJambes: ['releveGenoux', 'deadBug'], crunch: ['deadBug'], crunchPoulie: ['deadBug'] },
  genoux: { squat: ['pontFessier', 'hipThrust', 'legCurl'], goblet: ['pontFessier', 'hipThrust', 'legCurl'], fentes: ['pontFessier', 'legCurl'],
    bulgare: ['pontFessier', 'hipThrust'], legExt: ['legCurl', 'pontFessier'], presse: ['pontFessier', 'legCurl', 'hipThrust'] },
  hanches: { squat: ['legExt', 'presse'], goblet: ['legExt', 'presse'], fentes: ['legExt', 'legCurl'], bulgare: ['legExt', 'legCurl'],
    deadlift: ['legCurl', 'rowPoulie'], rdl: ['legCurl', 'lombaires'], releveJambes: ['crunch', 'deadBug'], releveGenoux: ['crunch', 'deadBug'],
    russianTwist: ['deadBug'], roue: ['deadBug'] },
  poignets: { pompes: ['pecMachine', 'pecDeck'], bench: ['pecMachine', 'pecDeck'], dips: ['triceps'], curlBarre: ['curlMarteau', 'curl'],
    curl: ['curlMarteau'], extNuque: ['triceps'], roue: ['deadBug'], militaire: ['epaulesMach'], rowBarre: ['rowPoulie', 'tirageVert'],
    deadlift: ['hipThrust', 'legCurl'] },
  epaules: { militaire: ['facePull', 'elevLat'], epaulesHalt: ['facePull', 'elevLat'], epaulesMach: ['facePull', 'elevLat'], dips: ['triceps'],
    bench: ['pecMachine'], inclineHalt: ['pecMachine'], tractions: ['tirageVert', 'rowPoulie'], extNuque: ['triceps'],
    releveJambes: ['releveGenoux'] },
};

const MACHINE_HINT = {
  'Vélo': { warm: BIKE_EASY, easy: BIKE_EASY, cool: BIKE_EASY, hard: BIKE_HARD, steady: 'Résistance moyenne (niveau 5 à 7 environ) : allure régulière, vous pouvez encore parler.' },
  'Rameur': { warm: ROW_EASY, easy: ROW_EASY, cool: ROW_EASY, hard: ROW_HARD, steady: 'Allure régulière, 22 à 24 coups de rame par minute.' },
  'Elliptique': { warm: 'Résistance faible, allure tranquille.', easy: 'Résistance faible, allure tranquille.', cool: 'Résistance faible, ralentissez doucement.',
    hard: 'Montez la résistance et accélérez : vous ne pouvez plus parler.', steady: ELLIP },
};
const PHASE_RENAME = { Sprint: 'Rapide', Footing: 'Échauffement', Marche: 'Facile', 'Côte': 'Fort', Plat: 'Facile', 'Marche rapide': 'Facile' };

// Un bloc de cardio refait sur une autre machine (même durée, même intensité).
function swapBlock(it, machine) {
  const hint = MACHINE_HINT[machine];
  const phases = it.phases.map(([n, s, k]) => [PHASE_RENAME[n] || (/^Côte/.test(n) ? 'Fort' : n), s, k, hint[k] || hint.easy]);
  const name = it.warm ? `Échauffement · ${machine}` : `Cardio · ${machine.toLowerCase()}`;
  return { ...it, name, machine, phases };
}

function adaptBlock(it, pain) {
  if ((pain.includes('genoux') || pain.includes('hanches')) && it.machine === 'Tapis de course') return swapBlock(it, 'Elliptique');
  if (pain.includes('dos') && it.machine === 'Rameur') return swapBlock(it, 'Vélo');
  if (pain.includes('dos') && it.phases.some((p) => p[0] === 'Sprint')) return swapBlock(it, 'Elliptique');
  return it;
}

function adaptForPain(items, pain, swaps) {
  const banned = new Set(pain.flatMap((p) => Object.keys(SUBS[p])));
  const out = [];
  items.forEach((it) => {
    if (it.type !== 'force') { out.push(adaptBlock(it, pain)); return; }
    if (!banned.has(it.ex)) { out.push(it); return; }
    const cands = pain.flatMap((p) => SUBS[p][it.ex] || []);
    const used = new Set([...items, ...out].filter((x) => x.type === 'force').map((x) => x.ex));
    const rep = cands.find((c) => !banned.has(c) && !used.has(c));
    swaps.push(rep ? `${EX[it.ex].name} → ${EX[rep].name}` : `${EX[it.ex].name} retiré`);
    // Le remplaçant se fait en douceur : 3 séries légères de 12 à 15, repos d'1 min.
    if (rep) out.push({ ...it, ex: rep, sets: 3, reps: rep === 'deadBug' ? [8, 10] : [12, 15], rest: 60 });
    // Un abdo retiré sans remplaçant : une planche courte à la place, pour garder deux exercices d'abdos.
    else if (CORE.has(it.ex) && ![...items, ...out].some((x) => x.type === 'timed' && x.machine === 'Tapis de sol' && !x.stretch)) out.push(plank(3, 20));
  });
  return out;
}

// Étirements guidés en fin de séance (objectif « souplesse »), sur un tapis de sol, environ 6 minutes.
const STRETCH = timed('Étirements', 'Tapis de sol', [
  ['Avant de la cuisse · gauche', 30, 'cool', 'Debout, tenez-vous à un appui, attrapez le pied gauche derrière vous, genoux serrés, bassin droit.'],
  ['Avant de la cuisse · droite', 30, 'cool', 'Même chose avec le pied droit. Respirez lentement.'],
  ['Arrière de la cuisse · gauche', 40, 'cool', 'Assis, jambe gauche tendue : penchez-vous vers le pied en gardant le dos droit, sans forcer.'],
  ['Arrière de la cuisse · droite', 40, 'cool', 'Même chose avec la jambe droite.'],
  ['Fessier · gauche', 40, 'cool', 'Allongé sur le dos, cheville gauche sur le genou droit : tirez doucement la cuisse droite vers vous.'],
  ['Fessier · droit', 40, 'cool', 'Même chose de l’autre côté.'],
  ['Poitrine et épaule · gauche', 30, 'cool', 'Avant-bras gauche contre un montant, coude à hauteur d’épaule : tournez doucement le buste vers la droite.'],
  ['Poitrine et épaule · droite', 30, 'cool', 'Même chose avec le bras droit.'],
  ['Dos · posture de l’enfant', 45, 'cool', 'À genoux, fesses sur les talons, bras tendus loin devant : relâchez le dos et respirez profondément.'],
], { stretch: true });

const easyCardio = (machine, min) => timed(`Cardio · ${machine.toLowerCase()} tranquille`, machine, [['Allure régulière', min * 60, 'steady', MACHINE_HINT[machine]?.steady || ELLIP]]);

// Séances « dos solide » : renforcement doux du dos, du ventre et des fessiers, cardio sans choc.
const BACK = [
  { id: 'D1', name: 'Corps entier doux 1', items: [
    warmup('Elliptique', 6, 'Résistance faible, allure tranquille.'),
    f('deadBug', 3, 8, 10, 45), f('pontFessier', 3, 12, 15, 60), f('rowPoulie', 3, 10, 12, 75), f('tirageVert', 3, 10, 12, 75),
    f('legCurl', 3, 12, 15, 60), plank(3, 20), easyCardio('Elliptique', 12),
  ] },
  { id: 'D2', name: 'Corps entier doux 2', items: [
    warmup('Vélo', 6, BIKE_EASY),
    f('pontFessier', 3, 12, 15, 60), f('facePull', 3, 12, 15, 60), f('presse', 3, 10, 12, 90), f('pecMachine', 3, 10, 12, 75),
    f('lombaires', 3, 10, 12, 60), f('deadBug', 3, 8, 10, 45), plank(3, 20), easyCardio('Vélo', 12),
  ] },
  // Une 3e séance : avec 3 séances par semaine, la semaine n'a plus deux fois la même.
  { id: 'D3', name: 'Corps entier doux 3', items: [
    warmup('Vélo', 6, BIKE_EASY),
    f('hipThrust', 3, 10, 12, 75), f('rowHaltere', 3, 10, 12, 60), f('facePull', 3, 12, 15, 60), f('legExt', 3, 12, 15, 60),
    f('deadBug', 3, 8, 10, 45), f('lombaires', 3, 10, 12, 60), plank(3, 20), easyCardio('Elliptique', 12),
  ] },
];

/* ---------- À la maison (demande du propriétaire, 18/12/2026) ----------
   Même programme, même progression : chaque exercice de salle est remplacé par son équivalent sans matériel
   (chaise, bouteilles d'eau, sac à dos, tapis ou serviette) et le cardio se fait sur place. */
const HOME_OK = new Set(['pompes', 'crunch', 'deadBug', 'russianTwist', 'pontFessier', ...Object.keys(EX).filter((id) => EX[id].home)]);
// Équivalents à la maison, du meilleur au moins bon ; [débutant, intermédiaire] quand le niveau change le choix.
const HOME_LEGS = [['squatPdc', 'fentesPdc', 'pontFessier', 'pontUneJambe', 'superman'], ['squatSaute', 'squatPdc', 'fentesPdc', 'pontUneJambe', 'pontFessier', 'superman']];
const HOME_LUNGE = [['fentesPdc', 'squatPdc', 'pontUneJambe', 'pontFessier'], ['fentesPdc', 'squatPdc', 'pontUneJambe', 'pontFessier']];
const HOME_HAMS = [['pontFessier', 'pontUneJambe', 'superman'], ['pontUneJambe', 'pontFessier', 'superman']];
const HOME_CHEST = [['pompesInclinees', 'pompes'], ['pompesPieds', 'pompes', 'pompesInclinees']];
const HOME_BACK = [['rowSac', 'superman'], ['rowSac', 'superman']];
const HOME_ABS = [['releveSol', 'crunch', 'deadBug'], ['releveSol', 'crunch', 'deadBug']];
const HOME = {
  ...Object.fromEntries(['presse', 'goblet', 'squat', 'legExt'].map((k) => [k, HOME_LEGS])),
  ...Object.fromEntries(['fentes', 'bulgare'].map((k) => [k, HOME_LUNGE])),
  ...Object.fromEntries(['legCurl', 'rdl', 'deadlift', 'hipThrust'].map((k) => [k, HOME_HAMS])),
  ...Object.fromEntries(['pecMachine', 'pecDeck', 'bench', 'inclineHalt', 'ecartePoulie'].map((k) => [k, HOME_CHEST])),
  ...Object.fromEntries(['tirageVert', 'rowPoulie', 'rowHaltere', 'rowBarre', 'pullover', 'tractions'].map((k) => [k, HOME_BACK])),
  ...Object.fromEntries(['facePull', 'oiseau', 'lombaires'].map((k) => [k, [['superman', 'rowSac'], ['superman', 'rowSac']]])),
  ...Object.fromEntries(['elevLat', 'epaulesMach', 'epaulesHalt', 'militaire', 'shrugs'].map((k) => [k, [['elevBouteilles'], ['elevBouteilles']]])),
  ...Object.fromEntries(['curl', 'curlMarteau', 'curlBarre'].map((k) => [k, [['curlBouteilles'], ['curlBouteilles']]])),
  ...Object.fromEntries(['triceps', 'extNuque', 'dips'].map((k) => [k, [['dipsChaise', 'pompesInclinees'], ['dipsChaise', 'pompesInclinees']]])),
  mollets: [['molletsMarche'], ['molletsMarche']],
  crunchPoulie: [['crunch', 'releveSol', 'deadBug'], ['crunch', 'releveSol', 'deadBug']],
  ...Object.fromEntries(['releveGenoux', 'releveJambes', 'roue'].map((k) => [k, HOME_ABS])),
};
// Exercices maison à éviter selon la douleur (en plus de ceux de SUBS) ; « calm » : avis médical, pas de sauts.
const HOME_PAIN = {
  genoux: ['squatPdc', 'fentesPdc', 'squatSaute'], hanches: ['fentesPdc', 'squatSaute', 'releveSol'], dos: ['squatSaute', 'releveSol'],
  poignets: ['pompesInclinees', 'pompesPieds', 'dipsChaise'], epaules: ['pompesPieds', 'dipsChaise'], calm: ['squatSaute'],
};
// Répétitions à la maison (sans charge, il en faut plus) : [débutant, intermédiaire].
const HOME_REPS = {
  squatPdc: [[15, 20], [20, 25]], fentesPdc: [[10, 12], [12, 15]], squatSaute: [[8, 10], [10, 12]], pontFessier: [[15, 20], [20, 25]],
  pontUneJambe: [[10, 12], [12, 15]], molletsMarche: [[15, 20], [20, 25]], pompesInclinees: [[10, 12], [12, 15]], pompes: [[6, 10], [12, 20]],
  pompesPieds: [[6, 10], [8, 12]], dipsChaise: [[8, 12], [12, 15]], superman: [[10, 12], [12, 15]], releveSol: [[10, 12], [12, 15]],
  rowSac: [[12, 15], [15, 20]], curlBouteilles: [[15, 20], [15, 20]], elevBouteilles: [[12, 15], [15, 20]], crunch: [[15, 20], [20, 25]],
};
const HOME_STUFF = 'Sans matériel : une chaise solide, deux bouteilles d’eau pleines (ou un sac à dos chargé), un tapis ou une serviette, une marche d’escalier.';

// Cardio sur place. Sauts et appuis sur les mains seulement si rien ne l'interdit.
const HC_JUMP = [
  ['Jumping jacks', 'Sautez en écartant bras et jambes, puis revenez pieds joints. Sans sauter : écartez une jambe après l’autre.'],
  ['Montées de genoux', 'Sur place, montez les genoux vers les hanches, vite, en vous aidant des bras.'],
  ['Mountain climbers', 'En appui sur les mains, ramenez les genoux vers la poitrine l’un après l’autre, vite.'],
  ['Talons-fesses', 'Sur place, ramenez les talons vers les fesses, vite, en restant sur l’avant des pieds.'],
];
const HC_SOFT = [
  ['Marche rapide sur place', 'Montez bien les genoux et balancez les bras, sans sauter.'],
  ['Boxe dans le vide', 'Pieds écartés, genoux souples : enchaînez des coups de poing devant vous, en soufflant à chaque coup.'],
  ['Pas chassés', 'Deux pas sur le côté, puis deux de l’autre, genoux souples, bras qui bougent.'],
];
const HC_EASY = 'Marchez sur place, tranquillement : reprenez votre souffle.';
const HC_STEADY = 'Allure régulière, vous pouvez encore parler : changez de mouvement toutes les minutes (marche rapide sur place, pas chassés, boxe dans le vide, montées de marche).';
const homeWarm = (sec) => timed('Échauffement · sur place', 'Sur place', [['Échauffement', sec, 'warm',
  'Marchez sur place en montant doucement les genoux, faites des cercles avec les bras et les épaules, puis balancez doucement chaque jambe d’avant en arrière.']], { warm: true });

// Un bloc de cardio sur machine refait sur place : mêmes durées, mêmes efforts.
function homeCardio(it, p) {
  const soft = p.calm || ['genoux', 'hanches', 'dos'].some((x) => p.pain.includes(x));
  const moves = soft ? HC_SOFT : HC_JUMP.filter((m) => !(p.pain.includes('poignets') && /^Mountain/.test(m[0])));
  let k = 0;
  const phases = it.phases.map(([, sec, kind]) => {
    if (kind === 'hard' && sec <= 60) { const [n, h] = moves[k++ % moves.length]; return [n, sec, kind, h]; }
    if (kind === 'hard' || kind === 'steady') return ['Allure soutenue', sec, kind, HC_STEADY];
    if (kind === 'warm') return ['Échauffement', sec, kind, 'Marchez sur place, puis montez peu à peu les genoux.'];
    return [kind === 'cool' ? 'Retour au calme' : 'Récupération', sec, kind, HC_EASY];
  });
  return { ...it, name: 'Cardio sur place', machine: 'Sur place', phases };
}

function toHome(items, p) {
  const lvl = p.exp === 'regulier' ? 1 : 0;
  const banned = new Set([...p.pain.flatMap((x) => [...Object.keys(SUBS[x]), ...(HOME_PAIN[x] || [])]), ...(p.calm ? HOME_PAIN.calm : [])]);
  const out = [];
  items.forEach((it) => {
    if (it.type !== 'force') {
      if (it.warm) out.push(homeWarm(blockSec(it)));
      else if (it.machine === 'Tapis de sol') out.push(it); // gainage, étirements : déjà faisables à la maison
      else out.push(homeCardio(it, p));
      return;
    }
    const used = new Set(out.filter((x) => x.type === 'force').map((x) => x.ex));
    const cands = [...(HOME_OK.has(it.ex) ? [it.ex] : []), ...(HOME[it.ex]?.[lvl] || [])];
    const rep = cands.find((c) => !banned.has(c) && !used.has(c));
    if (!rep) {
      // Un abdo sans équivalent possible : une planche courte, pour garder le travail du ventre.
      if (CORE.has(it.ex) && !out.some((x) => x.type === 'timed' && x.machine === 'Tapis de sol' && !x.stretch)) out.push(plank(3, 20));
      return;
    }
    const reps = HOME_REPS[rep]?.[lvl] || it.reps;
    out.push({ ...it, ex: rep, reps: [...reps], rest: clamp(roundRest(it.rest * 0.75), CORE.has(rep) ? 30 : 45, 75), kgK: undefined, kgWhy: undefined });
  });
  // Douleurs qui retirent beaucoup d'exercices : on complète jusqu'à 3, avec des exercices doux encore possibles (avant les abdos).
  const extra = ['superman', 'pontFessier', 'rowSac', 'elevBouteilles', 'molletsMarche', 'curlBouteilles', 'pontUneJambe'];
  for (const id of extra) {
    const force = out.filter((x) => x.type === 'force');
    if (force.length >= 3) break;
    if (banned.has(id) || force.some((x) => x.ex === id)) continue;
    const at = out.findIndex((x) => (x.type === 'force' && CORE.has(x.ex)) || (x.type === 'timed' && !x.warm));
    const add = { type: 'force', ex: id, sets: 3, reps: [...HOME_REPS[id][lvl]], rest: 60 };
    if (at < 0) out.push(add); else out.splice(at, 0, add);
  }
  return out;
}

// Séance de cardio seule (4e séance de la semaine) à la maison : environ 30 minutes.
function homeCardioDay(p, w) {
  const soft = p.calm || ['genoux', 'hanches', 'dos'].some((x) => p.pain.includes(x));
  const base = soft || w % 2
    ? [['Échauffement', 300, 'warm'], ['Soutenu', 600, 'steady'], ['Facile', 120, 'easy'], ['Soutenu', 600, 'steady'], ['Retour au calme', 240, 'cool']]
    : [['Échauffement', 300, 'warm'], ...repeat(12, ['Fort', 40, 'hard'], ['Facile', 50, 'easy']), ['Retour au calme', 240, 'cool']];
  return homeCardio(timed('Cardio sur place', 'Sur place', base), p);
}

// Séances « haut / bas » pour prendre du muscle 4 fois par semaine.
function splitSessions(lvl) {
  const t = (id) => TARGETS.find((x) => x.id === id).levels[lvl].filter((it) => it.type === 'force');
  const w = lvl === 'debutant' ? warmup('Rameur', 5, ROW_EASY) : warmup('Rameur', 6, ROW_EASY);
  return [
    { id: 'H', name: 'Haut du corps', items: [w, ...t('pecs').slice(0, 2), ...t('dos').slice(0, 2), t('epaules')[1], ...t('bras').slice(0, 2), plank(3, lvl === 'debutant' ? 30 : 45), easyCardio('Vélo', 8)] },
    { id: 'B', name: 'Bas du corps et abdos', items: [warmup('Vélo', 6, BIKE_EASY), ...t('jambes').slice(0, 5), ...t('abdos').slice(0, 2), easyCardio('Elliptique', 8)] },
  ];
}

// 4 séances par semaine et prise de muscle sans objectif de cardio : séances « haut / bas » au lieu d'un jour de cardio.
const isSplit = (p) => p.days === 4 && has(p, 'muscle') && !has(p, 'dos') && !has(p, 'poids') && !has(p, 'souffle');
const roundRest = (sec) => Math.round(sec / 15) * 15;

// Séances de musculation du programme : une base, puis la touche de chaque objectif coché.
function planTemplates(p) {
  const lvl = p.exp === 'regulier' ? 'intermediaire' : 'debutant';
  // Le dos passe d'abord : ses séances douces servent de base, les autres objectifs s'y ajoutent.
  let tpl = has(p, 'dos') ? BACK : isSplit(p) ? splitSessions(lvl) : PROGRAMS[lvl].sessions;
  const map = (fn) => { tpl = tpl.map((s) => ({ ...s, items: s.items.map(fn) })); };
  const cardioEnd = (it) => it.type === 'timed' && !it.warm && it.machine !== 'Tapis de sol'; // le gainage, sur tapis de sol, n'est pas du cardio
  // Prise de muscle seule : cardio de fin raccourci, l'énergie va à la musculation.
  if (has(p, 'muscle') && !has(p, 'dos') && !has(p, 'poids') && !has(p, 'souffle')) {
    map((it) => (cardioEnd(it) ? easyCardio(it.machine === 'Tapis de course' ? 'Vélo' : it.machine, 8) : it));
  }
  // Repos raccourcis : perte de poids (moins si on veut aussi du muscle, qui demande de vraies récupérations), raffermissement.
  const restK = has(p, 'poids') ? (has(p, 'muscle') ? 0.8 : 0.6) : has(p, 'tonus') ? 0.75 : 1;
  if (restK < 1) map((it) => (it.type === 'force' ? { ...it, rest: Math.max(it.reps[1] <= 8 ? 120 : 45, roundRest(it.rest * restK)) } : it));
  // Raffermir sans prise de muscle : séries un peu plus longues.
  if (has(p, 'tonus') && !has(p, 'muscle')) map((it) => (it.type === 'force' && it.reps[1] < 15 && !CORE.has(it.ex) ? { ...it, reps: [it.reps[0] + 2, it.reps[1] + 3] } : it));
  // Plus de souffle (ou perte de poids avec le dos) : un cardio régulier de plus en fin de séance, sans choc.
  if (has(p, 'souffle') || (has(p, 'poids') && has(p, 'dos'))) {
    const add = has(p, 'souffle') && has(p, 'poids') ? 12 : 8;
    // Déjà un cardio tranquille en fin de séance (dos, prise de muscle) : on l'allonge plutôt que d'en enchaîner deux.
    tpl = tpl.map((s, i) => {
      const last = s.items.at(-1), calm = last?.type === 'timed' && last.phases.length === 1 && last.phases[0][2] === 'steady';
      return { ...s, items: calm ? [...s.items.slice(0, -1), easyCardio(last.machine, blockSec(last) / 60 + add)]
        : [...s.items, { ...easyCardio(['Elliptique', 'Vélo'][i % 2], add), extra: true }] };
    });
  }
  // Avis médical demandé (cœur, tension, grossesse…) : pas de fractionné, allure régulière.
  if (p.calm) map((it) => (cardioEnd(it) && it.phases.length > 1 ? easyCardio(it.machine === 'Tapis de course' ? 'Vélo' : it.machine, Math.round(blockSec(it) / 60)) : it));
  if (has(p, 'souple')) tpl = tpl.map((s) => ({ ...s, items: [...s.items, STRETCH] }));
  // Séances corps entier : « Séance 1, 2, 3 » (demande du propriétaire, 09/12/2026) ; le haut / bas garde son nom.
  tpl = tpl.map((s, i) => (/^Corps entier/.test(s.name) ? { ...s, name: `Séance ${i + 1}` } : s));
  return tpl;
}

const PLAN_CARDIO = ['k-tapis', 'k-rameur', 'k-velo', 'k-ellip'];
const planLevel = (p) => (p.exp === 'regulier' ? 'intermediaire' : 'debutant');
const planWeek = (n) => Math.floor(n / coach.plan.days);
// Semaines d'apprentissage : 1 (2 si le programme dure 8 semaines ou plus), une de plus pour une reprise en douceur.
const learnWeeks = (p) => (p.weeks >= 8 ? 2 : 1) + (has(p, 'reprise') ? 1 : 0);

// Phase de la semaine w (0 = première).
function weekPhase(p, w) {
  if (w < learnWeeks(p)) return { id: 'learn', name: 'Apprentissage', note: 'Semaine d’apprentissage : prenez des charges légères et soignez le geste. Une série de moins que d’habitude.' };
  if (w % 4 === 3 && w !== p.weeks - 1) return { id: 'light', name: 'Semaine légère', note: 'Semaine légère : une série de moins et des charges environ 10 % plus légères. Le corps récupère et progresse.' };
  if (w === p.weeks - 1) return { id: 'last', name: 'Dernière semaine', note: 'Dernière semaine : donnez le meilleur de vous-même, puis refaites le bilan pour la suite.' };
  return { id: 'push', name: 'Progression', note: 'Semaine de progression : augmentez la charge dès que l’appli vous le propose.' };
}

// À la maison, pas de charge : la consigne de la semaine parle du geste et des répétitions.
const HOME_NOTE = {
  learn: 'Semaine d’apprentissage : soignez le geste, sans vous presser. Une série de moins que d’habitude.',
  light: 'Semaine légère : une série de moins. Le corps récupère et progresse.',
  push: 'Semaine de progression : quand toutes vos séries atteignent le haut de l’objectif, descendez plus lentement (3 secondes) ou passez à la version plus dure.',
};
const phaseNote = (p, phase) => (p.place === 'maison' && HOME_NOTE[phase.id]) || phase.note;

// Séance n° n du programme (0 = première) : clé « p-n ».
function planSessionDef(key) {
  const p = coach.plan, n = +key.slice(2);
  if (!p || !Number.isInteger(n) || n < 0 || n >= p.weeks * p.days) return null;
  const w = planWeek(n), slot = n % p.days, phase = weekPhase(p, w);
  const sub = `Mon programme · semaine ${w + 1} / ${p.weeks} · ${phase.name}`;
  const swaps = [];
  // 4 séances par semaine (sauf prise de muscle) : la 4e est une séance de cardio.
  if (p.days === 4 && !isSplit(p) && slot === 3) {
    const id = has(p, 'dos') || p.pain.includes('dos') || p.calm ? 'k-ellip' : p.pain.includes('genoux') ? ['k-velo', 'k-ellip'][w % 2] : PLAN_CARDIO[w % 4];
    const k = CARDIO.find((x) => x.id === id);
    if (p.place === 'maison') {
      const name = 'Cardio sur place';
      return { id: key, name, items: [homeCardioDay(p, w)], key, title: `${name} · Mon programme`, plan: true, cardio: true, home: true, sub: `${sub} · à la maison`, note: 'À la maison, sans matériel : de la place pour bouger et de bonnes chaussures.', swaps };
    }
    const items = adaptForPain(k.items, p.pain, swaps);
    return { id: key, name: `Cardio · ${k.name}`, items, key, title: `${k.name} · Mon programme`, plan: true, cardio: true, sub, note: '', swaps };
  }
  const tpl = planTemplates(p);
  const strengthIdx = p.days === 4 && !isSplit(p) ? w * 3 + slot : n;
  const s = tpl[strengthIdx % tpl.length];
  const home = p.place === 'maison';
  // À la maison, la séance est convertie d'abord : la coupe à la durée voulue se fait sur la vraie séance.
  let items = (home ? toHome(s.items, p) : adaptForPain(s.items, p.pain, swaps)).map((it) => ({ ...it }));
  const steadyBlock = (machine, min) => (home ? homeCardio(easyCardio('Vélo', min), p) : easyCardio(machine, min));
  const force = () => items.filter((it) => it.type === 'force');
  // Phase de la semaine et ajustements du point hebdomadaire.
  // 3 séries en temps normal ; 2 en apprentissage, en semaine légère ou après « trop dur » (conseil du coach, 09/12/2026).
  if (phase.id === 'learn' || phase.id === 'light') force().forEach((it) => { it.sets = Math.max(2, it.sets - 1); it.kgK = phase.id === 'learn' ? 0.8 : 0.9; it.kgWhy = phase.id; });
  if (phase.id === 'push' && has(p, 'muscle') && w >= p.weeks / 2) force().slice(0, 2).forEach((it) => { it.sets += 1; });
  if (p.adjust < 0) force().forEach((it) => { it.sets = Math.max(2, it.sets + p.adjust); it.rest += 15; it.kgK = Math.min(it.kgK || 1, 0.9); it.kgWhy ||= 'hard'; });
  if (p.adjust > 0 && phase.id !== 'learn') force().slice(0, 2).forEach((it) => { it.sets += 1; });
  // Durée de séance demandée : on retire d'abord les derniers exercices (les moins importants), 3 au minimum.
  // Les abdos restent : une séance « corps entier » doit vraiment faire tout le corps.
  // Ordre : cardio de fin raccourci (allure régulière) puis force jusqu'à 4 (l'inverse si l'objectif est le poids ou le souffle), puis force jusqu'à 3.
  // Les étirements restent : c'est un objectif choisi.
  const over = () => estimate({ items }) - (p.minutes * 60 + 240);
  const cutForce = (min) => {
    while (over() > 0 && force().length > min) {
      const last = items.findLastIndex((it) => it.type === 'force' && !CORE.has(it.ex));
      if (last < 0) break;
      items.splice(last, 1);
    }
  };
  const shrinkCardio = () => {
    for (let i = items.length - 1; i >= 0 && over() > 0; i--) {
      const it = items[i];
      if (it.type !== 'timed' || it.warm || it.machine === 'Tapis de sol') continue;
      const cur = blockSec(it) / 60, want = Math.max(it.extra ? 5 : 8, Math.floor(cur - over() / 60));
      if (want < cur) items[i] = { ...steadyBlock(it.machine === 'Tapis de course' ? 'Vélo' : it.machine, want), extra: it.extra };
    }
  };
  if (has(p, 'poids') || has(p, 'souffle')) { cutForce(4); shrinkCardio(); } else { shrinkCardio(); cutForce(4); }
  cutForce(3);
  // Deux cardios tranquilles qui se suivent : un seul bloc, sur la première machine.
  const calm = (it) => it?.type === 'timed' && !it.warm && it.phases.length === 1 && it.phases[0][2] === 'steady';
  for (let i = items.length - 1; i > 0; i--) {
    if (calm(items[i]) && calm(items[i - 1])) items.splice(i - 1, 2, steadyBlock(items[i - 1].machine, (blockSec(items[i - 1]) + blockSec(items[i])) / 60));
  }
  // À la maison : même séance, sans matériel (pas de regroupement « tapis » : tout se fait au même endroit).
  if (home) {
    const name = `${s.name} · maison`;
    return { id: key, name, items, key, title: `${name} · Mon programme`, plan: true, home: true, sub: `${sub} · à la maison`, note: `${phaseNote(p, phase)} ${HOME_STUFF}`, swaps: [], learn: phase.id === 'learn' };
  }
  items = groupMat(items);
  return { id: key, name: s.name, items, key, title: `${s.name} · Mon programme`, plan: true, sub, note: phase.note, swaps, learn: phase.id === 'learn' };
}

/* ================= Mon programme (écran Coaching) ================= */

const planNextKey = () => `p-${coach.plan.done}`;
const planOver = () => coach.plan.done >= coach.plan.weeks * coach.plan.days;
const checkDue = () => { const p = coach.plan; return p && p.done > 0 && p.done % p.days === 0 && !planOver() && !p.checks[planWeek(p.done)]; };

function cleanPlan(p) {
  // Avant le 08/12/2026, un seul objectif : p.goal.
  const goals = goalOrder(Array.isArray(p?.goals) ? p.goals : p && Object.hasOwn(GOALS, p.goal) ? [p.goal] : []);
  if (!goals.length) return null;
  return {
    goals, pain: (Array.isArray(p.pain) ? p.pain : []).filter((x) => Object.hasOwn(PAINS, x)),
    exp: ['jamais', 'peu', 'regulier'].includes(p.exp) ? p.exp : 'jamais', calm: p.calm === true,
    days: clamp(Math.round(+p.days) || 3, 2, 4), minutes: [45, 60, 75].includes(+p.minutes) ? +p.minutes : 60,
    weeks: [4, 8, 12].includes(+p.weeks) ? +p.weeks : 8, start: num(p.start, 0, 1e13),
    place: p.place === 'maison' ? 'maison' : 'salle',
    done: Math.round(num(p.done, 0, 200)), adjust: Math.round(num(p.adjust, -2, 1)),
    checks: Object.fromEntries(Object.entries(p.checks && typeof p.checks === 'object' ? p.checks : {}).filter(([k]) => /^\d+$/.test(k)).map(([k, v]) => [k, { feel: String(v?.feel ?? ''), pain: String(v?.pain ?? '') }])),
  };
}
coach.plan = cleanPlan(coach.plan);

function renderPlan() {
  const p = coach.plan, box = $('#coach-plan');
  if (!p) {
    box.innerHTML = `<div class="card plan-card">
      <p class="plan-lead">Répondez à quelques questions (1 minute) : vos objectifs, vos douleurs éventuelles, votre temps. L’appli vous construit un programme sur plusieurs semaines.</p>
      <button class="primary" data-action="bilan">Faire mon bilan</button></div>`;
    return;
  }
  if (planOver()) {
    box.innerHTML = `<div class="card plan-card"><p class="plan-lead"><b>Programme terminé, bravo !</b> ${p.weeks} semaines bouclées (${esc(andList(p.goals.map((g) => GOALS[g].short)))}). Refaites le bilan pour la suite.</p>
      <button class="primary" data-action="bilan">Refaire mon bilan</button></div>`;
    return;
  }
  const w = planWeek(p.done), phase = weekPhase(p, w);
  const next = planSessionDef(planNextKey());
  const weekList = (wk) => Array.from({ length: p.days }, (_, i) => wk * p.days + i).map((n) => {
    const d = planSessionDef(`p-${n}`), st = n < p.done ? 'done' : n === p.done ? 'next' : '';
    return `<button class="item plan-sess ${st}" data-coach-open="p-${n}">
      <span class="coach-letter">${st === 'done' ? '✓' : n % p.days + 1}</span>
      <span class="item-main"><span class="item-title">${esc(d.name)}${st === 'next' ? ' <em>· à faire</em>' : ''}</span>
      <span class="item-sub">${d.cardio ? 'Cardio' : `${d.items.filter((it) => it.type === 'force').length} exercices`} · ≈ ${fmtTotal(Math.round(estimate(d) / 300) * 300)}</span></span>
      <span class="chev">›</span></button>`;
  }).join('');
  const week = weekList(w);
  // Tout le programme, semaine par semaine : chaque séance s'ouvre pour voir son contenu.
  const all = planAllOpen ? Array.from({ length: p.weeks }, (_, i) => i).filter((i) => i !== w).map((i) => `
    <h4 class="plan-sub">Semaine ${i + 1} · ${esc(weekPhase(p, i).name.toLowerCase())}${i < w ? ' · faite' : ''}</h4>
    <div class="list">${weekList(i)}</div>`).join('') : '';
  box.innerHTML = `
    ${checkDue() ? checkHtml(w) : ''}
    <div class="card plan-card">
      <p class="plan-head"><b>${esc(goalsTitle(p.goals))}</b><span class="plan-wk">Semaine ${w + 1} sur ${p.weeks} · ${esc(phase.name.toLowerCase())}</span></p>
      <div class="plan-weeks" aria-hidden="true">${Array.from({ length: p.weeks }, (_, i) => `<span class="${i < w ? 'past' : i === w ? 'now' : ''}${weekPhase(p, i).id === 'light' ? ' light' : ''}"></span>`).join('')}</div>
      <p class="plan-phase">${esc(phaseNote(p, phase))}</p>
      ${placeHtml(p)}
      <button class="primary" data-coach-open="${next.key}">Séance à faire : ${esc(next.name)}</button>
    </div>
    <h4 class="plan-sub">Cette semaine · semaine ${w + 1}</h4>
    <div class="list">${week}</div>
    <button class="ghost plan-all-btn" data-action="plan-all" aria-expanded="${planAllOpen}">${planAllOpen ? 'Masquer les autres semaines' : `Voir tout le programme (${p.weeks} semaines)`}</button>
    ${all}
    <p class="note">${p.pain.length ? `Adapté à ${andList(p.pain.map((x) => YOUR_PAIN[x]))}. Si un exercice fait mal, passez-le ; si la douleur dure ou augmente, consultez. ` : ''}Seule la séance « à faire » fait avancer le programme. <button class="link-btn" data-action="bilan">Refaire mon bilan</button></p>`;
}

// Salle ou maison : vaut pour les séances suivantes, jusqu'au prochain changement. Pas pendant une séance en cours.
function placeHtml(p, withNote = true) {
  if (cr) return '';
  const b = (v, label) => `<button role="radio" aria-checked="${p.place === v}" class="${p.place === v ? 'on' : ''}" data-action="plan-place" data-v="${v}">${label}</button>`;
  return `<div class="seg wide plan-place" role="radiogroup" aria-label="Où faites-vous la séance ?">${b('salle', 'À la salle')}${b('maison', 'À la maison')}</div>
    ${p.place === 'maison' && withNote ? `<p class="note plan-place-note">${esc(HOME_STUFF)}</p>` : ''}`;
}

function checkHtml(w) {
  const c = planCheck;
  const on = (k, v) => (k === 'pain' ? (c.pain || []).includes(v) : c[k] === v);
  const pill = (k, v, label) => `<button class="pill${on(k, v) ? ' on' : ''}" data-action="plan-check" data-k="${k}" data-v="${v}" aria-pressed="${on(k, v)}">${label}</button>`;
  const ok = c.feel && c.pain?.length;
  return `<div class="card plan-check">
    <p class="plan-head"><b>Point de la semaine ${w}</b></p>
    <p>Comment se sont passées vos séances ?</p>
    <div class="row">${pill('feel', 'easy', 'Trop faciles')}${pill('feel', 'ok', 'Bien')}${pill('feel', 'hard', 'Trop dures')}</div>
    <p>Une douleur pendant ou après les séances ? <small class="muted">Plusieurs réponses possibles.</small></p>
    <div class="row wrap">${pill('pain', 'non', 'Non')}${Object.entries(PAIN_SHORT).map(([k, l]) => pill('pain', k, l)).join('')}</div>
    <button class="primary" data-action="plan-check-ok"${ok ? '' : ' disabled'}>Valider</button>${ok ? '' : '<p class="note">Répondez aux deux questions pour valider.</p>'}</div>`;
}
let planCheck = {};
let planAllOpen = false;

function validateCheck() {
  const p = coach.plan, w = planWeek(p.done), c = planCheck;
  if (c.feel === 'easy') p.adjust = Math.min(1, p.adjust + 1);
  if (c.feel === 'hard') p.adjust = Math.max(-2, p.adjust - 1);
  let msg = c.feel === 'easy' ? 'La semaine prochaine sera un peu plus dure.' : c.feel === 'hard' ? 'La semaine prochaine sera un peu plus douce : une série de moins et plus de repos.' : 'On continue comme ça.';
  const pains = (c.pain || []).filter((x) => Object.hasOwn(PAINS, x));
  if (pains.length) {
    const added = pains.filter((x) => !p.pain.includes(x));
    p.pain.push(...added);
    if (added.length) msg += ` Les exercices qui chargent ${andList(added.map((x) => PAINS[x]))} sont remplacés.`;
    msg += ' Si la douleur dure plus d’une semaine ou augmente, consultez un médecin ou un kinésithérapeute.';
  }
  p.checks[w] = { feel: c.feel, pain: pains.length ? pains.join(',') : 'non', date: Date.now() };
  planCheck = {};
  saveCoach();
  renderPlan();
  const note = document.createElement('p');
  note.className = 'note plan-msg';
  note.setAttribute('role', 'status');
  note.textContent = msg;
  $('#coach-plan').prepend(note);
}

// Appelé à la fin d'une séance : le programme avance si c'est la séance « à faire », faite au moins à moitié.
function planAdvance(key, enough) {
  if (!coach.plan || key !== planNextKey() || !enough) return null;
  coach.plan.done++;
  saveCoach();
  return planOver() ? 'programme terminé, bravo !' : `prochaine : ${planSessionDef(planNextKey()).name}`;
}

Object.assign(actions, {
  bilan() { openBilan(); },
  'bilan-pick'(el) { if (bilan) bilanPick(el.dataset.v); },
  'bilan-next'() { if (bilan) bilanNext(); },
  'bilan-prev'() { if (bilan) bilanPrev(); },
  'plan-create'() {
    if (!bilan) return;
    const a = bilanAnswers();
    coach.plan = { ...a, place: coach.plan?.place || 'salle', start: Date.now(), done: 0, adjust: 0, checks: {} };
    // Réponses « homme / femme » et poids : vont dans « Mon profil » (qui ne les avait pas), pour les charges conseillées.
    if (!coach.profile.sex && ['h', 'f'].includes(bilan.a.sex)) coach.profile.sex = bilan.a.sex;
    if (!coach.profile.bw && [55, 67, 82, 97].includes(+bilan.a.bw)) coach.profile.bw = +bilan.a.bw;
    coach.level = planLevel(a); // les poids de départ suivent le niveau du programme
    bilan = null;
    saveCoach();
    renderCoachCard();
    openCoach();
  },
  'plan-check'(el) {
    const { k, v } = el.dataset;
    if (k === 'pain') {
      const cur = planCheck.pain || [];
      planCheck.pain = v === 'non' ? (cur.includes('non') ? [] : ['non']) : cur.includes(v) ? cur.filter((x) => x !== v) : [...cur.filter((x) => x !== 'non'), v];
    } else planCheck[k] = v;
    renderPlan();
  },
  'plan-place'(el) {
    if (!coach.plan || cr || !['salle', 'maison'].includes(el.dataset.v)) return;
    coach.plan.place = el.dataset.v;
    saveCoach();
    renderCoachCard();
    if (coachViewing && /^p-\d+$/.test(coachViewing) && !$('#coach-detail').hidden) openCoachDetail(coachViewing);
    else renderPlan();
    // Le contenu est redessiné : le focus revient sur le choix fait (clavier, lecteur d'écran).
    document.querySelector(`${$('#coach-detail').hidden ? '#coach-plan' : '#coach-detail'} .plan-place [data-v="${el.dataset.v}"]`)?.focus({ preventScroll: true });
  },
  'plan-all'() { planAllOpen = !planAllOpen; renderPlan(); },
  'plan-check-ok'() { if (planCheck.feel && planCheck.pain?.length) validateCheck(); },
});

renderCoachCard();
restoreRun();
