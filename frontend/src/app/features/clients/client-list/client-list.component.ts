import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { ConfirmationService } from 'primeng/api';
import { ClientService } from '@core/services/client.service';
import { NotificationService } from '@core/services/notification.service';
import { Client, ClientType } from '@shared/models/client.model';
import { ClientFormComponent } from '../client-form/client-form.component';

@Component({
    selector: 'app-client-list',
    standalone: true,
    imports: [CommonModule, TableModule, ButtonModule, InputTextModule],
    providers: [DialogService],
    template: `
    <div class="card">
      <div class="flex justify-content-between align-items-center mb-4">
        <h1 class="card-title text-xl">Liste des Clients</h1>
        <p-button label="Nouveau Client" icon="pi pi-plus" (click)="openCreateDialog()"></p-button>
      </div>

      <p-table 
        #dt 
        [value]="clients" 
        [rows]="10" 
        [paginator]="true" 
        [globalFilterFields]="['name', 'email', 'phone', 'taxId']"
        [tableStyle]="{ 'min-width': '75rem' }"
        [rowHover]="true"
        dataKey="id"
        currentPageReportTemplate="Affichage de {first} à {last} sur {totalRecords} clients"
        [showCurrentPageReport]="true">
        
        <ng-template pTemplate="caption">
          <div class="flex align-items-center justify-content-between">
            <span class="p-input-icon-left">
              <i class="pi pi-search"></i>
              <input pInputText type="text" (input)="applyFilter($event, dt)" placeholder="Rechercher..." />
            </span>
          </div>
        </ng-template>

        <ng-template pTemplate="header">
          <tr>
            <th pSortableColumn="name" style="width:25%">Nom <p-sortIcon field="name"></p-sortIcon></th>
            <th pSortableColumn="type" style="width:15%">Type <p-sortIcon field="type"></p-sortIcon></th>
            <th style="width:20%">Email</th>
            <th style="width:15%">Téléphone</th>
            <th style="width:15%">Ville</th>
            <th style="width:10%">Actions</th>
          </tr>
        </ng-template>

        <ng-template pTemplate="body" let-client>
          <tr>
            <td>
              <span class="font-medium">{{ client.name }}</span>
              <div class="text-xs text-gray-500" *ngIf="client.taxId">{{ client.taxId }}</div>
            </td>
            <td>
              <span [class]="'badge badge-' + (client.type === 'COMPANY' ? 'info' : 'success')">
                {{ client.type === 'COMPANY' ? 'Entreprise' : 'Particulier' }}
              </span>
            </td>
            <td>{{ client.email }}</td>
            <td>{{ client.phone }}</td>
            <td>{{ client.city }}</td>
            <td>
              <div class="flex gap-2">
                <p-button icon="pi pi-pencil" styleClass="p-button-rounded p-button-text p-button-sm" (click)="openEditDialog(client)"></p-button>
                <p-button icon="pi pi-trash" styleClass="p-button-rounded p-button-text p-button-danger p-button-sm" (click)="deleteClient(client)"></p-button>
              </div>
            </td>
          </tr>
        </ng-template>
      </p-table>
    </div>
  `
})
export class ClientListComponent implements OnInit {
    clients: Client[] = [];
    ref: DynamicDialogRef | undefined;

    constructor(
        private clientService: ClientService,
        private dialogService: DialogService,
        private confirmationService: ConfirmationService,
        private notificationService: NotificationService
    ) { }

    ngOnInit() {
        this.loadClients();
    }

    loadClients() {
        this.clientService.getClients().subscribe(data => {
            this.clients = data;
        });
    }

    applyFilter(event: Event, dt: any) {
        const value = (event.target as HTMLInputElement).value;
        dt.filterGlobal(value, 'contains');
    }

    openCreateDialog() {
        this.ref = this.dialogService.open(ClientFormComponent, {
            header: 'Nouveau Client',
            width: '50vw',
            contentStyle: { overflow: 'auto' },
            baseZIndex: 10000,
            maximizable: true
        });

        this.ref.onClose.subscribe((client: Client) => {
            if (client) {
                this.loadClients();
            }
        });
    }

    openEditDialog(client: Client) {
        this.ref = this.dialogService.open(ClientFormComponent, {
            header: 'Modifier Client',
            width: '50vw',
            contentStyle: { overflow: 'auto' },
            baseZIndex: 10000,
            maximizable: true,
            data: { client }
        });

        this.ref.onClose.subscribe((updatedClient: Client) => {
            if (updatedClient) {
                this.loadClients();
            }
        });
    }

    deleteClient(client: Client) {
        this.confirmationService.confirm({
            message: `Êtes-vous sûr de vouloir supprimer ${client.name} ?`,
            header: 'Confirmation de suppression',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Oui, supprimer',
            rejectLabel: 'Annuler',
            acceptButtonStyleClass: 'p-button-danger',
            accept: () => {
                this.clientService.deleteClient(client.id!).subscribe({
                    next: () => {
                        this.notificationService.success('Client supprimé avec succès');
                        this.loadClients();
                    },
                    error: (err) => this.notificationService.error(err.message)
                });
            }
        });
    }
}
