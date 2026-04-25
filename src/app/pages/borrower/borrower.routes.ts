import { Routes } from '@angular/router';
import { BorrowerListComponent } from './borrower-list/borrower-list.component';
import { BorrowerFormComponent } from './borrower-form/borrower-form.component';
import { BorrowerDetailComponent } from './borrower-detail/borrower-detail.component';

export default [
    { path: '', component: BorrowerListComponent },
    { path: 'create', component: BorrowerFormComponent },
    { path: ':id/edit', component: BorrowerFormComponent },
    { path: ':id', component: BorrowerDetailComponent },
] as Routes;
