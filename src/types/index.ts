export type UserRole = 'USER' | 'ADMIN';

export type InvoiceStatus = 'En attente' | 'Payée' | 'Rejetée';

export type PaymentType = 'Virement bancaire' | 'Chèque' | 'Espèces' | 'Carte bancaire';

export type CalculationMethod = 'simple' | 'ligne_remise' | 'globale_remise' | 'categorie_tva';

export interface User {
  id: string;
  email: string;
  nom: string;
  role: UserRole;
}

export interface Client {
  id: string;
  nom: string;
  email: string;
  tel: string;
  adresse: string;
  createdAt: string;
}

export interface Categorie {
  id: number;
  nom: string;
  tva: number; // Pourcentage de TVA (0, 10, 20)
}

export interface Article {
  id: number;
  designation: string;
  prix_unitaire: number;
  categorie_id: number;
}

export interface LigneFacture {
  id: string;
  article_id: number;
  designation: string;
  quantite: number;
  prix_unitaire: number;
  remise?: number; // Pourcentage de remise
  sous_total: number;
  total: number;
}

export interface Facture {
  id: string;
  numero: string;
  date_creation: string;
  client_id: string;
  client?: Client;
  articles: LigneFacture[];
  total_ht: number;
  tva: number;
  remise_globale?: number; // Pourcentage de remise globale
  total_ttc: number;
  statut: InvoiceStatus;
  date_depot?: string;
  date_encaissement?: string;
  type_virement?: PaymentType;
  validated_by_admin: boolean;
  created_by: string; // User ID
  calculation_method: CalculationMethod;
}

export interface DashboardStats {
  total_factures: number;
  total_encaisse: number;
  factures_en_attente: number;
  factures_rejetees: number;
  montant_moyen: number;
  ca_mensuel: { mois: string; montant: number }[];
}
