import { Routes } from '@angular/router';
import { roleGuard } from '../../guard/role.guard';
import { ContractListComponent } from './contract-list/contract-list.component';
import { ContractFormComponent } from './contract-form/contract-form.component';
import { ContractDetailComponent } from './contract-detail/contract-detail.component';

export default [
    { path: '', component: ContractListComponent, canActivate: [roleGuard] },
    { path: 'create', component: ContractFormComponent, canActivate: [roleGuard] },
    { path: ':id/edit', component: ContractFormComponent, canActivate: [roleGuard] },
    { path: ':id', component: ContractDetailComponent, canActivate: [roleGuard] },
] as Routes;
