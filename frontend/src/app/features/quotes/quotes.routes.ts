import { Routes } from '@angular/router';
import { QuoteListComponent } from './quote-list/quote-list.component';
import { QuoteFormComponent } from './quote-form/quote-form.component';

export const QUOTES_ROUTES: Routes = [
    {
        path: '',
        component: QuoteListComponent
    },
    {
        path: 'new',
        component: QuoteFormComponent
    },
    {
        path: 'edit/:id',
        component: QuoteFormComponent
    }
];
