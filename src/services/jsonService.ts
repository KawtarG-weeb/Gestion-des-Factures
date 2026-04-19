import { Article, Categorie } from '../types';

// Mock data storage
let categories: Categorie[] = [
  { id: 1, nom: 'Informatique', tva: 20 },
  { id: 2, nom: 'Services', tva: 10 },
  { id: 3, nom: 'Formation', tva: 0 },
];

let articles: Article[] = [
  { id: 1, designation: 'Ordinateur portable', prix_unitaire: 800, categorie_id: 1 },
  { id: 2, designation: 'Formation React', prix_unitaire: 1500, categorie_id: 3 },
  { id: 3, designation: 'Consultation technique', prix_unitaire: 350, categorie_id: 2 },
  { id: 4, designation: 'Licence logicielle', prix_unitaire: 250, categorie_id: 1 },
];

// CATEGORIES
export const getCategories = async (): Promise<Categorie[]> => {
  // TODO: Replace with fetch to JSON Server
  return new Promise((resolve) => {
    setTimeout(() => resolve([...categories]), 200);
  });
};

export const createCategorie = async (categorie: Omit<Categorie, 'id'>): Promise<Categorie> => {
  // TODO: Replace with POST to JSON Server
  const newCategorie: Categorie = {
    ...categorie,
    id: Math.max(...categories.map((c) => c.id), 0) + 1,
  };
  categories.push(newCategorie);
  return new Promise((resolve) => {
    setTimeout(() => resolve(newCategorie), 300);
  });
};

export const updateCategorie = async (id: number, data: Partial<Categorie>): Promise<Categorie> => {
  // TODO: Replace with PUT to JSON Server
  const index = categories.findIndex((c) => c.id === id);
  if (index !== -1) {
    categories[index] = { ...categories[index], ...data };
  }
  return new Promise((resolve) => {
    setTimeout(() => resolve(categories[index]), 300);
  });
};

export const deleteCategorie = async (id: number): Promise<void> => {
  // TODO: Replace with DELETE to JSON Server
  categories = categories.filter((c) => c.id !== id);
  return new Promise((resolve) => {
    setTimeout(() => resolve(), 200);
  });
};

// ARTICLES
export const getArticles = async (): Promise<Article[]> => {
  // TODO: Replace with fetch to JSON Server
  return new Promise((resolve) => {
    setTimeout(() => resolve([...articles]), 200);
  });
};

export const getArticleById = async (id: number): Promise<Article | undefined> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(articles.find((a) => a.id === id)), 200);
  });
};

export const createArticle = async (article: Omit<Article, 'id'>): Promise<Article> => {
  // TODO: Replace with POST to JSON Server
  const newArticle: Article = {
    ...article,
    id: Math.max(...articles.map((a) => a.id), 0) + 1,
  };
  articles.push(newArticle);
  return new Promise((resolve) => {
    setTimeout(() => resolve(newArticle), 300);
  });
};

export const updateArticle = async (id: number, data: Partial<Article>): Promise<Article> => {
  // TODO: Replace with PUT to JSON Server
  const index = articles.findIndex((a) => a.id === id);
  if (index !== -1) {
    articles[index] = { ...articles[index], ...data };
  }
  return new Promise((resolve) => {
    setTimeout(() => resolve(articles[index]), 300);
  });
};

export const deleteArticle = async (id: number): Promise<void> => {
  // TODO: Replace with DELETE to JSON Server
  articles = articles.filter((a) => a.id !== id);
  return new Promise((resolve) => {
    setTimeout(() => resolve(), 200);
  });
};
