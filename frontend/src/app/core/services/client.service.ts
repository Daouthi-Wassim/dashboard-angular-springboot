import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Client } from '@shared/models/client.model';

@Injectable({
    providedIn: 'root'
})
export class ClientService {
    private readonly endpoint = 'clients';

    constructor(private api: ApiService) { }

    getClients(): Observable<Client[]> {
        return this.api.get<Client[]>(this.endpoint);
    }

    getActiveClients(): Observable<Client[]> {
        return this.api.get<Client[]>(`${this.endpoint}/active`);
    }

    getClientById(id: number): Observable<Client> {
        return this.api.get<Client>(`${this.endpoint}/${id}`);
    }

    searchClients(term: string): Observable<Client[]> {
        return this.api.get<Client[]>(`${this.endpoint}/search?term=${term}`);
    }

    createClient(client: Client): Observable<Client> {
        return this.api.post<Client>(this.endpoint, client);
    }

    updateClient(id: number, client: Client): Observable<Client> {
        return this.api.put<Client>(`${this.endpoint}/${id}`, client);
    }

    deleteClient(id: number): Observable<void> {
        return this.api.delete<void>(`${this.endpoint}/${id}`);
    }
}
