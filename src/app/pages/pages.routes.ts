import { Routes } from '@angular/router';
import { Documentation } from './documentation/documentation';
import { Crud } from './crud/crud';
import { Empty } from './empty/empty';
import { SampleComponent } from './general-settings/sample/sample.component';
import { MilkInventoryComponent } from './milk-inventory-management/milk-inventory/milk-inventory.component';

export default [
    { path: 'sample', component: SampleComponent },
    { path: 'milk-inventory', component: MilkInventoryComponent },
    { path: 'documentation', component: Documentation },
    { path: 'crud', component: Crud },
    { path: 'empty', component: Empty },
    { path: 'admin-c-panel', loadChildren: () => import('./admin-user-account/admin-user-account.routes').then((m) => m.default) },
    { path: 'business', loadChildren: () => import('./business-application/business-application.routes').then((m) => m.default) }
] as Routes;
