# SYMPHONI Opportunities — Gestion des opportunités immobilières

Plateforme bilingue (FR/EN) de gestion de développement immobilier :
opportunités, vérification diligente, documents, investisseurs/capital et location (rent roll).

**Stack** : Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · shadcn/ui
(design system symphoni-cloud) · Prisma · PostgreSQL (Supabase) · Better Auth.

## Authentification

Toute l'application (pages **et** API) est derrière Better Auth :

- **Login uniquement** — l'inscription est désactivée (`disableSignUp`), aucun endpoint ni page d'inscription.
- Le compte admin est créé par le seed à partir de `ADMIN_EMAIL` / `ADMIN_PASSWORD` (`.env`).
- `src/middleware.ts` redirige vers `/login` sans cookie de session ; chaque route API valide la session (`requireSession`, 401 sinon).

## Démarrage

Prérequis : Node 18+, pnpm, un projet Supabase.

1. Renseigner `.env` (voir `.env.example`) :
   - `DATABASE_URL` : connection string **Transaction pooler** (port 6543, `?pgbouncer=true`)
   - `DIRECT_URL` : connexion directe (port 5432) — utilisée par `prisma db push`
   - `BETTER_AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`
2. Installer et initialiser :

```bash
pnpm install
pnpm setup     # prisma generate + db push + seed (crée l'admin + données exemple)
pnpm dev       # http://localhost:3000
```

## Scripts

| Commande | Action |
|---|---|
| `pnpm dev` | Serveur de développement |
| `pnpm setup` | Génère le client, pousse le schéma, seed |
| `pnpm db:push` | Applique le schéma Prisma à la base |
| `pnpm db:seed` | Crée/met à jour le compte admin uniquement |
| `pnpm db:seed:demo` | Charge les données d'exemple Québec (vide d'abord les tables métier) |
| `pnpm build` / `pnpm start` | Build / serveur de production |

## Structure

```
prisma/
  schema.prisma    # modèles auth (User/Session/Account/Verification) + métier
  seed.ts          # admin (hash Better Auth) + données Québec
src/
  middleware.ts            # garde de session (redirection /login)
  app/
    login/                 # page de connexion (hors shell)
    api/auth/[...all]/     # handler Better Auth
    api/...                # CRUD protégé (requireSession → 401)
    ...                    # dashboard, opportunities, due-diligence, documents, investors, leasing
  components/ui/           # composants shadcn (portés de symphoni-cloud)
  lib/auth.ts              # config Better Auth (prismaAdapter, disableSignUp)
  lib/guard.ts             # requireSession / unauthorized pour les routes API
```

## Design system

Tokens repris de `symphoni-cloud/apps/frontend` (palette neutre oklch, radius 0.5rem,
ombres, tokens sidebar, police lightbase + Poppins/Inter). Les primitives héritées
(`.card`, `.btn-*`, `.input`, `.label`, `.badge`) sont définies sur ces tokens dans
`src/app/globals.css`.

## Uploads

`POST /api/upload` écrit dans `public/uploads` (mono-serveur). En production,
remplacer par un object storage (Supabase Storage, S3…).
