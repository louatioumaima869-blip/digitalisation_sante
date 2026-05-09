import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    const hash = await bcrypt.hash('password123', 10);

    await prisma.user.createMany({
        data: [
            {
                nom: 'Ben Ali',
                prenom: 'Ahmed',
                email: 'admin@sante.tn',
                motDePasse: hash,
                role: 'ADMINISTRATEUR_CENTRAL'
            },
            {
                nom: 'Trabelsi',
                prenom: 'Sami',
                email: 'decideur@sante.tn',
                motDePasse: hash,
                role: 'DECIDEUR'
            },
            {
                nom: 'Gharbi',
                prenom: 'Fatma',
                email: 'correspondant@sante.tn',
                motDePasse: hash,
                role: 'CORRESPONDANT_INFORMATIQUE'
            },
            {
                nom: 'Mansouri',
                prenom: 'Karim',
                email: 'chef@sante.tn',
                motDePasse: hash,
                role: 'CHEF_DE_PROJET'
            },
            {
                nom: 'Riahi',
                prenom: 'Nadia',
                email: 'coordinateur@sante.tn',
                motDePasse: hash,
                role: 'COORDINATEUR_REGIONAL'
            },
            {
                nom: 'Bouzid',
                prenom: 'Khaled',
                email: 'cims@sante.tn',
                motDePasse: hash,
                role: 'RESPONSABLE_MISSION'
            },
        ]
    });
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());


