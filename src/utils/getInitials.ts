/**
 * Calcule les initiales à afficher dans un avatar.
 *
 * Règles :
 *  - Prénom + Nom  → premières lettres de chaque ("Dylan Groux" → "DG")
 *  - Prénom seul   → deux premières lettres ("Alice" → "AL")
 *  - Pas de nom    → deux premières lettres de l'email ("alice@mail.com" → "AL")
 *
 * @param name  - Nom complet de l'utilisateur (peut être null)
 * @param email - Email de secours si le nom est absent
 */
export function getInitials(name: string | null, email: string): string {
  if (name) {
    const parts = name.trim().split(' ')
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    return parts[0].slice(0, 2).toUpperCase()
  }
  return email.slice(0, 2).toUpperCase()
}
