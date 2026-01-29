import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ChartModule } from 'primeng/chart';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { RouterModule } from '@angular/router';
import { InvoiceService } from '@core/services/invoice.service';
import { Invoice } from '@shared/models/invoice.model';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [
        CommonModule,
        CardModule,
        ChartModule,
        TableModule,
        ButtonModule,
        RouterModule
    ],
    template: `
    <div class="dashboard-container">
      <div class="mb-4">
        <h1 class="text-2xl font-bold mb-1">Tableau de bord</h1>
        <p class="text-gray-500">Vue d'ensemble de votre activité</p>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-4 mb-4">
        <div class="card p-3 flex align-items-center justify-content-between mb-0 border-left-primary">
          <div>
            <span class="block text-500 font-medium mb-2">Chiffre d'Affaires</span>
            <div class="text-900 font-bold text-xl">{{ totalRevenue | currency:'TND':'symbol':'1.2-2' }}</div>
          </div>
          <div class="flex align-items-center justify-content-center bg-blue-100 border-round" style="width:2.5rem;height:2.5rem">
            <i class="pi pi-dollar text-blue-500 text-xl"></i>
          </div>
        </div>

        <div class="card p-3 flex align-items-center justify-content-between mb-0 border-left-warning">
          <div>
            <span class="block text-500 font-medium mb-2">En Attente</span>
            <div class="text-900 font-bold text-xl">{{ pendingRevenue | currency:'TND':'symbol':'1.2-2' }}</div>
          </div>
          <div class="flex align-items-center justify-content-center bg-orange-100 border-round" style="width:2.5rem;height:2.5rem">
            <i class="pi pi-clock text-orange-500 text-xl"></i>
          </div>
        </div>

        <div class="card p-3 flex align-items-center justify-content-between mb-0 border-left-success">
          <div>
            <span class="block text-500 font-medium mb-2">Factures Payées</span>
            <div class="text-900 font-bold text-xl">{{ paidInvoicesCount }}</div>
          </div>
          <div class="flex align-items-center justify-content-center bg-green-100 border-round" style="width:2.5rem;height:2.5rem">
            <i class="pi pi-check-circle text-green-500 text-xl"></i>
          </div>
        </div>

        <div class="card p-3 flex align-items-center justify-content-between mb-0 border-left-info">
          <div>
            <span class="block text-500 font-medium mb-2">Nouveaux Clients</span>
            <div class="text-900 font-bold text-xl">5</div>
          </div>
          <div class="flex align-items-center justify-content-center bg-cyan-100 border-round" style="width:2.5rem;height:2.5rem">
            <i class="pi pi-users text-cyan-500 text-xl"></i>
          </div>
        </div>
      </div>

      <div class="grid grid-2">
        <!-- Revenue Chart -->
        <div class="card">
          <h3 class="card-title mb-3">Évolution du Chiffre d'Affaires</h3>
          <p-chart type="bar" [data]="revenueData" [options]="chartOptions"></p-chart>
        </div>

        <!-- Recent Invoices -->
        <div class="card">
          <div class="flex justify-content-between align-items-center mb-3">
            <h3 class="card-title">Factures Récentes</h3>
            <p-button label="Voir tout" icon="pi pi-arrow-right" iconPos="right" [text]="true" routerLink="/invoices"></p-button>
          </div>
          
          <p-table [value]="recentInvoices" [rows]="5" styleClass="p-datatable-sm">
            <ng-template pTemplate="header">
              <tr>
                <th>Numéro</th>
                <th>Client</th>
                <th>Montant</th>
                <th>Statut</th>
              </tr>
            </ng-template>
            <ng-template pTemplate="body" let-invoice>
              <tr>
                <td><span class="font-medium">{{ invoice.invoiceNumber }}</span></td>
                <td>{{ invoice.clientName }}</td>
                <td>{{ invoice.totalAmount | currency:'TND':'symbol':'1.2-2' }}</td>
                <td>
                  <span [class]="'badge badge-' + getStatusColor(invoice.status)">
                    {{ getStatusLabel(invoice.status) }}
                  </span>
                </td>
              </tr>
            </ng-template>
          </p-table>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .border-left-primary { border-left: 4px solid var(--primary-color); }
    .border-left-warning { border-left: 4px solid var(--warning-color); }
    .border-left-success { border-left: 4px solid var(--success-color); }
    .border-left-info { border-left: 4px solid var(--info-color); }
  `]
})
export class DashboardComponent implements OnInit {
    recentInvoices: Invoice[] = [];
    revenueData: any;
    chartOptions: any;

    totalRevenue = 0;
    pendingRevenue = 0;
    paidInvoicesCount = 0;

    constructor(private invoiceService: InvoiceService) { }

    ngOnInit() {
        this.loadDashboardData();
        this.initCharts();
    }

    loadDashboardData() {
        this.invoiceService.getInvoices().subscribe(invoices => {
            this.recentInvoices = invoices.slice(0, 5);

            this.totalRevenue = invoices
                .filter(inv => inv.status !== 'CANCELLED')
                .reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);

            this.pendingRevenue = invoices
                .filter(inv => inv.status === 'SENT' || inv.status === 'OVERDUE')
                .reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);

            this.paidInvoicesCount = invoices
                .filter(inv => inv.status === 'PAID').length;
        });
    }

    initCharts() {
        this.revenueData = {
            labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin'],
            datasets: [
                {
                    label: 'Chiffre d\'Affaires',
                    data: [12000, 19000, 3000, 5000, 2000, 3000],
                    backgroundColor: '#1976D2',
                    borderColor: '#1976D2',
                    borderWidth: 1
                }
            ]
        };

        this.chartOptions = {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        };
    }

    getStatusColor(status: string): string {
        switch (status) {
            case 'PAID': return 'success';
            case 'SENT': return 'warning';
            case 'DRAFT': return 'info';
            case 'OVERDUE': return 'danger';
            case 'CANCELLED': return 'secondary';
            default: return 'secondary';
        }
    }

    getStatusLabel(status: string): string {
        switch (status) {
            case 'PAID': return 'Payée';
            case 'SENT': return 'Envoyée';
            case 'DRAFT': return 'Brouillon';
            case 'OVERDUE': return 'En retard';
            case 'CANCELLED': return 'Annulée';
            default: return status;
        }
    }
}
