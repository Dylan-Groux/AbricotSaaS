# Frontend — Gestion de projets

Application web de gestion de projets développée avec **Next.js**, **React 19** et **TypeScript**.

---

## Stack technique

| Catégorie  | Technologie                                |
| ---------- | ------------------------------------------ |
| Framework  | Next.js 16 (App Router)                    |
| UI         | React 19                                   |
| Langage    | TypeScript strict                          |
| Validation | Zod — schémas runtime + inférence de types |
| Qualité    | ESLint · Prettier · Husky                  |
| CI         | GitHub Actions                             |

---

## Architecture

Le projet suit une organisation par **feature** (`auth`, `projects`, `tasks`, `dashboard`). Chaque feature encapsule ses propres composants, hooks et services — rien ne fuit à l'extérieur sans passer par un `index.ts`.

Les appels HTTP sont centralisés dans `src/services/api.ts` et validés systématiquement par des schémas Zod avant d'atteindre les hooks. Les hooks métier (`useLogin`, `useRegister`…) ne contiennent aucune logique de présentation.

---

## Système de notifications

L'application dispose d'un système de toasts global basé sur **React Context + Reducer + Portal** — sans dépendance externe. Il supporte quatre niveaux (`error`, `success`, `info`, `warning`), l'auto-dismiss configurable et les animations d'entrée/sortie.

→ Documentation détaillée : [`docs/toast-notification-system.md`](docs/toast-notification-system.md)

---

## Qualité & CI

- **ESLint** — zéro warning toléré (`--max-warnings 0`)
- **Prettier** — formatage vérifié à chaque commit
- **Husky** — pre-commit (lint + format) · pre-push (build)
- **GitHub Actions** — pipeline CI sur chaque push

→ [`docs/github-action-ci.md`](docs/github-action-ci.md) · [`docs/husky-guide.md`](docs/husky-guide.md)

---

## Commandes

```bash
npm run dev          # Démarrage en développement
npm run build        # Build de production
npm run lint         # Analyse ESLint
npm run format       # Formatage Prettier
npm run ci:local     # Lint + format check + build (équivalent CI)
```

---
