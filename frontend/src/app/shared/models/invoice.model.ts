export interface Invoice {
    id?: number;
    invoiceNumber?: string;
    issueDate: string;
    dueDate?: string;
    companyId: number;
    companyName?: string;
    clientId: number;
    clientName?: string;
    items: InvoiceItem[];
    subtotal?: number;
    discountPercentage?: number;
    discountAmount?: number;
    totalVat?: number;
    totalAmount?: number;
    status: InvoiceStatus;
    paymentTerms?: string;
    notes?: string;
    quoteReference?: string;
}

export interface InvoiceItem {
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

export enum InvoiceStatus {
    DRAFT = 'DRAFT',
    SENT = 'SENT',
    PAID = 'PAID',
    OVERDUE = 'OVERDUE',
    CANCELLED = 'CANCELLED'
}

export const INVOICE_STATUS_LABELS = {
    [InvoiceStatus.DRAFT]: 'Brouillon',
    [InvoiceStatus.SENT]: 'Envoyée',
    [InvoiceStatus.PAID]: 'Payée',
    [InvoiceStatus.OVERDUE]: 'En retard',
    [InvoiceStatus.CANCELLED]: 'Annulée'
};

export const INVOICE_STATUS_COLORS = {
    [InvoiceStatus.DRAFT]: 'info',
    [InvoiceStatus.SENT]: 'warning',
    [InvoiceStatus.PAID]: 'success',
    [InvoiceStatus.OVERDUE]: 'danger',
    [InvoiceStatus.CANCELLED]: 'secondary'
};

export interface InvoiceTotals {
    subtotal: number;
    discountAmount: number;
    totalVat: number;
    totalAmount: number;
}
