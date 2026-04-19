# Guide d'Intégration Firebase et JSON Server

Ce document explique comment intégrer manuellement Firebase Realtime Database et JSON Server dans cette application de gestion de factures.

## 📋 Architecture Actuelle

L'application utilise actuellement des **services mockés** pour simuler les données :
- `src/services/firebaseService.ts` - Simule Firebase (clients, factures)
- `src/services/jsonService.ts` - Simule JSON Server (articles, catégories)

## 🔥 Intégration Firebase Realtime Database

### 1. Installation

```bash
pnpm add firebase
```

### 2. Configuration Firebase

Créez `src/config/firebase.ts` :

```typescript
import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyBmCFQ-42p1G6sndzutrWLJPKhR3a9sMJI",
  authDomain: "gestion-facture-12727.firebaseapp.com",
  projectId: "gestion-facture-12727",
  storageBucket: "gestion-facture-12727.firebasestorage.app",
  messagingSenderId: "91397935403",
  appId: "1:91397935403:web:f7df9977602ddfd70f756e",
  measurementId: "G-YWEGPZ24ZP"

};

const app = initializeApp(firebaseConfig);
export const database = getDatabase(app);
export const auth = getAuth(app);
```

### 3. Mise à jour de firebaseService.ts

Remplacez le contenu de `src/services/firebaseService.ts` :

```typescript
import { database } from '../config/firebase';
import { ref, push, set, get, update, remove, query, orderByChild } from 'firebase/database';
import { Client, Facture } from '../types';

// CLIENTS
export const getClients = async (): Promise<Client[]> => {
  const clientsRef = ref(database, 'clients');
  const snapshot = await get(clientsRef);
  
  if (!snapshot.exists()) return [];
  
  const data = snapshot.val();
  return Object.keys(data).map(key => ({
    id: key,
    ...data[key]
  }));
};

export const createClient = async (client: Omit<Client, 'id' | 'createdAt'>): Promise<Client> => {
  const clientsRef = ref(database, 'clients');
  const newClientRef = push(clientsRef);
  
  const newClient = {
    ...client,
    createdAt: new Date().toISOString()
  };
  
  await set(newClientRef, newClient);
  
  return {
    id: newClientRef.key!,
    ...newClient
  };
};

export const updateClient = async (id: string, data: Partial<Client>): Promise<Client> => {
  const clientRef = ref(database, `clients/${id}`);
  await update(clientRef, data);
  
  const snapshot = await get(clientRef);
  return {
    id,
    ...snapshot.val()
  };
};

export const deleteClient = async (id: string): Promise<void> => {
  const clientRef = ref(database, `clients/${id}`);
  await remove(clientRef);
};

// FACTURES - Même logique pour les factures
export const getFactures = async (): Promise<Facture[]> => {
  const facturesRef = ref(database, 'factures');
  const snapshot = await get(facturesRef);
  
  if (!snapshot.exists()) return [];
  
  const data = snapshot.val();
  return Object.keys(data).map(key => ({
    id: key,
    ...data[key]
  }));
};

// Ajoutez les autres fonctions CRUD pour les factures...
```

### 4. Mise à jour de AuthContext.tsx

Remplacez l'authentification mockée :

```typescript
import { auth } from '../config/firebase';
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';

// Dans AuthProvider, utilisez onAuthStateChanged pour la persistance
useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
    if (firebaseUser) {
      // Récupérer le rôle depuis Firebase Database
      const userRef = ref(database, `users/${firebaseUser.uid}`);
      const snapshot = await get(userRef);
      const userData = snapshot.val();
      
      setUser({
        id: firebaseUser.uid,
        email: firebaseUser.email!,
        nom: userData.nom,
        role: userData.role
      });
    } else {
      setUser(null);
    }
  });
  
  return () => unsubscribe();
}, []);

const login = async (email: string, password: string) => {
  await signInWithEmailAndPassword(auth, email, password);
};

const logout = async () => {
  await signOut(auth);
};
```

### 5. Structure Firebase Database

```json
{
  "users": {
    "userId1": {
      "nom": "Jean Dupont",
      "email": "jean@example.com",
      "role": "USER"
    },
    "userId2": {
      "nom": "Admin Principal",
      "email": "admin@example.com",
      "role": "ADMIN"
    }
  },
  "clients": {
    "clientId1": {
      "nom": "Société ABC",
      "email": "contact@abc.com",
      "tel": "0123456789",
      "adresse": "123 Rue de la Paix, 75001 Paris",
      "createdAt": "2026-04-19T10:00:00.000Z"
    }
  },
  "factures": {
    "factureId1": {
      "numero": "FAC-2026-001",
      "date_creation": "2026-01-15",
      "client_id": "clientId1",
      "articles": [...],
      "total_ht": 1600,
      "tva": 320,
      "total_ttc": 1920,
      "statut": "Payée",
      "validated_by_admin": true,
      "created_by": "userId1"
    }
  }
}
```

## 🔧 Intégration JSON Server

### 1. Installation

```bash
pnpm add json-server -D
```

### 2. Créer db.json

Créez `db.json` à la racine :

```json
{
  "articles": [
    {
      "id": 1,
      "designation": "Ordinateur portable",
      "prix_unitaire": 800,
      "categorie_id": 1
    },
    {
      "id": 2,
      "designation": "Formation React",
      "prix_unitaire": 1500,
      "categorie_id": 3
    }
  ],
  "categories": [
    {
      "id": 1,
      "nom": "Informatique",
      "tva": 20
    },
    {
      "id": 2,
      "nom": "Services",
      "tva": 10
    },
    {
      "id": 3,
      "nom": "Formation",
      "tva": 0
    }
  ]
}
```

### 3. Ajouter le script dans package.json

```json
{
  "scripts": {
    "json-server": "json-server --watch db.json --port 3001"
  }
}
```

### 4. Mise à jour de jsonService.ts

```typescript
const API_URL = 'http://localhost:3001';

// CATEGORIES
export const getCategories = async (): Promise<Categorie[]> => {
  const response = await fetch(`${API_URL}/categories`);
  return response.json();
};

export const createCategorie = async (categorie: Omit<Categorie, 'id'>): Promise<Categorie> => {
  const response = await fetch(`${API_URL}/categories`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(categorie)
  });
  return response.json();
};

export const updateCategorie = async (id: number, data: Partial<Categorie>): Promise<Categorie> => {
  const response = await fetch(`${API_URL}/categories/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return response.json();
};

export const deleteCategorie = async (id: number): Promise<void> => {
  await fetch(`${API_URL}/categories/${id}`, {
    method: 'DELETE'
  });
};

// ARTICLES - Même logique
```

## 🚀 Démarrage

```bash
# Terminal 1 - JSON Server
pnpm json-server

# Terminal 2 - Application React
pnpm dev
```

## 🔐 Règles de Sécurité Firebase

Dans Firebase Console > Realtime Database > Rules :

```json
{
  "rules": {
    "users": {
      "$uid": {
        ".read": "$uid === auth.uid",
        ".write": "$uid === auth.uid"
      }
    },
    "clients": {
      ".read": "auth != null",
      ".write": "auth != null"
    },
    "factures": {
      ".read": "auth != null",
      ".write": "auth != null",
      ".indexOn": ["created_by", "client_id", "statut"]
    }
  }
}
```

## ✅ Checklist d'Intégration

- [ ] Créer un projet Firebase
- [ ] Activer Realtime Database
- [ ] Activer Authentication (Email/Password)
- [ ] Copier les credentials Firebase
- [ ] Installer firebase SDK
- [ ] Remplacer firebaseService.ts
- [ ] Remplacer AuthContext.tsx
- [ ] Créer db.json
- [ ] Installer json-server
- [ ] Remplacer jsonService.ts
- [ ] Configurer les règles de sécurité Firebase
- [ ] Tester l'authentification
- [ ] Tester les opérations CRUD

## 📝 Notes

- Les services mockés actuels utilisent la même interface que les services réels
- Vous pouvez remplacer les fichiers progressivement
- Commencez par Firebase Auth, puis Realtime Database, puis JSON Server
- Testez chaque étape avant de passer à la suivante
