export type UserRole = 'admin' | 'operator' | 'quality' | 'purchase' | 'sales' | 'client';

export interface UserProfile {
    uid: string;
    email: string | null;
    displayName: string | null;
    role: UserRole;
    photoURL?: string | null;
}

export const ROLE_LABELS: Record<UserRole, string> = {
    admin: 'Administrateur',
    operator: 'Opérateur Production',
    quality: 'Responsable Qualité',
    purchase: 'Achat & Logistique',
    sales: 'Vente & Commercial',
    client: 'Client',
};
