/**
 * Erreur levée lorsque les données reçues du backend ne respectent pas le schéma Zod attendu.
 */
export class ParseError extends Error {
  constructor(message = 'Données du backend invalides.') {
    super(message)
    this.name = 'ParseError'
  }
}

/**
 * Erreur levée lorsque le contexte d'authentification est accédé sans utilisateur connecté.
 */
export class AuthError extends Error {
  constructor(message = 'Aucun utilisateur authentifié.') {
    super(message)
    this.name = 'AuthError'
  }
}
