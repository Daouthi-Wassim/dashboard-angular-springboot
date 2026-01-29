export interface Company {
    id?: number;
    name: string;
    legalForm?: string;
    taxId?: string;
    tradeRegister?: string;
    address?: string;
    city?: string;
    postalCode?: string;
    country?: string;
    phone?: string;
    fax?: string;
    email?: string;
    website?: string;
    bankName?: string;
    rib?: string;
    logoPath?: string;
    notes?: string;
    active: boolean;
}
