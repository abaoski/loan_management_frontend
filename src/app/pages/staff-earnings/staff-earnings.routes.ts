import { Routes } from '@angular/router';

export const STAFF_EARNINGS_ROUTES: Routes = [
    {
        path: '',
        loadComponent: () => import('./earnings-list/earnings-list.component').then(m => m.EarningsListComponent)
    },
    {
        path: 'create',
        loadComponent: () => import('./earnings-period-form/earnings-period-form.component').then(m => m.EarningsPeriodFormComponent)
    },
    {
        path: ':id',
        loadComponent: () => import('./earnings-period-form/earnings-period-form.component').then(m => m.EarningsPeriodFormComponent)
    }
];
