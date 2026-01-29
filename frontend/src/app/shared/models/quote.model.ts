export interface Quote {
    id?: number;
    quoteNumber?: string;
    issueDate: string;
    validUntil?: string;
    companyId: number;
    companyName?: string;
    clientId: number;
    clientName?: string;
    items: QuoteItem[];
    subtotal?: number;
    discountPercentage?: number;
    discountAmount?: number;
    totalVat?: number;
    totalAmount?: number;
    status: QuoteStatus;
    terms?: string;
    notes?: string;
    isExpired?: boolean;
}

export interface QuoteItem {
    id?: number;
    productId?: number;
    description: string;
    quantity: number;
    unitPrice: number;
    vatRate: number;
    discountPercentage?: number;
    subtotal?: number;
    vatAmount?: number;
    totalAmount?: number;
    lineOrder?: number;
}

export enum QuoteStatus {
    DRAFT = 'DRAFT',
    SENT = 'SENT',
    ACCEPTED = 'ACCEPTED',
    REJECTED = 'REJECTED',
    EXPIRED = 'EXPIRED',
    CONVERTED = 'CONVERTED'
}

export const QUOTE_STATUS_LABELS = {
    [QuoteStatus.DRAFT]: 'Brouillon',
    [QuoteStatus.SENT]: 'Envoyé',
    [QuoteStatus.ACCEPTED]: 'Accepté',
    [QuoteStatus.REJECTED]: 'Refusé',
    [QuoteStatus.EXPIRED]: 'Expiré',
    [QuoteStatus.CONVERTED]: 'Converti'
};

export const QUOTE_STATUS_COLORS = {
    [QuoteStatus.DRAFT]: 'info',
    [QuoteStatus.SENT]: 'warning',
    [QuoteStatus.ACCEPTED]: 'success',
    [QuoteStatus.REJECTED]: 'danger',
    [QuoteStatus.EXPIRED]: 'secondary',
    [QuoteStatus.CONVERTED]: 'primary'
};

export interface QuoteTotals {
    subtotal: number;
    discountAmount: number;
    totalVat: number;
    totalAmount: number;
}
