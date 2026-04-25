import { Routes } from '@angular/router';
import { LoanListComponent } from './loan-list/loan-list.component';
import { LoanFormComponent } from './loan-form/loan-form.component';
import { LoanDetailComponent } from './loan-detail/loan-detail.component';

export default [
    { path: '', component: LoanListComponent },
    { path: 'create', component: LoanFormComponent },
    { path: ':id/edit', component: LoanFormComponent },
    { path: ':id', component: LoanDetailComponent },
] as Routes;
