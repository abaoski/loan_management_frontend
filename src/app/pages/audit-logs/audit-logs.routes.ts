import { Routes } from '@angular/router';
import { roleGuard } from '../../guard/role.guard';

export const AUDIT_LOGS_ROUTES: Routes = [
    {
        path: '',
        loadComponent: () => import('./audit-log-list/audit-log-list.component').then(m => m.AuditLogListComponent),
        canActivate: [roleGuard]
    }
];
