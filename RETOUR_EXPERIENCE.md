# Retour d'expérience

## Ce qui a bien marché

- Découper le projet par modules (modèles, API, Stripe, tests, frontend, CI/CD) m'a permis d'avancer étape par étape et de toujours avoir une partie fonctionnelle.
- Recalculer le total côté serveur et copier les articles dans la commande a simplifié la logique du paiement et évite qu'un client modifie le prix depuis le navigateur.
- Le webhook comme seule source de vérité pour le statut `paid` rend le paiement fiable, même si l'utilisateur ferme la page avant la redirection.

## Difficultés rencontrées

- **Webhook Stripe** : la vérification de signature a besoin du corps brut de la requête. Si `express.json()` le lit avant, la signature ne correspond plus : la route webhook est donc déclarée avec `express.raw()` avant le middleware JSON.
- **Tests backend avec MongoDB en mémoire** : avec Mongoose 9 (driver MongoDB 7), la connexion échouait uniquement dans Jest (`Missing required sub-document 'driver'`). Je suis revenu à Mongoose 8 et Jest 29, et les tests passent.
- **Tests frontend** : `@testing-library/react` 16 a besoin de `@testing-library/dom` installé à côté. Le `moduleNameMapper` qui remplaçait `config` interceptait aussi les fichiers internes de Testing Library : j'ai renommé le fichier en `env.ts`.
- **Double commande** : en développement, `React.StrictMode` lance les effets deux fois, ce qui créait deux commandes `pending` sur la page de paiement. Un `useRef` empêche le deuxième appel.
- **Stock** : Stripe peut envoyer le même événement plusieurs fois, donc le stock n'est décrémenté que si la commande n'était pas déjà `paid`.

## Ce que j'améliorerais

- Supprimer automatiquement les commandes `pending` abandonnées.
- Ajouter des tests end-to-end (Playwright ou Cypress) sur le parcours complet de paiement.
- Ajouter une page de détail produit et une gestion des produits pour un administrateur.

## Ce que j'ai appris

- Intégrer un paiement réel avec Stripe (PaymentIntent, Elements, webhook, Stripe CLI).
- Écrire des tests d'intégration avec une vraie base en mémoire et mocker les services externes.
- Mettre en place un pipeline CI/CD qui teste puis déploie automatiquement.
