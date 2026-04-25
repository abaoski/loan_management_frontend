import { Routes } from '@angular/router';
import { roleGuard } from '../../guard/role.guard';
import { StaffListComponent } from './staff-list/staff-list.component';
import { StaffFormComponent } from './staff-form/staff-form.component';
import { StaffDetailComponent } from './staff-detail/staff-detail.component';

export default [
    { path: '', component: StaffListComponent, canActivate: [roleGuard] },
    { path: 'create', component: StaffFormComponent, canActivate: [roleGuard] },
    { path: ':id/edit', component: StaffFormComponent, canActivate: [roleGuard] },
    { path: ':id', component: StaffDetailComponent, canActivate: [roleGuard] },
] as Routes;
