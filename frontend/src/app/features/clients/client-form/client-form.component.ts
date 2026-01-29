import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { ButtonModule } from 'primeng/button';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ClientService } from '@core/services/client.service';
import { NotificationService } from '@core/services/notification.service';
import { ClientType } from '@shared/models/client.model';

@Component({
    selector: 'app-client-form',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        InputTextModule,
        DropdownModule,
        ButtonModule,
        InputTextareaModule
    ],
    template: `
    <form [formGroup]="clientForm" (ngSubmit)="onSubmit()" class="flex flex-column gap-3">
      
      <div class="field">
        <label for="type" class="block font-medium mb-1">Type de Client</label>
        <p-dropdown 
          id="type"
          formControlName="type" 
          [options]="clientTypes" 
          optionLabel="label" 
          optionValue="value"
          styleClass="w-full">
        </p-dropdown>
      </div>

      <div class="field">
        <label for="name" class="block font-medium mb-1">Nom / Raison Sociale <span class="text-red-500">*</span></label>
        <input pInputText id="name" formControlName="name" class="w-full" />
        <small class="text-red-500" *ngIf="isFieldInvalid('name')">Le nom est requis</small>
      </div>

      <div class="field" *ngIf="isCompany">
        <label for="taxId" class="block font-medium mb-1">Matricule Fiscal</label>
        <input pInputText id="taxId" formControlName="taxId" class="w-full" />
      </div>

      <div class="field grid grid-2">
        <div class="col">
          <label for="email" class="block font-medium mb-1">Email</label>
          <input pInputText id="email" formControlName="email" class="w-full" />
        </div>
        <div class="col">
          <label for="phone" class="block font-medium mb-1">Téléphone</label>
          <input pInputText id="phone" formControlName="phone" class="w-full" />
        </div>
      </div>

      <div class="field">
        <label for="address" class="block font-medium mb-1">Adresse</label>
        <textarea pInputTextarea id="address" formControlName="address" rows="2" class="w-full"></textarea>
      </div>

      <div class="field grid grid-3">
        <div class="col">
          <label for="city" class="block font-medium mb-1">Ville</label>
          <input pInputText id="city" formControlName="city" class="w-full" />
        </div>
        <div class="col">
          <label for="postalCode" class="block font-medium mb-1">Code Postal</label>
          <input pInputText id="postalCode" formControlName="postalCode" class="w-full" />
        </div>
        <div class="col">
          <label for="country" class="block font-medium mb-1">Pays</label>
          <input pInputText id="country" formControlName="country" class="w-full" />
        </div>
      </div>

      <div class="field">
        <label for="notes" class="block font-medium mb-1">Notes</label>
        <textarea pInputTextarea id="notes" formControlName="notes" rows="2" class="w-full"></textarea>
      </div>

      <div class="flex justify-content-end gap-2 mt-3">
        <p-button label="Annuler" styleClass="p-button-text p-button-secondary" (click)="onCancel()"></p-button>
        <p-button label="Enregistrer" type="submit" [disabled]="clientForm.invalid" [loading]="loading"></p-button>
      </div>
    </form>
  `
})
export class ClientFormComponent implements OnInit {
    clientForm!: FormGroup;
    loading = false;
    isEditMode = false;

    clientTypes = [
        { label: 'Entreprise', value: ClientType.COMPANY },
        { label: 'Particulier', value: ClientType.INDIVIDUAL }
    ];

    constructor(
        private fb: FormBuilder,
        private clientService: ClientService,
        private notificationService: NotificationService,
        public ref: DynamicDialogRef,
        public config: DynamicDialogConfig
    ) { }

    ngOnInit() {
        this.initForm();

        if (this.config.data?.client) {
            this.isEditMode = true;
            this.clientForm.patchValue(this.config.data.client);
        }
    }

    initForm() {
        this.clientForm = this.fb.group({
            type: [ClientType.COMPANY, Validators.required],
            name: ['', Validators.required],
            taxId: [''],
            email: ['', [Validators.email]],
            phone: [''],
            address: [''],
            city: [''],
            postalCode: [''],
            country: ['Tunisie'],
            notes: [''],
            active: [true]
        });
    }

    get isCompany(): boolean {
        return this.clientForm.get('type')?.value === ClientType.COMPANY;
    }

    isFieldInvalid(field: string): boolean {
        const control = this.clientForm.get(field);
        return !!(control && control.invalid && (control.dirty || control.touched));
    }

    onSubmit() {
        if (this.clientForm.invalid) return;

        this.loading = true;
        const clientData = this.clientForm.value;

        const request$ = this.isEditMode
            ? this.clientService.updateClient(this.config.data.client.id, clientData)
            : this.clientService.createClient(clientData);

        request$.subscribe({
            next: (client) => {
                this.notificationService.success(
                    `Client ${this.isEditMode ? 'modifié' : 'créé'} avec succès`
                );
                this.ref.close(client);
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
