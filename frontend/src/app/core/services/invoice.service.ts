import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Invoice, InvoiceItem, InvoiceTotals } from '@shared/models/invoice.model';

@Injectable({
  providedIn: 'root'
})
export class InvoiceService {
  private readonly endpoint = 'invoices';

  constructor(private api: ApiService) {}

  getInvoices(): Observable<Invoice[]> {
    return this.api.get<Invoice[]>(this.endpoint);
  }

  getInvoiceById(id: number): Observable<Invoice> {
    return this.api.get<Invoice>(`${this.endpoint}/${id}`);
  }

  getInvoicesByClient(clientId: number): Observable<Invoice[]> {
    return this.api.get<Invoice[]>(`${this.endpoint}/client/${clientId}`);
  }

  getInvoicesByStatus(status: string): Observable<Invoice[]> {
    return this.api.get<Invoice[]>(`${this.endpoint}/status/${status}`);
  }

  createInvoice(invoice: Invoice): Observable<Invoice> {
    return this.api.post<Invoice>(this.endpoint, invoice);
  }

  updateInvoice(id: number, invoice: Invoice): Observable<Invoice> {
    return this.api.put<Invoice>(`${this.endpoint}/${id}`, invoice);
  }

  deleteInvoice(id: number): Observable<void> {
    return this.api.delete<void>(`${this.endpoint}/${id}`);
  }

  sendInvoice(id: number): Observable<Invoice> {
    return this.api.post<Invoice>(`${this.endpoint}/${id}/send`, {});
  }

  markAsPaid(id: number): Observable<Invoice> {
    return this.api.post<Invoice>(`${this.endpoint}/${id}/pay`, {});
  }

  cancelInvoice(id: number): Observable<Invoice> {
    return this.api.post<Invoice>(`${this.endpoint}/${id}/cancel`, {});
  }

  // Calculate totals for invoice items
  calculateTotals(items: InvoiceItem[], globalDiscountPercentage: number = 0): InvoiceTotals {
    // Calculate subtotal (sum of all item subtotals)
    const subtotal = items.reduce((sum, item) => {
      const itemSubtotal = this.calculateItemSubtotal(item);
      return sum + itemSubtotal;
    }, 0);

    // Calculate global discount
    const discountAmount = (subtotal * globalDiscountPercentage) / 100;
    const subtotalAfterDiscount = subtotal - discountAmount;

    // Calculate total VAT
    const totalVat = items.reduce((sum, item) => {
      const itemSubtotal = this.calculateItemSubtotal(item);
      const proportionalDiscount = globalDiscountPercentage > 0 
        ? (itemSubtotal * globalDiscountPercentage) / 100 
        : 0;
      const adjustedSubtotal = itemSubtotal - proportionalDiscount;
      const itemVat = (adjustedSubtotal * item.vatRate) / 100;
      return sum + itemVat;
    }, 0);

    // Calculate total amount
    const totalAmount = subtotalAfterDiscount + totalVat;

    return {
      subtotal: Math.round(subtotal * 100) / 100,
      discountAmount: Math.round(discountAmount * 100) / 100,
      totalVat: Math.round(totalVat * 100) / 100,
      totalAmount: Math.round(totalAmount * 100) / 100
    };
  }

  // Calculate subtotal for a single item
  calculateItemSubtotal(item: InvoiceItem): number {
    const subtotalBeforeDiscount = item.quantity * item.unitPrice;
    const itemDiscount = (subtotalBeforeDiscount * (item.discountPercentage || 0)) / 100;
    return subtotalBeforeDiscount - itemDiscount;
  }

  // Calculate amounts for a single item
  calculateItemAmounts(item: InvoiceItem): InvoiceItem {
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
