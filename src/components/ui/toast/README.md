## Flux d'un toast

| Étape | Qui agit                                     | Ce qui se passe                                                                                        |
| ----- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| 1     | Hook métier (`useLogin`, `useRegister`…)     | Appelle `toastError('message')` depuis `useToast()`                                                    |
| 2     | `useToast`                                   | Délègue à `addToast({ type, message })` du contexte                                                    |
| 3     | `ToastContext` — `dispatch({ type: 'ADD' })` | Le reducer ajoute un objet `{ id, type, message, duration }` au tableau `toasts`                       |
| 4     | `ToastContainer`                             | Détecte le nouveau toast via le contexte, render un `<Toast />` via `createPortal` sur `document.body` |
| 5     | `Toast` — `useEffect`                        | Lance un `setTimeout(duration)` pour l'auto-dismiss                                                    |
| 6a    | Auto-dismiss                                 | Le timeout appelle `removeToast(id)` → `dispatch({ type: 'REMOVE' })` → le toast disparaît             |
| 6b    | Dismiss manuel                               | L'utilisateur clique ✕ → `onDismiss(id)` → même chemin que 6a + `clearTimeout` du timer                |

---

## Toasts disponibles via `useToast()`

| Méthode                 | Type      | Usage                                                             |
| ----------------------- | --------- | ----------------------------------------------------------------- |
| `toastError(message)`   | `error`   | Erreur HTTP, validation échouée, accès refusé                     |
| `toastSuccess(message)` | `success` | Action confirmée (création, suppression, mise à jour)             |
| `toastInfo(message)`    | `info`    | Information neutre (ex: "Session expirée, reconnectez-vous")      |
| `toastWarning(message)` | `warning` | Avertissement non bloquant (ex: "Modifications non sauvegardées") |
| `toast(options)`        | custom    | Contrôle total — voir ci-dessous                                  |

### Cas particulier : `toast(options)`

Permet de passer un objet complet pour personnaliser la durée d'affichage :

```typescript
const { toast } = useToast()

toast({
  type: 'info',
  message: 'Export en cours, cela peut prendre quelques secondes…',
  duration: 8000, // 8s au lieu des 4s par défaut
})
```

| Propriété  | Type                                          | Obligatoire | Défaut |
| ---------- | --------------------------------------------- | ----------- | ------ |
| `type`     | `'error' \| 'success' \| 'info' \| 'warning'` | oui         | —      |
| `message`  | `string`                                      | oui         | —      |
| `duration` | `number` (ms)                                 | non         | `4000` |
