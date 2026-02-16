import { Routes } from '@angular/router';

import { Crud } from './crud/crud';
import { Documentation } from './documentation/documentation';
import { Empty } from './empty/empty';
import { SampleComponent } from './general-settings/sample/sample.component';

export default [
    { path: 'sample', component: SampleComponent },
    { path: 'documentation', component: Documentation },
    { path: 'crud', component: Crud },
    { path: 'empty', component: Empty },
    { path: 'admin-c-panel', loadChildren: () => import('./admin-user-account/admin-user-account.routes').then((m) => m.default) },
    { path: 'business', loadChildren: () => import('./business-application/business-application.routes').then((m) => m.default) },
    { path: 'appointments', loadChildren: () => import('./appointments/appointments.routes').then((m) => m.default) },
] as Routes;
