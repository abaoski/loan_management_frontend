import { Routes } from '@angular/router';

export default [
    { path: 'contract', loadChildren: () => import('../contract/contract.routes').then((m) => m.default) },
    { path: 'user-account', loadChildren: () => import('../user-account/user-account.routes').then((m) => m.default) },
    { path: 'staff', loadChildren: () => import('../staff/staff.routes').then((m) => m.default) },
    { path: 'borrower', loadChildren: () => import('../borrower/borrower.routes').then((m) => m.default) },
    { path: 'loan', loadChildren: () => import('../loan/loan.routes').then((m) => m.default) },
    { path: 'payment-schedule', loadChildren: () => import('../payment-schedule/payment-schedule.routes').then((m) => m.default) },
    { path: 'payment-collection', loadChildren: () => import('../payment-collection/payment-collection.routes').then((m) => m.default) },
    { path: 'cash-advance', loadChildren: () => import('../cash-advance/cash-advance.routes').then((m) => m.CASH_ADVANCE_ROUTES) },
    { path: 'earnings', loadChildren: () => import('../staff-earnings/staff-earnings.routes').then((m) => m.STAFF_EARNINGS_ROUTES) },
    { path: 'monitoring', loadChildren: () => import('../monitoring/monitoring.routes').then((m) => m.MONITORING_ROUTES) },
    { path: 'audit', loadChildren: () => import('../audit-logs/audit-logs.routes').then((m) => m.AUDIT_LOGS_ROUTES) }
] as Routes;
