# 🧾 Application de Gestion de Factures

Application web complète de gestion de factures développée avec React, Material UI, Firebase et JSON Server.

## ✨ Fonctionnalités

### 👤 Interface Utilisateur (Comptable/Agent)

- **Gestion Clients**
  - CRUD complet (Créer, Lire, Modifier, Supprimer)
  - Formulaire avec validation (Formik + Yup)
  
- **Création de Factures**
  - Sélection client
  - Ajout dynamique d'articles
  - 4 méthodes de calcul :
    - Simple HT + TVA 20%
    - Remise par ligne
    - Remise globale
    - TVA différenciée par catégorie
  - Calcul automatique (HT, TVA, TTC)
  
- **Suivi de Factures**
  - Date de dépôt
  - Date d'encaissement
  - Type de virement (bancaire, chèque, espèces, carte)
  - Statut (En attente, Payée, Rejetée)
  
- **Génération PDF**
  - Export PDF avec jsPDF
  - Logo entreprise
  - Détails client
  - Tableau articles
  - Totaux formatés
  
- **Dashboard Personnel**
  - Total factures créées
  - Total encaissé
  - Factures en attente
  - Factures rejetées

### 👑 Interface Administrateur

- **Dashboard Global**
  - KPIs complets
  - Graphiques analytiques (Recharts)
  - Chiffre d'affaires mensuel
  - Montant moyen par facture
  
- **Validation de Factures**
  - Liste des factures en attente
  - Détails complets
  - Validation/Rejet
  
- **Gestion Paramètres**
  - CRUD Articles
  - CRUD Catégories
  - Configuration TVA par catégorie

## 🛠 Technologies Utilisées

- **Frontend**: React 18.3.1 + TypeScript
- **UI Library**: Material UI 7.3.5
- **Graphiques**: Recharts 2.15.2
- **Formulaires**: Formik 2.4.9 + Yup 1.7.1
- **PDF**: jsPDF 4.2.1 + jsPDF-autotable 5.0.7
- **Backend (à intégrer)**: 
  - Firebase Realtime Database (clients, factures)
  - JSON Server (articles, catégories)

## 📁 Structure du Projet

```
src/
├── app/
│   ├── App.tsx                 # Point d'entrée principal
│   └── components/
│       └── ui/                 # Composants UI réutilisables
├── components/
│   ├── Layout.tsx              # Layout avec navigation
│   ├── LoginPage.tsx           # Page de connexion
│   ├── user/                   # Pages utilisateur
│   │   ├── UserDashboard.tsx
│   │   ├── ClientsPage.tsx
│   │   ├── FacturesPage.tsx
│   │   └── CreateInvoicePage.tsx
│   └── admin/                  # Pages admin
│       ├── AdminDashboard.tsx
│       ├── ValidationPage.tsx
│       └── SettingsPage.tsx
├── contexts/
│   └── AuthContext.tsx         # Gestion authentification
├── services/
│   ├── firebaseService.ts      # Service Firebase (mocké)
│   └── jsonService.ts          # Service JSON Server (mocké)
├── types/
│   └── index.ts                # Types TypeScript
└── utils/
    ├── invoiceCalculations.ts  # Calculs de factures
    └── pdfGenerator.ts         # Génération PDF
```

## 🚀 Démarrage Rapide

### Installation

```bash
pnpm install
```

### Lancement

L'application utilise actuellement des **données mockées**. Aucune configuration backend n'est nécessaire pour tester.

```bash
# L'application est déjà en cours d'exécution dans l'environnement Figma Make
# Utilisez l'aperçu fourni par Make
```

### Connexion

**Mode Développement** - Authentification automatique :

- **Utilisateur** : Automatiquement connecté comme "Jean Dupont" (USER)
- **Admin** : Changez de rôle depuis la page de connexion

Pour tester différents rôles :
1. Déconnectez-vous
2. Sélectionnez le rôle (USER ou ADMIN)
3. Entrez n'importe quel email/mot de passe
4. Connexion automatique

## 📊 Données de Démonstration

### Clients Pré-chargés
- Société ABC (Paris)
- Entreprise XYZ (Lyon)

### Articles Pré-chargés
- Ordinateur portable (800€, Informatique, TVA 20%)
- Formation React (1500€, Formation, TVA 0%)
- Consultation technique (350€, Services, TVA 10%)
- Licence logicielle (250€, Informatique, TVA 20%)

### Catégories Pré-chargées
- Informatique (TVA 20%)
- Services (TVA 10%)
- Formation (TVA 0%)

## 🔧 Intégration Backend Manuelle

L'application est prête pour l'intégration de Firebase et JSON Server. Consultez **INTEGRATION_FIREBASE.md** pour le guide complet.

### Étapes principales :

1. **Firebase Realtime Database**
   - Créer un projet Firebase
   - Activer Realtime Database
   - Activer Authentication
   - Remplacer `firebaseService.ts`

2. **JSON Server**
   - Créer `db.json`
   - Installer json-server
   - Lancer le serveur
   - Remplacer `jsonService.ts`

## 🧮 Méthodes de Calcul de Factures

### 1. Simple HT + TVA (20%)
```
Total HT = Σ(quantité × prix)
TVA = Total HT × 20%
Total TTC = HT + TVA
```

### 2. Remise par Ligne
```
Pour chaque ligne:
  Sous-total = quantité × prix
  Remise = sous-total × (% remise)
  Total ligne = sous-total - remise
Total HT = Σ(total ligne)
TVA = Total HT × 20%
```

### 3. Remise Globale
```
Total HT = Σ(quantité × prix)
Remise = Total HT × (% remise globale)
Total HT final = Total HT - Remise
TVA = Total HT final × 20%
```

### 4. TVA par Catégorie
```
Pour chaque ligne:
  HT ligne = quantité × prix
  TVA ligne = HT ligne × (TVA catégorie)
Total HT = Σ(HT ligne)
Total TVA = Σ(TVA ligne)
Total TTC = Total HT + Total TVA
```

## 📄 Génération de PDF

Les PDFs générés incluent :
- Logo et informations entreprise
- Numéro et date de facture
- Coordonnées client
- Tableau détaillé des articles
- Calcul des totaux (HT, TVA, Remises, TTC)
- Informations de paiement (si disponibles)

## 🔐 Rôles et Permissions

### USER (Comptable/Agent)
- ✅ Créer/Modifier clients
- ✅ Créer factures
- ✅ Voir ses propres factures
- ✅ Ajouter informations de suivi
- ✅ Générer PDF
- ❌ Valider factures
- ❌ Modifier paramètres

### ADMIN (Administrateur)
- ✅ Voir toutes les factures
- ✅ Valider/Rejeter factures
- ✅ Gérer articles et catégories
- ✅ Accès dashboard global
- ✅ Voir statistiques complètes
- ❌ Créer factures (optionnel)

## 🎨 Personnalisation

### Modifier les informations de l'entreprise

Éditez `src/utils/pdfGenerator.ts` :

```typescript
doc.text('Votre Entreprise', 14, 35);
doc.text('123 Rue de l\'Exemple', 14, 40);
doc.text('75001 Paris', 14, 45);
doc.text('Tél: 01 23 45 67 89', 14, 50);
```

### Ajouter un logo

Dans `pdfGenerator.ts`, ajoutez avant le texte :

```typescript
const logo = '/path/to/logo.png';
doc.addImage(logo, 'PNG', 14, 20, 50, 20);
```

## 🚧 Évolutions Futures

- [ ] Export Excel
- [ ] Envoi facture par email
- [ ] Gestion multi-devise
- [ ] Multi-société
- [ ] Signature électronique
- [ ] Archivage annuel
- [ ] Notifications en temps réel
- [ ] Historique des modifications
- [ ] Rapports avancés
- [ ] API REST publique

## 📞 Support

Pour toute question concernant l'intégration Firebase, consultez :
- Documentation Firebase : https://firebase.google.com/docs
- Documentation JSON Server : https://github.com/typicode/json-server

## 📝 Licence

Ce projet est un exemple éducatif pour la gestion de factures.

---

**Note** : Cette application utilise actuellement des données mockées. Pour une utilisation en production, intégrez Firebase Realtime Database et JSON Server selon le guide **INTEGRATION_FIREBASE.md**.
