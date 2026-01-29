export interface Product {
    id?: number;
    reference: string;
    name: string;
    description?: string;
    unitPrice: number;
    vatRate: number;
    unit?: string;
    type: ProductType;
    active: boolean;
}

export enum ProductType {
    PRODUCT = 'PRODUCT',
    SERVICE = 'SERVICE'
}

export const PRODUCT_TYPE_LABELS = {
    [ProductType.PRODUCT]: 'Produit',
    [ProductType.SERVICE]: 'Service'
};
