import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { JwtHelperService } from '@auth0/angular-jwt';
import { MessageService } from 'primeng/api';
import { User } from '../../interface/user/user';
import { DialogService } from 'primeng/dynamicdialog';

@Component({
    selector: 'app-base',
    template: `<p>Base Component Works</p>`,
    styles: [],
    providers: [MessageService, DialogService]
})
export class BaseComponent {
    //#region members
    icon!: string;
    title!: string;
    id!: string;

    currentUser!: User;

    private jwtHelper = new JwtHelperService();

    sub!: string;

    payload!: {};
    //#endregion

    //#region constructor
    constructor(
        protected router: Router,
        protected activeRoute: ActivatedRoute,
        protected messageBox: MessageService,
        protected dialogService: DialogService
    ) {
        if (this.router.getCurrentNavigation()) {
            this.title = this.router.getCurrentNavigation()?.extras.state?.['label'];
            this.payload = this.router.getCurrentNavigation()?.extras.state?.['payload'];

            sessionStorage.setItem('page-title', this.title);
        } else {
            this.title = sessionStorage.getItem('page-title') || '';
        }

        let _payload = this.jwtHelper.decodeToken(localStorage.getItem('access_token') || '');
        this.sub = _payload.sub;

        const _aa = localStorage.getItem('logged_user') || '';
        if (_aa) {
            this.currentUser = JSON.parse(_aa);
        }
    }

    //#endregion

    //#region methods

    onNavigateBack() {
        this.router.navigate(['../'], { relativeTo: this.activeRoute, state: { label: this.title } });
    }

    navigate(route: string) {
        this.router.navigate([route], { relativeTo: this.activeRoute });
    }

    onCreate() {
        this.router.navigate(['create'], { relativeTo: this.activeRoute, state: { label: this.title } });
    }

    onInquiry() {
        this.router.navigate(['inquiry'], { relativeTo: this.activeRoute, state: { label: this.title } });
    }

    onEdit(object: any, index?: number) {
        this.messageBox.add({
            severity: 'info',
            summary: 'Information',
            detail: 'Current feature not yet implemented...',
            life: 3000
        });
    }

    onDelete(object: any) {
        this.messageBox.add({
            severity: 'info',
            summary: 'Information',
            detail: 'Current feature not yet implemented...',
            life: 3000
        });
    }

    onReport(id: string) {
        this.router.navigate(['report'], { relativeTo: this.activeRoute, queryParams: { id: id } });
    }

    onReportSummary(data?: any) {
        this.messageBox.add({
            severity: 'info',
            summary: 'Information',
            detail: 'Current feature not yet implemented...',
            life: 3000
        });
    }

    onReloadData() {
        this.messageBox.add({
            severity: 'info',
            summary: 'Information',
            detail: 'Current feature not yet implemented...',
            life: 3000
        });
    }

    //#endregion
}
