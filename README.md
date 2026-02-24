# Grouping Web

Grouping est une plateforme web permettant aux utilisateurs de partager des **kilos de bagages** et des **espaces de conteneurs** pour le transport de marchandises et effets personnels à travers le monde. L'application met en relation des voyageurs disposant d'espace disponible dans leurs bagages ou conteneurs avec des personnes souhaitant expédier des colis.

## Fonctionnalités

### Annonces
- **Publication d'annonces** de partage de kilos de bagages (transport aérien) et d'espaces de conteneurs (transport maritime)
- **Recherche avancée** par pays/ville de départ et d'arrivée, mois de départ et type de transport
- **Départs imminents** : section dédiée aux annonces dont le départ est proche
- **Détail d'annonce** : caractéristiques complètes (poids disponible, prix au kilo, compagnie aérienne/maritime, taille du conteneur, etc.)

### Carte interactive
- Visualisation des annonces sur une **Google Map**
- Marqueurs personnalisés pour différencier les annonces de kilos et de conteneurs
- Ajustement automatique du zoom selon les annonces affichées

### Messagerie en temps réel
- **Chat en temps réel** via Socket.IO entre utilisateurs
- Envoi de messages texte, images, documents PDF et messages vocaux
- Indicateur de présence en ligne
- Historique des conversations

### Chatbot
- **Assistant virtuel Grouping** accessible depuis un bouton flottant
- Communication via Socket.IO avec un serveur chatbot dédié
- Sanitisation des messages (DOMPurify)

### Authentification
- Inscription et connexion par **email/mot de passe** avec validation par code à 4 chiffres
- Connexion via **Google** (Firebase Authentication)
- Connexion via **Facebook** (Firebase Authentication)
- Gestion de session sécurisée avec **JWT** (token stocké en mémoire, validation d'expiration)

### Profil utilisateur
- Gestion du profil (photo, nom, ville)
- Tableau de bord : mes annonces, statistiques, moyens de paiement
- Système de notifications avec badge

### Internationalisation
- Support bilingue **Français / Anglais** (i18next)
- Changement de langue en temps réel avec persistance du choix

## Stack technique

| Technologie | Usage |
|---|---|
| **React 18** | Framework frontend (Create React App) |
| **React Router v6** | Routing SPA avec lazy loading des pages |
| **Firebase** | Authentification (Google, Facebook, Email) |
| **Socket.IO** | Chat en temps réel et chatbot |
| **Google Maps API** | Carte interactive avec marqueurs |
| **Material UI (MUI)** | Composants UI (Date Picker, icones) |
| **Bootstrap 5 / React-Bootstrap** | Mise en page, modals, dropdowns |
| **SCSS** | Styles personnalisés |
| **i18next** | Internationalisation FR/EN |
| **DOMPurify** | Sanitisation XSS des entrées utilisateur |
| **Lottie** | Animations de chargement |
| **react-slick** | Carrousels d'annonces |
| **Font Awesome / React Icons** | Icones |
| **date-fns / Day.js** | Manipulation des dates |

## Installation

### Prerequis
- **Node.js** >= 16
- **npm** >= 8

### Setup

```bash
# Cloner le repository
git clone https://github.com/groupingsa-creator/grouping-web.git
cd grouping-web

# Installer les dependances
npm install

# Configurer les variables d'environnement
cp .env.example .env
```

### Variables d'environnement

Creer un fichier `.env` a la racine du projet avec les variables suivantes :

```env
# API Backend
REACT_APP_API_URL=<url-du-backend>

# Firebase
REACT_APP_FIREBASE_API_KEY=<votre-cle>
REACT_APP_FIREBASE_AUTH_DOMAIN=<votre-domaine>
REACT_APP_FIREBASE_PROJECT_ID=<votre-project-id>
REACT_APP_FIREBASE_STORAGE_BUCKET=<votre-bucket>
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=<votre-sender-id>
REACT_APP_FIREBASE_APP_ID=<votre-app-id>
REACT_APP_FIREBASE_MEASUREMENT_ID=<votre-measurement-id>

# Google Maps
REACT_APP_GOOGLE_MAPS_API_KEY=<votre-cle-google-maps>
```

### Lancer le projet

```bash
# Mode developpement
npm start

# Build de production
npm run build
```

L'application sera accessible sur `http://localhost:3000`.

## Structure du projet

```
src/
├── assets/             # Images, icones SVG, animations Lottie
│   └── mobile/         # Assets specifiques au responsive mobile
├── components/
│   ├── pages/          # Pages de l'application
│   │   ├── Home.js               # Page d'accueil
│   │   ├── AjoutAnnonce.js       # Choix du type d'annonce
│   │   ├── AjoutAnnonceKilo.js   # Formulaire annonce kilos
│   │   ├── AjoutAnnonceContainer.js  # Formulaire annonce conteneur
│   │   ├── AjoutAnnonceSuccess.js    # Confirmation de soumission
│   │   ├── ShowAnnonce.js        # Mes annonces
│   │   ├── ShowPartage.js        # Detail d'une annonce
│   │   ├── ShowService.js        # Resultats de recherche
│   │   ├── Chat.js               # Messagerie
│   │   ├── ShowProfil.js         # Profil utilisateur
│   │   ├── ShowStatistique.js    # Statistiques
│   │   └── ShowPayment.js        # Moyens de paiement
│   ├── ChatBot/        # Composant chatbot (Socket.IO)
│   ├── tools/          # Composants utilitaires (LoadingPage)
│   ├── Navigation.js   # Barre de navigation
│   ├── Footer.js       # Pied de page
│   ├── Carte.js        # Composant Google Maps
│   ├── SectionHeader.js          # Hero section avec recherche
│   ├── SectionConnexion.js       # Modal de connexion/inscription
│   ├── DepartImminent.js         # Section departs imminents
│   ├── firebaseConfig.js         # Configuration Firebase
│   ├── sessionManager.js         # Gestion securisee des sessions JWT
│   ├── useUserSession.js         # Hook de session utilisateur
│   └── userContext.js            # Context React pour l'utilisateur
├── fonts/              # Polices Arial MT et Aristotelica Pro
├── locales/            # Fichiers de traduction (fr.json, en.json)
├── styles/             # Fichiers SCSS par composant
├── i18n.js             # Configuration i18next
└── index.js            # Point d'entree React
```

## Scripts disponibles

| Commande | Description |
|---|---|
| `npm start` | Lance le serveur de developpement |
| `npm run build` | Genere le build de production dans `/build` |
| `npm test` | Lance les tests unitaires |

## License

Copyright 2025 Grouping. Tous droits reserves.
