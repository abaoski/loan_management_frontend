import { Routes } from '@angular/router';
import { BusinessApplicationListComponent } from './business-application-list/business-application-list.component';

export default [
    {
        path: 'business-list',
        children: [{ path: '', component: BusinessApplicationListComponent }]
    }
] as Routes;
