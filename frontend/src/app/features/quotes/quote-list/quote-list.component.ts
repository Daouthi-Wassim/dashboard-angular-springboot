import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { ConfirmationService } from 'primeng/api';
import { QuoteService } from '@core/services/quote.service';
import { NotificationService } from '@core/services/notification.service';
import { Quote, QuoteStatus, QUOTE_STATUS_LABELS, QUOTE_STATUS_COLORS } from '@shared/models/quote.model';

@Component({
  selector: 'app-quote-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    DropdownModule,
    TagModule,
    TooltipModule
  ],
  template: `
    <div class="card">
      <div class="flex justify-content-between align-items-center mb-4">
        <h1 class="card-title text-xl">Devis</h1>
        <p-button label="Nouveau Devis" icon="pi pi-plus" routerLink="new"></p-button>
      </div>

      <p-table 
        #dt 
        [value]="quotes" 
        [rows]="10" 
        [paginator]="true" 
        [globalFilterFields]="['quoteNumber', 'clientName']"
        [tableStyle]="{ 'min-width': '75rem' }"
        [rowHover]="true"
        dataKey="id"
        currentPageReportTemplate="Affichage de {first} à {last} sur {totalRecords} devis"
        [showCurrentPageReport]="true">
        
        <ng-template pTemplate="caption">
          <div class="flex align-items-center justify-content-between">
            <span class="p-input-icon-left">
              <i class="pi pi-search"></i>
              <input pInputText type="text" (input)="applyFilter($event, dt)" placeholder="Rechercher..." />
            </span>
            
            <p-dropdown 
              [options]="statusOptions" 
              (onChange)="dt.filter($event.value, 'status', 'equals')" 
              styleClass="p-column-filter" 
              placeholder="Filtrer par statut" 
              [showClear]="true">
              <ng-template let-option pTemplate="item">
                <p-tag [value]="option.label" [severity]="option.severity"></p-tag>
              </ng-template>
            </p-dropdown>
          </div>
        </ng-template>

        <ng-template pTemplate="header">
          <tr>
            <th pSortableColumn="quoteNumber">Numéro <p-sortIcon field="quoteNumber"></p-sortIcon></th>
            <th pSortableColumn="issueDate">Date <p-sortIcon field="issueDate"></p-sortIcon></th>
            <th pSortableColumn="clientName">Client <p-sortIcon field="clientName"></p-sortIcon></th>
            <th pSortableColumn="totalAmount">Montant TTC <p-sortIcon field="totalAmount"></p-sortIcon></th>
            <th pSortableColumn="status">Statut <p-sortIcon field="status"></p-sortIcon></th>
            <th>Actions</th>
          </tr>
        </ng-template>

        <ng-template pTemplate="body" let-quote>
          <tr>
            <td><span class="font-medium">{{ quote.quoteNumber }}</span></td>
            <td>{{ quote.issueDate | date:'dd/MM/yyyy' }}</td>
            <td>{{ quote.clientName }}</td>
            <td class="font-medium">{{ quote.totalAmount | currency:'TND':'symbol':'1.2-2' }}</td>
            <td>
              <p-tag [value]="getStatusLabel(quote.status)" [severity]="getStatusColor(quote.status)"></p-tag>
            </td>
            <td>
              <div class="flex gap-2">
                <p-button icon="pi pi-eye" styleClass="p-button-rounded p-button-text p-button-sm" pTooltip="Voir" tooltipPosition="top"></p-button>
                
                <p-button *ngIf="isDraft(quote)" icon="pi pi-pencil" styleClass="p-button-rounded p-button-text p-button-sm" pTooltip="Modifier" tooltipPosition="top"></p-button>
                
                <p-button *ngIf="isAccepted(quote)" icon="pi pi-file" styleClass="p-button-rounded p-button-text p-button-primary p-button-sm" pTooltip="Convertir en Facture" tooltipPosition="top"></p-button>
                
                <p-button *ngIf="isDraft(quote)" icon="pi pi-send" styleClass="p-button-rounded p-button-text p-button-help p-button-sm" pTooltip="Envoyer" tooltipPosition="top" (click)="sendQuote(quote)"></p-button>
                
                <p-button *ngIf="isDraft(quote)" icon="pi pi-trash" styleClass="p-button-rounded p-button-text p-button-danger p-button-sm" pTooltip="Supprimer" tooltipPosition="top" (click)="deleteQuote(quote)"></p-button>
              </div>
            </td>
          </tr>
        </ng-template>
      </p-table>
    </div>
  `
})
export class QuoteListComponent implements OnInit {
  quotes: Quote[] = [];
  statusOptions: any[] = [];

  constructor(
    private quoteService: QuoteService,
    private confirmationService: ConfirmationService,
    private notificationService: NotificationService
  ) { }

  ngOnInit() {
    this.loadQuotes();
    this.initStatusOptions();
  }

  initStatusOptions() {
    this.statusOptions = Object.keys(QuoteStatus).map(key => ({
      label: QUOTE_STATUS_LABELS[key as QuoteStatus],
      value: key,
      severity: QUOTE_STATUS_COLORS[key as QuoteStatus]
    }));
  }

  loadQuotes() {
    this.quoteService.getQuotes().subscribe(data => {
      this.quotes = data;
    });
  }

  applyFilter(event: Event, dt: any) {
    const value = (event.target as HTMLInputElement).value;
    dt.filterGlobal(value, 'contains');
  }

  getStatusLabel(status: QuoteStatus): string {
    return QUOTE_STATUS_LABELS[status];
  }

  getStatusColor(status: QuoteStatus): 'success' | 'warning' | 'info' | 'danger' | 'secondary' | 'contrast' | undefined {
    return QUOTE_STATUS_COLORS[status] as 'success' | 'warning' | 'info' | 'danger' | 'secondary' | 'contrast' | undefined;
  }

  isDraft(quote: Quote): boolean {
    return quote.status === QuoteStatus.DRAFT;
  }

  isAccepted(quote: Quote): boolean {
    return quote.status === QuoteStatus.ACCEPTED;
  }

  sendQuote(quote: Quote) {
    this.confirmationService.confirm({
      message: `Valider et envoyer le devis ${quote.quoteNumber} ?`,
      header: 'Confirmation d\'envoi',
      icon: 'pi pi-send',
      acceptLabel: 'Envoyer',
      accept: () => {
        this.quoteService.sendQuote(quote.id!).subscribe({
          next: () => {
            this.notificationService.success('Devis envoyé avec succès');
            this.loadQuotes();
          },
          error: (err) => this.notificationService.error(err.message)
        });
      }
    });
  }

  deleteQuote(quote: Quote) {
    this.confirmationService.confirm({
      message: `Êtes-vous sûr de vouloir supprimer le devis ${quote.quoteNumber} ?`,
      header: 'Confirmation de suppression',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Supprimer',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.quoteService.deleteQuote(quote.id!).subscribe({
          next: () => {
            this.notificationService.success('Devis supprimé avec succès');
            this.loadQuotes();
          },
          error: (err) => this.notificationService.error(err.message)
        });
      }
    });
  }
}
