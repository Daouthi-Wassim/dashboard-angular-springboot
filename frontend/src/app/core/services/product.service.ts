import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Product } from '@shared/models/product.model';

@Injectable({
    providedIn: 'root'
})
export class ProductService {
    private readonly endpoint = 'products';

    constructor(private api: ApiService) { }

    getProducts(): Observable<Product[]> {
        return this.api.get<Product[]>(this.endpoint);
    }

    getActiveProducts(): Observable<Product[]> {
        return this.api.get<Product[]>(`${this.endpoint}/active`);
    }

    getProductById(id: number): Observable<Product> {
        return this.api.get<Product>(`${this.endpoint}/${id}`);
    }

    searchProducts(term: string): Observable<Product[]> {
        return this.api.get<Product[]>(`${this.endpoint}/search?term=${term}`);
    }

    createProduct(product: Product): Observable<Product> {
        return this.api.post<Product>(this.endpoint, product);
    }

    updateProduct(id: number, product: Product): Observable<Product> {
        return this.api.put<Product>(`${this.endpoint}/${id}`, product);
    }

    deleteProduct(id: number): Observable<void> {
        return this.api.delete<void>(`${this.endpoint}/${id}`);
    }
}
