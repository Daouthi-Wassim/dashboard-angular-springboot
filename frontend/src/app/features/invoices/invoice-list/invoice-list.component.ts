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
import { InvoiceService } from '@core/services/invoice.service';
import { NotificationService } from '@core/services/notification.service';
import { Invoice, InvoiceStatus, INVOICE_STATUS_LABELS, INVOICE_STATUS_COLORS } from '@shared/models/invoice.model';

@Component({
  selector: 'app-invoice-list',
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
        <h1 class="card-title text-xl">Factures</h1>
        <p-button label="Nouvelle Facture" icon="pi pi-plus" routerLink="new"></p-button>
      </div>

      <p-table 
        #dt 
        [value]="invoices" 
        [rows]="10" 
        [paginator]="true" 
        [globalFilterFields]="['invoiceNumber', 'clientName']"
        [tableStyle]="{ 'min-width': '75rem' }"
        [rowHover]="true"
        dataKey="id"
        currentPageReportTemplate="Affichage de {first} à {last} sur {totalRecords} factures"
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
            <th pSortableColumn="invoiceNumber">Numéro <p-sortIcon field="invoiceNumber"></p-sortIcon></th>
            <th pSortableColumn="issueDate">Date <p-sortIcon field="issueDate"></p-sortIcon></th>
            <th pSortableColumn="clientName">Client <p-sortIcon field="clientName"></p-sortIcon></th>
            <th pSortableColumn="totalAmount">Montant TTC <p-sortIcon field="totalAmount"></p-sortIcon></th>
            <th pSortableColumn="status">Statut <p-sortIcon field="status"></p-sortIcon></th>
            <th>Actions</th>
          </tr>
        </ng-template>

        <ng-template pTemplate="body" let-invoice>
          <tr>
            <td><span class="font-medium">{{ invoice.invoiceNumber }}</span></td>
            <td>{{ invoice.issueDate | date:'dd/MM/yyyy' }}</td>
            <td>{{ invoice.clientName }}</td>
            <td class="font-medium">{{ invoice.totalAmount | currency:'TND':'symbol':'1.2-2' }}</td>
            <td>
              <p-tag [value]="getStatusLabel(invoice.status)" [severity]="getStatusColor(invoice.status)"></p-tag>
            </td>
            <td>
              <div class="flex gap-2">
                <p-button icon="pi pi-eye" styleClass="p-button-rounded p-button-text p-button-sm" pTooltip="Voir" tooltipPosition="top"></p-button>
                
                <p-button *ngIf="isDraft(invoice)" icon="pi pi-pencil" styleClass="p-button-rounded p-button-text p-button-sm" pTooltip="Modifier" tooltipPosition="top"></p-button>
                
                <p-button *ngIf="isSent(invoice)" icon="pi pi-dollar" styleClass="p-button-rounded p-button-text p-button-success p-button-sm" pTooltip="Marquer Payée" tooltipPosition="top" (click)="markAsPaid(invoice)"></p-button>
                
                <p-button *ngIf="isDraft(invoice)" icon="pi pi-send" styleClass="p-button-rounded p-button-text p-button-help p-button-sm" pTooltip="Envoyer" tooltipPosition="top" (click)="sendInvoice(invoice)"></p-button>
                
                <p-button *ngIf="isDraft(invoice)" icon="pi pi-trash" styleClass="p-button-rounded p-button-text p-button-danger p-button-sm" pTooltip="Supprimer" tooltipPosition="top" (click)="deleteInvoice(invoice)"></p-button>
              </div>
            </td>
          </tr>
        </ng-template>
      </p-table>
    </div>
  `
})
export class InvoiceListComponent implements OnInit {
  invoices: Invoice[] = [];
  statusOptions: any[] = [];

  constructor(
    private invoiceService: InvoiceService,
    private confirmationService: ConfirmationService,
    private notificationService: NotificationService
  ) { }

  ngOnInit() {
    this.loadInvoices();
    this.initStatusOptions();
  }

  initStatusOptions() {
    this.statusOptions = Object.keys(InvoiceStatus).map(key => ({
      label: INVOICE_STATUS_LABELS[key as InvoiceStatus],
      value: key,
      severity: INVOICE_STATUS_COLORS[key as InvoiceStatus]
    }));
  }

  loadInvoices() {
    this.invoiceService.getInvoices().subscribe(data => {
      this.invoices = data;
    });
  }

  applyFilter(event: Event, dt: any) {
    const value = (event.target as HTMLInputElement).value;
    dt.filterGlobal(value, 'contains');
  }

  getStatusLabel(status: InvoiceStatus): string {
    return INVOICE_STATUS_LABELS[status];
  }

  getStatusColor(status: InvoiceStatus): 'success' | 'warning' | 'info' | 'danger' | 'secondary' | 'contrast' | undefined {
    return INVOICE_STATUS_COLORS[status] as 'success' | 'warning' | 'info' | 'danger' | 'secondary' | 'contrast' | undefined;
  }

  isDraft(invoice: Invoice): boolean {
    return invoice.status === InvoiceStatus.DRAFT;
  }

  isSent(invoice: Invoice): boolean {
    return invoice.status === InvoiceStatus.SENT;
  }

  markAsPaid(invoice: Invoice) {
    this.confirmationService.confirm({
      message: `Marquer la facture ${invoice.invoiceNumber} comme payée ?`,
      header: 'Confirmation de paiement',
      icon: 'pi pi-check-circle',
      acceptLabel: 'Confirmer',
      accept: () => {
        this.invoiceService.markAsPaid(invoice.id!).subscribe({
          next: () => {
            this.notificationService.success('Facture marquée comme payée');
            this.loadInvoices();
          },
          error: (err) => this.notificationService.error(err.message)
        });
      }
    });
  }

  sendInvoice(invoice: Invoice) {
    this.confirmationService.confirm({
      message: `Valider et envoyer la facture ${invoice.invoiceNumber} ?`,
      header: 'Confirmation d\'envoi',
      icon: 'pi pi-send',
      acceptLabel: 'Envoyer',
      accept: () => {
        this.invoiceService.sendInvoice(invoice.id!).subscribe({
          next: () => {
            this.notificationService.success('Facture envoyée avec succès');
            this.loadInvoices();
          },
          error: (err) => this.notificationService.error(err.message)
        });
      }
    });
  }

  deleteInvoice(invoice: Invoice) {
    this.confirmationService.confirm({
      message: `Êtes-vous sûr de vouloir supprimer la facture ${invoice.invoiceNumber} ?`,
      header: 'Confirmation de suppression',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Supprimer',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.invoiceService.deleteInvoice(invoice.id!).subscribe({
          next: () => {
            this.notificationService.success('Facture supprimée avec succès');
            this.loadInvoices();
          },
          error: (err) => this.notificationService.error(err.message)
        });
      }
    });
  }
}
