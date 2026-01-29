import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { ButtonModule } from 'primeng/button';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { InputNumberModule } from 'primeng/inputnumber';
import { ProductService } from '@core/services/product.service';
import { NotificationService } from '@core/services/notification.service';
import { ProductType } from '@shared/models/product.model';

@Component({
    selector: 'app-product-form',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        InputTextModule,
        DropdownModule,
        ButtonModule,
        InputTextareaModule,
        InputNumberModule
    ],
    template: `
    <form [formGroup]="productForm" (ngSubmit)="onSubmit()" class="flex flex-column gap-3">
      
      <div class="field">
        <label for="type" class="block font-medium mb-1">Type</label>
        <p-dropdown 
          id="type"
          formControlName="type" 
          [options]="productTypes" 
          optionLabel="label" 
          optionValue="value"
          styleClass="w-full">
        </p-dropdown>
      </div>

      <div class="field">
        <label for="reference" class="block font-medium mb-1">Référence <span class="text-red-500">*</span></label>
        <input pInputText id="reference" formControlName="reference" class="w-full" />
      </div>

      <div class="field">
        <label for="name" class="block font-medium mb-1">Nom <span class="text-red-500">*</span></label>
        <input pInputText id="name" formControlName="name" class="w-full" />
      </div>

      <div class="field grid grid-2">
        <div class="col">
          <label for="unitPrice" class="block font-medium mb-1">Prix Unitaire HT</label>
          <p-inputNumber 
            id="unitPrice" 
            formControlName="unitPrice" 
            mode="currency" 
            currency="TND" 
            locale="fr-TN"
            styleClass="w-full">
          </p-inputNumber>
        </div>
        <div class="col">
          <label for="vatRate" class="block font-medium mb-1">Taux TVA (%)</label>
          <p-inputNumber 
            id="vatRate" 
            formControlName="vatRate" 
            suffix="%" 
            [min]="0" 
            [max]="100"
            styleClass="w-full">
          </p-inputNumber>
        </div>
      </div>

      <div class="field">
        <label for="unit" class="block font-medium mb-1">Unité (ex: Heure, Jour, Pièce)</label>
        <input pInputText id="unit" formControlName="unit" class="w-full" />
      </div>

      <div class="field">
        <label for="description" class="block font-medium mb-1">Description</label>
        <textarea pInputTextarea id="description" formControlName="description" rows="3" class="w-full"></textarea>
      </div>

      <div class="flex justify-content-end gap-2 mt-3">
        <p-button label="Annuler" styleClass="p-button-text p-button-secondary" (click)="onCancel()"></p-button>
        <p-button label="Enregistrer" type="submit" [disabled]="productForm.invalid" [loading]="loading"></p-button>
      </div>
    </form>
  `
})
export class ProductFormComponent implements OnInit {
    productForm!: FormGroup;
    loading = false;
    isEditMode = false;

    productTypes = [
        { label: 'Produit', value: ProductType.PRODUCT },
        { label: 'Service', value: ProductType.SERVICE }
    ];

    constructor(
        private fb: FormBuilder,
        private productService: ProductService,
        private notificationService: NotificationService,
        public ref: DynamicDialogRef,
        public config: DynamicDialogConfig
    ) { }

    ngOnInit() {
        this.initForm();

        if (this.config.data?.product) {
            this.isEditMode = true;
            this.productForm.patchValue(this.config.data.product);
        }
    }

    initForm() {
        this.productForm = this.fb.group({
            type: [ProductType.SERVICE, Validators.required],
            reference: ['', Validators.required],
            name: ['', Validators.required],
            unitPrice: [0, [Validators.required, Validators.min(0)]],
            vatRate: [19, [Validators.required, Validators.min(0), Validators.max(100)]],
            unit: [''],
            description: [''],
            active: [true]
        });
    }

    onSubmit() {
        if (this.productForm.invalid) return;

        this.loading = true;
        const productData = this.productForm.value;

        const request$ = this.isEditMode
            ? this.productService.updateProduct(this.config.data.product.id, productData)
            : this.productService.createProduct(productData);

        request$.subscribe({
            next: (product) => {
                this.notificationService.success(
                    `Produit ${this.isEditMode ? 'modifié' : 'créé'} avec succès`
                );
                this.ref.close(product);
                this.loading = false;
            },
            error: (err) => {
                this.notificationService.error(err.message);
                this.loading = false;
            }
        });
    }

    onCancel() {
        this.ref.close();
    }
}
