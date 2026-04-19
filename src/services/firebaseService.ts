import { Client, Facture, InvoiceStatus, PaymentType } from '../types';

// Mock data storage
let clients: Client[] = [
  {
    id: '1',
    nom: 'Société ABC',
    email: 'contact@abc.com',
    tel: '0123456789',
    adresse: '123 Rue de la Paix, 75001 Paris',
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    nom: 'Entreprise XYZ',
    email: 'info@xyz.fr',
    tel: '0987654321',
    adresse: '456 Avenue des Champs, 69000 Lyon',
    createdAt: new Date().toISOString(),
  },
];

let factures: Facture[] = [
  {
    id: '1',
    numero: 'FAC-2026-001',
    date_creation: '2026-01-15',
    client_id: '1',
    articles: [
      {
        id: '1',
        article_id: 1,
        designation: 'Ordinateur portable',
        quantite: 2,
        prix_unitaire: 800,
        sous_total: 1600,
        total: 1600,
      },
    ],
    total_ht: 1600,
    tva: 320,
    total_ttc: 1920,
    statut: 'Payée' as InvoiceStatus,
    date_depot: '2026-01-20',
    date_encaissement: '2026-02-15',
    type_virement: 'Virement bancaire' as PaymentType,
    validated_by_admin: true,
    created_by: 'user1',
    calculation_method: 'simple',
  },
  {
    id: '2',
    numero: 'FAC-2026-002',
    date_creation: '2026-02-10',
    client_id: '2',
    articles: [
      {
        id: '2',
        article_id: 2,
        designation: 'Formation React',
        quantite: 1,
        prix_unitaire: 1500,
        sous_total: 1500,
        total: 1500,
      },
    ],
    total_ht: 1500,
    tva: 0,
    total_ttc: 1500,
    statut: 'En attente' as InvoiceStatus,
    validated_by_admin: false,
    created_by: 'user1',
    calculation_method: 'categorie_tva',
  },
];

// CLIENTS
export const getClients = async (): Promise<Client[]> => {
  // TODO: Replace with Firebase Realtime Database call
  return new Promise((resolve) => {
    setTimeout(() => resolve([...clients]), 300);
  });
};

export const getClientById = async (id: string): Promise<Client | undefined> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(clients.find((c) => c.id === id)), 200);
  });
};

export const createClient = async (client: Omit<Client, 'id' | 'createdAt'>): Promise<Client> => {
  // TODO: Replace with Firebase push()
  const newClient: Client = {
    ...client,
    id: `${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  clients.push(newClient);
  return new Promise((resolve) => {
    setTimeout(() => resolve(newClient), 300);
  });
};

export const updateClient = async (id: string, data: Partial<Client>): Promise<Client> => {
  // TODO: Replace with Firebase update()
  const index = clients.findIndex((c) => c.id === id);
  if (index !== -1) {
    clients[index] = { ...clients[index], ...data };
  }
  return new Promise((resolve) => {
    setTimeout(() => resolve(clients[index]), 300);
  });
};

export const deleteClient = async (id: string): Promise<void> => {
  // TODO: Replace with Firebase remove()
  clients = clients.filter((c) => c.id !== id);
  return new Promise((resolve) => {
    setTimeout(() => resolve(), 200);
  });
};

// FACTURES
export const getFactures = async (): Promise<Facture[]> => {
  // TODO: Replace with Firebase Realtime Database call
  return new Promise((resolve) => {
    setTimeout(() => resolve([...factures]), 300);
  });
};

export const getFactureById = async (id: string): Promise<Facture | undefined> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(factures.find((f) => f.id === id)), 200);
  });
};

export const createFacture = async (facture: Omit<Facture, 'id'>): Promise<Facture> => {
  // TODO: Replace with Firebase push()
  const newFacture: Facture = {
    ...facture,
    id: `${Date.now()}`,
  };
  factures.push(newFacture);
  return new Promise((resolve) => {
    setTimeout(() => resolve(newFacture), 300);
  });
};

export const updateFacture = async (id: string, data: Partial<Facture>): Promise<Facture> => {
  // TODO: Replace with Firebase update()
  const index = factures.findIndex((f) => f.id === id);
  if (index !== -1) {
    factures[index] = { ...factures[index], ...data };
  }
  return new Promise((resolve) => {
    setTimeout(() => resolve(factures[index]), 300);
  });
};

export const deleteFacture = async (id: string): Promise<void> => {
  // TODO: Replace with Firebase remove()
  factures = factures.filter((f) => f.id !== id);
  return new Promise((resolve) => {
    setTimeout(() => resolve(), 200);
  });
};
