# Grouping Web

Grouping est une plateforme web de mise en relation permettant aux utilisateurs de partager des **kilos de bagages aériens** et des **espaces de conteneurs maritimes** à travers le monde. L'application connecte des voyageurs disposant d'espace disponible avec des personnes souhaitant expédier des colis ou marchandises.

**URL de production** : [groupingpro.com](https://groupingpro.com)

---

## Table des matières

1. [Architecture du projet](#architecture-du-projet)
2. [Topologie des routes](#topologie-des-routes)
3. [Composants principaux](#composants-principaux)
4. [Système d'authentification](#système-dauthentification)
5. [Gestion des sessions](#gestion-des-sessions)
6. [Système de chat en temps réel](#système-de-chat-en-temps-réel)
7. [Chatbot IA (Assistant Grouping)](#chatbot-ia-assistant-grouping)
8. [Notifications push web (FCM)](#notifications-push-web-fcm)
9. [Internationalisation (i18n)](#internationalisation-i18n)
10. [SEO](#seo)
11. [Styles et responsive](#styles-et-responsive)
12. [Variables d'environnement](#variables-denvironnement)
13. [Installation et lancement](#installation-et-lancement)

---

## Architecture du projet

```
groupingWeb/
├── public/
│   ├── index.html                    # Point d'entrée HTML (meta SEO, Open Graph)
│   ├── manifest.json                 # PWA manifest + gcm_sender_id (FCM)
│   ├── firebase-messaging-sw.js      # Service Worker pour les notifications push en arrière-plan
│   ├── sitemap.xml                   # Sitemap SEO
│   └── favicon / icons               # Favicons et icônes PWA (72x72 → 512x512)
│
├── src/
│   ├── components/
│   │   ├── App.js                    # Routeur principal, lazy loading, layout global
│   │   ├── Navigation.js             # Barre de navigation (desktop + mobile), modals connexion
│   │   ├── Footer.js                 # Pied de page avec liens et newsletter
│   │   │
│   │   ├── firebaseConfig.js         # Configuration Firebase (Auth + Messaging)
│   │   ├── sessionManager.js         # Gestion de session (localStorage) : save/get/clear
│   │   ├── useUserSession.js         # Hook React Context pour l'état utilisateur global
│   │   ├── webPushManager.js         # Enregistrement FCM token + notifications foreground
│   │   ├── SEO.js                    # Composant React Helmet pour les meta tags dynamiques
│   │   │
│   │   ├── SectionHeader.js          # Hero banner + formulaire de recherche (Kilos/Conteneurs)
│   │   ├── SectionRecherche.js       # Recherche d'annonces kilos (pays/ville/mois)
│   │   ├── SectionRecherche1.js      # Recherche d'annonces conteneurs (pays/ville/mois)
│   │   ├── SectionCarte.js           # Section carte interactive (Google Maps / Leaflet)
│   │   ├── Carte.js                  # Composant carte avec marqueurs d'annonces
│   │   ├── SectionDownloadApp.js     # Bannière de téléchargement de l'app mobile
│   │   ├── SectionNewsLetter.js      # Formulaire d'inscription newsletter
│   │   ├── SectionTracking.js        # Tracking de conteneurs par numéro BL
│   │   │
│   │   ├── SectionConnexion.js       # Modal de connexion/inscription (orchestrateur)
│   │   ├── GroupingConnexion.js       # Formulaire de connexion (email/password + Google)
│   │   ├── GroupingInscription.js     # Formulaire d'inscription
│   │   ├── GroupingForgotPassword.js  # Formulaire de réinitialisation de mot de passe
│   │   ├── GroupnigAuth.js           # Formulaire de validation du code à 4 chiffres
│   │   │
│   │   ├── AnnonceSection.js         # Section d'affichage des annonces (accueil)
│   │   ├── AnnonceConteneur.js       # Carte d'annonce conteneur
│   │   ├── CardAnnonceContainer.js   # Variante de carte d'annonce conteneur
│   │   ├── DepartImminent.js         # Carousel des départs imminents
│   │   ├── DepartImminentContent.js  # Contenu d'un slide de départ imminent
│   │   ├── AjoutAnnonceLayout.js     # Layout commun aux formulaires d'ajout d'annonce
│   │   ├── ShowAnnonceTemplate.js    # Template de page "Mes annonces"
│   │   │
│   │   ├── ChatSend.js              # Bulle de message envoyé (texte, image, audio, PDF)
│   │   ├── ChatReceive.js           # Bulle de message reçu (texte, image, audio, PDF)
│   │   ├── MenuMobile.js            # Menu hamburger mobile
│   │   │
│   │   ├── ChatBot/
│   │   │   ├── ChatBot.js           # Widget chatbot IA (Socket.IO + Markdown)
│   │   │   ├── ChatBot.scss         # Styles du chatbot
│   │   │   └── index.js             # Re-export
│   │   │
│   │   └── pages/
│   │       ├── Home.js               # Page d'accueil
│   │       ├── About.js              # Page À propos
│   │       ├── Contact.js            # Page Contact
│   │       ├── ShowService.js         # Liste des annonces (/service)
│   │       ├── ShowPartage.js         # Détail d'une annonce (/service/:type/:id)
│   │       ├── AjoutAnnonce.js        # Choix du type d'annonce à publier
│   │       ├── AjoutAnnonceKilo.js    # Formulaire d'ajout annonce kilos (multi-étapes)
│   │       ├── AjoutAnnonceContainer.js # Formulaire d'ajout annonce conteneur (multi-étapes)
│   │       ├── AjoutAnnonceSuccess.js # Page de confirmation après ajout
│   │       ├── Chat.js               # Messagerie temps réel (Socket.IO)
│   │       ├── ShowGoChat.js          # Page intermédiaire avant le chat (post-inscription)
│   │       ├── ShowAnnonce.js         # Gestion des annonces de l'utilisateur
│   │       ├── ShowProfil.js          # Profil utilisateur (photo, nom, mot de passe)
│   │       ├── ShowStatistique.js     # Statistiques utilisateur (graphiques Chart.js)
│   │       ├── ShowPayment.js         # Moyens de paiement
│   │       └── EditAnnonce.js         # Édition d'une annonce existante
│   │
│   ├── styles/                        # Fichiers SCSS (un par composant/page)
│   ├── assets/                        # Images, icônes SVG, illustrations
│   └── locales/
│       ├── fr.json                    # Traductions françaises
│       └── en.json                    # Traductions anglaises
│
├── .env                               # Variables d'environnement (API URL, Firebase, VAPID)
├── craco.config.js                    # Configuration CRACO (override CRA)
└── package.json                       # Dépendances et scripts
```

---

## Topologie des routes

| Route | Composant | Auth requise | Description |
|---|---|---|---|
| `/` | `Home` | Non | Page d'accueil avec recherche, annonces, carte, départs imminents |
| `/about` | `About` | Non | Page À propos |
| `/contact` | `Contact` | Non | Page de contact |
| `/service` | `ShowService` | Non | Liste de toutes les annonces (filtres par type) |
| `/service/Kilos/:id` | `ShowPartage` | Non | Détail d'une annonce kilos |
| `/service/Conteneurs/:id` | `ShowPartage` | Non | Détail d'une annonce conteneur |
| `/ajoutAnnonce` | `AjoutAnnonce` | Oui | Choix du type d'annonce (kilos ou conteneur) |
| `/ajoutAnnonce/kilo` | `AjoutAnnonceKilo` | Oui | Formulaire multi-étapes pour annonce kilos |
| `/ajoutAnnonce/container` | `AjoutAnnonceContainer` | Oui | Formulaire multi-étapes pour annonce conteneur |
| `/ajoutAnnonce/success` | `AjoutAnnonceSuccess` | Oui | Page de confirmation (message différencié kilos/conteneur) |
| `/showGoChat` | `ShowGoChat` | Oui | Page intermédiaire post-inscription → redirection vers chat |
| `/chat` | `Chat` | Oui | Messagerie temps réel entre utilisateurs |
| `/showAnnonce` | `ShowAnnonce` | Oui | Liste des annonces de l'utilisateur connecté |
| `/profil` | `ShowProfil` | Oui | Gestion du profil (photo, nom, mot de passe) |
| `/showStatistique` | `ShowStatistique` | Oui | Statistiques et graphiques |
| `/showPayment` | `ShowPayment` | Oui | Gestion des moyens de paiement |
| `/editAnnonce/:type/:id` | `EditAnnonce` | Oui | Édition d'une annonce existante |

Les routes invalides sont redirigées vers `/` automatiquement (voir `App.js`).

---

## Composants principaux

### App.js — Orchestrateur

- **Lazy loading** : toutes les pages sont chargées dynamiquement via `React.lazy()` + `Suspense`
- **Layout global** : `Navigation` (toujours visible) + `Footer` (masqué sur `/chat`) + `ChatBot` (visible uniquement sur `/`)
- **Chargement initial** : récupère toutes les annonces (`/api/annonce/announces`) et les annonces utilisateur au démarrage
- **Compteur de notifications** : récupère le badge de notifications non lues via `/api/notification/notread`
- **Scroll to top** : remonte en haut de page à chaque changement de route

### Navigation.js — Barre de navigation

- Gère l'affichage du modal de connexion (`SectionConnexion`)
- Affiche le badge de notifications non lues
- Enregistre le token FCM pour les notifications push web à la connexion
- Écoute les notifications FCM en foreground et incrémente le compteur
- Supprime le flag `suppress_congrats` du sessionStorage au besoin

---

## Système d'authentification

### Flux de connexion

1. **Email/Mot de passe** : `GroupingConnexion` → `POST /api/user/signin` → session sauvegardée
2. **Google OAuth** : `SectionConnexion` → `signInWithPopup(auth, provider)` → `POST /api/user/signinwithgoogle` → session sauvegardée
3. **Inscription** : `GroupingInscription` → `POST /api/user/register` → session sauvegardée

### Gestion des erreurs (user-friendly)

- Les `alert()` ont été remplacés par des **bandeaux d'erreur intégrés** (rouge, animés, avec bouton de fermeture)
- **Auto-dismiss** après 5 secondes
- Erreurs Google spécifiques :
  - Popup fermée volontairement → ignorée silencieusement (`auth/popup-closed-by-user`)
  - Échec auth → bandeau "La connexion avec Google a échoué"
  - Erreur réseau → bandeau "Impossible de se connecter au serveur"

### Flux ShowPartage → ShowGoChat → Chat

Quand un utilisateur non connecté clique sur "Démarrer la discussion" sur une annonce :
1. Le modal de connexion s'ouvre
2. Après connexion, la notification de félicitations est supprimée (`suppress_congrats` dans sessionStorage)
3. Redirection vers `/showGoChat` avec les données de l'annonce
4. Clic sur "Commencer le chat" → navigation vers `/chat` avec `replace: true` (le bouton retour ramène à l'annonce, pas à ShowGoChat)
5. `/showGoChat` est inaccessible sans state → redirection vers `/`

---

## Gestion des sessions

**Fichier** : `sessionManager.js`

- `saveSession(data)` : sauvegarde dans `localStorage` (uid, email, name, token, state, photoURL)
- `getSession()` : récupère la session
- `getToken()` : récupère le JWT
- `clearSession()` : déconnexion (supprime localStorage + `firebase.signOut()`)

**Hook** : `useUserSession.js`

- React Context global (`UserSessionProvider`) qui expose `user`, `setUser`, `loading`, `nbnotif`, `setNbnotif`
- Initialise la session depuis `localStorage` au montage
- Accessible dans tout l'arbre via `useUserSession()`

---

## Système de chat en temps réel

**Fichier** : `pages/Chat.js` (~1150 lignes)

### Architecture

- **Socket.IO** pour la communication temps réel (messages, statuts en ligne, rooms)
- **API REST** pour charger les conversations existantes, marquer comme lu, notifications

### Fonctionnalités

- **Conversations** : liste à gauche, messages à droite
- **Types de messages** : texte, images (PNG/JPG), audio (enregistrement micro), documents PDF
- **Statuts** : en ligne (vert), messages envoyés/lus
- **Enregistrement vocal** : via `MediaRecorder API`, avec modal de choix (enregistrer audio / dicter message)
- **Dictée vocale** : via `SpeechRecognition API`, convertit la voix en texte
- **Notifications** : section dédiée dans la sidebar, clic pour lire le contenu en lecture seule
- **Recherche** : filtrage des conversations par nom
- **Filtres** : Toutes / Non lues / En ligne
- **Panneau de prévention** : bandeau jaune "Le conseil Grouping" affiché uniquement pour l'initiateur de la conversation (pas le propriétaire de l'annonce), fermable
- **Responsive** : vue mobile avec navigation entre liste et conversation

### Flux de connexion Socket

```
Connexion → socket.emit("login", { userId, email, name })
          → socket.on("getOnlineUsers") → mise à jour des indicateurs en ligne
          → socket.emit("joinRoom", { roomId }) → rejoint la room de conversation
          → socket.on("getMessage") → réception de nouveaux messages
```

---

## Chatbot IA (Assistant Grouping)

**Fichiers** : `ChatBot/ChatBot.js` + `ChatBot/ChatBot.scss`

### Architecture

- **Socket.IO** vers `https://grouping.binaire-backend.tech`
- Backend : n8n workflow avec DeepSeek AI + Postgres Chat Memory
- Visible uniquement sur la page d'accueil (`/`)

### Fonctionnalités

- **Contexte automatique** : chaque message est préfixé avec `[CONTEXTE: plateforme=web, connecte=oui|non, utilisateur=Nom]` (invisible pour l'utilisateur)
- **Historique** : chargé via `GET /messages/{userId}` pour les utilisateurs connectés, réinitialisé à la déconnexion
- **Enregistrement** : `socket.emit('register', userId)` après connexion socket
- **Rendu Markdown** : `marked.parse()` + sanitisation `DOMPurify` (balises autorisées : strong, em, p, ul, ol, li, h1-h5, a, code)
- **Suggestions rapides** : 4 boutons cliquables au premier affichage
- **Indicateur de connexion** : pastille verte "En ligne" / "Hors ligne"
- **Reconnexion** : bannière jaune avec bouton "Reconnecter" en cas de déconnexion
- **Timeout** : message d'erreur après 30s sans réponse

---

## Notifications push web (FCM)

### Configuration

- **Firebase config** : `firebaseConfig.js` (apiKey, messagingSenderId, appId)
- **VAPID Key** : variable d'environnement `REACT_APP_FIREBASE_VAPID_KEY`
- **Service Worker** : `public/firebase-messaging-sw.js`
- **Manifest** : `gcm_sender_id: "103953800507"` dans `manifest.json`

### Flux

1. À la connexion, `Navigation.js` appelle `registerWebPush(token)`
2. `webPushManager.js` :
   - Demande la permission de notification
   - Enregistre le service worker
   - Récupère le token FCM via `getToken(messaging, { vapidKey, serviceWorkerRegistration })`
   - Envoie le token au backend via `PUT /api/user/updatefcmToken`
3. **Foreground** : `onForegroundMessage()` affiche une notification native `new Notification()`
4. **Background** : le service worker intercepte les messages et affiche une notification système avec `self.registration.showNotification()`
5. **Clic sur notification** : navigation conditionnelle selon `data.status` (5 → chat, 1 → annonce, 0 → annonces)

---

## Internationalisation (i18n)

- **Bibliothèque** : `react-i18next` + `i18next`
- **Langues** : Français (`fr.json`) et Anglais (`en.json`)
- **Sections de traduction** : `nav`, `header`, `auth`, `footer`, `legal`, `annonce`, `form`, `validation`, `ajout`, `success`, `show`, `showPartage`, `showService`, `chat`, `chatbot`, `download`, `newsletter`, `tracking`, `menu`, `common`, `profil`, `edit`, `time`, `seo`, `about`, `contact`
- **Usage** : `const { t } = useTranslation()` puis `t('section.key')`

---

## SEO

- **React Helmet Async** : meta tags dynamiques par page via le composant `SEO.js`
- **Open Graph** : og:title, og:description, og:image pour le partage social
- **JSON-LD** : données structurées pour les moteurs de recherche
- **Sitemap** : `public/sitemap.xml`
- **Meta descriptions** : spécifiques par type d'annonce (conteneur/kilos) avec interpolation des données

---

## Styles et responsive

- **SCSS** : un fichier par composant/page dans `src/styles/`
- **Variables partagées** : `$color1` (#033E8C bleu Grouping), `$color2`, `$color3`, etc.
- **Breakpoints** : mixin `respond-to()` avec 6 niveaux (xs: 320px, sm: 480px, md: 1012px, lg: 1024px, xl: 1280px, xxl: 1920px)
- **Bootstrap 5** : utilisé pour les modals, formulaires flottants, grille
- **Material UI** : date pickers, certains composants
- **Animations** : keyframes CSS pour les transitions (slideUp, slideDown, typingBounce, etc.)

---

## Variables d'environnement

```env
REACT_APP_API_URL=                    # URL de l'API backend principal
REACT_APP_FIREBASE_VAPID_KEY=         # Clé VAPID pour les notifications push FCM
REACT_APP_GOOGLE_MAPS_API_KEY=        # Clé API Google Maps (si utilisée)
```

---

## Installation et lancement

### Prérequis

- Node.js >= 16
- npm ou yarn

### Installation

```bash
git clone <repo-url>
cd groupingWeb
npm install --legacy-peer-deps
```

> `--legacy-peer-deps` est nécessaire en raison de conflits de versions TypeScript entre certaines dépendances.

### Développement

```bash
npm start
```

L'application sera disponible sur `http://localhost:3000`.

### Build de production

```bash
npm run build
```

Le dossier `build/` contiendra les fichiers statiques optimisés.

---

## Dépendances principales

| Dépendance | Usage |
|---|---|
| `react` / `react-dom` | Framework UI |
| `react-router-dom` | Routage SPA |
| `react-i18next` / `i18next` | Internationalisation |
| `react-bootstrap` / `bootstrap` | Composants UI et grille |
| `@mui/material` | Date pickers, composants Material |
| `firebase` | Auth Google + Cloud Messaging (push) |
| `socket.io-client` | Chat temps réel + Chatbot |
| `marked` | Parsing Markdown (réponses chatbot) |
| `dompurify` | Sanitisation HTML (sécurité XSS) |
| `chart.js` / `react-chartjs-2` | Graphiques statistiques |
| `leaflet` / `react-leaflet` | Carte interactive |
| `react-helmet-async` | Meta tags SEO dynamiques |
| `react-slick` | Carousels (départs imminents) |
| `@fortawesome/*` | Icônes Font Awesome |
| `craco` | Override de la config CRA (webpack) |
