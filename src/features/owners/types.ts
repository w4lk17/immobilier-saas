import type { Owner, User } from '@/types';

/**
 * Forme utilisée par l'interface pour afficher un profil propriétaire.
 * Les informations utilisateur restent imbriquées dans `user` comme dans
 * les réponses de l'API /owners.
 */
export type FrontendOwner = Owner & {
  user?: User | null;
  /** Certains écrans hérités lisent ce champ à plat ; il est optionnel. */
  phoneNumber?: string | null;
  _count?: { properties: number };
};

/** Réponse d'API d'un propriétaire avec sa relation utilisateur chargée. */
export type FrontendOwnerWithUser = FrontendOwner & {
  user: User;
};

/** Full user object consumed by the shared user combobox. */
export type FrontendUserSnippet = User;
