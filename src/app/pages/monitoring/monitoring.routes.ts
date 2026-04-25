import { Routes } from '@angular/router';
import { roleGuard } from '../../guard/role.guard';

export const MONITORING_ROUTES: Routes = [
    {
        path: '',
        loadComponent: () => import('./monitoring-dashboard/monitoring-dashboard.component').then(m => m.MonitoringDashboardComponent),
        canActivate: [roleGuard]
    }
];
