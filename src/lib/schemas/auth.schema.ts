import { z } from 'zod'

//--------------------------Schémas------------------------------

/**
 * Schémas pour les données de l'utilisateur, utilisée pour parser les données reçues du backend.
 * Version simplifiée d'un utilisateur (owner d'un projet, créateur d'une tâche, auteur d'un commentaire).
 * @endpoint : `GET /auth/profile` (data.user)
 * @info : Utilisée dans toutes les relations imbriquées (owner, creator, author, membres...)
 */
export const UserSummarySchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string().nullable(),
})

export type UserSummary = z.infer<typeof UserSummarySchema>

/**
 * Schéma complet utilisée pour le profil d'un utilisateur connecté.
 * @endpoint : `POST /auth/register` (data.user), `POST /auth/login` (data.user),
 */
export const UserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string().nullable(),
  createdAt: z.string().datetime().pipe(z.coerce.date()),
  // createdAt arrive comme "2024-01-15T10:30:00.000Z" (string)
  // .pipe(z.coerce.date()) le convertit en vrai objet Date JavaScript
})

export type User = z.infer<typeof UserSchema>

/**
 * Enveloppe pour les données de l'utilisateur mis à jour,
 * @endpoint : `PUT /auth/profile` (data.user)
 * @info : Le contrôleur backend fait une requête Prisma avec select: { id, email, name, createdAt, updatedAt }
 */
export const UpdatedUserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string().nullable(),
  createdAt: z.string().datetime().pipe(z.coerce.date()),
  updatedAt: z.string().datetime().pipe(z.coerce.date()),
})

export type UpdatedUser = z.infer<typeof UpdatedUserSchema>

/**
 * Schéma pour les données d'identification utilisées lors de l'inscription et de la connexion,
 * @endpoint : `POST /auth/register` (data), `POST /auth/login` (data)
 * @info : Register demande name? cependant la maquette ne permet pas de saisir le name lors de l'inscription, le backend gère en cas de champs vide.
 */
export const AuthCredentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export type AuthCredentials = z.infer<typeof AuthCredentialsSchema>

//--------------------------Enveloppes de réponse------------------------------

/**
 * Enveloppe pour les données de réponse d'authentification,
 * @endpoint : `POST /auth/register` (data.user, data.token), `POST /auth/login` (data.user, data.token)
 */
export const AuthResponseDataSchema = z.object({
  user: UserSchema,
  token: z.string(), // Le token d'authentification JWT qu'on mettra dans les headers Authorization
})

export type AuthResponseData = z.infer<typeof AuthResponseDataSchema>

/**
 * Enveloppe pour les données de réponse du profil de l'utilisateur connecté,
 * @endpoint : `GET /auth/profile` (data.user)
 * @info : Le middleware du backend ne sélectionne que id, email, name
 * @warning : On utilise ici UserSummarySchema et pas UserSchema car le middleware ne sélectionne pas createdAt ni updatedAt.
 */
export const ProfilResponseDataSchema = z.object({
  user: UserSummarySchema,
})

export type ProfilResponseData = z.infer<typeof ProfilResponseDataSchema>

/**
 * Enveloppe pour les données de réponse du profil mis à jour de l'utilisateur connecté,
 * @endpoint : `PUT /auth/profile` (data.user)
 * @info : Le controlleur backend fait une requête Prisma avec select: { id, email, name, createdAt, updatedAt }
 */
export const UpdatedProfilResponseDataSchema = z.object({
  user: UpdatedUserSchema,
})

export type UpdatedProfilResponseData = z.infer<typeof UpdatedProfilResponseDataSchema>
