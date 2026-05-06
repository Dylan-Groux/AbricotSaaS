## Résumé des cas particuliers

| Champ | Pourquoi c'est spécial | Ce qu'il faut faire |
|---|---|---|
| `name` (User) | Optionnel en DB (`String?`) → peut être `null` | `z.string().nullable()` |
| `description` (Project, Task) | Optionnel en DB → peut être `null` | `z.string().nullable()` |
| `dueDate` (Task) | Optionnel en DB → peut être `null` | `z.string().datetime().pipe(z.coerce.date()).nullable()` |
| Toutes les dates | JSON ne supporte pas les dates → le backend envoie des strings ISO | `.pipe(z.coerce.date())` pour convertir en `Date` |
| `userRole` (Project) | Calculé dynamiquement, absent sur POST | `.optional()` |
| `project` (Task) | Inclus dans certains contextes, absent dans d'autres | `.optional()` |
| `byStatus` (DashboardStats) | Clés dynamiques selon les données existantes | `z.record(z.string() z.number())` |