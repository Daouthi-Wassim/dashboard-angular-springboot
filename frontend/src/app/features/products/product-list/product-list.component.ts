import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { ConfirmationService } from 'primeng/api';
import { ProductService } from '@core/services/product.service';
import { NotificationService } from '@core/services/notification.service';
import { Product } from '@shared/models/product.model';
import { ProductFormComponent } from '../product-form/product-form.component';

@Component({
    selector: 'app-product-list',
    standalone: true,
    imports: [CommonModule, TableModule, ButtonModule, InputTextModule],
    providers: [DialogService],
    template: `
    <div class="card">
      <div class="flex justify-content-between align-items-center mb-4">
        <h1 class="card-title text-xl">Catalogue Produits & Services</h1>
        <p-button label="Nouveau Produit" icon="pi pi-plus" (click)="openCreateDialog()"></p-button>
      </div>

      <p-table 
        #dt 
        [value]="products" 
        [rows]="10" 
        [paginator]="true" 
        [globalFilterFields]="['name', 'reference', 'description']"
        [tableStyle]="{ 'min-width': '75rem' }"
        [rowHover]="true"
        dataKey="id"
        currentPageReportTemplate="Affichage de {first} à {last} sur {totalRecords} produits"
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
            <th pSortableColumn="reference" style="width:15%">Référence <p-sortIcon field="reference"></p-sortIcon></th>
            <th pSortableColumn="name" style="width:30%">Nom <p-sortIcon field="name"></p-sortIcon></th>
            <th pSortableColumn="type" style="width:15%">Type <p-sortIcon field="type"></p-sortIcon></th>
            <th pSortableColumn="unitPrice" style="width:15%">Prix HT <p-sortIcon field="unitPrice"></p-sortIcon></th>
            <th style="width:15%">TVA</th>
            <th style="width:10%">Actions</th>
          </tr>
        </ng-template>

        <ng-template pTemplate="body" let-product>
          <tr>
            <td>
              <span class="font-medium">{{ product.reference }}</span>
            </td>
            <td>{{ product.name }}</td>
            <td>
              <span [class]="'badge badge-' + (product.type === 'PRODUCT' ? 'info' : 'warning')">
                {{ product.type === 'PRODUCT' ? 'Produit' : 'Service' }}
              </span>
            </td>
            <td>{{ product.unitPrice | currency:'TND':'symbol':'1.2-2' }}</td>
            <td>{{ product.vatRate }}%</td>
            <td>
              <div class="flex gap-2">
                <p-button icon="pi pi-pencil" styleClass="p-button-rounded p-button-text p-button-sm" (click)="openEditDialog(product)"></p-button>
                <p-button icon="pi pi-trash" styleClass="p-button-rounded p-button-text p-button-danger p-button-sm" (click)="deleteProduct(product)"></p-button>
              </div>
            </td>
          </tr>
        </ng-template>
      </p-table>
    </div>
  `
})
export class ProductListComponent implements OnInit {
    products: Product[] = [];
    ref: DynamicDialogRef | undefined;

    constructor(
        private productService: ProductService,
        private dialogService: DialogService,
        private confirmationService: ConfirmationService,
        private notificationService: NotificationService
    ) { }

    ngOnInit() {
        this.loadProducts();
    }

    loadProducts() {
        this.productService.getProducts().subscribe(data => {
            this.products = data;
        });
    }

    applyFilter(event: Event, dt: any) {
        const value = (event.target as HTMLInputElement).value;
        dt.filterGlobal(value, 'contains');
    }

    openCreateDialog() {
        this.ref = this.dialogService.open(ProductFormComponent, {
            header: 'Nouveau Produit',
            width: '50vw',
            contentStyle: { overflow: 'auto' },
            baseZIndex: 10000,
            maximizable: true
        });

        this.ref.onClose.subscribe((product: Product) => {
            if (product) {
                this.loadProducts();
            }
        });
    }

    openEditDialog(product: Product) {
        this.ref = this.dialogService.open(ProductFormComponent, {
            header: 'Modifier Produit',
            width: '50vw',
            contentStyle: { overflow: 'auto' },
            baseZIndex: 10000,
            maximizable: true,
            data: { product }
        });

        this.ref.onClose.subscribe((updatedProduct: Product) => {
            if (updatedProduct) {
                this.loadProducts();
            }
        });
    }

    deleteProduct(product: Product) {
        this.confirmationService.confirm({
            message: `Êtes-vous sûr de vouloir supprimer ${product.name} ?`,
            header: 'Confirmation de suppression',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Oui, supprimer',
            rejectLabel: 'Annuler',
            acceptButtonStyleClass: 'p-button-danger',
            accept: () => {
                this.productService.deleteProduct(product.id!).subscribe({
                    next: () => {
                        this.notificationService.success('Produit supprimé avec succès');
                        this.loadProducts();
                    },
                    error: (err) => this.notificationService.error(err.message)
                });
            }
        });
    }
}
