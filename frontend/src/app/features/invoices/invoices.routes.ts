import { Routes } from '@angular/router';
import { InvoiceListComponent } from './invoice-list/invoice-list.component';
import { InvoiceFormComponent } from './invoice-form/invoice-form.component';

export const INVOICES_ROUTES: Routes = [
    {
        path: '',
        component: InvoiceListComponent
    },
    {
        path: 'new',
        component: InvoiceFormComponent
    },
    {
        path: 'edit/:id',
        component: InvoiceFormComponent
    }
];
