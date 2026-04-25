import { Routes } from '@angular/router';

export const CASH_ADVANCE_ROUTES: Routes = [
    { path: '', loadComponent: () => import('./cash-advance-list/cash-advance-list.component').then((m) => m.CashAdvanceListComponent) },
    { path: 'create', loadComponent: () => import('./cash-advance-form/cash-advance-form.component').then((m) => m.CashAdvanceFormComponent) },
    { path: ':id/edit', loadComponent: () => import('./cash-advance-form/cash-advance-form.component').then((m) => m.CashAdvanceFormComponent) }
];
