"use client";
import React, { createContext, useContext, useEffect, useState } from "react";

export type Locale = "fr" | "en";

type Dict = Record<string, { fr: string; en: string }>;

// Central translation dictionary
export const dict: Dict = {
  appName: { fr: "SYMPHONI", en: "SYMPHONI" },
  tagline: { fr: "Développement immobilier", en: "Real estate development" },
  // Auth
  login_title: { fr: "Connexion", en: "Sign in" },
  login_subtitle: { fr: "Accédez à votre plateforme de gestion.", en: "Access your management platform." },
  login_email: { fr: "Courriel", en: "Email" },
  login_password: { fr: "Mot de passe", en: "Password" },
  login_submit: { fr: "Se connecter", en: "Sign in" },
  login_error: { fr: "Courriel ou mot de passe invalide.", en: "Invalid email or password." },
  logout: { fr: "Déconnexion", en: "Sign out" },
  // Nav
  nav_dashboard: { fr: "Tableau de bord", en: "Dashboard" },
  nav_opportunities: { fr: "Opportunités", en: "Opportunities" },
  nav_dueDiligence: { fr: "Vérification diligente", en: "Due diligence" },
  nav_documents: { fr: "Documents", en: "Documents" },
  nav_investors: { fr: "Investisseurs", en: "Investors" },
  nav_leasing: { fr: "Location", en: "Leasing" },
  tab_leasing: { fr: "Location", en: "Leasing" },
  lease_rentRoll: { fr: "Registre des baux", en: "Rent roll" },
  lease_waitlist: { fr: "Liste d'attente", en: "Waiting list" },
  lease_tenant: { fr: "Locataire", en: "Tenant" },
  lease_suite: { fr: "Unité / Suite", en: "Unit / Suite" },
  lease_area: { fr: "Superficie", en: "Area" },
  lease_type: { fr: "Type de bail", en: "Lease type" },
  lease_rent: { fr: "Loyer (mois)", en: "Rent (mo.)" },
  lease_psf: { fr: "$/pi²/an", en: "$/sqft/yr" },
  lease_start: { fr: "Début", en: "Start" },
  lease_end: { fr: "Fin", en: "End" },
  lease_deposit: { fr: "Dépôt", en: "Deposit" },
  lease_status: { fr: "Statut", en: "Status" },
  lease_doc: { fr: "Bail (fichier)", en: "Lease (file)" },
  lease_escalation: { fr: "Indexation (%)", en: "Escalation (%)" },
  lease_addTenant: { fr: "Ajouter un locataire", en: "Add tenant" },
  lease_occupancy: { fr: "Taux d'occupation", en: "Occupancy" },
  lease_walt: { fr: "Durée moy. pondérée (WALT)", en: "Weighted avg lease term (WALT)" },
  lease_suites: { fr: "Unités occupées", en: "Suites occupied" },
  lease_waitCount: { fr: "En liste d'attente", en: "On waiting list" },
  lease_yrs: { fr: "ans", en: "yrs" },
  lease_contact: { fr: "Contact", en: "Contact" },
  lease_tenantType: { fr: "Type de locataire", en: "Tenant type" },
  lease_site: { fr: "Site", en: "Site" },
  lease_portfolio: { fr: "Sommaire du portefeuille", en: "Portfolio summary" },
  lease_rank: { fr: "Rang", en: "Rank" },
  lease_expected: { fr: "Loyer souhaité (mois)", en: "Target rent (mo.)" },
  lease_perMonth: { fr: "/mois", en: "/mo" },
  lease_noLeasable: { fr: "Superficie locative non définie", en: "No leasable area set" },
  lease_annualRent: { fr: "Loyer annuel en vigueur", en: "In-place annual rent" },
  lease_totalArea: { fr: "Superficie locative totale", en: "Total leasable area" },
  doc_file: { fr: "Fichier", en: "File" },
  // Dashboard
  dash_pipeline_value: { fr: "Valeur du pipeline", en: "Pipeline value" },
  dash_active_deals: { fr: "Projets actifs", en: "Active deals" },
  dash_capital_committed: { fr: "Capital engagé", en: "Capital committed" },
  dash_total_units: { fr: "Unités totales", en: "Total units" },
  dash_by_stage: { fr: "Par étape", en: "By stage" },
  dash_by_asset: { fr: "Par type d'actif", en: "By asset type" },
  dash_recent: { fr: "Opportunités récentes", en: "Recent opportunities" },
  dash_dd_progress: { fr: "Avancement vérification diligente", en: "Due diligence progress" },
  // Opportunities
  opp_board: { fr: "Tableau", en: "Board" },
  opp_table: { fr: "Liste", en: "Table" },
  opp_new: { fr: "Nouvelle opportunité", en: "New opportunity" },
  opp_name: { fr: "Nom du projet", en: "Project name" },
  opp_location: { fr: "Emplacement", en: "Location" },
  opp_assetType: { fr: "Type d'actif", en: "Asset type" },
  opp_stage: { fr: "Étape", en: "Stage" },
  opp_status: { fr: "Statut", en: "Status" },
  opp_units: { fr: "Unités", en: "Units" },
  opp_zoning: { fr: "Zonage", en: "Zoning" },
  opp_askingPrice: { fr: "Prix demandé", en: "Asking price" },
  opp_estCost: { fr: "Coût estimé", en: "Est. cost" },
  opp_estValue: { fr: "Valeur estimée", en: "Est. value" },
  opp_targetIrr: { fr: "TRI cible", en: "Target IRR" },
  opp_landArea: { fr: "Superficie terrain", en: "Land area" },
  opp_buildable: { fr: "Superficie constructible", en: "Buildable area" },
  opp_address: { fr: "Adresse", en: "Address" },
  opp_city: { fr: "Ville", en: "City" },
  opp_province: { fr: "Province", en: "Province" },
  opp_postalCode: { fr: "Code postal", en: "Postal code" },
  opp_description: { fr: "Description", en: "Description" },
  opp_overview: { fr: "Aperçu", en: "Overview" },
  opp_characteristics: { fr: "Caractéristiques", en: "Characteristics" },
  opp_financials: { fr: "Données financières", en: "Financials" },
  // Tabs
  tab_overview: { fr: "Aperçu", en: "Overview" },
  tab_dueDiligence: { fr: "Vérification diligente", en: "Due diligence" },
  tab_documents: { fr: "Documents", en: "Documents" },
  tab_investors: { fr: "Investisseurs", en: "Investors" },
  // DD
  dd_category: { fr: "Catégorie", en: "Category" },
  dd_title: { fr: "Élément", en: "Item" },
  dd_owner: { fr: "Responsable", en: "Owner" },
  dd_dueDate: { fr: "Échéance", en: "Due date" },
  dd_notes: { fr: "Notes", en: "Notes" },
  dd_add: { fr: "Ajouter un élément", en: "Add item" },
  dd_project: { fr: "Projet", en: "Project" },
  // Documents
  doc_name: { fr: "Nom", en: "Name" },
  doc_category: { fr: "Catégorie", en: "Category" },
  doc_uploadedBy: { fr: "Ajouté par", en: "Uploaded by" },
  doc_date: { fr: "Date", en: "Date" },
  doc_add: { fr: "Ajouter un document", en: "Add document" },
  doc_link: { fr: "Lien / chemin", en: "Link / path" },
  // Investors
  inv_name: { fr: "Investisseur", en: "Investor" },
  inv_type: { fr: "Type", en: "Type" },
  inv_contact: { fr: "Contact", en: "Contact" },
  inv_email: { fr: "Courriel", en: "Email" },
  inv_phone: { fr: "Téléphone", en: "Phone" },
  inv_capacity: { fr: "Capacité", en: "Capacity" },
  inv_committed: { fr: "Engagé", en: "Committed" },
  inv_add: { fr: "Nouvel investisseur", en: "New investor" },
  inv_commitments: { fr: "Engagements de capital", en: "Capital commitments" },
  inv_instrument: { fr: "Instrument", en: "Instrument" },
  inv_amount: { fr: "Montant", en: "Amount" },
  inv_addCommitment: { fr: "Ajouter un engagement", en: "Add commitment" },
  // Common
  save: { fr: "Enregistrer", en: "Save" },
  cancel: { fr: "Annuler", en: "Cancel" },
  delete: { fr: "Supprimer", en: "Delete" },
  edit: { fr: "Modifier", en: "Edit" },
  close: { fr: "Fermer", en: "Close" },
  none: { fr: "—", en: "—" },
  back: { fr: "Retour", en: "Back" },
  search: { fr: "Rechercher…", en: "Search…" },
  all: { fr: "Tous", en: "All" },
  total: { fr: "Total", en: "Total" },
  noData: { fr: "Aucune donnée", en: "No data" },
  confirmDelete: { fr: "Confirmer la suppression ?", en: "Confirm deletion?" },
};

const LangContext = createContext<{ locale: Locale; setLocale: (l: Locale) => void }>({
  locale: "fr",
  setLocale: () => {},
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("fr");
  useEffect(() => {
    const saved = (typeof window !== "undefined" && window.localStorage.getItem("locale")) as Locale | null;
    if (saved === "fr" || saved === "en") setLocaleState(saved);
  }, []);
  const setLocale = (l: Locale) => {
    setLocaleState(l);
    if (typeof window !== "undefined") window.localStorage.setItem("locale", l);
  };
  return <LangContext.Provider value={{ locale, setLocale }}>{children}</LangContext.Provider>;
}

export function useLocale() {
  return useContext(LangContext);
}

export function useT() {
  const { locale } = useContext(LangContext);
  return (key: string) => dict[key]?.[locale] ?? key;
}
