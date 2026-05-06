# Guide complet : ESLint & Prettier dans un projet Next.js / TypeScript

## Table des matières

1. [Pourquoi configurer ESLint et Prettier ?](#1-pourquoi-configurer-eslint-et-prettier-)
2. [La différence fondamentale entre ESLint et Prettier](#2-la-différence-fondamentale-entre-eslint-et-prettier)
3. [Architecture de notre configuration](#3-architecture-de-notre-configuration)
4. [ESLint en détail](#4-eslint-en-détail)
5. [Prettier en détail](#5-prettier-en-détail)
6. [Faire cohabiter ESLint et Prettier](#6-faire-cohabiter-eslint-et-prettier)
7. [Intégration VS Code](#7-intégration-vs-code)
8. [Automatisation avec Husky et lint-staged](#8-automatisation-avec-husky-et-lint-staged)
9. [Bonnes pratiques et conventions du projet](#9-bonnes-pratiques-et-conventions-du-projet)
10. [Résumé des commandes](#10-résumé-des-commandes)

---

## 1. Pourquoi configurer ESLint et Prettier ?

### Le problème sans outil de linting

Dans une équipe (ou même en solo sur la durée), le code peut rapidement devenir incohérent :

```tsx
// Développeur A
const handleClick = (e) => {
  console.log(e)
  if (e.target.value == '') return
}

// Développeur B
const handleClick = (e: React.ChangeEvent<HTMLInputElement>) => {
  const value = e.target.value
  if (value === '') return
  console.warn('value:', value)
}
```

Le premier exemple contient :

- Un `any` implicite sur `e`
- Un `==` au lieu de `===` (comparaison non stricte, source de bugs)
- Un `console.log` oublié en production
- Une indentation à 4 espaces alors que le projet utilise 2

### Ce que ça apporte

| Bénéfice                                   |   ESLint   | Prettier |
| ------------------------------------------ | :--------: | :------: |
| Détecter les bugs potentiels               |     ✅     |    ❌    |
| Uniformiser le formatage                   | ⚠️ partiel |    ✅    |
| Forcer les bonnes pratiques React          |     ✅     |    ❌    |
| Vérifier les types TypeScript              |     ✅     |    ❌    |
| Formater automatiquement au save           |     ❌     |    ✅    |
| Réduire les débats de style en code review |     ⚠️     |    ✅    |

---

## 2. La différence fondamentale entre ESLint et Prettier

C'est la confusion la plus fréquente :

### ESLint = Linter (analyse statique du code)

ESLint **lit** ton code, comprend sa structure (AST — Abstract Syntax Tree) et applique des **règles** pour détecter :

- Des erreurs logiques (`eqeqeq` : utiliser `===` et non `==`)
- Des mauvaises pratiques (`no-console`, `@typescript-eslint/no-explicit-any`)
- Des violations de règles React (`react/no-unused-prop-types`)
- Des problèmes d'accessibilité (`jsx-a11y/alt-text`)

ESLint peut **corriger automatiquement** certaines règles (avec `--fix`), mais pas toutes.

### Prettier = Formatter (mise en forme du code)

Prettier **reformate** ton code sans en changer le comportement. Il se moque complètement de la logique. Il gère :

- Les guillemets simples vs doubles
- Les virgules finales (trailing commas)
- La longueur maximale des lignes
- L'indentation
- Les espaces

Prettier ne peut pas détecter un bug ou une mauvaise pratique.

### Le chevauchement (le piège classique)

Les deux outils ont des règles de **formatage** qui peuvent entrer en conflit :

```
ESLint rule "quotes": require single quotes
Prettier: configured with single quotes ✅  → OK
Prettier: configured with double quotes ❌  → Conflit !
```

C'est pour ça qu'on utilise **`eslint-config-prettier`** : il désactive toutes les règles ESLint qui concernent le formatage, laissant Prettier être le seul maître du style.

---

## 3. Architecture de notre configuration

```
projet/
├── eslint.config.js          ← Configuration ESLint (flat config)
├── .prettierrc               ← Configuration Prettier
├── .prettierignore           ← Fichiers ignorés par Prettier
├── .vscode/
│   ├── settings.json        ← Format on save, ESLint fix on save
│   └── extensions.json      ← Extensions recommandées à l'équipe
└── package.json             ← Scripts lint/format
```

### Flux d'exécution

```
Développeur sauvegarde un fichier
         │
         ▼
   VS Code déclenche :
   ┌─────────────────────────────────────┐
   │  1. Prettier formate le code        │
   │     (guillemets, virgules, etc.)    │
   │                                     │
   │  2. ESLint fixe les auto-fixables   │
   │     (import order, jsx cleanup...)  │
   └─────────────────────────────────────┘
         │
         ▼
   Le code est formaté ET lint-clean
```

---

## 4. ESLint en détail

### Qu'est-ce qu'ESLint ?

ESLint est un **analyseur statique de code** JavaScript/TypeScript. Il parse le code en un **AST (Abstract Syntax Tree)** — une représentation structurée du code sous forme d'arbre — et applique des règles sur cette structure.

### Le nouveau format "Flat Config" (ESLint 9+)

Notre projet utilise ESLint 10 avec le **Flat Config** (`eslint.config.js`), le nouveau format standardisé depuis ESLint 9. L'ancien format utilisait `.eslintrc.json` ou `.eslintrc.js`.

**Avantages du Flat Config :**

- Un seul fichier `eslint.config.js` à la racine
- Basé sur les imports ES modules natifs
- Plus prévisible (pas d'héritage complexe de configs)
- Meilleure performance

**Structure de base :**

```js
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist', '.next']),  // Exclure des dossiers
  {
    files: ['**/*.{ts,tsx}'],        // Cibler des fichiers
    extends: [...],                  // Hériter de configs
    plugins: {...},                  // Charger des plugins
    rules: {...},                    // Définir des règles
  },
])
```

### Les plugins et leur rôle

#### `@eslint/js` — Les règles JavaScript fondamentales

Fournit `js.configs.recommended` : un ensemble de règles de base comme `no-unused-vars`, `no-undef`, `eqeqeq`...

#### `typescript-eslint` — TypeScript awareness

Sans ce plugin, ESLint ne comprend pas TypeScript. Ce plugin :

1. Remplace le parser par défaut pour comprendre la syntaxe TypeScript
2. Ajoute des règles spécifiques à TypeScript (`@typescript-eslint/*`)

`tseslint.configs.recommended` est la configuration recommandée. Une version encore plus stricte (`strictTypeChecked`) est disponible si vous souhaitez activer les analyses inter-fichiers via le compilateur TypeScript.

#### `eslint-plugin-react-hooks` — Rules of Hooks

Vérifie que les Hooks React sont utilisés correctement :

- `react-hooks/rules-of-hooks` : Les hooks doivent être appelés au niveau supérieur, pas dans des conditions ou boucles
- `react-hooks/exhaustive-deps` : Le tableau de dépendances de `useEffect` doit être complet

```tsx
// ❌ ESLint error: react-hooks/rules-of-hooks
function MyComponent({ isLoggedIn }) {
  if (isLoggedIn) {
    const [user, setUser] = useState(null) // Hook dans une condition !
  }
}

// ✅ Correct
function MyComponent({ isLoggedIn }) {
  const [user, setUser] = useState(null)
  if (!isLoggedIn) return null
}
```

#### `eslint-plugin-react` — Règles React générales

Fournit des règles pour les meilleures pratiques React :

| Règle                            | Description                                             |
| -------------------------------- | ------------------------------------------------------- |
| `react/react-in-jsx-scope: off`  | Désactivée : React 17+ n'exige plus `import React`      |
| `react/prop-types: off`          | Désactivée : TypeScript remplace PropTypes              |
| `react/no-unused-prop-types`     | Erreur si une prop est déclarée mais jamais utilisée    |
| `react/self-closing-comp`        | `<Button></Button>` → `<Button />`                      |
| `react/jsx-curly-brace-presence` | `<p>{'text'}</p>` → `<p>text</p>`                       |
| `react/jsx-no-useless-fragment`  | Avertit si un fragment `<>` n'encadre qu'un seul enfant |

#### `eslint-plugin-jsx-a11y` — Accessibilité

Vérifie que le JSX respecte les standards d'accessibilité web (WCAG) :

```tsx
// ❌ jsx-a11y/alt-text : image sans texte alternatif
<img src="/logo.png" />

// ✅
<img src="/logo.png" alt="Logo de l'application" />

// ❌ jsx-a11y/anchor-is-valid : lien sans href qui agit comme un bouton
<a onClick={handleClick}>Cliquez ici</a>

// ✅
<button onClick={handleClick}>Cliquez ici</button>
```

#### `eslint-plugin-import` — Gestion des imports

Impose un ordre précis pour les imports. Cela améliore la lisibilité et évite les dépendances circulaires.

```tsx
// ✅ Ordre imposé par import/order
import path from 'path' // 1. Node.js builtins

import { useState } from 'react' // 2. External (node_modules)
import type { NextPage } from 'next'

import { Button } from '@/components/ui' // 3. Internal (alias @/)

import { useAuth } from '../hooks/useAuth' // 4. Parent
import styles from './Component.module.css' // 5. Sibling/index

import type { User } from '@/types' // 6. Types
```

#### `eslint-config-prettier` — Désactiver les conflits

**Ce n'est pas un plugin**, c'est une **config** qui désactive les règles ESLint qui pourraient entrer en conflit avec Prettier. Il doit **toujours être en dernier** dans `extends`.

### Analyse des règles clés

#### `@typescript-eslint/consistent-type-imports`

```tsx
// ❌ Import mixte valeurs + types
import { User, getUser } from '@/types'

// ✅ Séparation claire
import { getUser } from '@/services/userService'
import type { User } from '@/types'
```

Bénéfice : les `type imports` sont **effacés à la compilation** et n'existent pas dans le bundle final. Cela améliore les performances et évite les dépendances circulaires.

#### `@typescript-eslint/no-explicit-any`

```tsx
// ❌ Perd tous les bénéfices de TypeScript
function processData(data: any) {
  return data.name // Aucune vérification, crash potentiel en runtime
}

// ✅ Type précis ou unknown si vraiment inconnu
function processData(data: unknown) {
  if (typeof data === 'object' && data !== null && 'name' in data) {
    return (data as { name: string }).name
  }
}
```

#### `eqeqeq: ['error', 'always']`

```tsx
// ❌ Comparaison non stricte (coercition de type)
if (userCount == "0") { ... }  // "0" == 0 est true en JS !

// ✅
if (userCount === 0) { ... }
```

---

## 5. Prettier en détail

### Qu'est-ce que Prettier ?

Prettier est un **formateur de code opinioné**. Il parse le code, le reconstruit entièrement selon sa propre logique, et garantit un style 100% cohérent. Il ne laisse aucune place au débat.

### Analyse de chaque option du `.prettierrc`

```json
{ "semi": false }
```

**Pas de point-virgule.** En JavaScript moderne, les points-virgules sont optionnels grâce à l'ASI (Automatic Semicolon Insertion). Les cas où leur absence crée un bug sont extrêmement rares.

---

```json
{ "singleQuote": true, "jsxSingleQuote": false }
```

Guillemets simples pour JavaScript/TypeScript, guillemets doubles pour le JSX (convention HTML).

```tsx
const greeting = 'Hello' // singleQuote: true
return <Button label="Submit" /> // jsxSingleQuote: false
```

---

```json
{ "trailingComma": "all" }
```

Virgule finale partout où c'est syntaxiquement valide. Bénéfice majeur sur les **diffs Git** :

```tsx
// Sans trailingComma : modifier le dernier élément touche 2 lignes dans le diff
const obj = {
  firstName: 'John',
- lastName: 'Doe'    ← pas de virgule, donc 2 lignes touchées
+ lastName: 'Smith',
}

// Avec trailingComma : seule la ligne modifiée apparaît dans le diff
const obj = {
  firstName: 'John',
- lastName: 'Doe',
+ lastName: 'Smith',
}
```

---

```json
{ "printWidth": 100 }
```

Longueur maximale d'une ligne avant que Prettier la coupe. 80 est souvent trop court pour TypeScript (types verbeux). 100 est un bon compromis.

---

```json
{ "bracketSameLine": false }
```

Le `>` fermant d'un élément JSX multi-lignes est mis à la ligne :

```tsx
// bracketSameLine: true (moins lisible)
<Button
  variant="primary"
  onClick={handleClick}>
  Submit
</Button>

// bracketSameLine: false (plus propre, convention standard)
<Button
  variant="primary"
  onClick={handleClick}
>
  Submit
</Button>
```

---

```json
{ "endOfLine": "lf" }
```

Force les fins de ligne Unix (`LF`) sur tous les OS. Évite les conflits Git entre Windows (`CRLF`) et macOS/Linux (`LF`) qui peuvent polluer les diffs de centaines de lignes.

---

## 6. Faire cohabiter ESLint et Prettier

### Le problème

ESLint a des règles de style (`quotes`, `semi`, `indent`...) et Prettier formate aussi ces aspects. Sans coordination :

```
ESLint: "Erreur : tu utilises des guillemets simples"
Prettier: *reformate avec des guillemets simples*
ESLint: "Erreur : tu utilises des guillemets simples"
... boucle infinie
```

### La solution : `eslint-config-prettier`

```bash
npm install --save-dev eslint-config-prettier
```

Cette config **désactive uniquement** les règles ESLint qui concernent le formatage. ESLint reste responsable de la logique et des bonnes pratiques, Prettier prend en charge l'esthétique.

```js
// eslint.config.js
import prettierConfig from 'eslint-config-prettier'

export default defineConfig([
  {
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommended,
      prettierConfig, // ← EN DERNIER, écrase les règles de formatage ESLint
    ],
  },
])
```

### Note sur `eslint-plugin-prettier`

`eslint-plugin-prettier` permet d'exécuter Prettier **comme une règle ESLint**. Il est installé dans ce projet mais **non activé** dans la config ESLint.

La recommandation actuelle est d'utiliser Prettier directement via `prettier --write` ou le formateur VS Code, ce qui est plus rapide et plus simple que de passer par ESLint.

---

## 7. Intégration VS Code

### Extensions requises

VS Code va afficher une notification pour installer les extensions recommandées depuis `.vscode/extensions.json` :

| Extension | ID                       | Rôle                              |
| --------- | ------------------------ | --------------------------------- |
| Prettier  | `esbenp.prettier-vscode` | Formateur de code                 |
| ESLint    | `dbaeumer.vscode-eslint` | Affiche les erreurs ESLint inline |

### Comment ça fonctionne au save

Le fichier `.vscode/settings.json` configure :

```json
{
  "editor.formatOnSave": true,
  // → Prettier formate automatiquement au save

  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
    // → ESLint auto-fixe au save (imports order, jsx cleanup...)
  }
}
```

**Ordre d'exécution :** Prettier d'abord, puis ESLint fix.

---

## 8. Automatisation avec Husky et lint-staged

Pour empêcher le code non-linté d'arriver sur le repo Git, on peut configurer :

- **Husky** : permet d'exécuter des scripts sur des hooks Git (`pre-commit`, `pre-push`...)
- **lint-staged** : exécute les linters uniquement sur les **fichiers stagés** (modifiés), pas tout le projet

### Installation

```bash
npm install --save-dev husky lint-staged
npx husky init
```

### Configuration dans `package.json`

```json
{
  "lint-staged": {
    "*.{ts,tsx}": ["eslint --fix --max-warnings 0", "prettier --write"],
    "*.{json,md,css}": ["prettier --write"]
  }
}
```

### Hook Git `pre-commit`

Le fichier `.husky/pre-commit` (créé par `husky init`) :

```bash
npx lint-staged
```

**Résultat :** Toute tentative de `git commit` avec du code mal formaté ou avec des erreurs ESLint échouera automatiquement. Idéal pour les projets en équipe.

---

## 9. Bonnes pratiques et conventions du projet

### Nommage des fichiers

| Type               | Convention           | Exemple                     |
| ------------------ | -------------------- | --------------------------- |
| Composant React    | PascalCase           | `UserCard.tsx`              |
| Hook personnalisé  | camelCase avec `use` | `useAuth.ts`                |
| Service/utilitaire | camelCase            | `apiService.ts`             |
| Page Next.js       | lowercase            | `page.tsx`                  |
| Types              | PascalCase           | `UserType.ts` ou `index.ts` |

### Structure d'un composant

```tsx
// 1. Imports de type en premier
import type { FC } from 'react'
import type { User } from '@/types'

// 2. Imports externes
import { useState } from 'react'

// 3. Imports internes (alias @/)
import { Button } from '@/components/ui'
import { useAuth } from '@/features/auth/hooks/useAuth'

// 4. Définition des types locaux
interface UserCardProps {
  user: User
  onDelete: (id: string) => void
}

// 5. Composant
const UserCard: FC<UserCardProps> = ({ onDelete, user }) => {
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    setIsDeleting(true)
    await onDelete(user.id)
    setIsDeleting(false)
  }

  return (
    <div>
      <h2>{user.name}</h2>
      <Button disabled={isDeleting} onClick={handleDelete}>
        Supprimer
      </Button>
    </div>
  )
}

export default UserCard
```

### Ce qui est interdit (`error`)

- `any` explicite → utiliser des types précis ou `unknown`
- `==` → utiliser toujours `===`
- `console.log` → utiliser `console.warn` / `console.error` si nécessaire
- Images sans attribut `alt`
- Imports dupliqués

### Ce qui génère un avertissement (`warn`)

- Imports non triés
- `console.warn` / `console.error` (à nettoyer avant merge)
- Fragments JSX inutiles (`<>...</>` autour d'un seul élément)
- Accolades JSX inutiles (`{'text'}` au lieu de `text`)
- Composants non self-closing (`<Input></Input>` → `<Input />`)

---

## 10. Résumé des commandes

```bash
# Vérifier les erreurs ESLint (échoue si warnings)
npm run lint

# Corriger automatiquement les erreurs auto-fixables
npm run lint:fix

# Formater tous les fichiers avec Prettier
npm run format

# Vérifier que tous les fichiers sont bien formatés (utile en CI)
npm run format:check

# Lancer les deux en séquence avant un push
npm run lint:fix && npm run format
```

### Pour la CI/CD (exemple GitHub Actions)

```yaml
jobs:
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'
      - run: npm ci
      - name: Lint
        run: npm run lint
      - name: Check formatting
        run: npm run format:check
```

---

## Récapitulatif des fichiers créés / modifiés

| Fichier                   | Rôle                                                              |
| ------------------------- | ----------------------------------------------------------------- |
| `eslint.config.js`        | Règles de qualité de code (mis à jour)                            |
| `.prettierrc`             | Règles de formatage (créé)                                        |
| `.prettierignore`         | Fichiers exclus du formatage (créé)                               |
| `.vscode/settings.json`   | Format on save pour l'équipe (créé)                               |
| `.vscode/extensions.json` | Extensions recommandées (créé)                                    |
| `package.json`            | Scripts `lint`, `lint:fix`, `format`, `format:check` (mis à jour) |
