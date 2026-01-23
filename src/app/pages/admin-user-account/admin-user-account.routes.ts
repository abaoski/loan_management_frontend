import { Routes } from '@angular/router';
import { ManageUserAccountNewComponent } from './manage-user-account/manage-user-account-new/manage-user-account-new.component';
import { UserRoleSetupNewComponent } from './user-role-setup/user-role-setup-new/user-role-setup-new.component';
import { UserFormsAndModulesNewComponent } from './user-forms-and-modules/user-forms-and-modules-new/user-forms-and-modules-new.component';
import { UserFormsAndModulesListComponent } from './user-forms-and-modules/user-forms-and-modules-list/user-forms-and-modules-list.component';
import { UserRoleSetupListComponent } from './user-role-setup/user-role-setup-list/user-role-setup-list.component';
import { ManageUserAccountListComponent } from './manage-user-account/manage-user-account-list/manage-user-account-list.component';

export default [
    {
        path: 'user-forms-and-modules',
        children: [
            { path: '', component: UserFormsAndModulesListComponent },
            { path: 'create', component: UserFormsAndModulesNewComponent }
        ]
    },
    {
        path: 'user-roles-setup',
        children: [
            { path: '', component: UserRoleSetupListComponent },
            { path: 'create', component: UserRoleSetupNewComponent }
        ]
    },
    {
        path: 'manage-user-account',
        children: [
            { path: '', component: ManageUserAccountListComponent },
            { path: 'create', component: ManageUserAccountNewComponent }
        ]
    }
] as Routes;
