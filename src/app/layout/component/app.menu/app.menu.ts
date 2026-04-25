import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { AppMenuitem } from '../app.menuitem';
import { PanelMenuModule } from 'primeng/panelmenu';
import { BaseMainComponent } from '../../base/base-main.component';
import { User } from '../../../interface/user/user';
import { LoginApiService } from '../../../api/login/login.api.service';
import { UserTypes } from '../../../enums/user-types';
import { LmsRoles } from '../../../enums/lms-roles';

@Component({
    selector: 'app-menu',
    standalone: true,
    imports: [CommonModule, PanelMenuModule, AppMenuitem, RouterModule],
    templateUrl: './app.menu.html'
})
export class AppMenu extends BaseMainComponent implements OnInit {
    model: MenuItem[] = [];

    currentUser!: User;

    ngOnInit() {
        const _aa = localStorage.getItem('logged_user') || '';
        if (_aa) {
            this.currentUser = JSON.parse(_aa);
        }
        this.model = [
            {
                label: 'Home',
                items: [
                    {
                        label: 'Dashboard',
                        icon: 'pi pi-fw pi-home',
                        routerLink: ['/dashboard'],
                        visible: this.fnValidRouteValidator('Dashboard')
                    }
                ]
            },
            {
                label: 'Business',
                items: [{ label: 'Business List', icon: 'pi pi-fw pi-list', routerLink: ['/business/business-list'], visible: this.fnValidRouteValidator('Business List') }].filter((item) => item.visible)
            },

            {
                label: 'Admin C-Panel',
                icon: 'pi pi-fw pi-user',
                items: [
                    {
                        label: 'Manage User',
                        visible: this.fnValidParentRouteValidator('User Setup'),
                        items: [
                            { label: 'Manage User Account', icon: 'pi pi-fw pi-table', routerLink: ['/admin-c-panel/manage-user-account'], visible: this.fnValidRouteValidator('Manage User Account') },
                            { label: 'User Role Setup', icon: 'pi pi-fw pi-table', routerLink: ['/admin-c-panel/user-roles-setup'], visible: this.fnValidRouteValidator('User Role Setup') },
                            { label: 'User Forms and Modules', icon: 'pi pi-fw pi-table', routerLink: ['/admin-c-panel/user-forms-and-modules'], visible: this.fnValidRouteValidator('User Forms and Modules') }
                        ].filter((item) => item.visible)
                    }
                ].filter((item) => item.visible)
            },
            {
                label: 'General Settings',
                items: [{ label: 'Sample', icon: 'pi pi-fw pi-cog', routerLink: ['/general-settings/sample'], visible: this.fnValidRouteValidator('Sample') }].filter((item) => item.visible)
            },
            {
                label: 'Loan Management System',
                items: [
                    { 
                        label: 'Contracts', 
                        icon: 'pi pi-file', 
                        routerLink: ['/lms/contract'],
                        visible: !this.userPayload?.role || this.userPayload?.role === LmsRoles.MainLendor
                    },
                    { 
                        label: 'User Accounts', 
                        icon: 'pi pi-users', 
                        routerLink: ['/lms/user-account'],
                        visible: !this.userPayload?.role || this.userPayload?.role === LmsRoles.MainLendor
                    },
                    { 
                        label: 'Staff', 
                        icon: 'pi pi-id-card', 
                        routerLink: ['/lms/staff'],
                        visible: !this.userPayload?.role || this.userPayload?.role === LmsRoles.MainLendor
                    },
                    { 
                        label: 'Borrowers', 
                        icon: 'pi pi-user', 
                        routerLink: ['/lms/borrower'],
                        visible: true
                    },
                    { 
                        label: 'Loans', 
                        icon: 'pi pi-money-bill', 
                        routerLink: ['/lms/loan'],
                        visible: true
                    },
                    { 
                        label: 'Payment Schedule', 
                        icon: 'pi pi-calendar', 
                        routerLink: ['/lms/payment-schedule'],
                        visible: true
                    },
                    { 
                        label: 'Collections', 
                        icon: 'pi pi-wallet', 
                        routerLink: ['/lms/payment-collection'],
                        visible: true
                    },
                    { 
                        label: 'Cash Advance', 
                        icon: 'pi pi-credit-card', 
                        routerLink: ['/lms/cash-advance'],
                        visible: true
                    },
                    { 
                        label: 'Staff Earnings', 
                        icon: 'pi pi-chart-bar', 
                        routerLink: ['/lms/earnings'],
                        visible: true
                    },
                    { 
                        label: 'Monitoring', 
                        icon: 'pi pi-chart-line', 
                        routerLink: ['/lms/monitoring'],
                        visible: !this.userPayload?.role || this.userPayload?.role === LmsRoles.MainLendor
                    },
                    { 
                        label: 'Audit Logs', 
                        icon: 'pi pi-list', 
                        routerLink: ['/lms/audit'],
                        visible: !this.userPayload?.role || this.userPayload?.role === LmsRoles.MainLendor
                    }
                ].filter((item) => item.visible)
            }
        ];

        this.model = this.model
            .map((menu) => ({
                ...menu,
                command: () => {
                    menu.items?.forEach((item) => {
                        item.state = { label: item.label, payload: this.loginApiService.getPayload() };
                        if (item.items) {
                            item.items = item.items.filter((subItem) => subItem.visible);
                            item.items.forEach((subItem) => {
                                subItem.state = { label: subItem.label, payload: this.loginApiService.getPayload() };
                            });
                        }
                    });
                },
                items: menu.items?.filter((item) => item.visible) ?? []
            }))
            .filter((menu) => menu.items.length > 0);
    }

    constructor(
        private loginApiService: LoginApiService,
        public router: Router,
        public activeRoute: ActivatedRoute
    ) {
        super();
    }

    fnAdminValidator(parent_route: string) {
        // return true;

        const _role = UserTypes[this.currentUser.type];
        if (_role) {
            const _admin = _role.toLowerCase().includes('admin');
            if (_admin) {
                return true;
            } else {
                const _parent = this.currentUser.userrole?.userroleform?.filter((prop) => prop.userform?.parent_form.toLowerCase().includes(parent_route.toLowerCase()));
                console.log(_parent);
                if (_parent && _parent.length) {
                    return true;
                }
            }
        }

        return false;
    }
    fnValidParentRouteValidator(parent_route: string) {
        const _role = UserTypes[this.currentUser.type];
        if (_role) {
            const _admin = _role.toLowerCase().includes('admin');
            if (_admin) {
                return true;
            } else {
                const _parent = this.currentUser.userrole?.userroleform?.filter((prop) => prop.userform?.parent_form.toLowerCase().trim() === parent_route.toLowerCase().trim());
                if (_parent && _parent.length) {
                    return true;
                }
            }
        }

        return false;
    }
    fnValidRouteValidator(form_route: string) {
        const _role = UserTypes[this.currentUser.type];
        if (_role) {
            const _admin = _role.toLowerCase().includes('admin');
            if (_admin) {
                return true;
            } else {
                const _parent = this.currentUser.userrole?.userroleform?.filter((prop) => prop.userform?.form.toLowerCase().trim() === form_route.toLowerCase().trim());
                if (_parent && _parent.length) {
                    return true;
                }
            }
        }

        return false;
    }
}
