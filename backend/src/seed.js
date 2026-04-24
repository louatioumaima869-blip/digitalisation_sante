const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

const structuresData = [
  { nom: 'HR TLETLI',              type: 'HR',    region: 'TATAOUINE' },
  { nom: 'HR BEJA',                type: 'HR',    region: 'BEJA' },
  { nom: 'HR BENAROUS',            type: 'HR',    region: 'BEN AROUS' },
  { nom: 'HR BENGARDEN',           type: 'HR',    region: 'MEDENINE' },
  { nom: 'HR GABES',               type: 'HR',    region: 'GABES' },
  { nom: 'HR KASSERINE',           type: 'HR',    region: 'KASSERINE' },
  { nom: 'HR KEF',                 type: 'HR',    region: 'KEF' },
  { nom: 'HR MAHRES',              type: 'HR',    region: 'SFAX' },
  { nom: 'HC MAKTHAR',             type: 'HC',    region: 'SILIANA' },
  { nom: 'HC SKHIRA',              type: 'HC',    region: 'SFAX' },
  { nom: 'HC NFIDHA',              type: 'HC',    region: 'SOUSSE' },
  { nom: 'HC SBITLA',              type: 'HC',    region: 'KASSERINE' },
  { nom: 'HC REGUEB',              type: 'HC',    region: 'SIDI BOUZID' },
  { nom: 'HC GAAFOUR',             type: 'HC',    region: 'SILIANA' },
  { nom: 'EPS Fattouma Bourguiba', type: 'EPS',   region: 'MONASTIR' },
  { nom: 'EPS Habib Bourguiba',    type: 'EPS',   region: 'SFAX' },
  { nom: 'EPS Enfants',            type: 'EPS',   region: 'TUNIS' },
  { nom: 'EPS Hedi Chaker',        type: 'EPS',   region: 'SFAX' },
  { nom: 'CNGMO',                  type: 'Autre', region: 'TUNIS' },
  { nom: 'CNMSU',                  type: 'Autre', region: 'TUNIS' },
  { nom: 'GSB Sousse',             type: 'Autre', region: 'SOUSSE' },
];

const servicesData = [
  { structureNom: 'HR TLETLI', nom: 'GYNECO-OBSTETRIQUE',            code: 'GY0100', nombre: 299 },
  { structureNom: 'HR TLETLI', nom: 'CHIRURGIE INFANTILE',           code: 'CH0510', nombre: 6   },
  { structureNom: 'HR TLETLI', nom: 'PEDIATRIE',                     code: 'MD1700', nombre: 239 },
  { structureNom: 'HR BEJA',   nom: 'ORL CHIRURGIE CERVICO FACIALE', code: 'CH1100', nombre: 9   },
  { structureNom: 'HR BEJA',   nom: 'GYNECOLOGIE OBSTETRIQUE',       code: 'GY0100', nombre: 16  },
  { structureNom: 'HR GABES',  nom: 'URGENCES',                      code: 'UR0100', nombre: 150 },
  { structureNom: 'HR GABES',  nom: 'CARDIOLOGIE',                   code: 'MD0300', nombre: 45  },
  { structureNom: 'HR GABES',  nom: 'MEDECINE INTERNE',              code: 'MD0100', nombre: 88  },
  { structureNom: 'EPS Fattouma Bourguiba', nom: 'CARDIOLOGIE',      code: 'MD0300', nombre: 120 },
  { structureNom: 'EPS Fattouma Bourguiba', nom: 'NEUROLOGIE',       code: 'MD0500', nombre: 65  },
];

async function clearDB() {
  await prisma.tache.deleteMany();
  await prisma.mission.deleteMany();
  await prisma.dependanceProjet.deleteMany();
  await prisma.budget.deleteMany();
  await prisma.report.deleteMany();
  await prisma.projet.deleteMany();
  await prisma.programme.deleteMany();
  await prisma.arbitrage.deleteMany();
  await prisma.proposition.deleteMany();
  await prisma.kpi.deleteMany();
  await prisma.planificationPluriannuelle.deleteMany();
  await prisma.axePolitique.deleteMany();
  await prisma.service.deleteMany();
  await prisma.structure.deleteMany();
  await prisma.user.deleteMany();
  console.log('  Base videe');
}

async function main() {
  console.log('Seed en cours...');
  await clearDB();

  const hash = await bcrypt.hash('password123', 10);
  const [admin, decideur, correspondant, chef, coordinateur, cims] = await Promise.all([
    prisma.user.create({ data: { nom: 'Ben Ali',  prenom: 'Ahmed',  email: 'admin@sante.tn',          motDePasse: hash, role: 'ADMINISTRATEUR_CENTRAL' } }),
    prisma.user.create({ data: { nom: 'Trabelsi', prenom: 'Sami',   email: 'decideur@sante.tn',       motDePasse: hash, role: 'DECIDEUR' } }),
    prisma.user.create({ data: { nom: 'Gharbi',   prenom: 'Fatma',  email: 'correspondant@sante.tn',  motDePasse: hash, role: 'CORRESPONDANT_INFORMATIQUE' } }),
    prisma.user.create({ data: { nom: 'Mansouri', prenom: 'Karim',  email: 'chef@sante.tn',           motDePasse: hash, role: 'CHEF_DE_PROJET' } }),
    prisma.user.create({ data: { nom: 'Riahi',    prenom: 'Nadia',  email: 'coordinateur@sante.tn',   motDePasse: hash, role: 'COORDINATEUR_REGIONAL' } }),
    prisma.user.create({ data: { nom: 'Bouzid',   prenom: 'Khaled', email: 'cims@sante.tn',           motDePasse: hash, role: 'RESPONSABLE_CIMS' } }),
  ]);
  console.log('  6 utilisateurs');

  const structures = [];
  for (const s of structuresData) {
    structures.push(await prisma.structure.create({ data: s }));
  }
  const structByNom = {};
  structures.forEach(s => { structByNom[s.nom] = s; });
  console.log('  ' + structures.length + ' structures');

  for (const svc of servicesData) {
    const st = structByNom[svc.structureNom];
    if (st) await prisma.service.create({ data: { nom: svc.nom, code: svc.code, structureId: st.id, nombre: svc.nombre } });
  }
  console.log('  ' + servicesData.length + ' services');

  const [axeZP, axeTM, axeMed] = await Promise.all([
    prisma.axePolitique.create({ data: { nom: 'Zero Papier',         description: 'Dematerialisation totale des dossiers medicaux dans toutes les structures sanitaires', priorite: 1 } }),
    prisma.axePolitique.create({ data: { nom: 'Telemedecine',        description: 'Deploiement de la telemedecine et teleradiologie dans les structures regionales', priorite: 2 } }),
    prisma.axePolitique.create({ data: { nom: 'Gestion Medicament',  description: 'Systeme national integre de gestion des stocks de medicaments', priorite: 3 } }),
  ]);

  await prisma.planificationPluriannuelle.createMany({ data: [
    { axeId: axeZP.id,  dureeAnnees: 3, niveauFinal: 100, annee1: 20, annee2: 60,  annee3: 100 },
    { axeId: axeTM.id,  dureeAnnees: 5, niveauFinal: 100, annee1: 10, annee2: 30,  annee3: 60, annee4: 80, annee5: 100 },
    { axeId: axeMed.id, dureeAnnees: 4, niveauFinal: 100, annee1: 25, annee2: 50,  annee3: 75, annee4: 100 },
  ]});

  await prisma.kpi.createMany({ data: [
    { nom: 'Taux deploiement DMI',       axeId: axeZP.id,  logicielAssocie: 'DMI',          moduleLogiciel: 'Dossier Patient',   typeIndicateur: 'Taux',      mecanismeCalcul: 'Structures deployees / Total x 100', mesure: 100 },
    { nom: 'Taux exploitation Lab',      axeId: axeZP.id,  logicielAssocie: 'Lab_Santelab', moduleLogiciel: 'Laboratoire',       typeIndicateur: 'Taux',      mecanismeCalcul: 'Structures exploitant / Total x 100', mesure: 100 },
    { nom: 'Couverture telemedecine HR', axeId: axeTM.id,  logicielAssocie: 'RIS',          moduleLogiciel: 'Imagerie medicale', typeIndicateur: 'Couverture', mecanismeCalcul: 'HR connectes / Total HR x 100', mesure: 100 },
    { nom: 'Taux gestion stocks pharma', axeId: axeMed.id, logicielAssocie: 'Pharmacie',    moduleLogiciel: 'Stock medicaments', typeIndicateur: 'Taux',      mecanismeCalcul: 'Pharmacies informatisees / Total x 100', mesure: 100 },
  ]});
  console.log('  3 axes + 4 KPIs');

  const [prop1, prop2, prop3, prop4] = await Promise.all([
    prisma.proposition.create({ data: { titre: 'Deploiement Lab_Santelab - HR TLETLI', description: 'Installation Lab_Santelab. 544 conduites DMI cibles.', typeBesoin: 'Deploiement logiciel', structuresImpliquees: 'HR TLETLI', statut: 'APPROUVE', auteurId: correspondant.id } }),
    prisma.proposition.create({ data: { titre: 'Cablage reseau HC MAKTHAR',            description: 'Infrastructure reseau complete pour HC MAKTHAR.',           typeBesoin: 'Infrastructure',       structuresImpliquees: 'HC MAKTHAR', statut: 'APPROUVE', auteurId: correspondant.id } }),
    prisma.proposition.create({ data: { titre: 'RIS/PACS EPS Fattouma Bourguiba',      description: 'Systeme imagerie medicale RIS/PACS.',                       typeBesoin: 'Deploiement logiciel', structuresImpliquees: 'EPS Fattouma Bourguiba', statut: 'SOUMIS', auteurId: correspondant.id } }),
    prisma.proposition.create({ data: { titre: 'Formation DMI - HR BEJA',              description: 'Formation utilisateurs DMI. Services ORL et Gyneco.',       typeBesoin: 'Formation',            structuresImpliquees: 'HR BEJA', statut: 'EN_ETUDE', auteurId: correspondant.id } }),
  ]);

  await prisma.arbitrage.createMany({ data: [
    { propositionId: prop1.id, decideurId: decideur.id, action: 'APPROUVE', axeId: axeZP.id, priorite: 1, verrouillage: true },
    { propositionId: prop2.id, decideurId: decideur.id, action: 'APPROUVE', axeId: axeZP.id, priorite: 2, verrouillage: true },
  ]});
  console.log('  4 propositions + 2 arbitrages');

  const prog2024 = await prisma.programme.create({
    data: { annee: 2024, nom: 'Programme Deploiement 2024', statut: 'EN_COURS', montantPropose: 1500000, montantValide: 1200000, montantDisponible: 750000 },
  });
  await prisma.programme.create({ data: { annee: 2025, nom: 'Programme Deploiement 2025', statut: 'EN_PREPARATION' } });

  const hrT = structByNom['HR TLETLI'];
  const hcM = structByNom['HC MAKTHAR'];
  const epsF = structByNom['EPS Fattouma Bourguiba'];

  const [cabT, acqT, depT] = await Promise.all([
    prisma.projet.create({ data: { programmeId: prog2024.id, propositionId: prop1.id, structureId: hrT.id, typeProjet: 'CABLAGE',     statut: 'TERMINE',             axeId: axeZP.id, application: 'Lab_Santelab', etatDeploiement: 'Exploitee',              dateDebut: new Date('2024-01-15'), dateFin: new Date('2024-03-30') } }),
    prisma.projet.create({ data: { programmeId: prog2024.id, propositionId: prop1.id, structureId: hrT.id, typeProjet: 'ACQUISITION',  statut: 'TERMINE',             axeId: axeZP.id, application: 'Lab_Santelab', etatDeploiement: 'Exploitee',              dateDebut: new Date('2024-02-01'), dateFin: new Date('2024-04-15') } }),
    prisma.projet.create({ data: { programmeId: prog2024.id, propositionId: prop1.id, structureId: hrT.id, typeProjet: 'DEPLOIEMENT',  statut: 'EN_COURS',            axeId: axeZP.id, application: 'Lab_Santelab', etatDeploiement: 'Deploiement en cours',   dateDebut: new Date('2024-04-20') } }),
  ]);
  const [cabM, acqM, depM] = await Promise.all([
    prisma.projet.create({ data: { programmeId: prog2024.id, propositionId: prop2.id, structureId: hcM.id, typeProjet: 'CABLAGE',     statut: 'EN_COURS',            axeId: axeZP.id, etatDeploiement: 'Programmee',              dateDebut: new Date('2024-05-01') } }),
    prisma.projet.create({ data: { programmeId: prog2024.id, propositionId: prop2.id, structureId: hcM.id, typeProjet: 'ACQUISITION',  statut: 'EN_COURS',            axeId: axeZP.id, etatDeploiement: 'Non Installe',            dateDebut: new Date('2024-05-01') } }),
    prisma.projet.create({ data: { programmeId: prog2024.id, propositionId: prop2.id, structureId: hcM.id, typeProjet: 'DEPLOIEMENT',  statut: 'EN_ATTENTE_PREREQUIS', axeId: axeZP.id, etatDeploiement: 'Installe jamais exploite' } }),
  ]);
  const depEps = await prisma.projet.create({
    data: { programmeId: prog2024.id, structureId: epsF.id, typeProjet: 'DEPLOIEMENT', statut: 'EN_PREPARATION', axeId: axeTM.id, application: 'RIS', etatDeploiement: 'Planifiee' },
  });
  console.log('  7 projets');

  await prisma.dependanceProjet.createMany({ data: [
    { projetEnfantId: depT.id, projetParentId: cabT.id, typeDependance: 'CONTRAIGNANT' },
    { projetEnfantId: depM.id, projetParentId: cabM.id, typeDependance: 'CONTRAIGNANT' },
  ]});

  await prisma.budget.createMany({ data: [
    { projetId: cabT.id, montantPropose: 45000,  montantValide: 42000,  montantDisponible: 0     },
    { projetId: acqT.id, montantPropose: 120000, montantValide: 110000, montantDisponible: 15000 },
    { projetId: depT.id, montantPropose: 85000,  montantValide: 80000,  montantDisponible: 65000 },
    { projetId: cabM.id, montantPropose: 35000,  montantValide: 32000,  montantDisponible: 18000 },
    { projetId: acqM.id, montantPropose: 60000,  montantValide: 55000,  montantDisponible: 40000 },
    { projetId: depM.id, montantPropose: 40000,  montantValide: 0,      montantDisponible: 0     },
    { projetId: depEps.id, montantPropose: 200000, montantValide: 180000, montantDisponible: 180000 },
  ]});

  const m1 = await prisma.mission.create({ data: { projetId: depT.id, nom: 'Installation serveurs Lab_Santelab', description: 'Mise en place infrastructure serveurs HR TLETLI', assigneA: 'Equipe IT TLETLI', statut: 'EN_COURS', priorite: 'HAUTE', dateDebut: new Date('2024-04-20'), dateFin: new Date('2024-06-30') } });
  await prisma.tache.createMany({ data: [
    { missionId: m1.id, nom: 'Preparation salle serveurs', assigneA: 'Technicien reseau',  statut: 'TERMINE',  progres: 100, dateDebut: new Date('2024-04-20'), dateFin: new Date('2024-04-25') },
    { missionId: m1.id, nom: 'Installation OS serveur',    assigneA: 'Technicien systeme', statut: 'TERMINE',  progres: 100, dateDebut: new Date('2024-04-26'), dateFin: new Date('2024-05-02') },
    { missionId: m1.id, nom: 'Configuration application',  assigneA: 'Ingenieur logiciel', statut: 'EN_COURS', progres: 60,  dateDebut: new Date('2024-05-05') },
    { missionId: m1.id, nom: 'Tests et validation',        assigneA: 'Chef de projet',     statut: 'EN_COURS', progres: 20,  dateDebut: new Date('2024-05-20') },
  ]});

  const m2 = await prisma.mission.create({ data: { projetId: cabM.id, nom: 'Cablage reseau HC MAKTHAR', assigneA: 'Entreprise reseau externe', statut: 'EN_COURS', priorite: 'HAUTE', dateDebut: new Date('2024-05-01') } });
  await prisma.tache.createMany({ data: [
    { missionId: m2.id, nom: 'Audit infrastructure existante', assigneA: 'Ingenieur reseau',   statut: 'TERMINE',  progres: 100 },
    { missionId: m2.id, nom: 'Tirage cables Cat6',             assigneA: 'Technicien cablage', statut: 'EN_COURS', progres: 45, remarque: 'En attente de materiel' },
    { missionId: m2.id, nom: 'Installation switches',          assigneA: 'Technicien reseau',  statut: 'EN_COURS', progres: 0  },
  ]});
  console.log('  2 missions + 7 taches');

  console.log('\nSeed OK!');
  console.log('admin@sante.tn / password123');
  console.log('decideur@sante.tn / password123');
  console.log('correspondant@sante.tn / password123');
  console.log('chef@sante.tn / password123');
  console.log('coordinateur@sante.tn / password123');
  console.log('cims@sante.tn / password123');
}

main()
  .catch(e => { console.error('Erreur seed:', e); process.exit(1); })
  .finally(() => prisma.$disconnect());
