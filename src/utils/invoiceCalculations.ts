import { LigneFacture, CalculationMethod, Categorie } from '../types';

export interface CalculationResult {
  total_ht: number;
  tva: number;
  total_ttc: number;
}

// Méthode 1: Simple HT + TVA (20%)
export const calculateSimple = (lignes: LigneFacture[]): CalculationResult => {
  const total_ht = lignes.reduce((sum, ligne) => sum + ligne.total, 0);
  const tva = total_ht * 0.2;
  const total_ttc = total_ht + tva;

  return { total_ht, tva, total_ttc };
};

// Méthode 2: Remise par ligne
export const calculateLigneRemise = (lignes: LigneFacture[]): CalculationResult => {
  const total_ht = lignes.reduce((sum, ligne) => {
    const sous_total = ligne.quantite * ligne.prix_unitaire;
    const remise = ligne.remise ? sous_total * (ligne.remise / 100) : 0;
    return sum + (sous_total - remise);
  }, 0);

  const tva = total_ht * 0.2;
  const total_ttc = total_ht + tva;

  return { total_ht, tva, total_ttc };
};

// Méthode 3: Remise globale
export const calculateGlobaleRemise = (
  lignes: LigneFacture[],
  remise_globale: number = 0
): CalculationResult => {
  const total_ht_avant_remise = lignes.reduce((sum, ligne) => sum + ligne.total, 0);
  const remise = total_ht_avant_remise * (remise_globale / 100);
  const total_ht = total_ht_avant_remise - remise;
  const tva = total_ht * 0.2;
  const total_ttc = total_ht + tva;

  return { total_ht, tva, total_ttc };
};

// Méthode 4: TVA par catégorie
export const calculateCategorieTVA = (
  lignes: LigneFacture[],
  categories: Categorie[],
  articleCategories: Map<number, number> // Map article_id -> categorie_id
): CalculationResult => {
  let total_ht = 0;
  let total_tva = 0;

  lignes.forEach((ligne) => {
    const ligne_ht = ligne.quantite * ligne.prix_unitaire;
    total_ht += ligne_ht;

    const categorie_id = articleCategories.get(ligne.article_id);
    const categorie = categories.find((c) => c.id === categorie_id);
    const taux_tva = categorie ? categorie.tva / 100 : 0.2;

    total_tva += ligne_ht * taux_tva;
  });

  const total_ttc = total_ht + total_tva;

  return { total_ht, tva: total_tva, total_ttc };
};

// Calculateur général
export const calculateInvoice = (
  lignes: LigneFacture[],
  method: CalculationMethod,
  remise_globale: number = 0,
  categories: Categorie[] = [],
  articleCategories: Map<number, number> = new Map()
): CalculationResult => {
  switch (method) {
    case 'simple':
      return calculateSimple(lignes);
    case 'ligne_remise':
      return calculateLigneRemise(lignes);
    case 'globale_remise':
      return calculateGlobaleRemise(lignes, remise_globale);
    case 'categorie_tva':
      return calculateCategorieTVA(lignes, categories, articleCategories);
    default:
      return calculateSimple(lignes);
  }
};

// Générer un numéro de facture
export const generateInvoiceNumber = (count: number): string => {
  const year = new Date().getFullYear();
  const number = String(count + 1).padStart(3, '0');
  return `FAC-${year}-${number}`;
};
