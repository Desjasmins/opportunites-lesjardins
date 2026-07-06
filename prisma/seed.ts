import { PrismaClient } from "@prisma/client";
import { auth } from "../src/lib/auth";

const prisma = new PrismaClient();

// Seed minimal : uniquement le compte admin (l'inscription est désactivée dans l'app).
// Pour charger des données d'exemple : pnpm db:seed:demo
async function main() {
  const email = process.env.ADMIN_EMAIL || "rd@lightbase.ca";
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || "Lightbase R&D";
  if (!password) throw new Error("ADMIN_PASSWORD manquant dans .env");

  // Hash scrypt de Better Auth pour que le login fonctionne.
  const ctx = await auth.$context;
  const hash = await ctx.password.hash(password);

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    await prisma.account.updateMany({
      where: { userId: existing.id, providerId: "credential" },
      data: { password: hash },
    });
    console.log(`Admin déjà présent, mot de passe mis à jour: ${email}`);
    return;
  }

  const userId = crypto.randomUUID();
  await prisma.user.create({
    data: {
      id: userId,
      name,
      email,
      emailVerified: true,
      accounts: {
        create: {
          id: crypto.randomUUID(),
          accountId: userId,
          providerId: "credential",
          password: hash,
        },
      },
    },
  });
  console.log(`Admin créé: ${email}`);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
