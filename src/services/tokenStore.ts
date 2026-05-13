/**
 * Variable de module partagée, permet de stocker et récupérer le token d'authentification JWT de l'utilisateur connecté.
 * @info : Ce token est nécessaire pour les requêtes authentifiées vers le backend (ex: création de projet, mise à jour du profil).
 * @usage : storeToken(token) pour stocker le token après la connexion, getToken() pour récupérer le token lors des appels API.
 * @note : Permet à api.ts de fonctionné malgré que ce soit un fichier utilistaire sans accès au context React. C'est une solution simple pour éviter d'avoir à passer le token en paramètre à chaque appel API.
 */

let currentToken: string | null = null

export function storeToken(token: string | null): void {
  currentToken = token
}

export function getToken(): string | null {
  return currentToken
}
