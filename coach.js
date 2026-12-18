'use strict';
// Coaching salle : programmes corps entier (débutant, intermédiaire), cardio sur machines et suivi des charges.
// S'appuie sur app.js (sons, voix, calendrier, réglages), chargé avant.

/* ================= Exercices ================= */
// inc = progression proposée (kg) ; bw = poids du corps (la charge est un lest, 0 par défaut) ; side = par côté.
const EX = {
  presse:       { name: 'Presse à cuisses', what: 'Installé dans le siège incliné, pousser un plateau avec les pieds : cuisses et fessiers.', equip: 'Machine', inc: 5, tip: 'Pliez les genoux pour descendre jusqu’à 90° aux genoux, pas plus bas que ce que permettent les fesses collées au siège. Poussez par les talons sans verrouiller les genoux en haut.' },
  pecMachine:   { name: 'Développé poitrine à la machine', what: 'Assis, pousser deux poignées devant soi : pectoraux (poitrine), épaules et triceps.', equip: 'Machine', inc: 5, tip: 'Dos collé au dossier, poignées à hauteur du milieu de la poitrine. Poussez en soufflant, revenez lentement sans laisser claquer les charges.' },
  tirageVert:   { name: 'Tirage vertical', what: 'Assis, tirer une barre suspendue vers le haut de la poitrine : dos (les grands muscles sous les bras) et biceps.', equip: 'Poulie haute, barre large', inc: 5, tip: 'Mains un peu plus larges que les épaules. Tirez la barre vers le haut de la poitrine, coudes vers le bas, sans balancer le buste.' },
  legCurl:      { name: 'Leg curl', what: 'Plier les genoux contre un coussin : arrière des cuisses.', equip: 'Machine (assis ou allongé)', inc: 5, tip: 'Genoux alignés avec l’axe de la machine. Ramenez les talons vers les fesses, remontez lentement.' },
  elevLat:      { name: 'Élévations latérales', what: 'Monter les bras sur les côtés avec deux petits poids : côté des épaules.', equip: 'Haltères', inc: 1, tip: 'Bras presque tendus, montez les haltères sur les côtés jusqu’à hauteur d’épaules, sans hausser les épaules ni balancer.' },
  goblet:       { name: 'Squat goblet', what: 'S’accroupir puis se relever en tenant un poids contre la poitrine : cuisses et fessiers.', equip: 'Un haltère ou kettlebell', inc: 2, tip: 'Haltère tenu contre la poitrine. Descendez en poussant les fesses en arrière, dos droit, genoux dans l’axe des pieds.' },
  rowPoulie:    { name: 'Rowing assis à la poulie', what: 'Assis, tirer une poignée reliée à un câble vers le ventre : milieu du dos.', equip: 'Poulie basse, poignée serrée', inc: 5, tip: 'Buste droit, tirez la poignée vers le nombril en serrant les omoplates. Revenez sans arrondir le dos.' },
  epaulesMach:  { name: 'Développé épaules à la machine', what: 'Assis, pousser deux poignées au-dessus de la tête : épaules et triceps.', equip: 'Machine', inc: 5, tip: 'Dos collé au dossier, poignées à hauteur des oreilles. Poussez vers le haut sans cambrer le bas du dos.' },
  legExt:       { name: 'Leg extension', what: 'Assis, tendre les jambes contre un coussin : avant des cuisses (quadriceps).', equip: 'Machine', inc: 5, tip: 'Tendez les jambes en contrôlant, marquez une seconde en haut, redescendez lentement.' },
  curl:         { name: 'Curl biceps', what: 'Plier les coudes en montant les haltères vers les épaules : biceps (avant du bras). « Curl » veut dire « enrouler ».', equip: 'Haltères', inc: 1, tip: 'Coudes collés au corps, montez sans balancer le buste, redescendez lentement.' },
  triceps:      { name: 'Extension triceps à la poulie', what: 'Pousser une corde vers le bas en tendant les bras : triceps (arrière du bras).', equip: 'Poulie haute, corde', inc: 2.5, tip: 'Coudes fixes le long du corps, poussez la corde vers le bas et écartez les mains en fin de mouvement.' },
  rdl:          { name: 'Soulevé de terre jambes tendues', what: 'Se pencher en avant jambes presque tendues, poids le long des cuisses, puis se redresser : arrière des cuisses, fessiers et bas du dos.', equip: 'Haltères', inc: 2, tip: 'Genoux légèrement fléchis. Descendez les haltères le long des cuisses en poussant les fesses en arrière, dos bien plat. Remontez en serrant les fessiers.' },
  pompes:       { name: 'Pompes', what: 'Allongé face au sol sur les mains, descendre puis pousser : pectoraux, épaules, triceps.', equip: 'Poids du corps', bw: true, inc: 0, tip: 'Mains sous les épaules, corps gainé en planche. Trop dur : posez les genoux. Trop facile : pieds surélevés.' },
  rowHaltere:   { name: 'Rowing un bras', what: 'Un genou sur un banc, tirer un haltère vers la hanche : dos. « Rowing » vient de l’aviron : on tire comme pour ramer.', equip: 'Haltère et banc', inc: 2, side: true, tip: 'Un genou et une main sur le banc, dos plat. Tirez l’haltère vers la hanche, coude près du corps.' },
  fentes:       { name: 'Fentes marchées', what: 'Faire un grand pas en avant et descendre le genou arrière vers le sol, en marchant : cuisses et fessiers.', equip: 'Haltères', inc: 2, side: true, tip: 'Grand pas en avant, le genou arrière frôle le sol, buste droit. Poussez sur le talon avant pour avancer.' },
  crunch:       { name: 'Crunch', what: 'Allongé, enrouler le haut du dos vers les genoux : abdominaux (ventre).', equip: 'Tapis de sol', bw: true, inc: 0, tip: 'Bas du dos au sol, enroulez le haut du dos en soufflant, sans tirer sur la nuque.' },
  squat:        { name: 'Squat à la barre', what: 'S’accroupir puis se relever avec une barre sur les épaules : cuisses et fessiers, le mouvement roi des jambes.', equip: 'Barre, cage à squat', inc: 5, tip: 'Barre sur le haut du dos, pieds largeur d’épaules. Descendez cuisses parallèles au sol, dos droit, genoux vers l’extérieur. Réglez les sécurités de la cage.' },
  bench:        { name: 'Développé couché', what: 'Allongé sur un banc, descendre une barre sur la poitrine puis la pousser : pectoraux, épaules, triceps.', equip: 'Barre, banc', inc: 2.5, tip: 'Omoplates serrées, pieds au sol, pouces bien refermés autour de la barre. Descendez la barre au bas de la poitrine, coudes à 45°, poussez en soufflant. Avec un partenaire ou des sécurités.' },
  rowBarre:     { name: 'Rowing barre', what: 'Penché en avant, tirer une barre vers le ventre : épaisseur du dos.', equip: 'Barre', inc: 2.5, tip: 'Buste penché à 45°, dos plat. Tirez la barre vers le nombril, coudes le long du corps.' },
  epaulesHalt:  { name: 'Développé épaules haltères', what: 'Assis, pousser deux haltères au-dessus de la tête : épaules et triceps.', equip: 'Haltères, banc à dossier droit', inc: 2, tip: 'Assis, dos contre le dossier. Poussez les haltères au-dessus de la tête sans cambrer, redescendez à hauteur des oreilles.' },
  facePull:     { name: 'Face pull', what: 'Tirer une corde vers son visage en écartant les mains : arrière des épaules et haut du dos, bon pour la posture.', equip: 'Poulie haute, corde', inc: 2.5, tip: 'Tirez la corde vers le visage en écartant les mains, coudes hauts. Excellent pour la santé des épaules.' },
  deadlift:     { name: 'Soulevé de terre', what: 'Soulever une barre posée au sol jusqu’à être debout : tout l’arrière du corps (dos, fessiers, cuisses).', equip: 'Barre', inc: 5, tip: 'Barre contre les tibias, dos plat, poitrine sortie. Poussez dans le sol avec les jambes, la barre frôle les cuisses. Jamais le dos rond.' },
  inclineHalt:  { name: 'Développé incliné haltères', what: 'Sur un banc incliné, pousser deux haltères vers le haut : haut des pectoraux.', equip: 'Haltères, banc incliné à 30°', inc: 2, tip: 'Omoplates serrées, descendez les haltères au haut de la poitrine, poussez en les rapprochant.' },
  tractions:    { name: 'Tractions', what: 'Suspendu à une barre, se hisser jusqu’au menton : dos et biceps.', equip: 'Barre fixe (ou machine assistée)', bw: true, inc: 2.5, tip: 'Partez bras tendus, tirez jusqu’au menton au-dessus de la barre. Pas encore possible : machine à tractions assistées ou tirage vertical.' },
  bulgare:      { name: 'Fentes bulgares', what: 'Un pied posé derrière soi sur un banc, descendre sur la jambe avant : cuisses et fessiers, une jambe à la fois.', equip: 'Haltères, banc', inc: 2, side: true, tip: 'Pied arrière posé sur le banc. Descendez droit, genou avant au-dessus du pied, remontez en poussant sur le talon.' },
  dips:         { name: 'Dips', what: 'Entre deux barres parallèles, descendre en pliant les bras puis remonter : triceps et bas des pectoraux.', equip: 'Barres parallèles (ou machine assistée)', bw: true, inc: 2.5, tip: 'Buste légèrement penché en avant, descendez jusqu’à 90° aux coudes, poussez jusqu’en haut.' },
  hipThrust:    { name: 'Hip thrust', what: 'Le haut du dos contre un banc, monter le bassin avec une barre posée sur les hanches : fessiers.', equip: 'Barre, banc, mousse de protection', inc: 5, tip: 'Haut du dos contre le banc, barre sur les hanches. Montez le bassin jusqu’à l’alignement épaules-genoux, serrez les fessiers une seconde.' },
  militaire:    { name: 'Développé militaire', what: 'Debout, pousser une barre de la poitrine jusqu’au-dessus de la tête : épaules.', equip: 'Barre', inc: 2.5, tip: 'Debout, fessiers et abdos serrés. Poussez la barre au-dessus de la tête, la tête passe sous la barre en fin de mouvement.' },
  // Exercices des séances ciblées
  crunchPoulie: { name: 'Crunch à la poulie', what: 'À genoux face à une poulie, enrouler le buste vers le sol en tirant une corde : abdominaux.', equip: 'Poulie haute, corde', inc: 2.5, tip: 'À genoux face à la poulie, corde derrière la tête. Enroulez le buste vers le sol en contractant les abdos, les hanches ne bougent pas.' },
  releveGenoux: { name: 'Relevés de genoux', what: 'Les bras en appui, monter les genoux vers la poitrine : bas du ventre.', equip: 'Chaise romaine (ou allongé au sol)', bw: true, inc: 0, tip: 'Dos collé au dossier, montez les genoux vers la poitrine en enroulant le bassin, redescendez lentement sans balancer.' },
  releveJambes: { name: 'Relevés de jambes suspendu', what: 'Suspendu à une barre, monter les jambes devant soi : abdominaux, surtout le bas du ventre.', equip: 'Barre fixe', bw: true, inc: 0, tip: 'Suspendu à la barre, montez les jambes (tendues ou genoux pliés) jusqu’à l’horizontale en enroulant le bassin. Sans élan.' },
  deadBug:      { name: 'Dead bug', what: 'Allongé sur le dos, tendre un bras et la jambe opposée sans cambrer : gainage du ventre. Le nom veut dire « insecte sur le dos ».', equip: 'Tapis de sol', bw: true, inc: 0, side: true, tip: 'Allongé sur le dos, bras vers le plafond, genoux à 90°. Tendez un bras et la jambe opposée sans décoller le bas du dos du sol.' },
  roue:         { name: 'Roue abdominale', what: 'À genoux, faire rouler une petite roue loin devant soi puis revenir : abdominaux, très intense.', equip: 'Roue, tapis', bw: true, inc: 0, tip: 'À genoux, roulez vers l’avant le plus loin possible en gardant le dos plat et les abdos serrés, revenez en tirant avec le ventre.' },
  russianTwist: { name: 'Russian twist', what: 'Assis, buste penché en arrière, tourner les épaules d’un côté puis de l’autre : obliques (côtés du ventre).', equip: 'Disque ou haltère (facultatif)', bw: true, inc: 2.5, tip: 'Assis, buste incliné en arrière, pieds décollés si possible. Tournez les épaules d’un côté puis de l’autre (compter les deux côtés).' },
  lombaires:    { name: 'Extensions lombaires', what: 'Sur un banc spécial, descendre le buste puis le remonter : bas du dos (lombaires).', equip: 'Banc à lombaires', bw: true, inc: 5, tip: 'Hanches calées sur le coussin, descendez dos plat puis remontez jusqu’à l’alignement du corps, sans cambrer au-delà. Sans charge les premières semaines.' },
  pullover:     { name: 'Pull-over à la poulie', what: 'Debout, bras presque tendus, ramener une barre reliée à un câble vers les cuisses : dos (grands dorsaux).', equip: 'Poulie haute, barre droite', inc: 2.5, tip: 'Debout, bras presque tendus, buste penché. Ramenez la barre jusqu’aux cuisses en serrant les dorsaux, remontez lentement.' },
  pontFessier:  { name: 'Pont fessier', what: 'Allongé sur le dos, pieds au sol, monter le bassin : fessiers.', equip: 'Tapis (disque facultatif)', bw: true, inc: 5, tip: 'Allongé, pieds à plat près des fesses. Montez le bassin en serrant les fessiers, tenez 1 s en haut.' },
  mollets:      { name: 'Mollets debout', what: 'Monter sur la pointe des pieds avec une charge : mollets.', equip: 'Machine à mollets (ou presse)', inc: 5, tip: 'Pointe des pieds sur la marche, talons dans le vide. Montez le plus haut possible, tenez une seconde, descendez lentement en étirant.' },
  pecDeck:      { name: 'Pec deck (écarté machine)', what: 'Assis, rapprocher les bras devant soi comme pour faire un câlin : pectoraux.', equip: 'Machine', inc: 5, tip: 'Coudes légèrement fléchis à hauteur d’épaules. Rapprochez les bras devant vous en serrant les pectoraux, revenez lentement.' },
  ecartePoulie: { name: 'Écarté à la poulie', what: 'Debout entre deux câbles, rapprocher les mains devant soi : pectoraux.', equip: 'Deux poulies hautes', inc: 2.5, tip: 'Un pas en avant, buste légèrement penché. Rapprochez les poignées devant le bas de la poitrine, bras légèrement fléchis.' },
  oiseau:       { name: 'Oiseau (arrière d’épaules)', what: 'Penché en avant, écarter les bras sur les côtés comme des ailes : arrière des épaules.', equip: 'Haltères', inc: 1, tip: 'Buste penché presque à l’horizontale, dos plat. Écartez les haltères sur les côtés, coudes légèrement fléchis, sans hausser les épaules.' },
  shrugs:       { name: 'Haussements d’épaules', what: 'Haltères en main, hausser les épaules vers les oreilles : trapèzes (haut du dos et cou).', equip: 'Haltères', inc: 2, tip: 'Bras le long du corps, montez les épaules vers les oreilles, tenez 1 s, redescendez. Sans rouler les épaules.' },
  curlMarteau:  { name: 'Curl marteau', what: 'Comme le curl mais pouces vers le haut, comme on tient un marteau : biceps et avant-bras.', equip: 'Haltères', inc: 1, tip: 'Pouces vers le haut, coudes collés au corps. Montez les haltères sans balancer, redescendez lentement.' },
  extNuque:     { name: 'Extension triceps au-dessus de la tête', what: 'Assis, tendre les bras au-dessus de la tête en tenant un haltère : triceps (arrière du bras).', equip: 'Un haltère', inc: 2, tip: 'Assis, haltère tenu à deux mains derrière la tête. Tendez les bras vers le plafond, coudes serrés et pointés vers l’avant.' },
  curlBarre:    { name: 'Curl à la barre', what: 'Debout, plier les coudes pour monter une barre vers les épaules : biceps.', equip: 'Barre droite ou EZ', inc: 2.5, tip: 'Debout, coudes fixes le long du corps. Montez la barre sans élan du buste, redescendez en 2 secondes.' },
  // À la maison, sans matériel (choix « À la maison » de Mon programme, 18/12/2026) : chaise, bouteilles d'eau, tapis ou serviette.
  squatPdc:     { name: 'Squat au poids du corps', what: 'S’accroupir puis se relever, sans charge : cuisses et fessiers.', equip: 'Aucun matériel', bw: true, inc: 0, home: true, tip: 'Pieds écartés comme les épaules, bras tendus devant pour l’équilibre. Descendez en poussant les fesses en arrière, comme pour vous asseoir, puis remontez en poussant sur les talons. Trop facile : descendez en 3 secondes.' },
  fentesPdc:    { name: 'Fentes sur place', what: 'Un grand pas d’écart entre les pieds, descendre le genou arrière vers le sol puis remonter : cuisses et fessiers.', equip: 'Rien (une chaise pour l’équilibre)', bw: true, inc: 0, side: true, home: true, tip: 'Les pieds ne bougent pas : descendez droit, le genou arrière frôle le sol, puis remontez. Faites toutes les répétitions d’un côté, puis changez de jambe.' },
  squatSaute:   { name: 'Squat sauté', what: 'Un squat suivi d’un saut vers le haut : cuisses, fessiers et cœur.', equip: 'Rien (pas sur un parquet qui résonne chez les voisins)', bw: true, inc: 0, home: true, tip: 'Descendez en squat, puis poussez fort pour sauter. Atterrissez sur l’avant des pieds, genoux souples, et enchaînez la descente.' },
  pontUneJambe: { name: 'Pont fessier sur une jambe', what: 'Allongé sur le dos, une jambe tendue en l’air, monter le bassin : fessiers et arrière des cuisses.', equip: 'Tapis ou serviette', bw: true, inc: 0, side: true, home: true, tip: 'Un pied à plat près des fesses, l’autre jambe tendue vers le plafond. Montez le bassin en poussant sur le talon, tenez 1 s, redescendez. Toutes les répétitions d’un côté, puis l’autre.' },
  molletsMarche:{ name: 'Mollets sur une marche', what: 'Monter sur la pointe des pieds, talons dans le vide : mollets.', equip: 'Une marche d’escalier (ou le sol)', bw: true, inc: 0, home: true, tip: 'Pointe des pieds sur la marche, une main au mur ou à la rampe. Montez le plus haut possible, tenez 1 s, descendez lentement sous le niveau de la marche. Trop facile : sur un seul pied.' },
  pompesInclinees: { name: 'Pompes inclinées', what: 'Des pompes les mains posées sur une table ou un canapé : plus faciles qu’au sol. Pectoraux, épaules, triceps.', equip: 'Table solide, plan de travail ou canapé', bw: true, inc: 0, home: true, tip: 'Mains sur le bord, un peu plus larges que les épaules, corps droit. Descendez la poitrine vers le bord, poussez en soufflant. Plus le support est bas, plus c’est dur.' },
  pompesPieds:  { name: 'Pompes pieds surélevés', what: 'Des pompes les pieds posés sur une chaise : plus dures qu’au sol. Haut des pectoraux, épaules, triceps.', equip: 'Une chaise solide', bw: true, inc: 0, home: true, tip: 'Mains au sol sous les épaules, pieds sur la chaise, corps droit. Descendez le visage vers le sol, poussez en soufflant.' },
  dipsChaise:   { name: 'Dips sur une chaise', what: 'Dos à une chaise, mains sur le bord, descendre en pliant les bras puis remonter : triceps (arrière du bras).', equip: 'Une chaise solide calée contre le mur', bw: true, inc: 0, home: true, tip: 'Mains sur le bord de la chaise, doigts vers l’avant, fesses juste devant. Pliez les coudes vers l’arrière jusqu’à 90°, remontez en poussant. Plus facile : pieds près de la chaise, genoux pliés.' },
  superman:     { name: 'Superman', what: 'Allongé sur le ventre, décoller en même temps bras et jambes : bas et haut du dos, fessiers. Bon pour la posture.', equip: 'Tapis ou serviette', bw: true, inc: 0, home: true, tip: 'Bras tendus devant, regard vers le sol. Décollez bras, poitrine et jambes de quelques centimètres, tenez 2 s, redescendez lentement. Pas besoin de monter haut.' },
  releveSol:    { name: 'Relevés de jambes au sol', what: 'Allongé sur le dos, monter les genoux vers la poitrine en décollant un peu les fesses : bas du ventre.', equip: 'Tapis ou serviette', bw: true, inc: 0, home: true, tip: 'Mains à plat le long du corps, genoux pliés. Ramenez les genoux vers la poitrine en enroulant le bassin, les fesses décollent à peine. Redescendez lentement sans poser les pieds.' },
  rowSac:       { name: 'Rowing avec un sac à dos', what: 'Penché en avant, tirer un sac à dos chargé vers le ventre : dos. Avec deux bouteilles d’eau, c’est le même geste.', equip: 'Sac à dos chargé (livres, bouteilles) ou deux bouteilles d’eau', bw: true, inc: 0, home: true, tip: 'Genoux pliés, buste penché à 45°, dos plat. Tirez le sac vers le nombril en serrant les omoplates, redescendez lentement. Trop facile : chargez le sac.' },
  curlBouteilles: { name: 'Curl avec des bouteilles d’eau', what: 'Plier les coudes en montant deux bouteilles d’eau vers les épaules : biceps.', equip: 'Deux bouteilles d’eau pleines (1,5 L)', bw: true, inc: 0, home: true, tip: 'Une bouteille dans chaque main, coudes collés au corps. Montez sans balancer le buste, redescendez en 3 secondes.' },
  elevBouteilles: { name: 'Élévations latérales avec des bouteilles', what: 'Monter les bras sur les côtés en tenant deux bouteilles d’eau : côté des épaules.', equip: 'Deux bouteilles d’eau pleines (0,5 à 1,5 L)', bw: true, inc: 0, home: true, tip: 'Bras presque tendus, montez les bouteilles sur les côtés jusqu’à hauteur d’épaules, sans hausser les épaules. Redescendez lentement.' },
};

// Ce que veut dire la charge affichée (note du propriétaire : « 30 kg, c’est par bras ou au total ? »).
// load = texte court mis après la charge ; loadHelp = explication dans « Bien se placer ».
const LOAD_KINDS = {
  total:  ['au total', 'le chiffre réglé sur la machine, pour les deux bras (ou les deux jambes) ensemble, pas par côté. Machine à disques : additionnez les disques des deux côtés.'],
  bar:    ['barre comprise', 'le poids total : la barre plus les disques des deux côtés. Une grande barre pèse en général 20 kg, une barre courte ou EZ autour de 10 kg. Si la charge conseillée est plus légère que la barre, prenez une barre plus légère.'],
  pair:   ['par haltère', 'le poids d’UN haltère. Prenez-en un dans chaque main : 2 × la charge en tout.'],
  one:    ['un seul haltère', 'le poids de l’haltère (on n’en prend qu’un).'],
  pulley: ['par poulie', 'le chiffre réglé sur chaque poulie, le même des deux côtés.'],
  sled:   ['sans le chariot', 'le poids des disques ajoutés des deux côtés, sans compter le chariot (le plateau qui bouge). Presse à pile de poids : le chiffre de la machine.'],
};
for (const [kind, ids] of Object.entries({
  total: ['pecMachine', 'tirageVert', 'legCurl', 'rowPoulie', 'epaulesMach', 'legExt', 'triceps', 'facePull', 'crunchPoulie', 'pullover', 'mollets', 'pecDeck'],
  bar: ['squat', 'bench', 'rowBarre', 'deadlift', 'hipThrust', 'militaire', 'curlBarre'],
  pair: ['elevLat', 'curl', 'rdl', 'fentes', 'epaulesHalt', 'inclineHalt', 'bulgare', 'oiseau', 'shrugs', 'curlMarteau'],
  one: ['goblet', 'rowHaltere', 'extNuque'],
  pulley: ['ecartePoulie'],
  sled: ['presse'],
})) for (const id of ids) [EX[id].load, EX[id].loadHelp] = LOAD_KINDS[kind];
const kgUnit = (ex) => (ex.load && !ex.bw ? ` ${ex.load}` : '');

/* ================= Bien se placer ================= */
// Pour chaque exercice : [position de départ, erreur fréquente à éviter]. Le mouvement lui-même est dans EX[].tip.
const GUIDE = {
  presse:       ['Installé dans le siège incliné, dos et fesses collés au dossier. Pieds à plat au milieu du plateau, écartés comme les épaules, pointes légèrement vers l’extérieur. Mains sur les poignées : débloquez les sécurités sur les côtés pour commencer, remettez-les à la fin.', 'Décoller les fesses du siège en bas (le dos s’arrondit) ou verrouiller les genoux en haut.'],
  pecMachine:   ['Réglez le siège pour que les poignées arrivent au milieu de la poitrine. Dos et tête contre le dossier, pieds à plat au sol, épaules basses.', 'Décoller le dos du dossier pour pousser plus fort, ou laisser les épaules monter vers les oreilles.'],
  tirageVert:   ['Calez les cuisses sous les boudins. Mains sur la barre un peu plus larges que les épaules, bras tendus, buste droit à peine penché en arrière, poitrine sortie.', 'Tirer la barre derrière la nuque, ou se jeter en arrière pour la faire descendre.'],
  legCurl:      ['Réglez la machine pour que vos genoux soient en face de son axe de rotation (le point qui tourne). Le coussin repose juste au-dessus des talons. Tenez les poignées.', 'Décoller les hanches ou le bassin du siège pour aider le mouvement.'],
  elevLat:      ['Debout, pieds écartés comme le bassin, genoux souples. Un haltère dans chaque main le long des cuisses, buste très légèrement penché en avant.', 'Monter les bras plus haut que les épaules ou donner de l’élan avec le corps. Prenez plus léger : c’est normal pour cet exercice.'],
  goblet:       ['Debout, pieds un peu plus écartés que les épaules, pointes légèrement vers l’extérieur. L’haltère tenu à deux mains contre la poitrine, coudes vers le bas.', 'Laisser les genoux rentrer vers l’intérieur ou les talons décoller du sol.'],
  rowPoulie:    ['Assis, pieds sur les cale-pieds, genoux légèrement pliés. Poignée en main bras tendus, buste droit, poitrine sortie.', 'Se balancer d’avant en arrière avec le buste, ou arrondir le dos en relâchant la charge.'],
  epaulesMach:  ['Réglez le siège pour que les poignées soient à hauteur des oreilles. Dos et tête contre le dossier, pieds à plat au sol.', 'Cambrer le bas du dos en décollant du dossier pour pousser.'],
  legExt:       ['Dos contre le dossier, genoux juste au bord du siège en face de l’axe de la machine. Le coussin repose sur le bas des tibias. Tenez les poignées.', 'Lancer les jambes d’un coup et laisser la charge retomber.'],
  curl:         ['Debout, pieds écartés comme le bassin. Un haltère dans chaque main, bras tendus le long du corps, paumes tournées vers l’avant.', 'Balancer le buste en arrière ou avancer les coudes pour monter plus lourd.'],
  triceps:      ['Face à la poulie haute, corde en main, pieds écartés, buste légèrement penché en avant. Coudes collés aux côtes, avant-bras à l’horizontale.', 'Laisser les coudes partir vers l’avant ou s’écarter : le mouvement devient un tirage.'],
  rdl:          ['Debout, pieds écartés comme le bassin, genoux légèrement pliés. Haltères devant les cuisses, épaules en arrière, regard droit devant.', 'Arrondir le dos ou plier les genoux comme un squat. Le dos reste plat, ce sont les fesses qui reculent.'],
  pompes:       ['Mains posées au sol un peu plus larges que les épaules, bras tendus. Corps droit de la tête aux talons, ventre et fessiers serrés.', 'Laisser le bassin s’affaisser (dos creux) ou les fesses monter en l’air.'],
  rowHaltere:   ['Genou et main du même côté posés sur le banc, l’autre pied au sol. Dos plat parallèle au sol, haltère pendu bras tendu sous l’épaule.', 'Tourner le buste pour monter l’haltère, ou tirer avec le bras seul sans serrer l’omoplate.'],
  fentes:       ['Debout, pieds écartés comme le bassin, un haltère dans chaque main le long du corps, buste droit, regard devant.', 'Faire un pas trop court (le genou avant dépasse loin devant le pied) ou pencher le buste en avant.'],
  crunch:       ['Allongé sur le dos, genoux pliés, pieds à plat au sol. Mains sur les tempes ou croisées sur la poitrine.', 'Tirer sur la nuque avec les mains ou décoller tout le dos : seules les épaules montent.'],
  squat:        ['Barre posée sur le haut du dos (pas sur la nuque), mains serrées sur la barre. Sortez de la cage, pieds écartés comme les épaules, pointes légèrement vers l’extérieur, poitrine sortie.', 'Arrondir le bas du dos en bas du mouvement, ou laisser les genoux rentrer vers l’intérieur.'],
  bench:        ['Allongé sur le banc, yeux sous la barre. Pieds à plat au sol, omoplates serrées et basses, mains un peu plus larges que les épaules.', 'Faire rebondir la barre sur la poitrine ou décoller les fesses du banc.'],
  rowBarre:     ['Debout, barre en main (mains largeur d’épaules), genoux légèrement pliés. Penchez le buste vers l’avant, dos plat, barre pendue sous les épaules.', 'Se redresser à chaque répétition pour donner de l’élan, ou arrondir le dos.'],
  epaulesHalt:  ['Assis sur un banc à dossier droit, dos collé au dossier, pieds au sol. Haltères à hauteur des oreilles, paumes vers l’avant, coudes sous les poignets.', 'Cambrer le bas du dos ou cogner les haltères en haut.'],
  facePull:     ['Poulie réglée à hauteur du visage, corde tenue pouces vers vous. Reculez d’un pas, bras tendus devant, pieds écartés, buste droit.', 'Tirer trop lourd avec le dos qui part en arrière : prenez léger et cherchez à écarter la corde.'],
  deadlift:     ['Barre au sol au-dessus du milieu des pieds. Pieds écartés comme le bassin, mains juste à l’extérieur des jambes. Fesses en arrière, dos plat, poitrine sortie, épaules au-dessus de la barre.', 'Arrondir le dos, ou tirer avec les bras pliés. C’est la jambe qui pousse le sol.'],
  inclineHalt:  ['Banc incliné à environ 30°. Dos et tête contre le banc, pieds au sol, omoplates serrées. Haltères au-dessus du haut de la poitrine, bras tendus.', 'Incliner le banc trop haut (les épaules travaillent à la place des pectoraux) ou laisser les coudes partir loin en arrière.'],
  tractions:    ['Suspendu à la barre, mains un peu plus larges que les épaules, paumes vers l’avant, bras tendus, jambes serrées ou croisées.', 'Se balancer ou donner des coups de jambes pour monter, ou ne faire que la moitié du mouvement.'],
  bulgare:      ['Dos au banc, à un grand pas de lui. Posez le dessus du pied arrière sur le banc. Haltères le long du corps, buste droit.', 'Se placer trop près du banc (le genou avant part loin devant) ou perdre l’équilibre en penchant sur le côté.'],
  dips:         ['Mains sur les barres parallèles, bras tendus, épaules basses (loin des oreilles), jambes pliées ou croisées derrière.', 'Descendre trop bas si les épaules tirent, ou hausser les épaules vers les oreilles.'],
  hipThrust:    ['Assis au sol, le haut du dos (sous les omoplates) contre le bord du banc. Barre protégée par une mousse posée sur les hanches, pieds à plat écartés comme le bassin, genoux pliés.', 'Cambrer le bas du dos en haut au lieu de serrer les fessiers. Le menton reste rentré.'],
  militaire:    ['Debout, pieds écartés comme le bassin. Barre posée sur le haut de la poitrine, mains un peu plus larges que les épaules, coudes légèrement devant la barre.', 'Cambrer fortement le dos ou s’aider des jambes pour lancer la barre.'],
  crunchPoulie: ['À genoux face à la poulie haute, corde tenue de chaque côté de la tête. Fesses au-dessus des talons, buste droit.', 'Tirer avec les bras ou s’asseoir sur les talons : ce sont les abdos qui enroulent le buste.'],
  releveGenoux: ['Avant-bras sur les appuis de la chaise romaine, dos collé au dossier, jambes pendues. Au sol : allongé sur le dos, mains sous les fesses.', 'Balancer les jambes avec élan, ou décoller le dos du dossier.'],
  releveJambes: ['Suspendu à la barre, mains écartées comme les épaules, bras tendus, corps immobile.', 'Se balancer comme un pendule. Arrêtez-vous une seconde en bas pour couper l’élan.'],
  deadBug:      ['Allongé sur le dos, bas du dos plaqué au sol. Bras tendus vers le plafond, genoux pliés à 90° au-dessus des hanches.', 'Laisser le bas du dos se creuser quand la jambe descend. Si c’est le cas, ne descendez pas aussi bas.'],
  roue:         ['À genoux sur un tapis, mains sur les poignées de la roue posée sous les épaules. Dos plat, ventre serré.', 'Laisser le bas du dos se creuser en avant. Commencez par de petits allers-retours.'],
  russianTwist: ['Assis, genoux pliés, buste penché en arrière dos droit (pas rond). Mains jointes ou poids tenu devant la poitrine. Pieds au sol pour débuter.', 'Bouger seulement les bras : ce sont les épaules et tout le buste qui tournent.'],
  lombaires:    ['Hanches calées sur le coussin (le haut de celui-ci juste sous le ventre), talons sous les rouleaux. Mains croisées sur la poitrine, corps aligné.', 'Monter trop haut en se cambrant, ou descendre et remonter trop vite.'],
  pullover:     ['Face à la poulie haute, un grand pas en arrière. Barre en main, bras presque tendus, buste penché en avant, dos plat.', 'Plier les coudes : le mouvement devient un exercice de triceps.'],
  pontFessier:  ['Allongé sur le dos, genoux pliés, pieds à plat écartés comme le bassin, talons près des fesses. Bras le long du corps.', 'Pousser avec le bas du dos en se cambrant au lieu de serrer les fessiers.'],
  mollets:      ['Épaules sous les coussins de la machine, pointe des pieds sur la marche, talons dans le vide, jambes tendues sans verrouiller.', 'Faire des petits rebonds rapides : montez et descendez en entier, lentement.'],
  pecDeck:      ['Réglez le siège pour que les poignées soient à hauteur des épaules. Dos contre le dossier, coudes légèrement pliés.', 'Laisser les bras partir trop loin en arrière à l’ouverture : les épaules souffrent.'],
  ecartePoulie: ['Entre deux poulies réglées en haut, une poignée dans chaque main. Un pas en avant, buste légèrement penché, bras ouverts et légèrement pliés.', 'Plier et tendre les bras comme une poussée : les coudes gardent le même angle du début à la fin.'],
  oiseau:       ['Assis au bord d’un banc ou debout genoux pliés, buste penché presque à l’horizontale, dos plat. Haltères sous la poitrine, paumes face à face.', 'Se redresser pour donner de l’élan, ou serrer les omoplates : ce sont les épaules qui travaillent.'],
  shrugs:       ['Debout, pieds écartés comme le bassin. Un haltère dans chaque main le long du corps, bras tendus, regard devant.', 'Rouler les épaules en cercle ou plier les bras. On monte et on descend, c’est tout.'],
  curlMarteau:  ['Debout, haltères le long du corps, paumes tournées vers les cuisses (pouces vers l’avant), coudes collés au corps.', 'Balancer le buste ou laisser les coudes avancer.'],
  extNuque:     ['Assis sur un banc à dossier, dos droit. L’haltère tenu à deux mains au-dessus de la tête, bras tendus, coudes près des oreilles.', 'Écarter les coudes vers l’extérieur ou cambrer le dos.'],
  curlBarre:    ['Debout, pieds écartés comme le bassin. Barre tenue paumes vers l’avant, mains écartées comme les épaules, bras tendus, coudes contre le corps.', 'Donner un coup de reins pour monter la barre.'],
  squatPdc:     ['Debout, pieds écartés comme les épaules, pointes légèrement vers l’extérieur, bras tendus devant vous.', 'Laisser les genoux rentrer vers l’intérieur ou les talons décoller du sol.'],
  fentesPdc:    ['Debout, faites un grand pas en avant : pied avant à plat, talon arrière décollé. Buste droit, mains sur les hanches ou sur le dossier d’une chaise.', 'Pencher le buste en avant ou laisser le genou avant rentrer vers l’intérieur.'],
  squatSaute:   ['Debout, pieds écartés comme les épaules, bras le long du corps. Vérifiez que rien ne traîne autour de vous.', 'Atterrir jambes tendues sur les talons : les genoux restent souples pour amortir.'],
  pontUneJambe: ['Allongé sur le dos, un pied à plat près des fesses, l’autre jambe tendue vers le plafond. Bras le long du corps.', 'Laisser le bassin pencher d’un côté : il reste bien horizontal.'],
  molletsMarche:['Debout sur la première marche, seule la pointe des pieds posée, talons dans le vide. Une main sur la rampe ou au mur.', 'Faire de petits rebonds rapides : montez et descendez en entier, lentement.'],
  pompesInclinees: ['Mains posées sur le bord d’une table solide (ou du canapé), un peu plus larges que les épaules. Reculez les pieds : corps droit de la tête aux talons.', 'Laisser le bassin s’affaisser, ou utiliser une table qui glisse.'],
  pompesPieds:  ['Mains au sol sous les épaules, bras tendus. Posez les pieds sur le siège d’une chaise calée contre le mur. Corps droit, ventre serré.', 'Laisser le dos se creuser. Si c’est trop dur, faites des pompes normales.'],
  dipsChaise:   ['Chaise calée contre le mur. Assis sur le bord, mains de chaque côté des fesses, doigts vers l’avant. Avancez les fesses dans le vide, genoux pliés, pieds au sol.', 'Écarter les coudes sur les côtés ou descendre si bas que l’avant de l’épaule tire.'],
  superman:     ['Allongé sur le ventre sur un tapis, bras tendus devant vous, jambes tendues, front vers le sol.', 'Lever la tête pour regarder devant : la nuque reste dans l’alignement du dos.'],
  releveSol:    ['Allongé sur le dos, bras le long du corps, mains à plat. Genoux pliés, pieds légèrement décollés du sol.', 'Donner de l’élan avec les jambes, ou laisser le bas du dos se creuser en redescendant.'],
  rowSac:       ['Debout, pieds écartés comme le bassin, genoux pliés. Penchez le buste en avant, dos plat. Le sac tenu à deux mains par les bretelles, bras tendus sous les épaules.', 'Arrondir le dos ou se redresser à chaque répétition.'],
  curlBouteilles: ['Debout, pieds écartés comme le bassin. Une bouteille dans chaque main, bras tendus le long du corps, paumes vers l’avant.', 'Balancer le buste ou avancer les coudes.'],
  elevBouteilles: ['Debout, pieds écartés comme le bassin, genoux souples. Une bouteille dans chaque main le long des cuisses.', 'Monter plus haut que les épaules ou donner de l’élan avec le corps.'],
};
/* ================= Photos ================= */
// Deux photos par exercice dans img/ex : <id>-0.jpg (départ), <id>-1.jpg (arrivée). Source : img/ex/SOURCE.md.
const photoSrc = (id, n) => `img/ex/${id}-${n}.jpg`;
function photosHtml(id, small = false) {
  const name = EX[id]?.name || PHASE_PHOTO_NAME[id] || '';
  const caps = ONE_PHOTO.has(id) ? [null, 'La position'] : ['Départ', 'Arrivée'];
  return `<div class="ex-photos${small ? ' small' : ''}${ONE_PHOTO.has(id) ? ' one' : ''}">${caps.map((cap, n) => cap && `
    <figure><img src="${photoSrc(id, n)}" alt="${esc(`${name} : position ${n ? 'd’arrivée' : 'de départ'}`)}" loading="lazy" decoding="async"
      onerror="this.closest('.ex-photos').hidden=true"><figcaption>${cap}</figcaption></figure>`).filter(Boolean).join('')}</div>`;
}
// Exercices dont seule la 2e photo est juste (sur la 1re, la personne se met encore en place).
const ONE_PHOTO = new Set(['planche']);
// Parties d'un bloc chronométré qui ont leur photo (gainage).
const PHASE_PHOTO_NAME = { planche: 'Planche', gainageCote: 'Gainage sur le côté', mountain: 'Mountain climbers' };
const phasePhoto = (name) => (/^Planche/.test(name) ? 'planche' : /^Gainage côté/.test(name) ? 'gainageCote' : /^Mountain/.test(name) ? 'mountain' : null);
// Photos de la séance chargées dès le départ : la salle a souvent un mauvais réseau (le service worker les garde).
function preloadPhotos(def) {
  const ids = new Set(def.items.flatMap((it) => (it.type === 'force' ? [it.ex] : it.phases.map((p) => phasePhoto(p[0])).filter(Boolean))));
  ids.forEach((id) => [0, 1].forEach((n) => { const im = new Image(); im.src = photoSrc(id, n); }));
}

const videoUrl = (id) => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(`${EX[id].name} exercice musculation bonne position`);
function guideHtml(id, noWhat) {
  const ex = EX[id], [start, avoid] = GUIDE[id] || [];
  return `${ex.what && !noWhat ? `<p>${esc(ex.what)}</p>` : ''}
    ${start ? `<h4>1. Se placer</h4><p>${esc(start)}</p>` : ''}
    <h4>${start ? '2. ' : ''}Le mouvement</h4><p>${esc(ex.tip)}</p>
    ${avoid ? `<h4 class="avoid">À éviter</h4><p>${esc(avoid)}</p>` : ''}
    ${ex.loadHelp && !ex.bw ? `<h4>La charge</h4><p>${esc(`La charge indiquée (« ${ex.load} ») est ${ex.loadHelp}`)}</p>` : ''}
    <p class="muted">Soufflez pendant l’effort (en poussant ou en tirant), inspirez en revenant. Matériel : ${esc(ex.equip)}.</p>
    <a class="video-link" href="${videoUrl(id)}" target="_blank" rel="noopener noreferrer">Voir des démonstrations en vidéo</a>
    <p class="muted small">Ouvre une recherche YouTube. Pour apprendre le geste, commencez léger.</p>`;
}

/* ================= Poids de départ ================= */
// Charge de départ prudente pour 10–12 répétitions, en part du poids de corps (homme débutant), d'après les repères
// habituels des coachs ; [part du poids de corps, haut/bas du corps, cran]. Haltères : poids d'UN haltère.
const START = {
  presse: [0.7, 'bas', 5], pecMachine: [0.35, 'haut', 5], tirageVert: [0.45, 'haut', 5], legCurl: [0.3, 'bas', 5],
  elevLat: [0.05, 'haut', 1], goblet: [0.15, 'bas', 2], rowPoulie: [0.45, 'haut', 5], epaulesMach: [0.25, 'haut', 5],
  legExt: [0.35, 'bas', 5], curl: [0.09, 'haut', 1], triceps: [0.2, 'haut', 2.5], rdl: [0.15, 'bas', 2],
  rowHaltere: [0.18, 'haut', 2], fentes: [0.08, 'bas', 2], squat: [0.75, 'bas', 5], bench: [0.6, 'haut', 2.5],
  rowBarre: [0.5, 'haut', 2.5], epaulesHalt: [0.14, 'haut', 2], facePull: [0.2, 'haut', 2.5], deadlift: [0.9, 'bas', 5],
  inclineHalt: [0.14, 'haut', 2], bulgare: [0.1, 'bas', 2], hipThrust: [0.5, 'bas', 5], militaire: [0.35, 'haut', 2.5],
  crunchPoulie: [0.3, 'haut', 2.5], pullover: [0.25, 'haut', 2.5], mollets: [0.6, 'bas', 5], pecDeck: [0.3, 'haut', 5],
  ecartePoulie: [0.1, 'haut', 2.5], oiseau: [0.05, 'haut', 1], shrugs: [0.2, 'haut', 2], curlMarteau: [0.1, 'haut', 1],
  extNuque: [0.12, 'haut', 2], curlBarre: [0.25, 'haut', 2.5],
};

// Sans profil, l'appli propose quand même une charge, prudente (repère moyen), que l'on ajuste avec − et +.
function startKg(it) {
  const p = coach.profile, st = START[it.ex];
  if (!st) return null;
  const [ratio, zone, step] = st;
  // Poids pris en compte plafonné : le surpoids n'est pas du muscle.
  let kg = Math.min(p?.bw || (p?.sex === 'f' ? 60 : 72), p?.sex === 'f' ? 75 : 90) * ratio;
  if (p?.sex === 'f') kg *= zone === 'haut' ? 0.55 : 0.75;
  else if (!p?.sex) kg *= zone === 'haut' ? 0.75 : 0.85; // homme ou femme inconnu : entre les deux, côté léger
  if (coach.level === 'intermediaire') kg *= 1.15; // départ prudent : l'appli fait monter ensuite
  if (p?.age >= 65) kg *= 0.75; else if (p?.age >= 50) kg *= 0.85;
  if (it.reps[0] >= 12) kg *= 0.85;
  return Math.max(step, Math.round(kg / step) * step);
}

const kgStep = (exId) => START[exId]?.[2] ?? (EX[exId].inc >= 5 ? 5 : EX[exId].inc || 1);

/* ================= Chrono des séries ================= */
// Une série est chronométrée comme le repos : environ 3 s par répétition (1 s pour monter, 2 s pour redescendre),
// 2 s pour les abdos rapides, plus le temps de démarrer ; les deux côtés pour un exercice « par côté ».
// À la fin du temps, la série est notée toute seule et le repos démarre.
const FAST = new Set(['crunch', 'russianTwist', 'releveGenoux', 'mollets', 'shrugs']);
function setSec(it) {
  const ex = EX[it.ex], tempo = FAST.has(it.ex) ? 2 : 3;
  const s = it.reps[1] * tempo * (ex.side ? 2 : 1) + (ex.side ? 10 : 5);
  return clamp(Math.round(s / 5) * 5, 20, 120);
}
const PREP_SEC = 60; // pour s'installer sur la machine avant la 1re série (quand aucun repos ne la précède)
// Barres lourdes : séries de montée en charge avant la 1re série comptée.
const RAMP = new Set(['squat', 'bench', 'deadlift', 'militaire', 'rowBarre', 'hipThrust']);
// Abdos et gainage : gardés dans toutes les séances, repos courts.
const CORE = new Set(['crunch', 'releveGenoux', 'releveJambes', 'deadBug', 'roue', 'russianTwist', 'crunchPoulie']);
// Exercices au sol, sans réglage : moins de temps pour s'y mettre.
const FLOOR = new Set([...CORE, 'pontFessier', 'pompes', ...Object.keys(EX).filter((id) => EX[id].home)]);
// Exercices faits sur un tapis, souvent dans une autre salle : regroupés en fin de séance (demande du propriétaire, 09/12/2026).
const MAT = new Set(['crunch', 'deadBug', 'roue', 'russianTwist', 'pontFessier', 'pompes']);
const onMat = (it) => (it.type === 'force' ? MAT.has(it.ex) : it.machine === 'Tapis de sol');
// Tout ce qui se fait sur tapis passe en dernier, dans le même ordre, étirements à la toute fin : un seul aller-retour.
function groupMat(items) {
  const mat = items.filter(onMat);
  if (!mat.length) return items;
  return [...items.filter((it) => !onMat(it)), ...mat.filter((it) => !it.stretch), ...mat.filter((it) => it.stretch)];
}
// Répétitions comptées quand on ne touche pas le nombre : le milieu de l'objectif, ou selon le ressenti.
const autoReps = (it, feel) => (feel === 'easy' ? it.reps[1] : feel === 'hard' ? it.reps[0] : Math.round((it.reps[0] + it.reps[1]) / 2));

/* ================= Blocs chronométrés (cardio, gainage) ================= */
// Phases : [nom, secondes, type, consigne]. Types : warm (échauffement), hard (fort), easy (facile), steady (soutenu), cool (retour au calme).
// Un cran plus foncées que celles du minuteur : le texte blanc reste lisible de loin.
const KIND_COLOR = { warm: '#b45309', hard: '#c81e1e', easy: '#15803d', steady: '#1d4ed8', cool: '#6d28d9' };
const COACH_COLOR = '#0ea5e9';

const repeat = (n, ...phases) => Array.from({ length: n }, () => phases).flat();
const timed = (name, machine, phases, extra = {}) => ({ type: 'timed', name, machine, phases, ...extra });
const warmup = (machine, min, hint) => timed(`Échauffement · ${machine}`, machine, [['Échauffement', min * 60, 'warm', hint]], { warm: true });
const plank = (n, sec) => timed('Gainage · planche', 'Tapis de sol', [
  ...repeat(n - 1, ['Planche', sec, 'hard', 'Sur les avant-bras, corps bien droit, fessiers et abdos serrés.'], ['Repos', 30, 'easy', 'Respirez.']),
  ['Planche', sec, 'hard', 'Sur les avant-bras, corps bien droit, fessiers et abdos serrés.'],
]);

const ROW_EASY = 'Ramez souple, 18 à 20 coups de rame par minute (affichés sur l’écran du rameur).';
const ROW_HARD = 'Poussez fort avec les jambes, 26 à 28 coups de rame par minute.';
const BIKE_EASY = 'Résistance basse (niveau 4 à 6 environ selon le vélo, boutons + et −). Pédalez tranquillement, 80 à 90 tours par minute : vous pouvez parler.';
const BIKE_HARD = 'Montez d’environ 5 niveaux (bouton +) et pédalez vite : vous ne pouvez plus parler.';
const ELLIP = 'Résistance moyenne, vous pouvez encore parler.';

/* ================= Programmes ================= */
// Exercice de force : { ex, sets, reps: [min, max], rest (s) }.
const f = (ex, sets, min, max, rest) => ({ type: 'force', ex, sets, reps: [min, max], rest });

const PROGRAMS = {
  debutant: {
    name: 'Débutant', desc: 'Pour vous si vous débutez ou reprenez après une longue pause : machines guidées et mouvements simples, environ 1 h. Passez en Intermédiaire après 2 à 3 mois réguliers, quand les mouvements sont maîtrisés.',
    sessions: [
      { id: 'A', name: 'Corps entier A', items: [
        warmup('Vélo', 6, BIKE_EASY),
        f('presse', 3, 10, 12, 90), f('pecMachine', 3, 10, 12, 90), f('tirageVert', 3, 10, 12, 90),
        f('legCurl', 3, 12, 15, 60), f('elevLat', 3, 12, 15, 60), f('curl', 3, 10, 12, 60),
        f('deadBug', 3, 8, 10, 45), plank(3, 30),
        timed('Cardio · rameur fractionné', 'Rameur', [['Facile', 120, 'warm', ROW_EASY],
          ...repeat(3, ['Soutenu', 60, 'hard', ROW_HARD], ['Facile', 60, 'easy', ROW_EASY]), ['Retour au calme', 120, 'cool', ROW_EASY]]),
      ] },
      { id: 'B', name: 'Corps entier B', items: [
        warmup('Rameur', 5, ROW_EASY),
        f('goblet', 3, 10, 12, 90), f('pecDeck', 3, 10, 12, 75), f('rowPoulie', 3, 10, 12, 90), f('epaulesMach', 3, 10, 12, 75),
        f('legCurl', 3, 12, 15, 60), f('triceps', 3, 10, 12, 60), f('releveGenoux', 3, 10, 12, 45), plank(3, 30),
        timed('Cardio · tapis, marche inclinée', 'Tapis de course', [['Marche', 120, 'warm', '5 km/h, inclinaison 2 %.'],
          ...repeat(3, ['Côte', 60, 'hard', '6 km/h, inclinaison 8 à 10 %, sans tenir les barres.'], ['Plat', 60, 'easy', '5 km/h, inclinaison 2 %.']),
          ['Retour au calme', 120, 'cool', '4,5 km/h, à plat.']]),
      ] },
      { id: 'C', name: 'Corps entier C', items: [
        warmup('Elliptique', 6, ELLIP),
        f('rdl', 3, 10, 12, 90), f('pompes', 3, 8, 12, 90), f('rowHaltere', 3, 10, 12, 60),
        f('fentes', 3, 8, 10, 90), f('elevLat', 3, 12, 15, 60), f('crunch', 3, 12, 15, 45), plank(3, 30),
        timed('Cardio · vélo fractionné', 'Vélo', [['Facile', 120, 'warm', BIKE_EASY],
          ...repeat(5, ['Rapide', 30, 'hard', BIKE_HARD], ['Facile', 60, 'easy', BIKE_EASY]), ['Retour au calme', 120, 'cool', BIKE_EASY]]),
      ] },
    ],
  },
  intermediaire: {
    name: 'Intermédiaire', desc: 'Pour vous si vous vous entraînez régulièrement depuis plusieurs mois et maîtrisez le squat et le développé couché : barres et haltères, charges plus lourdes, environ 1 h 30.',
    sessions: [
      { id: 'A', name: 'Corps entier A', items: [
        warmup('Rameur', 6, 'Démarrez souple puis accélérez un peu chaque minute.'),
        f('squat', 4, 6, 8, 150), f('bench', 4, 6, 8, 150), f('rowBarre', 3, 8, 10, 120),
        f('epaulesHalt', 3, 8, 10, 90), f('legCurl', 3, 10, 12, 75), f('facePull', 3, 12, 15, 60), f('crunchPoulie', 3, 12, 15, 60), plank(3, 45),
        timed('Cardio · rameur fractionné', 'Rameur', [['Facile', 120, 'warm', ROW_EASY],
          ...repeat(8, ['Fort', 40, 'hard', ROW_HARD], ['Facile', 80, 'easy', ROW_EASY]), ['Retour au calme', 120, 'cool', ROW_EASY]]),
      ] },
      { id: 'B', name: 'Corps entier B', items: [
        warmup('Vélo', 6, BIKE_EASY),
        f('deadlift', 4, 5, 6, 180), f('inclineHalt', 3, 8, 10, 120), f('tractions', 4, 6, 10, 120),
        f('bulgare', 3, 8, 10, 90), f('dips', 3, 8, 12, 90), f('elevLat', 3, 12, 15, 45), f('releveJambes', 3, 8, 12, 60), f('russianTwist', 3, 16, 20, 45),
        // Vélo plutôt que course après le soulevé de terre : le bas du dos a déjà beaucoup travaillé.
        timed('Cardio · vélo, sprints', 'Vélo', [['Facile', 180, 'warm', BIKE_EASY],
          ...repeat(10, ['Sprint', 30, 'hard', BIKE_HARD], ['Facile', 60, 'easy', BIKE_EASY]),
          ['Retour au calme', 120, 'cool', BIKE_EASY]]),
      ] },
      { id: 'C', name: 'Corps entier C', items: [
        warmup('Elliptique', 6, ELLIP),
        f('presse', 4, 10, 12, 120), f('militaire', 4, 6, 8, 150), f('rowHaltere', 3, 8, 10, 90),
        f('hipThrust', 3, 8, 12, 120), f('ecartePoulie', 3, 12, 15, 60), f('triceps', 3, 10, 12, 60),
        f('roue', 3, 8, 12, 60), plank(3, 45),
        timed('Cardio · vélo au seuil', 'Vélo', [['Facile', 180, 'warm', BIKE_EASY],
          ...repeat(3, ['Soutenu', 240, 'steady', 'Résistance moyenne (niveau 7 à 9 environ selon le vélo) : vous ne pouvez dire que quelques mots.'], ['Facile', 120, 'easy', BIKE_EASY]),
          ['Retour au calme', 120, 'cool', BIKE_EASY]]),
      ] },
    ],
  },
};

// Séances ciblées sur une partie du corps (en plus du corps entier ou un autre jour), une version par niveau.
const coreCircuit = (rounds, sec) => timed('Circuit gainage', 'Tapis de sol', repeat(rounds,
  ['Planche', sec, 'hard', 'Sur les avant-bras, corps bien droit, fessiers et abdos serrés.'], ['Repos', 15, 'easy', 'Respirez.'],
  ['Gainage côté gauche', Math.round(sec * 2 / 3), 'hard', 'Sur l’avant-bras gauche, bassin haut, corps aligné.'], ['Repos', 10, 'easy', 'Changez de côté.'],
  ['Gainage côté droit', Math.round(sec * 2 / 3), 'hard', 'Sur l’avant-bras droit, bassin haut, corps aligné.'], ['Repos', 10, 'easy', 'Préparez-vous.'],
  ['Mountain climbers', 30, 'hard', 'En appui sur les mains, ramenez les genoux vers la poitrine l’un après l’autre, vite.'], ['Récupération', 40, 'easy', 'Respirez, buvez un peu.']).slice(0, -1));

const TARGETS = [
  { id: 'abdos', name: 'Abdos et gainage', desc: 'Ventre, taille, bas du dos', levels: {
    debutant: [warmup('Vélo', 5, BIKE_EASY), f('crunch', 3, 12, 15, 45), f('releveGenoux', 3, 10, 12, 45), f('deadBug', 3, 8, 10, 45), coreCircuit(3, 30)],
    intermediaire: [warmup('Rameur', 5, ROW_EASY), f('crunchPoulie', 3, 12, 15, 60), f('releveJambes', 3, 10, 12, 60), f('roue', 3, 8, 12, 60), f('russianTwist', 3, 16, 20, 45), coreCircuit(3, 45)],
  } },
  { id: 'dos', name: 'Dos', desc: 'Largeur, épaisseur et bas du dos', levels: {
    debutant: [warmup('Rameur', 5, ROW_EASY), f('tirageVert', 3, 10, 12, 90), f('rowPoulie', 3, 10, 12, 90), f('rowHaltere', 3, 10, 12, 60), f('pullover', 3, 12, 15, 60), f('lombaires', 3, 12, 15, 60)],
    intermediaire: [warmup('Rameur', 6, ROW_EASY), f('tractions', 4, 6, 10, 120), f('rowBarre', 4, 8, 10, 120), f('rowHaltere', 3, 8, 10, 90), f('pullover', 3, 10, 12, 75), f('facePull', 3, 12, 15, 60), f('lombaires', 3, 12, 15, 60)],
  } },
  { id: 'jambes', name: 'Jambes et fessiers', desc: 'Cuisses, fessiers, mollets', levels: {
    debutant: [warmup('Vélo', 6, BIKE_EASY), f('presse', 3, 10, 12, 90), f('goblet', 3, 10, 12, 90), f('legCurl', 3, 12, 15, 60), f('legExt', 3, 12, 15, 60), f('pontFessier', 3, 12, 15, 60), f('mollets', 3, 12, 15, 45)],
    intermediaire: [warmup('Vélo', 6, BIKE_EASY), f('squat', 4, 6, 8, 150), f('rdl', 3, 8, 10, 120), f('bulgare', 3, 8, 10, 90), f('hipThrust', 3, 8, 12, 90), f('legCurl', 3, 10, 12, 60), f('mollets', 4, 10, 15, 45)],
  } },
  { id: 'pecs', name: 'Pectoraux', desc: 'Poitrine et triceps', levels: {
    debutant: [warmup('Elliptique', 5, ELLIP), f('pecMachine', 3, 10, 12, 90), f('inclineHalt', 3, 10, 12, 90), f('pecDeck', 3, 12, 15, 60), f('pompes', 3, 8, 12, 60), f('triceps', 3, 10, 12, 60)],
    intermediaire: [warmup('Rameur', 5, ROW_EASY), f('bench', 4, 6, 8, 150), f('inclineHalt', 3, 8, 10, 120), f('ecartePoulie', 3, 12, 15, 60), f('dips', 3, 8, 12, 90), f('pompes', 3, 12, 20, 60)],
  } },
  { id: 'epaules', name: 'Épaules', desc: 'Avant, côté et arrière des épaules', levels: {
    debutant: [warmup('Elliptique', 5, ELLIP), f('epaulesMach', 3, 10, 12, 90), f('elevLat', 3, 12, 15, 60), f('oiseau', 3, 12, 15, 60), f('facePull', 3, 12, 15, 60), f('shrugs', 3, 12, 15, 60)],
    intermediaire: [warmup('Rameur', 5, ROW_EASY), f('militaire', 4, 6, 8, 150), f('epaulesHalt', 3, 8, 10, 90), f('elevLat', 4, 12, 15, 45), f('oiseau', 3, 12, 15, 60), f('facePull', 3, 15, 20, 60)],
  } },
  { id: 'bras', name: 'Bras', desc: 'Biceps et triceps', levels: {
    debutant: [warmup('Vélo', 5, BIKE_EASY), f('curl', 3, 10, 12, 60), f('triceps', 3, 10, 12, 60), f('curlMarteau', 3, 10, 12, 60), f('extNuque', 3, 10, 12, 60)],
    intermediaire: [warmup('Vélo', 5, BIKE_EASY), f('curlBarre', 4, 8, 10, 75), f('dips', 3, 8, 12, 90), f('curlMarteau', 3, 10, 12, 60), f('extNuque', 3, 10, 12, 60), f('triceps', 3, 12, 15, 45)],
  } },
];

// Cardio seul, pour les jours sans musculation (tous niveaux : réglez la vitesse et la résistance selon la consigne).
const CARDIO = [
  { id: 'k-tapis', name: 'Tapis · marche en côte', items: [timed('Tapis · marche en côte', 'Tapis de course', [
    ['Échauffement', 300, 'warm', '5 km/h, inclinaison 1 %.'],
    ['Côte 8 %', 300, 'steady', '5,5 km/h, inclinaison 8 %, sans tenir les barres.'],
    ['Côte 10 %', 300, 'hard', '5,5 km/h, inclinaison 10 %.'],
    ['Côte 12 %', 300, 'hard', '5,5 km/h, inclinaison 12 %. Raccourcissez le pas.'],
    ['Côte 8 %', 300, 'steady', '5,5 km/h, inclinaison 8 %.'],
    ['Retour au calme', 300, 'cool', '4,5 km/h, à plat.']])] },
  { id: 'k-rameur', name: 'Rameur · fractionné court', items: [timed('Rameur · fractionné court', 'Rameur', [
    ['Échauffement', 240, 'warm', ROW_EASY], ...repeat(8, ['Fort', 30, 'hard', ROW_HARD], ['Facile', 60, 'easy', ROW_EASY]),
    ['Retour au calme', 240, 'cool', ROW_EASY]])] },
  { id: 'k-velo', name: 'Vélo · pyramide', items: [timed('Vélo · pyramide', 'Vélo', [
    ['Échauffement', 300, 'warm', BIKE_EASY],
    ['Fort 1 min', 60, 'hard', BIKE_HARD], ['Facile', 60, 'easy', BIKE_EASY],
    ['Fort 2 min', 120, 'hard', 'Un peu moins dur que le sprint : tenez les 2 minutes.'], ['Facile', 60, 'easy', BIKE_EASY],
    ['Fort 3 min', 180, 'steady', 'Allure que vous tenez 3 minutes, pas plus.'], ['Facile', 90, 'easy', BIKE_EASY],
    ['Fort 2 min', 120, 'hard', BIKE_HARD], ['Facile', 60, 'easy', BIKE_EASY],
    ['Fort 1 min', 60, 'hard', 'Tout ce qui reste !'], ['Retour au calme', 240, 'cool', BIKE_EASY]])] },
  { id: 'k-ellip', name: 'Elliptique · endurance', items: [timed('Elliptique · endurance', 'Elliptique', [
    ['Échauffement', 300, 'warm', 'Résistance faible.'],
    ['Endurance', 1200, 'steady', ELLIP + ' Gardez la même allure jusqu’au bout.'],
    ['Retour au calme', 300, 'cool', 'Résistance faible.']])] },
  { id: 'k-mix', name: 'Trois machines · 30 min', items: [
    timed('Vélo', 'Vélo', [['Vélo progressif', 600, 'steady', 'Montez la résistance d’un cran toutes les 2 minutes.']]),
    timed('Rameur', 'Rameur', [...repeat(5, ['Fort', 60, 'hard', ROW_HARD], ['Facile', 60, 'easy', ROW_EASY])]),
    timed('Tapis de course', 'Tapis de course', [['Côte', 480, 'steady', '5,5 km/h, inclinaison 10 %.'], ['Retour au calme', 120, 'cool', '4,5 km/h, à plat.']]),
  ] },
];

/* ================= État ================= */

// Nombres relus de la mémoire de l'appareil : jamais autre chose qu'un nombre raisonnable.
const num = (v, min, max) => clamp(Number(v) || 0, min, max);

const coach = { level: 'debutant', next: { debutant: 0, intermediaire: 0 }, log: {}, profile: {}, ...store.get('coach', {}) };
if (!PROGRAMS[coach.level]) coach.level = 'debutant'; // mémoire abîmée : on repart en débutant
coach.profile = { bw: num(coach.profile?.bw, 0, 300) || null, sex: coach.profile?.sex === 'f' ? 'f' : coach.profile?.sex === 'h' ? 'h' : null, age: num(coach.profile?.age, 0, 110) || null };

const cleanSets = (sets) => (Array.isArray(sets) ? sets : []).map((x) => ({ kg: num(x?.kg, 0, 1000), reps: num(x?.reps, 0, 99) }));

const saveCoach = () => store.set('coach', coach);
let cr = null; // séance de coaching en cours

const fkg = (kg) => `${String(Math.round(kg * 10) / 10).replace('.', ',')} kg`;
const repsText = (it) => (it.reps[0] === it.reps[1] ? `${it.reps[0]}` : `${it.reps[0]} à ${it.reps[1]}`);
const blockSec = (it) => it.phases.reduce((a, p) => a + p[1], 0);
const shortDate = (t) => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });

function findSessionDef(id) {
  if (/^p-\d+$/.test(id)) return typeof planSessionDef === 'function' ? planSessionDef(id) : null; // Mon programme (plan.js)
  for (const [lvl, p] of Object.entries(PROGRAMS)) {
    const s = p.sessions.find((x) => `${lvl}-${x.id}` === id);
    if (s) return { ...s, items: groupMat(s.items), key: id, title: `${s.name} · ${p.name}` };
  }
  const t = /^c-(\w+)-(debutant|intermediaire)$/.exec(id);
  const tg = t && TARGETS.find((x) => x.id === t[1]);
  if (tg) return { id, name: tg.name, items: groupMat(tg.levels[t[2]]), key: id, title: `${tg.name} · ${PROGRAMS[t[2]].name}`, target: true, level: t[2] };
  const k = CARDIO.find((x) => x.id === id);
  return k && { ...k, key: id, title: k.name, cardio: true };
}

// Repos : court entre deux séries du même exercice, plus long avant un nouvel exercice (changer de machine,
// régler la charge, regarder la photo). it.rest est le repos de référence du programme.
// Séries lourdes (8 répétitions ou moins) : le repos de référence entier, 2 min au moins (le dos et les articulations en ont besoin).
const heavy = (it) => it.reps[1] <= 8 && !EX[it.ex].bw;
const setRest = (it) => (heavy(it) ? Math.max(120, it.rest) : Math.max(CORE.has(it.ex) ? 30 : 45, Math.round((it.rest * 0.7) / 15) * 15));
const exRest = (it) => (FLOOR.has(it.ex) ? 90 : clamp(it.rest + 60, 120, 210));
// Repos après l'étape i : entre deux séries, ou avant l'exercice suivant.
function restAfter(i) {
  const st = cr.steps[i], nx = cr.steps[i + 1];
  return nx.item === st.item ? setRest(cr.def.items[st.item]) : exRest(cr.def.items[nx.item]);
}

// Durée estimée : le chrono de chaque série + les repos entre séries + le repos pour passer à l'exercice.
function estimate(def) {
  return def.items.reduce((a, it) => a + (it.type === 'timed' ? blockSec(it) + 30 : it.sets * setSec(it) + (it.sets - 1) * setRest(it) + exRest(it)), 0);
}

/* ================= Progression des charges ================= */

function lastOf(exId) { return coach.log[exId]?.at(-1) || null; }

function baseAdvice(it) {
  const ex = EX[it.ex], [min, max] = it.reps;
  let last = lastOf(it.ex);
  if (last && !ex.bw && !Math.max(...last.sets.map((s) => s.kg))) last = null; // charge jamais notée : on repart du conseil de départ
  if (!last) {
    const kg = ex.bw ? 0 : startKg(it);
    return ex.bw
      ? { kg: 0, text: 'Première fois : au poids du corps.' }
      : kg
        ? { kg, start: true, text: `Première fois : faites d’abord 8 répétitions très légères pour essayer, puis réglez la charge. Trop lourd ? Baissez avec −. Trop léger ? Montez avec +.${coach.profile.bw ? '' : ' Charge de départ moyenne : indiquez votre poids dans « Mon profil » pour l’adapter.'}` }
        : { kg: null, text: 'Première fois : choisissez une charge avec laquelle les 2 dernières répétitions sont dures mais propres.' };
  }
  const kg = Math.max(...last.sets.map((s) => s.kg));
  const top = last.sets.filter((s) => s.kg === kg);
  const allTop = last.sets.length >= it.sets && top.length === last.sets.length && last.sets.every((s) => s.reps >= max);
  const failed = last.sets.filter((s) => s.reps < min).length >= 2;
  if (allTop) {
    if (ex.bw && !ex.inc) return { kg: 0, up: true, text: `Toutes vos séries ont atteint ${max} : descendez plus lentement (3 secondes) ou passez à une version plus dure.` };
    return { kg: kg + ex.inc, up: true, text: `Toutes vos séries ont atteint ${max} répétitions : passez à ${fkg(kg + ex.inc)}${kgUnit(ex)}.` };
  }
  if (failed && kg > 0) return { kg: Math.max(0, kg - ex.inc), text: `Plusieurs séries sous ${min} répétitions : redescendez à ${fkg(Math.max(0, kg - ex.inc))}${kgUnit(ex)} et reconstruisez.` };
  return { kg, text: `Charge conseillée : ${ex.bw && !kg ? 'le poids du corps' : fkg(kg) + kgUnit(ex)}, comme la dernière fois. Visez ${max} répétitions à chaque série.` };
}

// Semaine d'apprentissage ou semaine légère de « Mon programme » (it.kgK) : charge conseillée allégée.
function advice(it) {
  const a = baseAdvice(it), ex = EX[it.ex];
  if (it.kgK && a.kg && !ex.bw) {
    const step = kgStep(it.ex), kg = Math.max(step, Math.round((a.kg * it.kgK) / step) * step);
    if (kg < a.kg) return { ...a, kg, up: false, text: `${it.kgWhy === 'learn' ? 'Semaine d’apprentissage' : it.kgWhy === 'hard' ? 'Après votre point « trop dur »' : 'Semaine plus douce'} : charge allégée à ${fkg(kg)}${kgUnit(ex)}. Soignez le geste.` };
  }
  return a;
}

function lastText(exId) {
  const last = lastOf(exId);
  if (!last) return '';
  const kgs = [...new Set(last.sets.map((s) => s.kg))];
  const load = kgs.length === 1 ? (kgs[0] ? `à ${fkg(kgs[0])}` : 'au poids du corps') : '';
  const reps = last.sets.map((s) => (kgs.length === 1 ? s.reps : `${s.reps} × ${fkg(s.kg)}`)).join(' · ');
  return `Dernière fois (${shortDate(last.date)}) : ${reps} ${load}`.trim();
}

/* ================= Écran Coaching ================= */

// Bloc « séance du jour » en haut de l'accueil : un appui ouvre directement la prochaine séance.
function renderCoachCard() {
  const card = $('#coach-today');
  const fill = (sub, title, meta, key) => {
    $('#coach-card-sub').textContent = sub;
    $('#coach-card-title').textContent = title;
    $('#coach-card-meta').textContent = meta;
    $('#coach-card-go').textContent = key ? 'Ouvrir' : 'Voir';
    if (key) { card.dataset.coachOpen = key; delete card.dataset.action; } else { delete card.dataset.coachOpen; card.dataset.action = 'coach'; }
  };
  const meta = (def) => {
    const n = def.items.filter((it) => it.type === 'force').length;
    return `${def.cardio || !n ? 'Cardio' : plural(n, 'exercice')} · environ ${fmtTotal(Math.round(estimate(def) / 300) * 300)}`;
  };
  if (coach.plan) {
    const p = coach.plan, over = p.done >= p.weeks * p.days;
    if (over) return fill('Coaching salle · mon programme', 'Programme terminé', 'Refaites le bilan pour la suite', null);
    const def = findSessionDef(`p-${p.done}`);
    return fill(`Coaching${p.place === 'maison' ? ' maison' : ' salle'} · semaine ${Math.floor(p.done / p.days) + 1} sur ${p.weeks}`, def.name, meta(def), def.key);
  }
  const def = findSessionDef(`${coach.level}-${PROGRAMS[coach.level].sessions[coach.next[coach.level] % 3].id}`);
  fill(`Coaching salle · ${PROGRAMS[coach.level].name.toLowerCase()}`, def.name, meta(def), def.key);
}

// Les trois volets de l'écran Coaching.
let coachTab = 'plan';
function showCoachTab(t = coachTab) {
  coachTab = t;
  document.querySelectorAll('#coach [data-pane]').forEach((p) => { p.hidden = p.dataset.pane !== t; });
  document.querySelectorAll('#coach-tabs button').forEach((b) => {
    b.classList.toggle('on', b.dataset.t === t);
    b.setAttribute('aria-pressed', b.dataset.t === t);
  });
}

function openCoach() {
  const lvl = coach.level, prog = PROGRAMS[lvl], nextIdx = coach.next[lvl] % 3;
  document.documentElement.style.setProperty('--accent', COACH_COLOR);
  $('#coach-seg-debutant').classList.toggle('on', lvl === 'debutant');
  $('#coach-seg-intermediaire').classList.toggle('on', lvl === 'intermediaire');
  $('#coach-level-desc').textContent = prog.desc;

  // Un programme personnalisé en cours : c'est lui qui donne la séance « à faire », pas la suite A, B, C.
  const inPlan = !!coach.plan && coach.plan.done < coach.plan.weeks * coach.plan.days;
  $('#coach-sessions-title').textContent = inPlan ? 'Corps entier · en dehors de mon programme' : 'Corps entier · 3 séances par semaine';
  $('#coach-sessions').innerHTML = prog.sessions.map((s, i) => {
    i = inPlan ? -1 : i;
    const def = findSessionDef(`${lvl}-${s.id}`);
    const n = s.items.filter((it) => it.type === 'force').length;
    return `
    <button class="item coach-item${i === nextIdx ? ' next' : ''}" data-coach-open="${def.key}">
      <span class="coach-letter">${s.id}</span>
      <span class="item-main">
        <span class="item-title">${s.name}${i === nextIdx ? ' <em>· à faire</em>' : ''}</span>
        <span class="item-sub">${n} exercices + cardio · ≈ ${fmtTotal(Math.round(estimate(def) / 300) * 300)}</span>
      </span>
      <span class="chev">›</span>
    </button>`;
  }).join('');

  $('#coach-target').innerHTML = TARGETS.map((tg) => {
    const def = findSessionDef(`c-${tg.id}-${lvl}`);
    const n = def.items.filter((it) => it.type === 'force').length;
    return `
    <button class="item" data-coach-open="${def.key}">
      <span class="item-main">
        <span class="item-title">${tg.name}</span>
        <span class="item-sub">${tg.desc} · ${n} exercices · ≈ ${fmtTotal(Math.round(estimate(def) / 300) * 300)}</span>
      </span>
      <span class="chev">›</span>
    </button>`;
  }).join('');

  $('#coach-cardio').innerHTML = CARDIO.map((k) => `
    <button class="item" data-coach-open="${k.id}">
      <span class="item-main">
        <span class="item-title">${k.name}</span>
        <span class="item-sub">${[...new Set(k.items.map((it) => it.machine))].join(', ')} · ${fmtTotal(k.items.reduce((a, it) => a + blockSec(it), 0))}</span>
      </span>
      <span class="chev">›</span>
    </button>`).join('');

  const done = Object.entries(coach.log).filter(([id]) => EX[id]).sort((a, b) => b[1].at(-1).date - a[1].at(-1).date);
  $('#coach-loads').innerHTML = done.length
    ? done.map(([id, hist]) => {
      const ex = EX[id], last = hist.at(-1), first = hist[0];
      const kg = Math.max(...last.sets.map((s) => s.kg)), kg0 = Math.max(...first.sets.map((s) => s.kg));
      const best = Math.max(...last.sets.filter((s) => s.kg === kg).map((s) => s.reps));
      const diff = kg - kg0;
      return `<div class="field"><span class="field-label">${ex.name}<small>${hist.length} séance${hist.length > 1 ? 's' : ''} · dernière le ${shortDate(last.date)}${diff > 0 ? ` · +${fkg(diff)} depuis le ${shortDate(first.date)}` : ''}</small></span>
        <b>${kg ? fkg(kg) : 'Corps'} × ${best}</b></div>`;
    }).join('')
    : '<div class="field"><span class="field-label"><small>Vos charges apparaîtront ici après votre première séance.</small></span></div>';
  renderProfile();
  if (typeof renderPlan === 'function') renderPlan();
  showCoachTab();
  show('coach');
}

function renderProfile() {
  const p = coach.profile;
  $('#pf-bw').value = p.bw || '';
  $('#pf-age').value = p.age || '';
  document.querySelectorAll('[data-sex]').forEach((b) => b.classList.toggle('on', b.dataset.sex === p.sex));
  $('#pf-note').textContent = p.bw
    ? 'Les séances proposent un poids de départ pour chaque exercice que vous n’avez jamais fait.'
    : 'Indiquez au moins votre poids pour que l’appli propose un poids de départ sur chaque machine.';
}

function openCoachDetail(key) {
  const def = findSessionDef(key);
  if (!def) return;
  coachViewing = key;
  $('#coach-detail-title').textContent = def.cardio ? 'Cardio' : def.name;
  const sub = def.plan ? def.sub : def.cardio ? def.name : def.target ? PROGRAMS[def.level].name : PROGRAMS[key.split('-')[0]].name;
  let html = `<p class="muted desc">${esc(sub)} · environ ${fmtTotal(Math.round(estimate(def) / 300) * 300)}</p>`;
  if (def.plan && coach.plan) html += placeHtml(coach.plan, false); // À la salle / À la maison (plan.js)
  if (def.note) html += `<p class="note plan-note">${esc(def.note)}</p>`;
  if (def.swaps?.length) html += `<p class="note plan-note">Adapté à vos douleurs : ${esc(def.swaps.join(' · '))}.</p>`;
  html += '<div class="list">';
  def.items.forEach((it, i) => {
    if (it.type === 'force') {
      const ex = EX[it.ex], a = advice(it);
      html += `<div class="item coach-ex">
        <span class="coach-num">${i + 1}</span>
        <span class="item-main">
          <span class="item-title">${ex.name}</span>
          ${photosHtml(it.ex, true)}
          <span class="item-sub what">${esc(ex.what || '')}</span>
          <span class="item-sub">${it.sets} séries × ${repsText(it)} rép.${ex.side ? ' par côté' : ''} · repos ${fmtDur(setRest(it))} entre les séries · ${ex.equip}</span>
          ${a.kg ? `<span class="item-sub kg-advice${a.up ? ' up' : ''}">${a.up ? '↑ ' : ''}Charge conseillée : ${fkg(a.kg)}${kgUnit(ex)}</span>`
            : lastOf(it.ex) ? `<span class="item-sub">${esc(lastText(it.ex))}</span>` : ''}
          <details class="ex-guide"><summary>Comment le faire</summary>${guideHtml(it.ex, true)}</details>
        </span></div>`;
    } else {
      html += `<div class="item coach-ex">
        <span class="coach-num t">${i + 1}</span>
        <span class="item-main">
          <span class="item-title">${esc(it.name)}</span>
          <span class="item-sub">${fmtTotal(blockSec(it))} · ${phaseSummary(it)}</span>
        </span></div>`;
    }
  });
  html += '</div>';
  $('#coach-detail-body').innerHTML = html;
  show('coach-detail');
}
let coachViewing = null;

function phaseSummary(it) {
  const hard = it.phases.filter((p) => p[2] === 'hard' || p[2] === 'steady');
  if (it.warm || !hard.length) return it.phases[0][3] || it.machine;
  const easy = it.phases.find((p) => p[2] === 'easy');
  const same = hard.every((p) => p[1] === hard[0][1]);
  // Cardio sur place (maison) : les mouvements changent à chaque effort, on ne nomme pas le premier.
  const effort = it.machine === 'Sur place' ? 'd’effort' : hard[0][0].toLowerCase();
  return same && hard.length > 1 && easy
    ? `${hard.length} × (${fmtDur(hard[0][1])} ${effort} / ${fmtDur(easy[1])} ${easy[0].toLowerCase()})`
    : hard.length > 1 ? `${hard.length} efforts` : 'en continu';
}

/* ================= Séance guidée ================= */
// Étapes : une par série de force, une par bloc chronométré (l'ordre peut changer avec « Plus tard »).
// Vues : set (série à faire), rest (repos), ready (avant un bloc), timer (bloc chronométré).

function defaultSteps(def) {
  const steps = [];
  def.items.forEach((it, i) => {
    if (it.type === 'force') for (let s = 1; s <= it.sets; s++) steps.push({ item: i, set: s });
    else steps.push({ item: i });
  });
  return steps;
}

function startCoach(key, fresh = true) {
  const def = findSessionDef(key);
  if (!def) return;
  if (fresh) initAudio();
  const now = clock();
  cr = {
    key, def, steps: defaultSteps(def), i: 0, view: null, start: now,
    pausedAt: null, pausedTotal: 0,
    t0: now, dur: 0, phase: 0, blockStart: now, cues: new Set(),
    done: def.items.map((it) => (it.type === 'force' ? [] : 0)), // séries faites, ou secondes chronométrées
    input: { kg: 0, reps: null }, track: false, timer: setInterval(coachTick, 100),
  };
  document.documentElement.style.setProperty('--accent', COACH_COLOR);
  $('#coach-run-title').textContent = def.title;
  showMute($('#coach-mute'));
  $('#coach-sheet').hidden = true;
  requestWakeLock();
  preloadPhotos(def);
  show('coach-run');
  if (fresh) enterStep(0, false);
}

// Séance en cours gardée sur l'appareil à chaque changement d'écran : si le téléphone recharge la page, on la reprend
// au même endroit (repos ou bloc chronométré compris).
const RUN_KEY = 'coachRun';
const itemSig = (it) => it.ex || it.name;

function saveRun() {
  if (!cr) return;
  const data = {
    key: cr.key, order: cr.steps.map((s) => [s.item, s.set || 0]), step: cr.view === 'rest' ? cr.i + 1 : cr.i,
    done: cr.done, input: cr.input, start: cr.start, pausedTotal: cr.pausedTotal, saved: Date.now(),
    sig: cr.def.items.map(itemSig).join('|'), // l'ordre des exercices, pour reprendre juste si une mise à jour l'a changé
  };
  if (cr.view === 'rest') data.rest = { at: cr.t0, dur: cr.dur };
  if (cr.view === 'timer') data.block = { start: cr.blockStart };
  store.set(RUN_KEY, data);
}

function restoreRun() {
  const r = store.get(RUN_KEY, null);
  if (!r) return;
  const def = findSessionDef(r.key);
  if (!def || Date.now() - r.saved > 4 * 3600e3) return localStorage.removeItem(RUN_KEY);
  // Une mise à jour a changé l'ordre des exercices : on replace les séries notées sur les bons exercices.
  const names = def.items.map(itemSig), old = typeof r.sig === 'string' ? r.sig.split('|') : null;
  if (old && old.join('|') !== names.join('|')) {
    const m = old.map((n) => names.indexOf(n));
    if (old.length !== names.length || m.includes(-1) || new Set(m).size !== m.length) return localStorage.removeItem(RUN_KEY);
    r.order = Array.isArray(r.order) ? r.order.map(([item, set]) => [m[item], set]) : r.order;
    r.done = names.map((_, j) => r.done?.[m.indexOf(j)]);
  }
  startCoach(r.key, false);
  // L'ordre des étapes n'est repris que s'il contient exactement les mêmes étapes.
  const ref = defaultSteps(def).map((s) => `${s.item}-${s.set || 0}`).sort().join();
  if (Array.isArray(r.order) && r.order.map((p) => `${p?.[0]}-${p?.[1]}`).sort().join() === ref) {
    cr.steps = r.order.map(([item, set]) => (set ? { item, set } : { item }));
  }
  const done = cr.def.items.map((it, i) => (it.type === 'force' ? cleanSets(r.done?.[i]) : num(r.done?.[i], 0, 36000)));
  Object.assign(cr, {
    done, input: { kg: num(r.input?.kg, 0, 1000), reps: null },
    start: num(r.start, 0, Date.now()) || Date.now(), pausedTotal: num(r.pausedTotal, 0, 864e5),
  });
  const step = Math.floor(num(r.step, 0, cr.steps.length));
  // Appli fermée plus de 15 min après la fin prévue du repos ou du bloc en cours : ce temps-là ne compte pas
  // comme du temps d'entraînement (un long cardio fait appli fermée, lui, compte).
  const saved = num(r.saved, 0, Date.now()), stepIt = cr.def.items[cr.steps[step]?.item];
  const endAt = Math.max(saved, r.rest ? num(r.rest.at, 0, Date.now()) + num(r.rest.dur, 0, 3600) * 1000
    : r.block && stepIt?.type === 'timed' ? num(r.block.start, 0, Date.now()) + blockSec(stepIt) * 1000 : saved);
  const idle = Date.now() - endAt;
  if (idle > 15 * 60e3) cr.pausedTotal += idle;
  if (step >= cr.steps.length) return finishCoach(true);
  const now = Date.now();
  if (r.rest && step > 0 && num(r.rest.at, 0, now) + num(r.rest.dur, 0, 3600) * 1000 > now) {
    cr.i = step - 1;
    setView('rest');
    cr.t0 = num(r.rest.at, 0, now); cr.dur = num(r.rest.dur, 5, 3600);
    chainTrack();
    return;
  }
  cr.i = step;
  const it = crItem();
  if (it.type === 'timed' && r.block) {
    const since = now - num(r.block.start, 0, now);
    if (since < blockSec(it) * 1000) { setView('timer', num(r.block.start, 0, now)); coachTick(); return; }
    // Bloc terminé pendant que la page était fermée : on le compte et on passe à la suite.
    cr.done[cr.steps[step].item] += blockSec(it);
    if (step + 1 >= cr.steps.length) return finishCoach(true);
    return enterStep(step + 1, false);
  }
  enterStep(step, false);
}

// Pause quittée autrement que par « Reprendre » (Passer, Plus tard…) : son temps est compté comme pause.
function dropPause() {
  if (cr.pausedAt) cr.pausedTotal += clock() - cr.pausedAt;
  cr.pausedAt = null;
}
const crItem = () => cr.def.items[cr.steps[cr.i].item];
// Chrono de série en marche : s'installer (prep) ou série (go). Pas en « wait » (on attend « C'est parti ») ni « fix ».
const setTimed = () => cr.sp === 'prep' || cr.sp === 'go';
// 1re série d'un exercice jamais fait, d'une barre lourde (montée en charge) ou en semaine d'apprentissage :
// le chrono ne part pas tout seul, on prend le temps de régler la machine et de lire « Bien se placer ».
function manualStart(i) {
  const st = cr.steps[i], it = cr.def.items[st.item];
  return it.type === 'force' && st.set === 1 && !cr.done[st.item].length && (!lastOf(it.ex) || RAMP.has(it.ex) || !!cr.def.learn);
}
const exCount = () => cr.def.items.length;

// fromRest : la série suit un repos (on est déjà prêt, son chrono part tout de suite) ; sinon 30 s pour s'installer.
function enterStep(i, announce = true, fromRest = false, at) {
  cr.i = i;
  const st = cr.steps[i], it = crItem();
  if (it.type === 'force') {
    const ex = EX[it.ex];
    if (cr.preset) cr.preset = false; // charge déjà préparée pendant le repos
    else {
      const prev = cr.done[st.item].at(-1);
      cr.input = { kg: prev ? prev.kg : advice(it).kg ?? 0, reps: null };
    }
    cr.input.reps = null;
    const manual = manualStart(i);
    if (announce) speak(manual ? `${ex.name}. Touchez C’est parti quand vous êtes prêt` : fromRest ? (st.set > 1 ? `Série ${st.set}, c’est parti` : `${ex.name}, c’est parti`) : `${ex.name}. Installez-vous`);
    setView('set', at, manual ? 'wait' : fromRest ? 'go' : 'prep');
  } else {
    setView('ready');
    if (announce) speak(it.name.replace('·', ','));
  }
}

// Peut-on reporter l'exercice de l'étape « from » ? Seulement s'il reste un autre exercice de force après lui.
function deferTarget(from = cr.i) {
  const item = cr.steps[from].item;
  let j = from;
  while (j < cr.steps.length && cr.steps[j].item === item) j++;
  const others = cr.steps.slice(j);
  let k = others.length;
  // Un exercice reporté passe avant la fin de séance : avant le cardio et le tapis (un exercice sur tapis : juste avant les étirements).
  const mat = onMat(cr.def.items[item]);
  const atEnd = (it) => (mat ? !!it.stretch : it.type === 'timed' || onMat(it));
  while (k > 0 && atEnd(cr.def.items[others[k - 1].item])) k--;
  return { j, others, k };
}

// Série : sp = 'prep' (s'installer), 'go' (série chronométrée) ou 'fix' (corriger la série notée, sans chrono).
function setView(v, at, sp = 'go') {
  stopTrack();
  cr.view = v;
  const it = crItem(), st = cr.steps[cr.i];
  const el = $('#coach-run');
  el.dataset.view = v;
  el.classList.remove('paused');
  dropPause();
  $('#coach-progress').textContent = `Étape ${cr.i + 1} sur ${cr.steps.length}`;
  $('#coach-bar').style.width = `${(cr.i / cr.steps.length) * 100}%`;

  if (v === 'set') {
    const ex = EX[it.ex], a = advice(it), last = lastText(it.ex);
    const first = !cr.done[st.item].length;
    el.style.setProperty('--phase', '#161a22');
    $('#cs-set').textContent = `Série ${st.set} / ${it.sets}`;
    $('#cs-name').textContent = ex.name;
    $('#cs-photos').innerHTML = photosHtml(it.ex);
    $('#cs-what').textContent = ex.what || '';
    $('#cs-what').hidden = !first; // expliqué à la 1re série, ensuite dans « Bien se placer et le geste »
    $('#cs-guide').innerHTML = guideHtml(it.ex);
    $('#cs-target').textContent = `Objectif : ${repsText(it)} répétitions${ex.side ? ' par côté' : ''}${it.ex === 'pompes' ? ' (sur les genoux si besoin)' : ''}`;
    $('#cs-last').textContent = last;
    $('#cs-last').hidden = !last || !first;
    $('#cs-advice').textContent = first ? a.text + (RAMP.has(it.ex) && a.kg ? ` Avant la 1re série : 2 séries légères non comptées (${fkg(Math.round(a.kg / 2 / 2.5) * 2.5)} × 8, puis ${fkg(Math.round((a.kg * 0.75) / 2.5) * 2.5)} × 4).` : '') : '';
    $('#cs-advice').hidden = !first;
    $('#cs-advice').classList.toggle('up', !!a.up);
    $('#cs-kg-label').innerHTML = ex.bw ? 'Poids ajouté <small>0 = sans poids</small>' : `Charge conseillée${ex.load ? ` <small>${ex.load}</small>` : ''}`;
    showKg(cr.input.kg);
    $('#cs-kg').placeholder = ex.bw ? '0' : '—';
    $('#cs-kg-box').classList.remove('missing');
    $('#cs-missing').hidden = true;
    renderReps(it);
    $('#ca-later').hidden = deferTarget().k === 0 || sp === 'fix';
    $('#ca-later small').textContent = cr.def.home ? '' : 'machine occupée';
    $('#ca-skip-set').hidden = sp === 'fix';
    $('#ca-skip-set').textContent = 'Passer cet exercice';
    $('#cs-tipbox').open = first && !lastOf(it.ex) && !!cr.def.learn; // 1re fois en apprentissage : la fiche est ouverte
    window.scrollTo(0, 0);
    startSetClock(sp, at);
  } else if (v === 'rest') {
    cr.t0 = at ?? clock(); cr.dur = restAfter(cr.i); cr.cues.clear();
    const nx = cr.steps[cr.i + 1], nIt = cr.def.items[nx.item];
    el.style.setProperty('--phase', KIND_COLOR.easy);
    const same = nx.item === st.item;
    el.dataset.same = same ? '1' : '';
    // Avant un nouvel exercice : son nom, sa machine et ses photos, pour le retrouver dans la salle.
    const nEx = nIt.type === 'force' ? EX[nIt.ex] : null;
    $('#ct-label').textContent = 'Repos';
    $('#ct-hint').innerHTML = nEx && !same ? `<span class="ct-up">Exercice suivant</span><span class="ct-up-name">${esc(nEx.name)}</span>`
      + `<span class="ct-up-equip">Matériel : ${esc(nEx.equip)}</span>` : '';
    $('#ct-photo').innerHTML = nEx && !same ? photosHtml(nIt.ex, true) : '';
    $('#ca-next-ex').hidden = !same;
    $('#ca-later-rest').hidden = same || !nEx || deferTarget(cr.i + 1).k === 0;
    $('#ct-feel-msg').textContent = 'Dure mais propre ? C’est normal, surtout en fin de séance.';
    window.scrollTo(0, 0);
    $('#ca-next-ex').textContent = 'Exercice suivant';
    if (!same && nIt.type === 'force') {
      const prev = cr.done[nx.item].at(-1);
      cr.input = { kg: prev ? prev.kg : advice(nIt).kg ?? 0, reps: null };
    }
    cr.preset = true; // la charge préparée pendant le repos (ressenti compris) est gardée pour la série suivante
    cr.feel = null;
    // Ressenti : ajuste la charge de la série suivante du même exercice, et le nombre de répétitions s'il n'a pas été touché.
    $('#ct-feel').hidden = !((same && !EX[it.ex].bw) || cr.autoReps);
    $('#ct-feel').querySelectorAll('button').forEach((b) => b.classList.remove('on'));
    fixText();
    $('#ca-skip').textContent = 'Passer le repos';
    restNext();
    // Avant un nouvel exercice, « Ensuite » est remplacé par la charge à préparer, sous le nom (visible sans défiler).
    // « machine occupée » n'a pas de sens avant un exercice au sol : « place occupée ».
    if (nEx) $('#ca-later-rest small').textContent = cr.def.home ? '' : MAT.has(nIt.ex) ? 'place occupée' : 'machine occupée';
    if (nEx && !same) $('#ct-hint').insertAdjacentHTML('beforeend', `<span class="ct-up-load">${nEx.home ? '' : `À préparer : ${nEx.bw ? (cr.input.kg ? `${fkg(cr.input.kg)} ajoutés` : 'poids du corps') : cr.input.kg ? fkg(cr.input.kg) + kgUnit(nEx) : 'charge à choisir'} · `}${nIt.sets} séries de ${repsText(nIt)}${nEx.side ? ' par côté' : ''}</span>`);
    chainTrack();
  } else if (v === 'ready') {
    el.style.setProperty('--phase', KIND_COLOR[it.phases[0][2]]);
    $('#cr-name').textContent = it.name;
    // Le nom du bloc contient souvent déjà la machine (« Échauffement · Vélo ») : on ne la répète pas.
    $('#cr-machine').textContent = it.name.includes(it.machine) ? fmtTotal(blockSec(it)) : `${it.machine} · ${fmtTotal(blockSec(it))}`;
    $('#cr-phases').innerHTML = it.phases.length > 1 ? esc(phaseSummary(it)) + [['easy', 'warm'], ['hard', 'steady']].map((kinds) => it.phases.find((p) => kinds.includes(p[2]) && p[3])).filter(Boolean).map((p) => `<br><b>${esc(p[0])}</b> : ${esc(p[3])}`).join('') : esc(it.phases[0][3] || '');
    const ph = it.phases.map((p) => phasePhoto(p[0])).find(Boolean);
    $('#cr-photo').innerHTML = ph ? photosHtml(ph) : '';
    document.title = `${it.name} · Sport Timer`;
  } else if (v === 'timer') {
    cr.blockStart = at ?? clock();
    $('#ca-next-ex').hidden = true;
    $('#ca-later-rest').hidden = true;
    window.scrollTo(0, 0);
    enterPhase(0, cr.blockStart, at == null);
    blockTrack();
  }
  saveRun();
  drawCoach();
}

// Chrono de la série (ou du temps pour s'installer).
function startSetClock(sp, at) {
  const it = crItem();
  cr.sp = sp;
  cr.t0 = at ?? clock(); cr.cues.clear();
  cr.dur = sp === 'prep' ? PREP_SEC : sp === 'go' ? setSec(it) : 0;
  if (sp === 'wait') dropPause();
  const el = $('#coach-run');
  el.dataset.sp = sp;
  $('#cs-clock-hint').textContent = sp === 'prep'
    ? 'La série démarre toute seule à la fin du temps.'
    : `Au bout du temps, la série est notée et le repos démarre. Fini avant ? Touchez « Série faite ».`;
  $('#cs-done-btn').textContent = sp === 'prep' || sp === 'wait' ? 'C’est parti' : sp === 'fix' ? 'Enregistrer la correction' : 'Série faite';
  $('#cs-reps-label').innerHTML = sp === 'fix' ? 'Répétitions faites'
    : `Répétitions faites <small>facultatif : sans réponse, l’appli compte ${autoReps(it)}</small>`;
  if (setTimed()) chainTrack();
}

// La série démarre (fin du temps d'installation ou « C’est parti »).
function goSet(at, announce = true) {
  if (announce) { if (!cr.track) beep(1175, 0.5); buzz([250]); speak('C’est parti'); }
  startSetClock('go', at);
  saveRun();
  drawCoach();
}

// « Série 2 notée : 25 kg × 11 » pendant le repos, avec « Corriger ».
function fixText() {
  // Après un bloc chronométré (cardio), pas de série notée : cr.done de ce bloc est un nombre de secondes.
  const st = cr.steps[cr.i], it = crItem(), lastSet = it.type === 'force' ? cr.done[st.item].at(-1) : null;
  $('#ct-fix-text').textContent = lastSet ? `Série ${st.set} notée : ${setText(lastSet, EX[it.ex])}${cr.autoReps ? ' (répétitions estimées)' : ''}` : '';
  $('#ct-fix').hidden = !lastSet;
}

const setText = (s, ex) => `${s.kg ? fkg(s.kg) : ex.bw ? 'poids du corps' : '0 kg'} × ${s.reps}`;
const showKg = (kg) => { $('#cs-kg').value = kg ? String(kg).replace('.', ',') : ''; };

// Répétitions : une grille de gros chiffres autour de l'objectif, rien n'est choisi d'avance.
function renderReps(it) {
  const [min, max] = it.reps;
  let a = Math.max(1, min - 5);
  const b = Math.max(a + 9, max + 3);
  a = b - 9 < 1 ? 1 : Math.max(1, b - 9);
  let html = '';
  for (let n = a; n <= b; n++) {
    const inRange = n >= min && n <= max;
    html += `<button class="rep${inRange ? ' target' : ''}${cr.input.reps === n ? ' on' : ''}" data-action="coach-reps" data-n="${n}">${n}</button>`;
  }
  $('#cs-reps-grid').innerHTML = html;
}

function enterPhase(p, at = clock(), announce = true) {
  const it = crItem(), ph = it.phases[p];
  cr.phase = p; cr.t0 = at; cr.dur = ph[1]; cr.cues.clear();
  $('#coach-run').style.setProperty('--phase', KIND_COLOR[ph[2]]);
  $('#ct-label').textContent = ph[0];
  $('#ct-hint').textContent = ph[3] || '';
  const photo = phasePhoto(ph[0]);
  $('#ct-photo').innerHTML = photo ? photosHtml(photo, true) : '';
  const n = it.phases[p + 1];
  $('#ct-next').textContent = n ? `Ensuite : ${n[0]} · ${fmt(n[1])}` : it.phases.length > 1 ? 'Dernière partie' : '';
  $('#ca-skip').textContent = n ? 'Partie suivante' : 'Terminer ce bloc';
  if (announce) {
    const hard = ph[2] === 'hard' || ph[2] === 'steady';
    if (!cr.track) beep(hard ? 1175 : 660, 0.5);
    buzz(hard ? [250] : [120, 80, 120]);
    speak(ph[0]);
  }
}

const crElapsed = (now = clock()) => ((cr.pausedAt ?? now) - cr.t0) / 1000;

function coachTick() {
  if (!cr || cr.pausedAt) return;
  const now = clock();
  // Rattrape tout ce qui s'est passé si l'appli a été quittée (série, repos, série…), sans annoncer le passé.
  for (let n = 0; n < 200 && cr && !cr.pausedAt; n++) if (!tickDue(now)) break;
  if (!cr || cr.pausedAt) return;
  if (cr.view === 'rest' || cr.view === 'timer' || (cr.view === 'set' && setTimed())) countdownCues(crElapsed(now));
  drawCoach();
}

// Fin du temps en cours ? On passe à la suite, à l'heure exacte où elle a commencé.
function tickDue(now) {
  const timed = cr.view === 'rest' || cr.view === 'timer' || (cr.view === 'set' && setTimed());
  if (!timed || crElapsed(now) < cr.dur) return false;
  const at = cr.t0 + cr.dur * 1000, live = now - at < 1500;
  if (cr.view === 'rest') endRest(live, at);
  else if (cr.view === 'set') { if (cr.sp === 'prep') goSet(at, live); else setDone(true, at, live); }
  else {
    const it = crItem();
    cr.done[cr.steps[cr.i].item] += cr.dur;
    if (cr.phase + 1 >= it.phases.length) endBlock(live);
    else enterPhase(cr.phase + 1, at, live);
  }
  return true;
}

function countdownCues(el) {
  const left = Math.ceil(cr.dur - el), said = Math.ceil(cr.dur - el - speechLead);
  const once = (k, fn) => { if (!cr.cues.has(k)) { cr.cues.add(k); fn(); } };
  if (cr.dur >= 10 && left <= 3 && left >= 1) once('c' + left, () => { if (!cr.track) beep(880, 0.12); buzz(40); });
  if (cr.dur >= 10 && said <= 3 && said >= 1) once('v' + said, () => speak(String(said)));
  if (cr.dur >= 30 && said === 10 && cr.view !== 'set') once('10', () => speak('10 secondes'));
  if (cr.dur >= 180 && said === 60) once('60', () => speak('Plus qu’une minute'));
  if (cr.view === 'timer' && cr.dur >= 120 && el >= cr.dur / 2) once('half', () => speak('Mi-parcours'));
}

function drawCoach() {
  if (!cr) return;
  $('#coach-run').classList.toggle('paused', !!cr.pausedAt);
  if (cr.view === 'set') {
    if (cr.sp === 'fix') return;
    if (cr.sp === 'wait') {
      $('#cs-time').textContent = fmt(setSec(crItem()));
      $('#cs-fill').style.width = '100%';
      $('#cs-clock-label').textContent = 'Prêt ?';
      $('#cs-clock-hint').textContent = (cr.def.home ? 'Installez-vous' : 'Réglez la machine et la charge') + ', regardez « Bien se placer », puis touchez « C’est parti » : le chrono de la série démarre à ce moment-là.';
      document.title = `${$('#cs-name').textContent} · Sport Timer`;
      return;
    }
    const el = Math.min(crElapsed(), cr.dur), text = fmt(Math.ceil(cr.dur - el));
    $('#cs-time').textContent = text;
    $('#cs-fill').style.width = (1 - clamp(el / cr.dur, 0, 1)) * 100 + '%';
    $('#cs-clock-label').textContent = cr.pausedAt ? 'En pause' : cr.sp === 'prep' ? 'Installez-vous' : 'Série en cours';
    $('#cs-pause-text').textContent = cr.pausedAt ? 'Reprendre' : 'Pause';
    $('#cs-pause').setAttribute('aria-label', cr.pausedAt ? 'Reprendre la série' : 'Mettre la série en pause');
    $('#cs-clock-hint').textContent = cr.pausedAt ? 'Touchez « Reprendre » pour continuer.' : cr.sp === 'prep' ? 'La série démarre toute seule à la fin du temps.' : 'Au bout du temps, la série est notée et le repos démarre. Fini avant ? Touchez « Série faite ».';
    document.title = `${text} · ${$('#cs-clock-label').textContent}`;
    return;
  }
  if (cr.view !== 'rest' && cr.view !== 'timer') return;
  const el = Math.min(crElapsed(), cr.dur);
  const text = fmt(Math.ceil(cr.dur - el));
  setClock($('#ct-time'), text);
  $('#ct-fill').style.width = (1 - clamp(el / cr.dur, 0, 1)) * 100 + '%';
  $('#ct-paused').hidden = !cr.pausedAt;
  document.title = `${text} · ${$('#ct-label').textContent}`;
  const it = crItem();
  if (cr.view === 'timer' && it.phases.length > 1) {
    const done = it.phases.slice(0, cr.phase).reduce((a, p) => a + p[1], 0) + el, total = blockSec(it);
    $('#ct-total').textContent = `Reste ${fmt(Math.ceil(total - done))} sur ce bloc`;
  } else $('#ct-total').textContent = '';
}

/* ---------- Son de fond (réglage « Garder ma musique » décoché) ---------- */
// Comme le minuteur : les bips du repos ou du bloc sont mis dans une piste audio qui continue appli quittée.
// Avec « Garder ma musique », pas de piste (elle couperait la musique) : bips en direct, appli à l'écran.

function stopTrack() {
  if (!cr?.track) return;
  trackEl.pause();
  if (trackEl.src) URL.revokeObjectURL(trackEl.src);
  trackEl.removeAttribute('src');
  cr.track = false;
}

function playTrack(segs, offset, fanfare = true) {
  if (settings.mix || !settings.sound) return;
  try {
    const before = segs.reduce((a, s) => (a.push(a.at(-1) + s.dur), a), [0]);
    const total = before.pop();
    const t = buildTrack(segs, before, total, fanfare);
    trackEl.src = t.url;
    trackEl.muted = muted;
    trackEl.currentTime = Math.max(0, offset);
    trackEl.play().catch(() => {});
    cr.track = true;
    cr.trackStart = clock() - offset * 1000;
  } catch { cr.track = false; }
}

// Ce qui s'enchaîne sans toucher l'écran (installation, série, repos, série…) jusqu'au prochain bloc ou à la fin :
// une seule piste, pour que les bips continuent téléphone en poche.
function chainSegs() {
  if (cr.view === 'set' && !setTimed()) return { segs: [], end: false };
  const segs = [{ kind: cr.view === 'set' && cr.sp === 'go' ? 'work' : 'rest', dur: cr.dur }];
  const itemAt = (i) => cr.def.items[cr.steps[i].item];
  let i = cr.i, view = cr.view, sp = cr.sp, end = false;
  for (let n = 0; n < 80; n++) {
    if (view === 'set' && sp === 'prep') { sp = 'go'; segs.push({ kind: 'work', dur: setSec(itemAt(i)) }); continue; }
    if (view === 'set') {
      const nx = cr.steps[i + 1];
      if (!nx) { end = true; break; }
      if (itemAt(i + 1).type !== 'force') break;
      view = 'rest'; segs.push({ kind: 'rest', dur: restAfter(i) }); continue;
    }
    if (view === 'rest') { if (manualStart(i + 1)) break; i++; view = 'set'; sp = 'go'; segs.push({ kind: 'work', dur: setSec(itemAt(i)) }); continue; }
    break;
  }
  return { segs, end };
}

function chainTrack() {
  stopTrack();
  const { segs, end } = chainSegs();
  if (segs.length) playTrack(segs, crElapsed(), end);
}

function blockTrack() {
  stopTrack();
  const it = crItem();
  playTrack(it.phases.map((p) => ({ kind: p[2] === 'hard' || p[2] === 'steady' ? 'work' : 'rest', dur: p[1] })), (clock() - cr.blockStart) / 1000);
}

// « Ensuite : … » pendant le repos, avec la charge et les répétitions à préparer.
function restNext() {
  const nx = cr.steps[cr.i + 1], nIt = cr.def.items[nx.item];
  if (nIt.type !== 'force') { $('#ct-next').textContent = `Ensuite : ${nIt.name}`; return; }
  const ex = EX[nIt.ex], kg = cr.input.kg;
  $('#ct-next').textContent = `Ensuite : ${ex.name} · série ${nx.set}/${nIt.sets}${kg ? ` · ${fkg(kg)}` : ''} × ${repsText(nIt)}`;
}

// Ressenti de la série qu'on vient de faire : ajuste la charge de la suivante, comme un coach.
function feel(v) {
  const it = crItem(), st = cr.steps[cr.i], step = kgStep(it.ex);
  const last = cr.done[st.item].at(-1);
  if (!last) return;
  const [min, max] = it.reps;
  // Répétitions non notées : le ressenti les fixe (facile = le haut de l'objectif, dure = le bas).
  if (cr.autoReps) { last.reps = autoReps(it, v); fixText(); }
  const nx = cr.steps[cr.i + 1];
  if (nx?.item === st.item && !EX[it.ex].bw) {
    // Un cran à la fois ; deux seulement si les répétitions notées dépassent nettement l'objectif.
    let kg = last.kg;
    if (v === 'easy') kg += !cr.autoReps && last.reps > max ? 2 * step : step;
    if (v === 'hard') kg -= !cr.autoReps && last.reps < min ? 2 * step : step;
    cr.input.kg = Math.max(0, Math.round(kg * 10) / 10);
    $('#ct-feel-msg').textContent = cr.input.kg > last.kg ? `Série suivante un peu plus lourde : ${fkg(cr.input.kg)}.`
      : cr.input.kg < last.kg ? `Série suivante un peu plus légère : ${fkg(cr.input.kg)}.` : 'On garde la même charge.';
  }
  cr.feel = v;
  $('#ct-feel').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.feel === v));
  restNext();
  saveRun();
}

// Série terminée : par « Série faite », ou toute seule à la fin de son chrono (auto).
function setDone(auto = false, at, live = true) {
  const it = crItem(), st = cr.steps[cr.i], ex = EX[it.ex];
  let kg = num(parseFloat(String($('#cs-kg').value).replace(',', '.')), 0, 1000);
  if (!kg && !ex.bw && auto) kg = cr.input.kg || advice(it).kg || 0;
  if (!kg && !ex.bw && !auto) {
    $('#cs-kg-box').classList.add('missing');
    $('#cs-missing').textContent = 'Indiquez la charge utilisée pour que l’appli suive vos progrès.';
    $('#cs-missing').hidden = false;
    buzz([60, 60, 60]);
    return;
  }
  const fixing = cr.sp === 'fix';
  cr.autoReps = !cr.input.reps;
  cr.input.kg = kg;
  cr.done[st.item].push({ kg, reps: cr.input.reps || autoReps(it) });
  if (live) buzz(40);
  // Correction faite pendant le repos : on y retourne, le temps de repos continue.
  if (fixing && cr.fixRest) {
    const r = cr.fixRest;
    cr.fixRest = null;
    setView('rest', r.t0);
    cr.dur = r.dur;
    chainTrack();
    return;
  }
  const nx = cr.steps[cr.i + 1];
  if (!nx) return finishCoach(true);
  // Repos avant toute série ; pas avant un bloc chronométré (l'échauffement du bloc suffit).
  if (cr.def.items[nx.item].type === 'force') {
    if (live) speak('Repos');
    setView('rest', at);
  } else enterStep(cr.i + 1, live);
}

// Corriger la série qu'on vient de noter : on revient dessus avec ses valeurs, sans chrono.
function fixSet() {
  const st = cr.steps[cr.i], last = cr.done[st.item].pop();
  if (!last) return;
  cr.fixRest = { t0: cr.t0, dur: cr.dur };
  cr.preset = false;
  cr.input = { kg: last.kg, reps: cr.autoReps ? null : last.reps };
  setView('set', undefined, 'fix');
}

function endRest(announce = true, at) {
  const nx = cr.i + 1;
  stopTrack();
  if (announce) { beep(1175, 0.5); buzz([250]); }
  enterStep(nx, announce, true, at);
}

function endBlock(announce = true) {
  stopTrack();
  if (cr.i + 1 >= cr.steps.length) return finishCoach(true);
  // Après un cardio ou un gainage (pas l'échauffement) : repos avant l'exercice suivant, avec ses photos et la charge
  // à préparer, le temps de changer de salle (aller au tapis, par exemple).
  if (!crItem().warm && cr.def.items[cr.steps[cr.i + 1].item].type === 'force') {
    if (announce) speak('Repos');
    setView('rest');
    $('#ct-fix').hidden = true;
    $('#ct-feel').hidden = true;
    return;
  }
  enterStep(cr.i + 1, announce);
}

const clockRuns = () => cr && (cr.view === 'rest' || cr.view === 'timer' || (cr.view === 'set' && setTimed()));

function pauseCoach() {
  if (!clockRuns() || cr.pausedAt) return;
  cr.pausedAt = clock();
  if (cr.track) trackEl.pause();
  window.speechSynthesis?.cancel();
  drawCoach();
}

function resumeCoach() {
  if (!cr || !cr.pausedAt) return;
  const d = clock() - cr.pausedAt;
  cr.t0 += d; cr.blockStart += d; cr.pausedTotal += d; cr.pausedAt = null;
  if (cr.view === 'timer') blockTrack(); else if (clockRuns()) chainTrack();
  drawCoach();
  saveRun();
}

// « Plus tard » : l'exercice (ses séries restantes) passe après les autres exercices, avant le cardio de fin.
// Pendant le repos avant un nouvel exercice, c'est cet exercice-là (l'étape suivante) qui est reporté.
function deferExercise() {
  const from = cr.view === 'rest' ? cr.i + 1 : cr.i;
  const { j, others, k } = deferTarget(from);
  if (!k) return;
  const moved = cr.steps.slice(from, j);
  cr.steps = [...cr.steps.slice(0, from), ...others.slice(0, k), ...moved, ...others.slice(k)];
  cr.preset = false;
  speak('Exercice reporté');
  if (cr.view !== 'rest') return enterStep(cr.i);
  if (cr.pausedAt) resumeCoach();
  const fixHidden = $('#ct-fix').hidden, feelHidden = $('#ct-feel').hidden;
  setView('rest', cr.t0);
  $('#ct-fix').hidden = fixHidden; $('#ct-feel').hidden = feelHidden;
}

function skipExercise() {
  cr.preset = false;
  const item = cr.steps[cr.i].item;
  let j = cr.i;
  while (j < cr.steps.length && cr.steps[j].item === item) j++;
  if (cr.view === 'timer') cr.done[item] += Math.min(crElapsed(), cr.dur) + crItem().phases.slice(0, cr.phase).reduce((a, p) => a + p[1], 0);
  stopTrack();
  if (j >= cr.steps.length) return finishCoach(false);
  // On passe au repos avant l'exercice suivant (sa photo, le temps de changer de machine).
  if ((cr.view === 'rest' || cr.view === 'set') && cr.def.items[cr.steps[j].item].type === 'force') {
    cr.i = j - 1;
    dropPause();
    setView('rest');
    $('#ct-fix').hidden = true; // la dernière série notée n'est pas celle d'avant ce repos
    $('#ct-feel').hidden = true;
    return;
  }
  enterStep(j);
}

/* ================= Fin de séance ================= */

function finishCoach(natural) {
  if (!cr) return;
  localStorage.removeItem(RUN_KEY);
  stopTrack();
  clearInterval(cr.timer);
  const end = clock();
  if (cr.pausedAt) { cr.pausedTotal += end - cr.pausedAt; cr.pausedAt = null; }
  releaseWakeLock();
  const exercises = [], cardio = [];
  cr.def.items.forEach((it, i) => {
    const d = cr.done[i];
    if (it.type === 'force' && d.length) exercises.push({ ex: it.ex, name: EX[it.ex].name, sets: d });
    if (it.type === 'timed' && d >= 5) cardio.push({ name: it.name, sec: Math.round(d) });
  });
  const active = Math.round((end - cr.start - cr.pausedTotal) / 1000);
  if (!exercises.length && !cardio.length) { quitCoach(); return; }

  // Journal des charges (30 dernières séances par exercice).
  exercises.forEach((e) => {
    (coach.log[e.ex] ??= []).push({ date: cr.start, sets: e.sets });
    coach.log[e.ex] = coach.log[e.ex].slice(-30);
  });
  const forceItems = cr.def.items.filter((it) => it.type === 'force').length;
  const [lvl, letter] = cr.key.split('-');
  // La suite A → B → C n'avance que si on a fait la séance qui était « à faire ».
  if (PROGRAMS[lvl] && exercises.length >= Math.ceil(forceItems / 2)) {
    const idx = PROGRAMS[lvl].sessions.findIndex((s) => s.id === letter);
    if (idx === coach.next[lvl] % 3) coach.next[lvl] = (idx + 1) % 3;
  }
  const planNext = typeof planAdvance === 'function' ? planAdvance(cr.key, exercises.length >= Math.ceil(forceItems / 2) || (!forceItems && cardio.length > 0)) : null;
  const skipped = cr.def.items.filter((it, i) => it.type === 'force' && !cr.done[i].length).map((it) => EX[it.ex].name);
  saveCoach();

  const totalSets = cr.def.items.reduce((a, it) => a + (it.type === 'force' ? it.sets : 0), 0);
  const setsDone = exercises.reduce((a, e) => a + e.sets.length, 0);
  const cardioSec = cardio.reduce((a, c) => a + c.sec, 0);
  const cardioPlanned = cr.def.items.reduce((a, it) => a + (it.type === 'timed' ? blockSec(it) : 0), 0);
  const progress = Math.min(100, Math.round(((setsDone + cardioSec / 60) / (totalSets + cardioPlanned / 60)) * 100));
  const rec = {
    date: cr.start, end, mode: 'coach', name: cr.def.title, key: cr.key,
    active, wall: Math.round((end - cr.start) / 1000),
    progress, complete: natural || progress >= 95, work: cardioSec || undefined,
    coach: { exercises, cardio, skipped, sets: setsDone, tonnage: Math.round(exercises.reduce((a, e) => a + e.sets.reduce((b, s) => b + s.kg * s.reps * (EX[e.ex].side ? 2 : 1), 0), 0)) },
  };
  sessions.unshift(rec);
  sessions = sessions.slice(0, MAX_SESSIONS);
  saveSessions();

  beep(1046, 0.18, 0); beep(1318, 0.18, 0.2); beep(1568, 0.6, 0.4);
  buzz([200, 100, 200, 100, 400]);
  speak('Séance terminée ! Bravo !');
  const nm = cr.def.title;
  cr = null;
  const nextDef = PROGRAMS[lvl] ? PROGRAMS[lvl].sessions[coach.next[lvl] % 3] : null;
  $('#done-name').textContent = nm + (planNext ? ` · ${planNext}` : nextDef ? ` · prochaine : ${nextDef.name}` : '');
  $('#done [data-action="home"]').textContent = 'Retour au coaching';
  $('#stats').innerHTML = statsHtml(sessionStats(rec));
  $('#done-laps').innerHTML = '';
  $('#done-journal').innerHTML = coachSummaryHtml(rec) + journalHtml(rec);
  $('#done').dataset.coach = '1';
  show('done');
}

function quitCoach() {
  localStorage.removeItem(RUN_KEY);
  stopTrack();
  if (cr) clearInterval(cr.timer);
  cr = null;
  releaseWakeLock();
  window.speechSynthesis?.cancel();
  openCoach();
}

// Détail d'une séance de coaching (fin de séance et calendrier).
function coachSummaryHtml(s) {
  if (!s.coach) return '';
  const rows = s.coach.exercises.map((e) => {
    const kgs = [...new Set(e.sets.map((x) => x.kg))];
    const sets = kgs.length === 1
      ? `${plural(e.sets.length, 'série')} : ${e.sets.map((x) => x.reps).join(', ')} rép.`
      : e.sets.map((x) => `${x.reps} × ${x.kg ? fkg(x.kg) : 'poids du corps'}`).join(' · ');
    return `<div class="field"><span class="field-label">${esc(e.name)}<small>${esc(sets)}</small></span><b>${kgs.length === 1 ? (kgs[0] ? esc(fkg(kgs[0])) : 'Corps') : ''}</b></div>`;
  }).concat(s.coach.cardio.map((c) => `<div class="field"><span class="field-label">${esc(c.name)}</span><b>${esc(fmt(c.sec))}</b></div>`));
  if (Array.isArray(s.coach.skipped) && s.coach.skipped.length) {
    rows.push(`<div class="field"><span class="field-label">Non fait<small>${esc(s.coach.skipped.join(', '))}</small></span></div>`);
  }
  return rows.length ? `<h3>Exercices</h3><div class="card">${rows.join('')}</div>` : '';
}

/* ================= Actions et événements ================= */

Object.assign(actions, {
  coach() { openCoach(); },
  'coach-tab'(el) { showCoachTab(el.dataset.t); window.scrollTo(0, 0); },
  'coach-level'(el) { coach.level = el.dataset.level; saveCoach(); renderCoachCard(); openCoach(); },
  'coach-back'() { openCoach(); },
  'coach-start'() { if (coachViewing) startCoach(coachViewing); },
  'coach-go'() { if (cr?.view === 'ready') setView('timer'); },
  'coach-set-done'() {
    if (cr?.view !== 'set') return;
    if (cr.pausedAt) resumeCoach();
    if (cr.sp === 'prep' || cr.sp === 'wait') goSet(clock()); else setDone();
  },
  'coach-reps'(el) {
    if (cr?.view !== 'set') return;
    cr.input.reps = +el.dataset.n;
    $('#cs-reps-grid').classList.remove('missing');
    $('#cs-reps-grid').querySelectorAll('.rep').forEach((b) => b.classList.toggle('on', b === el));
    if (!$('#cs-kg-box').classList.contains('missing')) $('#cs-missing').hidden = true;
    buzz(20);
  },
  'coach-kg'(el) {
    if (!cr) return;
    const ex = EX[crItem().ex];
    const step = ex.bw ? (ex.inc || 1) : kgStep(crItem().ex);
    const v = parseFloat(String($('#cs-kg').value).replace(',', '.')) || 0;
    const n = num(Math.round((v + step * +el.dataset.step) * 10) / 10, 0, 1000);
    showKg(n);
    cr.input.kg = n;
    $('#cs-kg-box').classList.remove('missing');
  },
  'coach-rest-add'(el) {
    if (!clockRuns() || cr.view === 'timer') return;
    cr.dur = Math.max(5, cr.dur + +el.dataset.d); cr.cues.clear();
    if (cr.track) chainTrack();
    drawCoach(); saveRun();
  },
  'coach-skip'() {
    if (!cr) return;
    if (cr.view === 'rest') { dropPause(); return endRest(); }
    if (cr.view === 'timer') {
      // Passer à la partie suivante du bloc.
      const it = crItem();
      cr.done[cr.steps[cr.i].item] += Math.min(crElapsed(), cr.dur);
      dropPause();
      if (cr.phase + 1 >= it.phases.length) return endBlock();
      enterPhase(cr.phase + 1);
      cr.blockStart = clock() - it.phases.slice(0, cr.phase).reduce((a, p) => a + p[1], 0) * 1000;
      blockTrack();
      saveRun();
    }
  },
  'coach-fix'() { if (cr?.view === 'rest') fixSet(); },
  'coach-later'() { if (cr?.view === 'set' || cr?.view === 'rest') deferExercise(); },
  'coach-skip-ex'(el) {
    if (!cr) return;
    if (!confirmed(el, cr.view === 'ready' ? 'Appuyez encore pour passer' : 'Appuyez encore pour passer')) return;
    el.textContent = cr.view === 'ready' ? 'Passer ce bloc' : cr.view === 'set' ? 'Passer cet exercice' : 'Exercice suivant';
    skipExercise();
  },
  'coach-toggle'() { if (!clockRuns()) return; cr.pausedAt ? resumeCoach() : pauseCoach(); },
  'coach-stop'() { if (!cr) return; cr.stopPaused = !cr.pausedAt; pauseCoach(); $('#coach-quit-btn').textContent = 'Quitter sans enregistrer'; confirmUntil = 0; $('#coach-sheet').hidden = false; },
  'coach-resume'() { $('#coach-sheet').hidden = true; if (cr?.stopPaused) resumeCoach(); },
  'coach-finish'() { $('#coach-sheet').hidden = true; finishCoach(false); },
  'coach-quit'(el) {
    const any = cr && cr.done.some((d) => (Array.isArray(d) ? d.length : d > 0));
    if (any && !confirmed(el, 'Appuyez encore : les séries notées seront perdues')) return;
    $('#coach-sheet').hidden = true; quitCoach();
  },
  'coach-feel'(el) { if (cr?.view === 'rest') feel(el.dataset.feel); },
  'coach-sex'(el) { coach.profile.sex = el.dataset.sex; saveCoach(); renderProfile(); },
  'coach-mute'() {
    muted = !muted;
    showMute($('#coach-mute'));
    if (muted) window.speechSynthesis?.cancel();
  },
});

// « Accueil » depuis la fin d'une séance de coaching ramène au coaching.
const homeAction = actions.home;
actions.home = () => {
  $('#done [data-action="home"]').textContent = 'Accueil';
  if (!$('#done').hidden && $('#done').dataset.coach) { delete $('#done').dataset.coach; return openCoach(); }
  homeAction();
};

document.addEventListener('click', (e) => {
  const o = e.target.closest('[data-coach-open]');
  if (o) openCoachDetail(o.dataset.coachOpen);
});

['pf-bw', 'pf-age'].forEach((idName) => $('#' + idName).addEventListener('input', (e) => {
  const v = parseFloat(String(e.target.value).replace(',', '.'));
  if (idName === 'pf-bw') coach.profile.bw = v >= 30 && v <= 300 ? Math.round(v * 10) / 10 : null;
  else coach.profile.age = v >= 10 && v <= 110 ? Math.round(v) : null;
  saveCoach();
  $('#pf-note').textContent = coach.profile.bw
    ? 'Les séances proposent un poids de départ pour chaque exercice que vous n’avez jamais fait.'
    : 'Indiquez au moins votre poids pour que l’appli propose un poids de départ sur chaque machine.';
}));

$('#cs-kg').addEventListener('input', (e) => {
  $('#cs-kg-box').classList.remove('missing');
  if (!$('#cs-reps-grid').classList.contains('missing')) $('#cs-missing').hidden = true;
  if (cr) cr.input.kg = num(parseFloat(String(e.target.value).replace(',', '.')), 0, 1000);
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible' || !cr) return;
  requestWakeLock();
  coachTick();
  // La piste a pu être interrompue (appel, autre appli audio) : on la recale.
  if (cr?.track && !cr.pausedAt) {
    const want = cr.view === 'timer' ? (clock() - cr.blockStart) / 1000 : crElapsed();
    if (trackEl.paused || Math.abs(trackEl.currentTime - want) > 0.5) { trackEl.currentTime = want; trackEl.play().catch(() => {}); }
  }
});

// renderCoachCard() et restoreRun() sont lancés à la fin de plan.js, une fois « Mon programme » chargé.
