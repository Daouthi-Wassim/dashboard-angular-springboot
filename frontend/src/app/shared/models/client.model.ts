export interface Client {
    id?: number;
    type: ClientType;
    name: string;
    taxId?: string;
    address?: string;
    city?: string;
    postalCode?: string;
    country?: string;
    phone?: string;
    mobile?: string;
    email?: string;
    contactPerson?: string;
    notes?: string;
    active: boolean;
}

export enum ClientType {
    INDIVIDUAL = 'INDIVIDUAL',
    COMPANY = 'COMPANY'
}

export const CLIENT_TYPE_LABELS = {
    [ClientType.INDIVIDUAL]: 'Particulier',
    [ClientType.COMPANY]: 'Entreprise'
};
