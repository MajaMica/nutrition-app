import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { PrismaClient } from '@prisma/client';
import type { MembershipSource, MembershipTier } from '../lib/membership';

type SeedUser = {
  email: string;
  name: string | null;
  tier: MembershipTier;
  tierSource: MembershipSource;
  expiresInDays: number | null;
  createdDaysAgo: number;
};

const users: SeedUser[] = [
  { email: 'ana.petrovic@dev.test', name: 'Ana Petrović', tier: 'premium', tierSource: 'manual', expiresInDays: 30, createdDaysAgo: 2 },
  { email: 'marko.jovanovic@dev.test', name: 'Marko Jovanović', tier: 'free', tierSource: 'free', expiresInDays: null, createdDaysAgo: 5 },
  { email: 'jelena.nikolic@dev.test', name: 'Jelena Nikolić', tier: 'diamond', tierSource: 'stripe', expiresInDays: 365, createdDaysAgo: 10 },
  { email: 'nikola.djordjevic@dev.test', name: 'Nikola Đorđević', tier: 'premium', tierSource: 'stripe', expiresInDays: 14, createdDaysAgo: 15 },
  { email: 'milica.stojanovic@dev.test', name: 'Milica Stojanović', tier: 'free', tierSource: 'free', expiresInDays: null, createdDaysAgo: 20 },
  { email: 'stefan.ilic@dev.test', name: 'Stefan Ilić', tier: 'premium', tierSource: 'beta', expiresInDays: null, createdDaysAgo: 25 },
  { email: 'katarina.pavlovic@dev.test', name: 'Katarina Pavlović', tier: 'diamond', tierSource: 'manual', expiresInDays: 7, createdDaysAgo: 30 },
  { email: 'lazar.milosevic@dev.test', name: 'Lazar Milošević', tier: 'free', tierSource: 'free', expiresInDays: null, createdDaysAgo: 35 },
  { email: 'ivana.markovic@dev.test', name: 'Ivana Marković', tier: 'premium', tierSource: 'manual', expiresInDays: -5, createdDaysAgo: 40 },
  { email: 'djordje.popovic@dev.test', name: 'Đorđe Popović', tier: 'premium', tierSource: 'manual', expiresInDays: 90, createdDaysAgo: 45 },
  { email: 'teodora.simic@dev.test', name: 'Teodora Simić', tier: 'free', tierSource: 'free', expiresInDays: null, createdDaysAgo: 50 },
  { email: 'vuk.lazic@dev.test', name: 'Vuk Lazić', tier: 'diamond', tierSource: 'manual', expiresInDays: -1, createdDaysAgo: 55 },
  { email: 'mila.djukic@dev.test', name: 'Mila Đukić', tier: 'premium', tierSource: 'beta', expiresInDays: null, createdDaysAgo: 60 },
  { email: 'filip.ristic@dev.test', name: null, tier: 'free', tierSource: 'free', expiresInDays: null, createdDaysAgo: 65 },
  { email: 'sara.vasic@dev.test', name: 'Sara Vasić', tier: 'premium', tierSource: 'stripe', expiresInDays: 180, createdDaysAgo: 70 },
  { email: 'ognjen.todorovic@dev.test', name: 'Ognjen Todorović', tier: 'free', tierSource: 'free', expiresInDays: null, createdDaysAgo: 75 },
  { email: 'mina.bogdanovic@dev.test', name: 'Mina Bogdanović', tier: 'diamond', tierSource: 'stripe', expiresInDays: 30, createdDaysAgo: 80 },
  { email: 'petar.zivkovic@dev.test', name: 'Petar Živković', tier: 'premium', tierSource: 'manual', expiresInDays: null, createdDaysAgo: 85 },
  { email: 'dunja.radovanovic@dev.test', name: 'Dunja Radovanović', tier: 'free', tierSource: 'free', expiresInDays: null, createdDaysAgo: 90 },
  { email: 'uros.kostic@dev.test', name: 'Uroš Kostić', tier: 'premium', tierSource: 'manual', expiresInDays: 1, createdDaysAgo: 95 },
  { email: 'emilija.cvetkovic@dev.test', name: null, tier: 'free', tierSource: 'free', expiresInDays: null, createdDaysAgo: 100 },
  { email: 'strahinja.bakic@dev.test', name: 'Strahinja Bakić', tier: 'premium', tierSource: 'beta', expiresInDays: 60, createdDaysAgo: 105 },
  { email: 'jovana.maric@dev.test', name: 'Jovana Marić', tier: 'free', tierSource: 'free', expiresInDays: null, createdDaysAgo: 110 },
  { email: 'mladen.kovacevic@dev.test', name: 'Mladen Kovačević', tier: 'free', tierSource: 'free', expiresInDays: null, createdDaysAgo: 115 },
];

function isLocalDatabaseUrl(url: string | undefined): boolean {
  if (!url) return false;

  try {
    const { hostname } = new URL(url);
    return ['localhost', '127.0.0.1', '::1', '[::1]'].includes(hostname);
  } catch {
    return false;
  }
}

function daysFromNow(days: number): Date {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date;
}

async function main() {
  if (!isLocalDatabaseUrl(process.env.DATABASE_URL)) {
    throw new Error('Refusing to seed a non-local database');
  }

  const prisma = new PrismaClient();

  try {
    await prisma.$transaction(
      users.map((user) => {
        const tierExpiresAt =
          user.expiresInDays === null ? null : daysFromNow(user.expiresInDays);

        return prisma.user.upsert({
          where: { email: user.email },
          create: {
            id: randomUUID(),
            email: user.email,
            name: user.name,
            tier: user.tier,
            tierSource: user.tierSource,
            tierExpiresAt,
            createdAt: daysFromNow(-user.createdDaysAgo),
          },
          update: {
            name: user.name,
            tier: user.tier,
            tierSource: user.tierSource,
            tierExpiresAt,
          },
        });
      })
    );

    const total = await prisma.user.count();
    console.log(`Seeded ${users.length} dev users (${total} total)`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});