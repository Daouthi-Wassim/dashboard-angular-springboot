import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { TableModule } from 'primeng/table';
import { InputNumberModule } from 'primeng/inputnumber';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { ClientService } from '@core/services/client.service';
import { ProductService } from '@core/services/product.service';
import { InvoiceService } from '@core/services/invoice.service';
import { NotificationService } from '@core/services/notification.service';
import { Client } from '@shared/models/client.model';
import { Product } from '@shared/models/product.model';
import { InvoiceItem, InvoiceStatus } from '@shared/models/invoice.model';

@Component({
    selector: 'app-invoice-form',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        InputTextModule,
        DropdownModule,
        ButtonModule,
        CalendarModule,
        InputTextareaModule,
        TableModule,
        InputNumberModule,
        AutoCompleteModule
    ],
    template: `
    <div class="card">
      <div class="flex justify-content-between align-items-center mb-4">
        <h1 class="card-title text-xl">{{ isEditMode ? 'Modifier la Facture' : 'Nouvelle Facture' }}</h1>
        <div class="flex gap-2">
          <p-button label="Annuler" styleClass="p-button-outlined p-button-secondary" (click)="onCancel()"></p-button>
          <p-button label="Enregistrer Brouillon" icon="pi pi-save" styleClass="p-button-outlined" (click)="onSubmit(InvoiceStatus.DRAFT)"></p-button>
          <p-button label="Valider et Envoyer" icon="pi pi-send" (click)="onSubmit(InvoiceStatus.SENT)"></p-button>
        </div>
      </div>

      <form [formGroup]="invoiceForm" class="grid">
        <!-- Client Selection -->
        <div class="col-12 md:col-6">
          <div class="field">
            <label class="block font-medium mb-2">Client</label>
            <p-dropdown 
              [options]="clients" 
              formControlName="clientId" 
              optionLabel="name" 
              optionValue="id"
              [filter]="true"
              filterBy="name"
              placeholder="Sélectionner un client"
              styleClass="w-full">
            </p-dropdown>
          </div>
        </div>

        <!-- Dates -->
        <div class="col-12 md:col-3">
          <div class="field">
            <label class="block font-medium mb-2">Date d'émission</label>
            <p-calendar formControlName="issueDate" dateFormat="dd/mm/yy" styleClass="w-full"></p-calendar>
          </div>
        </div>
        <div class="col-12 md:col-3">
          <div class="field">
            <label class="block font-medium mb-2">Date d'échéance</label>
            <p-calendar formControlName="dueDate" dateFormat="dd/mm/yy" styleClass="w-full"></p-calendar>
          </div>
        </div>

        <!-- Invoice Items Table -->
        <div class="col-12">
          <div class="surface-border border-top-1 border-bottom-1 py-4 my-2">
            <p-table [value]="items.controls" styleClass="p-datatable-sm">
              <ng-template pTemplate="header">
                <tr>
                  <th style="width: 35%">Description / Produit</th>
                  <th style="width: 10%">Quantité</th>
                  <th style="width: 15%">Prix Unitaire</th>
                  <th style="width: 10%">Remise (%)</th>
                  <th style="width: 10%">TVA (%)</th>
                  <th style="width: 15%">Total HT</th>
                  <th style="width: 5%"></th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-control let-i="rowIndex">
                <tr [formGroup]="control">
                  <td>
                    <div class="flex flex-column gap-2">
                      <p-dropdown 
                        [options]="products" 
                        optionLabel="name" 
                        [filter]="true"
                        placeholder="Produit (optionnel)"
                        (onChange)="onProductSelect($event.value, i)"
                        styleClass="w-full">
                      </p-dropdown>
                      <input pInputText formControlName="description" placeholder="Description" class="w-full text-sm" />
                    </div>
                  </td>
                  <td>
                    <p-inputNumber formControlName="quantity" [min]="1" (onInput)="calculateLine(i)" styleClass="w-full"></p-inputNumber>
                  </td>
                  <td>
                    <p-inputNumber formControlName="unitPrice" mode="currency" currency="TND" locale="fr-TN" (onInput)="calculateLine(i)" styleClass="w-full"></p-inputNumber>
                  </td>
                  <td>
                    <p-inputNumber formControlName="discountPercentage" suffix="%" [min]="0" [max]="100" (onInput)="calculateLine(i)" styleClass="w-full"></p-inputNumber>
                  </td>
                  <td>
                    <p-inputNumber formControlName="vatRate" suffix="%" [min]="0" [max]="100" (onInput)="calculateLine(i)" styleClass="w-full"></p-inputNumber>
                  </td>
                  <td class="text-right font-medium">
                    {{ control.get('subtotal')?.value | currency:'TND':'symbol':'1.2-2' }}
                  </td>
                  <td class="text-center">
                    <button pButton icon="pi pi-trash" class="p-button-rounded p-button-text p-button-danger p-button-sm" (click)="removeItem(i)"></button>
                  </td>
                </tr>
              </ng-template>
              <ng-template pTemplate="footer">
                <tr>
                  <td colspan="7">
                    <p-button label="Ajouter une ligne" icon="pi pi-plus" styleClass="p-button-text p-button-sm" (click)="addItem()"></p-button>
                  </td>
                </tr>
              </ng-template>
            </p-table>
          </div>
        </div>

        <!-- Totals & Notes -->
        <div class="col-12 grid">
          <div class="col-12 md:col-6">
            <div class="field">
              <label class="block font-medium mb-2">Notes / Conditions</label>
              <textarea pInputTextarea formControlName="notes" rows="4" class="w-full"></textarea>
            </div>
            <div class="field">
              <label class="block font-medium mb-2">Conditions de paiement</label>
              <textarea pInputTextarea formControlName="paymentTerms" rows="2" class="w-full"></textarea>
            </div>
          </div>

          <div class="col-12 md:col-6">
            <div class="surface-card p-4 border-round shadow-1">
              <div class="flex justify-content-between mb-3">
                <span class="text-600">Total HT</span>
                <span class="font-medium">{{ totals.subtotal | currency:'TND':'symbol':'1.2-2' }}</span>
              </div>
              <div class="flex justify-content-between mb-3">
                <span class="text-600">Remise Globale</span>
                <div class="flex align-items-center gap-2">
                  <p-inputNumber formControlName="discountPercentage" suffix="%" [min]="0" [max]="100" [size]="5" (onInput)="calculateTotals()"></p-inputNumber>
                  <span class="text-red-500">-{{ totals.discountAmount | currency:'TND':'symbol':'1.2-2' }}</span>
                </div>
              </div>
              <div class="flex justify-content-between mb-3">
                <span class="text-600">Total TVA</span>
                <span class="font-medium">{{ totals.totalVat | currency:'TND':'symbol':'1.2-2' }}</span>
              </div>
              <div class="separator border-top-1 border-gray-300 my-3"></div>
              <div class="flex justify-content-between">
                <span class="text-xl font-bold text-900">Total TTC</span>
                <span class="text-xl font-bold text-primary">{{ totals.totalAmount | currency:'TND':'symbol':'1.2-2' }}</span>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  `
})
export class InvoiceFormComponent implements OnInit {
    invoiceForm!: FormGroup;
    clients: Client[] = [];
    products: Product[] = [];
    isEditMode = false;
    loading = false;
    InvoiceStatus = InvoiceStatus;

    totals = {
        subtotal: 0,
        discountAmount: 0,
        totalVat: 0,
        totalAmount: 0
    };

    constructor(
        private fb: FormBuilder,
        private clientService: ClientService,
        private productService: ProductService,
        private invoiceService: InvoiceService,
        private notificationService: NotificationService,
        private router: Router,
        private route: ActivatedRoute
    ) { }

    ngOnInit() {
        this.initForm();
        this.loadData();

        // Check if edit mode
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.isEditMode = true;
            this.loadInvoice(parseInt(id));
        }
    }

    initForm() {
        this.invoiceForm = this.fb.group({
            clientId: ['', Validators.required],
            companyId: [1, Validators.required], // Default company
            issueDate: [new Date(), Validators.required],
            dueDate: [new Date(new Date().setDate(new Date().getDate() + 30)), Validators.required], // +30 days
            items: this.fb.array([], Validators.required),
            discountPercentage: [0],
            notes: [''],
            paymentTerms: ['Paiement à 30 jours sauf mention contraire.']
        });

        // Add initial empty item
        if (!this.isEditMode) {
            this.addItem();
        }
    }

    get items(): FormArray {
        return this.invoiceForm.get('items') as FormArray;
    }

    createItem(): FormGroup {
        return this.fb.group({
            productId: [null],
            description: ['', Validators.required],
            quantity: [1, [Validators.required, Validators.min(1)]],
            unitPrice: [0, [Validators.required, Validators.min(0)]],
            discountPercentage: [0, [Validators.min(0), Validators.max(100)]],
            vatRate: [19, [Validators.required, Validators.min(0), Validators.max(100)]],
            subtotal: [0],
            vatAmount: [0],
            totalAmount: [0]
        });
    }

    addItem() {
        this.items.push(this.createItem());
    }

    removeItem(index: number) {
        this.items.removeAt(index);
        this.calculateTotals();
    }

    loadData() {
        this.clientService.getClients().subscribe(clients => this.clients = clients);
        this.productService.getProducts().subscribe(products => this.products = products);
    }

    loadInvoice(id: number) {
        this.invoiceService.getInvoiceById(id).subscribe(invoice => {
            this.invoiceForm.patchValue({
                clientId: invoice.clientId,
                companyId: invoice.companyId,
                issueDate: new Date(invoice.issueDate),
                dueDate: invoice.dueDate ? new Date(invoice.dueDate) : null,
                discountPercentage: invoice.discountPercentage,
                notes: invoice.notes,
                paymentTerms: invoice.paymentTerms
            });

            // Clear default item
            while (this.items.length) {
                this.items.removeAt(0);
            }

            // Add invoice items
            invoice.items.forEach(item => {
                const group = this.createItem();
                group.patchValue(item);
                this.items.push(group);
            });

            this.calculateTotals();
        });
    }

    onProductSelect(product: Product, index: number) {
        if (!product) return;

        const itemControl = this.items.at(index);
        itemControl.patchValue({
            productId: product.id,
            description: product.name + (product.description ? ` - ${product.description}` : ''),
            unitPrice: product.unitPrice,
            vatRate: product.vatRate
        });

        this.calculateLine(index);
    }

    calculateLine(index: number) {
        const item = this.items.at(index).value;
        const calculatedItem = this.invoiceService.calculateItemAmounts(item);

        this.items.at(index).patchValue({
            subtotal: calculatedItem.subtotal,
            vatAmount: calculatedItem.vatAmount,
            totalAmount: calculatedItem.totalAmount
        }, { emitEvent: false });

        this.calculateTotals();
    }

    calculateTotals() {
        const items = this.items.value as InvoiceItem[];
        const discount = this.invoiceForm.get('discountPercentage')?.value || 0;

        this.totals = this.invoiceService.calculateTotals(items, discount);
    }

    onSubmit(status: string) {
        if (this.invoiceForm.invalid) {
            this.notificationService.warning('Veuillez remplir tous les champs obligatoires');
            return;
        }

        const formValue = this.invoiceForm.value;

        // Prepare payload
        const payload: any = {
            ...formValue,
            status: status,
            issueDate: this.formatDate(formValue.issueDate),
            dueDate: this.formatDate(formValue.dueDate),
            items: formValue.items.map((item: any) => ({
                ...item,
                productId: item.productId // Ensure productId is sent
            }))
        };

        if (this.isEditMode) {
            // Handle update logic here if needed
        } else {
            this.invoiceService.createInvoice(payload).subscribe({
                next: (invoice) => {
                    this.notificationService.success('Facture créée avec succès');
                    this.router.navigate(['/invoices']);
                },
                error: (err) => this.notificationService.error(err.message)
            });
        }
    }

    formatDate(date: Date): string {
        return date ? date.toISOString().split('T')[0] : '';
    }

    onCancel() {
        this.router.navigate(['/invoices']);
    }
}
