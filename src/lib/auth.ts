import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./prisma";

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    // Pas d'inscription : les comptes sont créés uniquement via le seed.
    disableSignUp: true,
  },
  session: {
    cookieCache: { enabled: true, maxAge: 5 * 60 },
  },
});
