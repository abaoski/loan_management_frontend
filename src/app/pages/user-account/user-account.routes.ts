import { Routes } from '@angular/router';
import { roleGuard } from '../../guard/role.guard';
import { UserAccountListComponent } from './user-account-list/user-account-list.component';
import { UserAccountFormComponent } from './user-account-form/user-account-form.component';

export default [
    { path: '', component: UserAccountListComponent, canActivate: [roleGuard] },
    { path: 'create', component: UserAccountFormComponent, canActivate: [roleGuard] },
    { path: ':id/edit', component: UserAccountFormComponent, canActivate: [roleGuard] },
] as Routes;
