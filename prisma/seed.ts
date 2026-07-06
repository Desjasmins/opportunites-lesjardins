import { PrismaClient } from "@prisma/client";
import { auth } from "../src/lib/auth";

const prisma = new PrismaClient();

async function seedAdminUser() {
  const email = process.env.ADMIN_EMAIL || "rd@lightbase.ca";
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || "Lightbase R&D";
  if (!password) throw new Error("ADMIN_PASSWORD manquant dans .env");

  // L'inscription est désactivée dans l'app : le compte admin est créé ici,
  // avec le hash scrypt de Better Auth pour que le login fonctionne.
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

async function main() {
  await seedAdminUser();

  // Clean slate (domain data only — users/sessions are kept)
  await prisma.tenant.deleteMany();
  await prisma.commitment.deleteMany();
  await prisma.document.deleteMany();
  await prisma.dueDiligenceItem.deleteMany();
  await prisma.opportunity.deleteMany();
  await prisma.investor.deleteMany();

  // ---- Investors ----
  const investors = await Promise.all([
    prisma.investor.create({ data: { name: "Fonds Immobilier Saint-Laurent", type: "fund", contactName: "Marie Tremblay", email: "mtremblay@fisl.ca", phone: "514-555-0182", capacity: 25000000, notes: "Focus résidentiel grand Montréal. Ticket 2-8M$." } }),
    prisma.investor.create({ data: { name: "Groupe Patrimoine Lévesque", type: "family_office", contactName: "André Lévesque", email: "andre@gplevesque.ca", phone: "418-555-0144", capacity: 12000000, notes: "Family office Québec. Préfère co-investissement equity." } }),
    prisma.investor.create({ data: { name: "Banque Nationale - Financement immobilier", type: "lender", contactName: "Julie Bergeron", email: "julie.bergeron@bnc.ca", phone: "514-555-0199", capacity: 60000000, notes: "Construction financing, LTC jusqu'à 70%." } }),
    prisma.investor.create({ data: { name: "Caisse Desjardins Capital", type: "institutional", contactName: "Pierre Gagnon", email: "pgagnon@desjardins.com", phone: "514-555-0166", capacity: 40000000, notes: "Mezzanine et dette préférentielle." } }),
    prisma.investor.create({ data: { name: "Investisseurs privés - Cercle Outremont", type: "individual", contactName: "Sophie Caron", email: "scaron@cercleoutremont.ca", phone: "514-555-0121", capacity: 6000000, notes: "Syndicat d'investisseurs accrédités." } }),
  ]);

  // ---- Opportunities ----
  const opp1 = await prisma.opportunity.create({
    data: {
      name: "Les Jardins de Verdun",
      address: "4200 Rue Wellington", city: "Montréal (Verdun)", province: "QC",
      assetType: "residential", stage: "due_diligence", status: "active",
      landAreaSqft: 48000, buildableSqft: 162000, units: 184, zoning: "H-04 (haute densité)",
      askingPrice: 9800000, estCost: 58000000, estValue: 74000000, targetIrr: 18.5,
      description: "Projet de condos en bordure du fleuve. TOD à 400m du REM. Décontamination partielle requise.",
      lat: 45.4585, lng: -73.5673,
    },
  });
  const opp2 = await prisma.opportunity.create({
    data: {
      name: "Quartier Atelier - Phase 1", address: "1850 Avenue de Gaspé", city: "Montréal (Mile-Ex)", province: "QC",
      assetType: "mixed", stage: "underwriting", status: "active",
      landAreaSqft: 32000, buildableSqft: 128000, units: 96, zoning: "Mixte M-9",
      askingPrice: 7200000, estCost: 41000000, estValue: 52000000, targetIrr: 16.0,
      description: "Réaffectation d'un bâtiment industriel. Rez commercial + 96 logements locatifs.",
      lat: 45.5310, lng: -73.6121,
    },
  });
  const opp3 = await prisma.opportunity.create({
    data: {
      name: "Domaine Charlesbourg", address: "8000 Boulevard Henri-Bourassa", city: "Québec", province: "QC",
      assetType: "residential", stage: "committed", status: "active",
      landAreaSqft: 210000, buildableSqft: 0, units: 320, zoning: "Résidentiel R-3",
      askingPrice: 5400000, estCost: 72000000, estValue: 95000000, targetIrr: 19.2,
      description: "Développement de 320 unités en 4 phases. Terrain vacant, services à proximité.",
      lat: 46.8501, lng: -71.2740,
    },
  });
  const opp4 = await prisma.opportunity.create({
    data: {
      name: "Carré Saint-Roch", address: "560 Rue Saint-Joseph Est", city: "Québec", province: "QC",
      assetType: "commercial", stage: "sourcing", status: "active",
      landAreaSqft: 18000, buildableSqft: 54000, units: 0, zoning: "Commercial C-2",
      askingPrice: 4100000, estCost: 19000000, estValue: 26000000, targetIrr: 14.5,
      description: "Immeuble de bureaux + commerces. Opportunité off-market via courtier.",
      lat: 46.8123, lng: -71.2198,
    },
  });
  const opp5 = await prisma.opportunity.create({
    data: {
      name: "Parc Logistique Vaudreuil", address: "Autoroute 40, sortie 35", city: "Vaudreuil-Dorion", province: "QC",
      assetType: "industrial", stage: "due_diligence", status: "active",
      landAreaSqft: 540000, buildableSqft: 320000, units: 0, zoning: "Industriel léger I-1",
      askingPrice: 14500000, estCost: 48000000, estValue: 63000000, targetIrr: 15.8,
      description: "Entrepôt logistique classe A. Demande locative forte, corridor 40.",
      lat: 45.4011, lng: -74.0289,
    },
  });
  const opp6 = await prisma.opportunity.create({
    data: {
      name: "Îlot Centre-Ville Longueuil", address: "150 Rue Saint-Charles Ouest", city: "Longueuil", province: "QC",
      assetType: "mixed", stage: "passed", status: "dead",
      landAreaSqft: 26000, buildableSqft: 92000, units: 110, zoning: "Mixte centre-ville",
      askingPrice: 8900000, estCost: 46000000, estValue: 50000000, targetIrr: 9.0,
      description: "Rendement insuffisant après analyse. Coûts de construction trop élevés vs valeur de sortie.",
      lat: 45.5320, lng: -73.5180,
    },
  });

  const opps = [opp1, opp2, opp3, opp4, opp5];

  // ---- Leasing: leasable area, suites, tenants (rent roll + waiting list) ----
  const leasingMeta: Record<string, { leasable: number | null; suites: number | null }> = {
    [opp1.id]: { leasable: 162000, suites: 184 },
    [opp2.id]: { leasable: 128000, suites: 96 },
    [opp3.id]: { leasable: null, suites: 320 },
    [opp4.id]: { leasable: 54000, suites: 8 },
    [opp5.id]: { leasable: 320000, suites: 2 },
  };
  for (const o of opps) {
    const m = leasingMeta[o.id];
    await prisma.opportunity.update({ where: { id: o.id }, data: { leasableSqft: m.leasable, suitesTotal: m.suites } });
  }

  const D = (s: string) => new Date(s);
  const tenants: Record<string, Record<string, unknown>[]> = {
    [opp4.id]: [
      { name: "Boulangerie Mie & Co.", tenantType: "retail", status: "active", suite: "RC-01", areaSqft: 2600, leaseType: "nnn", baseRentMonthly: 6933, termStart: D("2024-03-01"), termEnd: D("2029-02-28"), deposit: 13866, escalationPct: 3, contactName: "Geneviève Côté" },
      { name: "Notaires Gagné & Associés", tenantType: "office", status: "active", suite: "200", areaSqft: 8500, leaseType: "net", baseRentMonthly: 18417, termStart: D("2023-09-01"), termEnd: D("2030-08-31"), deposit: 36834, escalationPct: 2.5, contactName: "Luc Gagné" },
      { name: "Studio Pixel", tenantType: "office", status: "active", suite: "210", areaSqft: 6200, leaseType: "gross", baseRentMonthly: 12400, termStart: D("2024-06-01"), termEnd: D("2027-05-31"), escalationPct: 2, contactName: "Amélie Roy" },
      { name: "Café Saint-Roch", tenantType: "retail", status: "signed", suite: "RC-02", areaSqft: 3400, leaseType: "nnn", baseRentMonthly: 8500, termStart: D("2026-01-01"), termEnd: D("2032-12-31"), deposit: 17000, escalationPct: 3, contactName: "Marc Bélanger" },
      { name: "Clinique Santé Plus", tenantType: "office", status: "active", suite: "300", areaSqft: 12000, leaseType: "net", baseRentMonthly: 25000, termStart: D("2024-11-01"), termEnd: D("2034-10-31"), deposit: 50000, escalationPct: 2.5, contactName: "Dre Hélène Fortin" },
      { name: "Assurances Rive-Sud", tenantType: "office", status: "active", suite: "310", areaSqft: 8300, leaseType: "net", baseRentMonthly: 17292, termStart: D("2025-02-01"), termEnd: D("2031-01-31"), escalationPct: 2.5, contactName: "Patrick Nadeau" },
      { name: "Cabinet Lemieux Avocats", tenantType: "office", status: "waitlist", areaSqft: 4000, expectedRentMonthly: 6800, waitlistRank: 1, contactName: "Sophie Lemieux" },
      { name: "Détail Mode QC", tenantType: "retail", status: "prospect", areaSqft: 2000, expectedRentMonthly: 6000, waitlistRank: 2, contactName: "Karine Dubé" },
    ],
    [opp5.id]: [
      { name: "Distribution Logipro inc.", tenantType: "industrial", status: "active", suite: "Aile A", areaSqft: 240000, leaseType: "nnn", baseRentMonthly: 180000, termStart: D("2025-04-01"), termEnd: D("2035-03-31"), deposit: 360000, escalationPct: 2, contactName: "Robert Lévesque" },
      { name: "Transport Cascade", tenantType: "industrial", status: "waitlist", areaSqft: 80000, expectedRentMonthly: 63333, waitlistRank: 1, contactName: "Nathalie Picard" },
    ],
    [opp1.id]: [
      { name: "Unité 304 — bail réservé", tenantType: "residential", status: "signed", suite: "304", areaSqft: 720, leaseType: "residential", baseRentMonthly: 2150, termStart: D("2026-09-01"), termEnd: D("2027-08-31"), deposit: 2150 },
      { name: "Unité 512 — bail réservé", tenantType: "residential", status: "signed", suite: "512", areaSqft: 910, leaseType: "residential", baseRentMonthly: 2650, termStart: D("2026-09-01"), termEnd: D("2027-08-31"), deposit: 2650 },
      { name: "Unité 208 — bail réservé", tenantType: "residential", status: "signed", suite: "208", areaSqft: 640, leaseType: "residential", baseRentMonthly: 1950, termStart: D("2026-10-01"), termEnd: D("2027-09-30"), deposit: 1950 },
      { name: "Unité 1102 — bail réservé", tenantType: "residential", status: "signed", suite: "1102", areaSqft: 1180, leaseType: "residential", baseRentMonthly: 3400, termStart: D("2026-09-01"), termEnd: D("2027-08-31"), deposit: 3400 },
      { name: "Unité 707 — bail réservé", tenantType: "residential", status: "signed", suite: "707", areaSqft: 850, leaseType: "residential", baseRentMonthly: 2500, termStart: D("2026-11-01"), termEnd: D("2027-10-31"), deposit: 2500 },
      { name: "Marie-Ève Tremblay", tenantType: "residential", status: "waitlist", areaSqft: 880, expectedRentMonthly: 2600, waitlistRank: 1, contactName: "Marie-Ève Tremblay", email: "me.tremblay@email.ca" },
      { name: "Jean Roy", tenantType: "residential", status: "waitlist", areaSqft: 520, expectedRentMonthly: 1750, waitlistRank: 2, contactName: "Jean Roy" },
      { name: "Famille Bélanger", tenantType: "residential", status: "waitlist", areaSqft: 920, expectedRentMonthly: 2700, waitlistRank: 3, contactName: "Éric Bélanger" },
      { name: "Arjun Singh", tenantType: "residential", status: "prospect", areaSqft: 640, expectedRentMonthly: 2100, waitlistRank: 4, contactName: "Arjun Singh" },
    ],
  };
  for (const [oppId, list] of Object.entries(tenants)) {
    for (const tnt of list) {
      await prisma.tenant.create({ data: { opportunityId: oppId, ...tnt } as any });
    }
  }

  // ---- Due diligence items ----
  const ddTemplates = [
    { category: "legal", title: "Vérification du titre de propriété", status: "complete" },
    { category: "legal", title: "Revue des servitudes et droits de passage", status: "in_progress" },
    { category: "environmental", title: "Étude environnementale Phase I", status: "complete" },
    { category: "environmental", title: "Étude environnementale Phase II (caractérisation des sols)", status: "in_progress" },
    { category: "zoning", title: "Confirmation du zonage et densité permise", status: "complete" },
    { category: "zoning", title: "Analyse du potentiel de dérogation / PPCMOI", status: "pending" },
    { category: "financial", title: "Pro forma et analyse de sensibilité", status: "in_progress" },
    { category: "technical", title: "Étude géotechnique", status: "pending" },
    { category: "market", title: "Étude de marché et absorption", status: "complete" },
  ];
  for (const opp of opps) {
    for (let i = 0; i < ddTemplates.length; i++) {
      const t = ddTemplates[i];
      await prisma.dueDiligenceItem.create({
        data: {
          opportunityId: opp.id, category: t.category, title: t.title,
          status: opp.stage === "sourcing" ? "pending" : t.status,
          owner: ["Marie Tremblay", "André Lévesque", "Équipe technique"][i % 3],
          dueDate: new Date(Date.now() + (i + 5) * 86400000),
          notes: t.status === "flagged" ? "Point à surveiller." : null,
        },
      });
    }
  }

  // ---- Documents ----
  const docTemplates = [
    { name: "Plan d'implantation préliminaire.pdf", category: "plan" },
    { name: "Promesse d'achat.pdf", category: "contract" },
    { name: "Étude environnementale Phase I.pdf", category: "study" },
    { name: "Pro forma financier.xlsx", category: "financial" },
    { name: "Certificat de localisation.pdf", category: "permit" },
  ];
  for (const opp of opps) {
    for (const d of docTemplates) {
      await prisma.document.create({
        data: { opportunityId: opp.id, name: d.name, category: d.category, uploadedBy: "Vincent Levesque", url: "#" },
      });
    }
  }

  // ---- Commitments ----
  await prisma.commitment.create({ data: { investorId: investors[0].id, opportunityId: opp1.id, instrument: "equity", amount: 6000000, status: "committed" } });
  await prisma.commitment.create({ data: { investorId: investors[1].id, opportunityId: opp1.id, instrument: "equity", amount: 3500000, status: "soft" } });
  await prisma.commitment.create({ data: { investorId: investors[2].id, opportunityId: opp1.id, instrument: "debt", amount: 40000000, status: "soft" } });
  await prisma.commitment.create({ data: { investorId: investors[3].id, opportunityId: opp3.id, instrument: "mezzanine", amount: 12000000, status: "committed" } });
  await prisma.commitment.create({ data: { investorId: investors[0].id, opportunityId: opp3.id, instrument: "equity", amount: 8000000, status: "funded" } });
  await prisma.commitment.create({ data: { investorId: investors[4].id, opportunityId: opp2.id, instrument: "equity", amount: 4000000, status: "soft" } });
  await prisma.commitment.create({ data: { investorId: investors[2].id, opportunityId: opp5.id, instrument: "debt", amount: 33000000, status: "committed" } });
  await prisma.commitment.create({ data: { investorId: investors[1].id, opportunityId: opp5.id, instrument: "equity", amount: 5000000, status: "soft" } });

  console.log("Seed complete:", { investors: investors.length, opportunities: 6, opp6: opp6.name });
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
