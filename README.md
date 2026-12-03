# TechShop — Plateforme e-commerce fullstack

Application e-commerce de vente de produits informatiques : catalogue, panier, paiement Stripe (mode test) et confirmation de commande.

- **Backend** : Node.js, Express, MongoDB Atlas (Mongoose), Stripe
- **Frontend** : React, TypeScript, Vite, Axios, Stripe Elements
- **Tests** : Jest, Supertest, Testing Library
- **DevOps** : Docker, GitHub Actions, Render (backend), Vercel (frontend)

## Architecture

Le projet est un monorepo avec deux parties indépendantes qui communiquent en HTTP (API REST).

```
.
├── backend/
│   ├── src/
│   │   ├── config/db.js          connexion MongoDB
│   │   ├── models/               Product, Cart, Order, User
│   │   ├── controllers/          logique métier
│   │   ├── routes/               routes Express
│   │   ├── middleware/           auth JWT, gestion des erreurs
│   │   ├── services/stripeService.js
│   │   ├── app.js                application Express
│   │   ├── server.js             démarrage du serveur
│   │   └── seed.js               ajout des produits de démo
│   ├── tests/                    tests Jest + Supertest
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── pages/                Produits, Panier, Paiement, Confirmation, Commandes, Connexion, Inscription, 404
│   │   ├── components/           Navbar, ProductCard, CartItemRow, CheckoutForm...
│   │   ├── context/              CartContext, AuthContext
│   │   ├── services/             appels API avec Axios
│   │   ├── types/                interfaces TypeScript
│   │   └── __tests__/            tests Jest + Testing Library
│   ├── Dockerfile
│   └── vercel.json
├── .github/workflows/ci.yml      pipeline CI/CD
├── docker-compose.yml
└── package.json                  scripts du monorepo
```

### Modèles de données (Mongoose)

| Modèle | Champs |
|---|---|
| Product | name, description, price, category, stock, image |
| Cart | user (optionnel), items [{ product, quantity }], expiresAt |
| Order | user (optionnel), items [{ product, name, price, quantity }], totalAmount, stripePaymentIntentId, status (`pending`, `paid`, `failed`) |
| User | name, email (unique), password (hashé avec bcrypt) |

### API REST

| Méthode | Route | Description |
|---|---|---|
| GET | `/api/products` | Liste des produits |
| GET | `/api/products/:id` | Détail d'un produit |
| GET | `/api/cart` | Panier courant (créé s'il n'existe pas) |
| POST | `/api/cart/items` | Ajouter un article `{ productId, quantity }` |
| PATCH | `/api/cart/items/:productId` | Modifier la quantité `{ quantity }` |
| DELETE | `/api/cart/items/:productId` | Supprimer un article |
| POST | `/api/payments/create-payment-intent` | Crée la commande `pending` et le PaymentIntent `{ cartId }` |
| POST | `/api/payments/webhook` | Webhook Stripe |
| GET | `/api/orders/:id` | Détail d'une commande |
| GET | `/api/orders/me` | Commandes de l'utilisateur connecté (JWT) |
| POST | `/api/auth/register` | Inscription |
| POST | `/api/auth/login` | Connexion |
| GET | `/api/auth/me` | Utilisateur connecté |

## Choix techniques

- **Panier persisté en base** : le panier est un document MongoDB. Son id est gardé dans le `localStorage` du navigateur et envoyé dans l'en-tête `x-cart-id`. Il expire au bout de 7 jours sans modification (index TTL sur `expiresAt`).
- **Prix calculés côté serveur** : au paiement, le total est recalculé à partir des prix en base, jamais envoyé par le frontend. Les articles sont copiés dans la commande (nom, prix, quantité) pour garder l'historique même si le produit change.
- **Paiement Stripe** : `create-payment-intent` crée la commande en statut `pending` puis un PaymentIntent (montant en centimes, devise EUR) avec l'id de la commande et du panier dans les `metadata`. Le frontend affiche le `PaymentElement` de Stripe Elements avec le `clientSecret`.
- **Webhook sécurisé** : la route webhook reçoit le corps brut (`express.raw`, déclarée avant `express.json`) pour vérifier la signature Stripe avec `STRIPE_WEBHOOK_SECRET`. `payment_intent.succeeded` passe la commande en `paid`, décrémente le stock et supprime le panier. `payment_intent.payment_failed` passe la commande en `failed`. Si l'événement arrive deux fois, le stock n'est décrémenté qu'une fois.
- **Confirmation** : après `stripe.confirmPayment`, Stripe redirige vers `/confirmation?orderId=...`. La page interroge `GET /api/orders/:id` jusqu'à ce que le webhook ait mis à jour le statut.
- **Devise** : les prix sont en dinars tunisiens (DT). Stripe n'accepte pas le TND sur ce compte, le montant est donc converti en euros au moment du paiement (1 € = 3,4 DT) et la page de paiement l'indique.
- **État du panier côté frontend** : React Context (`CartContext`), plus simple que Redux pour un seul état partagé.
- **Authentification (bonus)** : JWT valable 7 jours, mot de passe hashé avec bcrypt. Quand un utilisateur se connecte, son panier anonyme lui est rattaché.
- **Bonus réalisés** : décrémentation du stock après paiement, page de suivi des commandes (`/orders`), authentification JWT liée au panier.

## Installation en local

### Prérequis

- Node.js 20 ou plus, npm, Git
- Un cluster MongoDB Atlas
- Un compte Stripe en mode test
- [Stripe CLI](https://docs.stripe.com/stripe-cli) pour tester le webhook en local

### Étapes

```bash
git clone <url-du-depot>
cd <dossier>
npm run install:all
```

Créer `backend/.env` à partir de `backend/.env.example` :

```
PORT=5000
MONGO_URI=mongodb+srv://...
JWT_SECRET=une_chaine_secrete
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
CLIENT_URL=http://localhost:5173
```

Créer `frontend/.env` à partir de `frontend/.env.example` :

```
VITE_API_URL=http://localhost:5000/api
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

Ajouter les produits puis lancer les deux parties en même temps :

```bash
npm run seed
npm run dev
```

- Frontend : http://localhost:5173
- Backend : http://localhost:5000/api

### Tester le webhook en local

```bash
stripe login
stripe listen --forward-to localhost:5000/api/payments/webhook
```

Copier le secret `whsec_...` affiché dans `STRIPE_WEBHOOK_SECRET` puis redémarrer le backend.

Cartes de test : `4242 4242 4242 4242` (paiement accepté), `4000 0000 0000 0002` (paiement refusé), avec une date future et un CVC quelconque.

## Scripts npm (racine)

| Script | Rôle |
|---|---|
| `npm run install:all` | Installe les dépendances de la racine, du backend et du frontend |
| `npm run dev` | Lance backend et frontend en même temps (mode développement) |
| `npm run build` | Build de production du frontend |
| `npm start` | Lance le backend et la preview du build frontend |
| `npm run seed` | Ajoute les produits de démo dans MongoDB |
| `npm test` | Lance les tests backend puis frontend |

## Tests

```bash
npm run test:backend
npm run test:frontend
```

- **Backend** : tests d'intégration des routes avec Supertest sur une base MongoDB en mémoire (`mongodb-memory-server`). Le service Stripe est mocké avec `jest.mock`, et le service lui-même a ses tests unitaires avec le module `stripe` mocké.
- **Frontend** : tests des pages (catalogue, panier, confirmation) et des services API avec Testing Library et Jest. Les appels Axios sont mockés.

## Docker

```bash
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_... docker compose up --build
```

- Backend : http://localhost:5000
- Frontend (nginx) : http://localhost:8080

Le backend lit ses variables dans `backend/.env`.

## CI/CD (GitHub Actions)

Le fichier `.github/workflows/ci.yml` se lance à chaque push et pull request sur `main` :

1. **backend** : installation et tests
2. **frontend** : installation, tests et build
3. **docker** : build des deux images
4. **deploy** (push sur `main` uniquement) : redéploie le backend avec l'API Render et le frontend avec la CLI Vercel, si les tests sont passés

Secrets à ajouter dans GitHub (Settings > Secrets and variables > Actions) :

- `RENDER_API_KEY` : clé API Render (Account Settings > API Keys)
- `RENDER_SERVICE_ID` : identifiant du service Render (`srv-...`)
- `VERCEL_TOKEN` : token Vercel (Account Settings > Tokens)
- `VERCEL_ORG_ID` et `VERCEL_PROJECT_ID` : dans `.vercel/project.json` après `vercel link`

## Déploiement

### Backend sur Render

1. New > Web Service, connecter le dépôt GitHub.
2. Root Directory : `backend`, Build Command : `npm install`, Start Command : `npm start`.
3. Variables d'environnement : `MONGO_URI`, `JWT_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `CLIENT_URL` (URL Vercel du frontend).
4. Dans MongoDB Atlas > Network Access, autoriser `0.0.0.0/0`.
5. Désactiver l'auto-deploy : le pipeline GitHub Actions déclenche le déploiement.
6. Lancer une fois `npm run seed` (Render Shell, ou en local avec la même `MONGO_URI`).

### Webhook Stripe en production

Dans le dashboard Stripe (mode test) > Developers > Webhooks, ajouter un endpoint :

- URL : `https://<service>.onrender.com/api/payments/webhook`
- Événements : `payment_intent.succeeded`, `payment_intent.payment_failed`

Mettre le signing secret `whsec_...` dans `STRIPE_WEBHOOK_SECRET` sur Render.

### Frontend sur Vercel

1. Add New > Project, importer le dépôt.
2. Root Directory : `frontend`, Framework : Vite, Build Command : `npm run build`, Output : `dist`.
3. Variables : `VITE_API_URL=https://<service>.onrender.com/api` et `VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...`.
4. `vercel.json` redirige toutes les routes vers `index.html` pour le routage React.
5. Le pipeline GitHub Actions déploie en production avec `vercel deploy --prod`.

### Vérification de bout en bout

Sur l'URL Vercel : consulter les produits, ajouter au panier, payer avec la carte `4242 4242 4242 4242`, vérifier que la confirmation affiche le statut `paid` et que le stock a baissé.

## Retour d'expérience

Voir [RETOUR_EXPERIENCE.md](RETOUR_EXPERIENCE.md).
