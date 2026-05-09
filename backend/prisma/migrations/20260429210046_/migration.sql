-- CreateEnum
CREATE TYPE "Role" AS ENUM ('CORRESPONDANT_INFORMATIQUE', 'DECIDEUR', 'ADMINISTRATEUR_CENTRAL', 'COORDINATEUR_REGIONAL', 'RESPONSABLE_MISSION', 'CHEF_DE_PROJET', 'GESTIONNAIRE_FINANCIERE', 'GESTIONNAIRE_DE_PROGRAMME');

-- CreateEnum
CREATE TYPE "StatutProposition" AS ENUM ('SOUMIS', 'APPROUVE', 'REJETE', 'EN_ETUDE');

-- CreateEnum
CREATE TYPE "ActionArbitrage" AS ENUM ('APPROUVE', 'REJETE', 'EN_ETUDE');

-- CreateEnum
CREATE TYPE "StatutProgramme" AS ENUM ('EN_PREPARATION', 'VALIDE', 'EN_COURS', 'CLOTURE');

-- CreateEnum
CREATE TYPE "TypeApplication" AS ENUM ('SOINS_ADMISSION', 'DMI', 'DMI_EXAMEN_ACCEUIL', 'RIS', 'LAB_SANTELAB', 'LAB_ANAPATH', 'LAB_BACTERIOLOGIE', 'LAB_BIOCHIMIE', 'LAB_HEMATOLOGIE', 'FINANCE', 'COMPTABILITE', 'BUDGET', 'ACHAT', 'STOCK_MAGASIN', 'STOCK_MEDICAMENTS', 'BIOMED', 'IMMOBILISATION', 'PERSONNEL', 'HEMODYALISE', 'FACTURE', 'RECOUVREMENT', 'ADMISSION', 'RDV', 'ACCESSOIRES', 'BLOC_OPERATOIRE', 'URGENCES', 'CONSULTATIONS_EXTERNES', 'BP');

-- CreateEnum
CREATE TYPE "TypeProjet" AS ENUM ('CABLAGE', 'ACQUISITION', 'DEPLOIEMENT');

-- CreateEnum
CREATE TYPE "StatutProjet" AS ENUM ('EN_PREPARATION', 'EN_ATTENTE_PREREQUIS', 'EN_COURS', 'TERMINE', 'CLOTURE', 'BLOQUE', 'SUSPENDU', 'REPORTE', 'ABANDONNE');

-- CreateEnum
CREATE TYPE "TypeDependance" AS ENUM ('CONTRAIGNANT', 'INFORMATIF');

-- CreateEnum
CREATE TYPE "StatutReport" AS ENUM ('REPORTE', 'SUSPENDU', 'ABANDONNE');

-- CreateEnum
CREATE TYPE "StatutTache" AS ENUM ('EN_COURS', 'TERMINE', 'BLOQUE');

-- CreateEnum
CREATE TYPE "Priorite" AS ENUM ('HAUTE', 'MOYENNE', 'FAIBLE');

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "nom" VARCHAR(100) NOT NULL,
    "prenom" VARCHAR(100) NOT NULL,
    "email" VARCHAR(150) NOT NULL,
    "motDePasse" VARCHAR(255) NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'CORRESPONDANT_INFORMATIQUE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "structures" (
    "id" SERIAL NOT NULL,
    "nom" VARCHAR(200) NOT NULL,
    "type" VARCHAR(50) NOT NULL,
    "region" VARCHAR(100),

    CONSTRAINT "structures_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "services" (
    "id" SERIAL NOT NULL,
    "nom" VARCHAR(200) NOT NULL,
    "code" VARCHAR(20),
    "structureId" INTEGER NOT NULL,
    "nombre" INTEGER,

    CONSTRAINT "services_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "propositions" (
    "id" SERIAL NOT NULL,
    "titre" VARCHAR(200) NOT NULL,
    "description" TEXT NOT NULL,
    "typeBesoin" VARCHAR(100) NOT NULL,
    "structuresImpliquees" TEXT,
    "avantagesEscomptes" TEXT,
    "statut" "StatutProposition" NOT NULL DEFAULT 'SOUMIS',
    "auteurId" INTEGER NOT NULL,
    "dateCreation" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dateModification" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "propositions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "axes_politiques" (
    "id" SERIAL NOT NULL,
    "nom" VARCHAR(200) NOT NULL,
    "description" TEXT NOT NULL,
    "priorite" INTEGER NOT NULL,
    "documentsAssocies" TEXT,
    "dateCreation" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "axes_politiques_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kpis" (
    "id" SERIAL NOT NULL,
    "nom" VARCHAR(150) NOT NULL,
    "axeId" INTEGER NOT NULL,
    "logicielAssocie" VARCHAR(100),
    "moduleLogiciel" VARCHAR(100),
    "typeIndicateur" VARCHAR(50) NOT NULL,
    "mecanismeCalcul" TEXT NOT NULL,
    "mesure" DOUBLE PRECISION NOT NULL,
    "structuresMesure" TEXT,
    "structureId" INTEGER,

    CONSTRAINT "kpis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "planifications_pluriannuelles" (
    "id" SERIAL NOT NULL,
    "axeId" INTEGER NOT NULL,
    "dureeAnnees" INTEGER NOT NULL,
    "niveauFinal" DOUBLE PRECISION NOT NULL,
    "annee1" DOUBLE PRECISION NOT NULL,
    "annee2" DOUBLE PRECISION NOT NULL,
    "annee3" DOUBLE PRECISION NOT NULL,
    "annee4" DOUBLE PRECISION,
    "annee5" DOUBLE PRECISION,

    CONSTRAINT "planifications_pluriannuelles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "arbitrages" (
    "id" SERIAL NOT NULL,
    "propositionId" INTEGER NOT NULL,
    "decideurId" INTEGER NOT NULL,
    "action" "ActionArbitrage" NOT NULL,
    "axeId" INTEGER,
    "priorite" INTEGER,
    "motifRejet" TEXT,
    "verrouillage" BOOLEAN NOT NULL DEFAULT false,
    "dateAction" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "arbitrages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "programmes" (
    "id" SERIAL NOT NULL,
    "annee" INTEGER NOT NULL,
    "nom" VARCHAR(200) NOT NULL,
    "statut" "StatutProgramme" NOT NULL DEFAULT 'EN_PREPARATION',
    "montantPropose" DOUBLE PRECISION,
    "montantValide" DOUBLE PRECISION,
    "montantDisponible" DOUBLE PRECISION,
    "dateCreation" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "programmes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "projets" (
    "id" SERIAL NOT NULL,
    "programmeId" INTEGER NOT NULL,
    "propositionId" INTEGER,
    "structureId" INTEGER NOT NULL,
    "typeProjet" "TypeProjet" NOT NULL,
    "statut" "StatutProjet" NOT NULL DEFAULT 'EN_PREPARATION',
    "axeId" INTEGER,
    "application" VARCHAR(200),
    "module" VARCHAR(200),
    "etatDeploiement" VARCHAR(100),
    "dateDebut" TIMESTAMP(3),
    "dateFin" TIMESTAMP(3),
    "observations" TEXT,
    "causes" TEXT,
    "dateCreation" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "projets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "budgets" (
    "id" SERIAL NOT NULL,
    "projetId" INTEGER NOT NULL,
    "montantPropose" DOUBLE PRECISION NOT NULL,
    "montantValide" DOUBLE PRECISION,
    "montantDisponible" DOUBLE PRECISION,

    CONSTRAINT "budgets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dependances_projets" (
    "id" SERIAL NOT NULL,
    "projetEnfantId" INTEGER NOT NULL,
    "projetParentId" INTEGER NOT NULL,
    "typeDependance" "TypeDependance" NOT NULL DEFAULT 'CONTRAIGNANT',

    CONSTRAINT "dependances_projets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reports" (
    "id" SERIAL NOT NULL,
    "ancienProgrammeId" INTEGER NOT NULL,
    "nouveauProgrammeId" INTEGER NOT NULL,
    "projetId" INTEGER NOT NULL,
    "statut" "StatutReport" NOT NULL DEFAULT 'REPORTE',

    CONSTRAINT "reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_log" (
    "id" SERIAL NOT NULL,
    "action" TEXT NOT NULL,
    "entite" TEXT NOT NULL,
    "entite_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "date_action" TIMESTAMP(3) NOT NULL,
    "commentaire" TEXT NOT NULL,

    CONSTRAINT "audit_log_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "missions" (
    "id" SERIAL NOT NULL,
    "projetId" INTEGER NOT NULL,
    "nom" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "assigneA" VARCHAR(200),
    "dateDebut" TIMESTAMP(3),
    "dateFin" TIMESTAMP(3),
    "statut" "StatutTache" NOT NULL DEFAULT 'EN_COURS',
    "priorite" "Priorite" NOT NULL DEFAULT 'MOYENNE',

    CONSTRAINT "missions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "taches" (
    "id" SERIAL NOT NULL,
    "missionId" INTEGER NOT NULL,
    "nom" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "assigneA" VARCHAR(200),
    "dateDebut" TIMESTAMP(3),
    "dateFin" TIMESTAMP(3),
    "statut" "StatutTache" NOT NULL DEFAULT 'EN_COURS',
    "progres" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "remarque" TEXT,

    CONSTRAINT "taches_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "arbitrages_propositionId_key" ON "arbitrages"("propositionId");

-- CreateIndex
CREATE UNIQUE INDEX "budgets_projetId_key" ON "budgets"("projetId");

-- CreateIndex
CREATE INDEX "dependances_projets_projetEnfantId_projetParentId_idx" ON "dependances_projets"("projetEnfantId", "projetParentId");

-- CreateIndex
CREATE UNIQUE INDEX "dependances_projets_projetEnfantId_projetParentId_key" ON "dependances_projets"("projetEnfantId", "projetParentId");

-- AddForeignKey
ALTER TABLE "services" ADD CONSTRAINT "services_structureId_fkey" FOREIGN KEY ("structureId") REFERENCES "structures"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "propositions" ADD CONSTRAINT "propositions_auteurId_fkey" FOREIGN KEY ("auteurId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kpis" ADD CONSTRAINT "kpis_axeId_fkey" FOREIGN KEY ("axeId") REFERENCES "axes_politiques"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kpis" ADD CONSTRAINT "kpis_structureId_fkey" FOREIGN KEY ("structureId") REFERENCES "structures"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "planifications_pluriannuelles" ADD CONSTRAINT "planifications_pluriannuelles_axeId_fkey" FOREIGN KEY ("axeId") REFERENCES "axes_politiques"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "arbitrages" ADD CONSTRAINT "arbitrages_propositionId_fkey" FOREIGN KEY ("propositionId") REFERENCES "propositions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "arbitrages" ADD CONSTRAINT "arbitrages_decideurId_fkey" FOREIGN KEY ("decideurId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "arbitrages" ADD CONSTRAINT "arbitrages_axeId_fkey" FOREIGN KEY ("axeId") REFERENCES "axes_politiques"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projets" ADD CONSTRAINT "projets_programmeId_fkey" FOREIGN KEY ("programmeId") REFERENCES "programmes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projets" ADD CONSTRAINT "projets_propositionId_fkey" FOREIGN KEY ("propositionId") REFERENCES "propositions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projets" ADD CONSTRAINT "projets_structureId_fkey" FOREIGN KEY ("structureId") REFERENCES "structures"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projets" ADD CONSTRAINT "projets_axeId_fkey" FOREIGN KEY ("axeId") REFERENCES "axes_politiques"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "budgets" ADD CONSTRAINT "budgets_projetId_fkey" FOREIGN KEY ("projetId") REFERENCES "projets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dependances_projets" ADD CONSTRAINT "dependances_projets_projetEnfantId_fkey" FOREIGN KEY ("projetEnfantId") REFERENCES "projets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dependances_projets" ADD CONSTRAINT "dependances_projets_projetParentId_fkey" FOREIGN KEY ("projetParentId") REFERENCES "projets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reports" ADD CONSTRAINT "reports_ancienProgrammeId_fkey" FOREIGN KEY ("ancienProgrammeId") REFERENCES "programmes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reports" ADD CONSTRAINT "reports_nouveauProgrammeId_fkey" FOREIGN KEY ("nouveauProgrammeId") REFERENCES "programmes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reports" ADD CONSTRAINT "reports_projetId_fkey" FOREIGN KEY ("projetId") REFERENCES "projets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "missions" ADD CONSTRAINT "missions_projetId_fkey" FOREIGN KEY ("projetId") REFERENCES "projets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "taches" ADD CONSTRAINT "taches_missionId_fkey" FOREIGN KEY ("missionId") REFERENCES "missions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
