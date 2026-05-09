const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();
const Logiciel       = require('../models/Logiciel');
const ModuleLogiciel = require('../models/ModuleLogiciel');
const SanitaryEntity = require('../models/SanitaryEntity');
const AxeStrategique = require('../models/AxeStrategique');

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
  await User.deleteMany();
    await Logiciel.deleteMany();
    await ModuleLogiciel.deleteMany();
    await SanitaryEntity.deleteMany();
    await AxeStrategique.deleteMany();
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
    prisma.user.create({ data: { nom: 'Bouzid',   prenom: 'Khaled', email: 'cims@sante.tn',           motDePasse: hash, role: 'RESPONSABLE_MISSION' } }),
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
  console.log('mission@sante.tn / password123');
  console.log('  gestionnaireProgramme@sante.tn   /password123 ');
  console.log('  gestionnaireFinanciere@sante.tn   / password123');
} // ── LOGICIELS ────────────────────────────────────────────────────
  const [dossierMed, laboratoire, pharmacie, imagerie] = await Logiciel.create([
    { codeLogiciel:'DOSMED', nom:'Dossier Medical Patient',        version:'3.2.1', editeur:'SanteTech Tunisie', description:'Systeme de gestion du dossier medical patient unifie',     statut:'actif',   typeLogiciel:'gestion_patient', dateAcquisition: new Date('2022-01-15') },
    { codeLogiciel:'LABSYS', nom:'Systeme de Laboratoire',         version:'2.0.5', editeur:'MedLab Solutions',  description:'Gestion des analyses biologiques et resultats de labo',     statut:'actif',   typeLogiciel:'laboratoire',     dateAcquisition: new Date('2021-06-01') },
    { codeLogiciel:'PHARMA', nom:'Gestion Pharmacie Hospitaliere', version:'1.5.2', editeur:'PharmaTech',        description:'Gestion des stocks medicaments et dispensation hospitaliere', statut:'actif',   typeLogiciel:'pharmacie',       dateAcquisition: new Date('2023-03-10') },
    { codeLogiciel:'IMGSYS', nom:'Systeme Imagerie Medicale',      version:'4.0.0', editeur:'ImageMed',          description:'PACS et RIS pour la gestion des images medicales',            statut:'inactif', typeLogiciel:'imagerie',        dateAcquisition: new Date('2020-09-20') }
  ]);
  console.log('4 logiciels crees');

  // ── MODULES ──────────────────────────────────────────────────────
  const [modAdmission, , modResultats] = await ModuleLogiciel.create([
    { codeModule:'DOSMED-ADM', libelle:'Admission et Enregistrement',  description:'Gestion complete du processus d admission',         logicielParent:dossierMed._id,  statut:'actif', fonctionnalites:['Enregistrement patient','Gestion lits','Attribution service'] },
    { codeModule:'DOSMED-CON', libelle:'Consultation et Suivi Patient', description:'Module de suivi des consultations et historique',   logicielParent:dossierMed._id,  statut:'actif', fonctionnalites:['Ordonnances','Historique consultations','Prescriptions'] },
    { codeModule:'LABSYS-RES', libelle:'Resultats Analyses',            description:'Saisie et transmission des resultats biologiques',  logicielParent:laboratoire._id, statut:'actif', fonctionnalites:['Saisie resultats','Validation biologiste','Alertes critiques'] },
    { codeModule:'PHARMA-STK', libelle:'Gestion Stock Medicaments',     description:'Gestion des stocks et approvisionnements',          logicielParent:pharmacie._id,   statut:'actif', fonctionnalites:['Inventaire','Alertes rupture','Commandes fournisseurs'] },
    { codeModule:'PHARMA-DIS', libelle:'Dispensation Medicaments',      description:'Dispensation nominative des medicaments',           logicielParent:pharmacie._id,   statut:'actif', fonctionnalites:['Dispensation nominative','Historique patient'] }
  ]);
  console.log('5 modules crees');

  // ── AXES STRATEGIQUES ────────────────────────────────────────────
  await AxeStrategique.create([
    { codeAxe:'AXE-001', nom:'Numerisation Admission Hospitaliere',    objectif:'Atteindre 80% de taux de numerisation avant fin 2025', logiciel:dossierMed._id, module:modAdmission._id, statut:'valide',   creePar:admin._id },
    { codeAxe:'AXE-002', nom:'Automatisation Resultats Laboratoire',   objectif:'Reduire le delai de rendu de 48h a 4h',                logiciel:laboratoire._id,module:modResultats._id, statut:'brouillon', creePar:admin._id }
  ]);
  console.log('2 axes strategiques crees');

  // ── HIERARCHIE SANITAIRE ─────────────────────────────────────────
  const ministere = await SanitaryEntity.create({
    codeStructure:'MSP', libelle:'Ministere de la Sante Publique',
    parent:null, type:'ministere', statut:'couvert',
    zoneGeographique:'National', gouvernorat:'Tunis', adresse:'Bab Saadoun, Tunis'
  });

  const [drTunis, drSfax, drSousse] = await SanitaryEntity.create([
    { codeStructure:'DR-TUNIS',  libelle:'Direction Regionale de Tunis',  parent:ministere._id, type:'direction_regionale', statut:'couvert',     zoneGeographique:'Grand Tunis', gouvernorat:'Tunis' },
    { codeStructure:'DR-SFAX',   libelle:'Direction Regionale de Sfax',   parent:ministere._id, type:'direction_regionale', statut:'couvert',     zoneGeographique:'Centre-Est',  gouvernorat:'Sfax' },
    { codeStructure:'DR-SOUSSE', libelle:'Direction Regionale de Sousse', parent:ministere._id, type:'direction_regionale', statut:'non_couvert', zoneGeographique:'Centre',      gouvernorat:'Sousse' }
  ]);

  await SanitaryEntity.create([
    { codeStructure:'HOP-CN',    libelle:'Hopital Charles Nicolle', parent:drTunis._id,  type:'hopital',     statut:'couvert',     zoneGeographique:'Tunis Centre', gouvernorat:'Tunis',  capaciteLits:850 },
    { codeStructure:'HOP-RABTA', libelle:'Hopital La Rabta',        parent:drTunis._id,  type:'hopital',     statut:'couvert',     zoneGeographique:'Tunis Nord',   gouvernorat:'Tunis',  capaciteLits:600 },
    { codeStructure:'HOP-HC',    libelle:'Hopital Hedi Chaker',     parent:drSfax._id,   type:'hopital',     statut:'couvert',     zoneGeographique:'Sfax Ville',   gouvernorat:'Sfax',   capaciteLits:520 },
    { codeStructure:'HOP-FH',    libelle:'Hopital Farhat Hached',   parent:drSousse._id, type:'hopital',     statut:'non_couvert', zoneGeographique:'Sousse Ville', gouvernorat:'Sousse', capaciteLits:400 },
    { codeStructure:'CSR-BARDO', libelle:'CSR Le Bardo',            parent:drTunis._id,  type:'csr',         statut:'non_couvert', zoneGeographique:'Bardo',        gouvernorat:'Tunis' },
    { codeStructure:'CSR-ARIAN', libelle:'CSR Ariana',              parent:drTunis._id,  type:'csr',         statut:'non_couvert', zoneGeographique:'Ariana',       gouvernorat:'Ariana' },
    { codeStructure:'CSR-MARSA', libelle:'CSR La Marsa',            parent:drTunis._id,  type:'csr',         statut:'couvert',     zoneGeographique:'La Marsa',     gouvernorat:'Tunis' },
    { codeStructure:'DISP-MANO', libelle:'Dispensaire Manouba',     parent:drTunis._id,  type:'dispensaire', statut:'non_couvert', zoneGeographique:'Manouba',      gouvernorat:'Manouba' },
    { codeStructure:'DISP-SFAX', libelle:'Dispensaire Sfax Sud',    parent:drSfax._id,   type:'dispensaire', statut:'non_couvert', zoneGeographique:'Sfax Sud',     gouvernorat:'Sfax' }
  ]);
  




main()
  .catch(e => { console.error('Erreur seed:', e); process.exit(1); })
  .finally(() => prisma.$disconnect());
