import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { DialogService } from 'primeng/dynamicdialog';
import { EntryPageComponent } from '../../../layout/base/entry-page.component';
import { ApiMainEndpointService } from '../../../api/main.api.service';
import { firstValueFrom } from 'rxjs';

interface IUserAccount {
    id: string;
    name: string;
    username: string;
    role: string;
    status: string;
}

@Component({
    selector: 'app-user-account-list',
    standalone: true,
    imports: [CommonModule, TableModule, ButtonModule, ToastModule, TagModule, TooltipModule],
    templateUrl: './user-account-list.component.html',
    styleUrl: './user-account-list.component.scss',
    providers: [MessageService, DialogService]
})
export class UserAccountListComponent extends EntryPageComponent implements OnInit {
    users: IUserAccount[] = [];
    loading = false;
    private api: string;

    constructor(
        private apiMain: ApiMainEndpointService,
        router: Router,
        activeRoute: ActivatedRoute,
        messageService: MessageService,
        dialogService: DialogService
    ) {
        super(router, activeRoute, messageService, dialogService);
        this.api = apiMain.urlLmsUserAccount;
    }

    ngOnInit(): void {
        this.loadUsers();
    }

    async loadUsers() {
        this.loading = true;
        try {
            this.users = await firstValueFrom(this.apiMain.http.get<IUserAccount[]>(this.api));
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to load users.' });
        } finally {
            this.loading = false;
        }
    }

    onCreateUser() {
        this.router.navigate(['create'], { relativeTo: this.activeRoute });
    }

    onEditUser(user: IUserAccount) {
        this.router.navigate([user.id, 'edit'], { relativeTo: this.activeRoute });
    }

    async onSuspend(user: IUserAccount) {
        try {
            await firstValueFrom(this.apiMain.http.patch(`${this.api}/${user.id}`, { status: 'Suspended' }));
            this.messageBox.add({ severity: 'success', summary: 'Success', detail: `${user.name} suspended.` });
            this.loadUsers();
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to suspend user.' });
        }
    }

    async onReactivate(user: IUserAccount) {
        try {
            await firstValueFrom(this.apiMain.http.patch(`${this.api}/${user.id}`, { status: 'Active' }));
            this.messageBox.add({ severity: 'success', summary: 'Success', detail: `${user.name} reactivated.` });
            this.loadUsers();
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to reactivate user.' });
        }
    }

    getStatusSeverity(status: string): 'success' | 'danger' | 'warn' | 'info' | 'secondary' | 'contrast' {
        return status === 'Active' ? 'success' : 'danger';
    }
}
