import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, timeout } from 'rxjs/operators';
import { environment } from '@environments/environment';

@Injectable({
    providedIn: 'root'
})
export class ApiService {
    private readonly baseUrl = environment.apiUrl;
    private readonly timeoutDuration = environment.apiTimeout;

    constructor(private http: HttpClient) { }

    private getHeaders(): HttpHeaders {
        return new HttpHeaders({
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        });
    }

    get<T>(endpoint: string): Observable<T> {
        return this.http.get<T>(`${this.baseUrl}/${endpoint}`, {
            headers: this.getHeaders()
        }).pipe(
            timeout(this.timeoutDuration),
            catchError(this.handleError)
        );
    }

    post<T>(endpoint: string, data: any): Observable<T> {
        return this.http.post<T>(`${this.baseUrl}/${endpoint}`, data, {
            headers: this.getHeaders()
        }).pipe(
            timeout(this.timeoutDuration),
            catchError(this.handleError)
        );
    }

    put<T>(endpoint: string, data: any): Observable<T> {
        return this.http.put<T>(`${this.baseUrl}/${endpoint}`, data, {
            headers: this.getHeaders()
        }).pipe(
            timeout(this.timeoutDuration),
            catchError(this.handleError)
        );
    }

    patch<T>(endpoint: string, data: any): Observable<T> {
        return this.http.patch<T>(`${this.baseUrl}/${endpoint}`, data, {
            headers: this.getHeaders()
        }).pipe(
            timeout(this.timeoutDuration),
            catchError(this.handleError)
        );
    }

    delete<T>(endpoint: string): Observable<T> {
        return this.http.delete<T>(`${this.baseUrl}/${endpoint}`, {
            headers: this.getHeaders()
        }).pipe(
            timeout(this.timeoutDuration),
            catchError(this.handleError)
        );
    }

    private handleError(error: HttpErrorResponse) {
        let errorMessage = 'Une erreur est survenue';

        if (error.error instanceof ErrorEvent) {
            // Client-side error
            errorMessage = `Erreur: ${error.error.message}`;
        } else {
            // Server-side error
            if (error.status === 0) {
                errorMessage = 'Impossible de se connecter au serveur';
            } else if (error.status === 404) {
                errorMessage = 'Ressource non trouvée';
            } else if (error.status === 400) {
                errorMessage = error.error?.message || 'Données invalides';
            } else if (error.status === 500) {
                errorMessage = 'Erreur serveur interne';
            } else {
                errorMessage = `Erreur ${error.status}: ${error.error?.message || error.statusText}`;
            }
        }

        console.error('API Error:', error);
        return throwError(() => new Error(errorMessage));
    }
}
