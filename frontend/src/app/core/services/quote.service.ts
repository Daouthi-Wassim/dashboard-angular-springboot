import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Quote, QuoteItem, QuoteTotals } from '@shared/models/quote.model';

@Injectable({
    providedIn: 'root'
})
export class QuoteService {
    private readonly endpoint = 'quotes';

    constructor(private api: ApiService) { }

    getQuotes(): Observable<Quote[]> {
        return this.api.get<Quote[]>(this.endpoint);
    }

    getQuoteById(id: number): Observable<Quote> {
        return this.api.get<Quote>(`${this.endpoint}/${id}`);
    }

    getQuotesByClient(clientId: number): Observable<Quote[]> {
        return this.api.get<Quote[]>(`${this.endpoint}/client/${clientId}`);
    }

    getQuotesByStatus(status: string): Observable<Quote[]> {
        return this.api.get<Quote[]>(`${this.endpoint}/status/${status}`);
    }

    createQuote(quote: Quote): Observable<Quote> {
        return this.api.post<Quote>(this.endpoint, quote);
    }

    updateQuote(id: number, quote: Quote): Observable<Quote> {
        return this.api.put<Quote>(`${this.endpoint}/${id}`, quote);
    }

    deleteQuote(id: number): Observable<void> {
        return this.api.delete<void>(`${this.endpoint}/${id}`);
    }

    sendQuote(id: number): Observable<Quote> {
        return this.api.post<Quote>(`${this.endpoint}/${id}/send`, {});
    }

    acceptQuote(id: number): Observable<Quote> {
        return this.api.post<Quote>(`${this.endpoint}/${id}/accept`, {});
    }

    rejectQuote(id: number): Observable<Quote> {
        return this.api.post<Quote>(`${this.endpoint}/${id}/reject`, {});
    }

    // Calculate totals for quote items (same logic as invoices)
    calculateTotals(items: QuoteItem[], globalDiscountPercentage: number = 0): QuoteTotals {
        const subtotal = items.reduce((sum, item) => {
            const itemSubtotal = this.calculateItemSubtotal(item);
            return sum + itemSubtotal;
        }, 0);

        const discountAmount = (subtotal * globalDiscountPercentage) / 100;
        const subtotalAfterDiscount = subtotal - discountAmount;

        const totalVat = items.reduce((sum, item) => {
            const itemSubtotal = this.calculateItemSubtotal(item);
            const proportionalDiscount = globalDiscountPercentage > 0
                ? (itemSubtotal * globalDiscountPercentage) / 100
                : 0;
            const adjustedSubtotal = itemSubtotal - proportionalDiscount;
            const itemVat = (adjustedSubtotal * item.vatRate) / 100;
            return sum + itemVat;
        }, 0);

        const totalAmount = subtotalAfterDiscount + totalVat;

        return {
            subtotal: Math.round(subtotal * 100) / 100,
            discountAmount: Math.round(discountAmount * 100) / 100,
            totalVat: Math.round(totalVat * 100) / 100,
            totalAmount: Math.round(totalAmount * 100) / 100
        };
    }

    calculateItemSubtotal(item: QuoteItem): number {
        const subtotalBeforeDiscount = item.quantity * item.unitPrice;
        const itemDiscount = (subtotalBeforeDiscount * (item.discountPercentage || 0)) / 100;
        return subtotalBeforeDiscount - itemDiscount;
    }

    calculateItemAmounts(item: QuoteItem): QuoteItem {
        const subtotalBeforeDiscount = item.quantity * item.unitPrice;
        const itemDiscount = (subtotalBeforeDiscount * (item.discountPercentage || 0)) / 100;
        const subtotal = subtotalBeforeDiscount - itemDiscount;
        const vatAmount = (subtotal * item.vatRate) / 100;
        const totalAmount = subtotal + vatAmount;

        return {
            ...item,
            subtotal: Math.round(subtotal * 100) / 100,
            vatAmount: Math.round(vatAmount * 100) / 100,
            totalAmount: Math.round(totalAmount * 100) / 100
        };
    }
}
