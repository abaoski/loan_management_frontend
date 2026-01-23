import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogService } from 'primeng/dynamicdialog';
import { ProgressBarModule } from 'primeng/progressbar';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { ToggleButtonModule } from 'primeng/togglebutton';
import { TooltipModule } from 'primeng/tooltip';
import { UserRoles, UserRolesColumn } from '../../../../interface/user/user-role';
import { Subscription } from 'rxjs';
import { Router, ActivatedRoute } from '@angular/router';
import { EntryPageComponent } from '../../../../layout/base/entry-page.component';
import { UserRolesApi } from '../../../../api/admin-user-account/user-roles.service';
import { UserRoleSetupNewComponent } from '../user-role-setup-new/user-role-setup-new.component';
import { Popover } from 'primeng/popover';

@Component({
    selector: 'app-user-role-setup-list',
    imports: [CommonModule, TableModule, ProgressBarModule, ButtonModule, ToggleButtonModule, ToastModule, TooltipModule, ConfirmDialogModule],
    templateUrl: './user-role-setup-list.component.html',
    styleUrl: './user-role-setup-list.component.scss',
    providers: [MessageService, DialogService, ConfirmationService]
})
export class UserRoleSetupListComponent extends EntryPageComponent implements OnInit {
    @ViewChild('popover') popover!: Popover;
    tblDColumns = UserRolesColumn;
    tblDColumnDef = UserRolesColumn.map((c) => c.columnDef);
    tblDData: UserRoles[] = [];
    tblDSelect: UserRoles[] = [];
    model: UserRoles[] = [];
    selectedModel!: UserRoles;

    fetching = false;

    mySub!: Subscription;

    constructor(
        private userRolesConnection: UserRolesApi,
        router: Router,
        activeRoute: ActivatedRoute,
        messageService: MessageService,
        protected confirmationService: ConfirmationService,
        dialogService: DialogService
    ) {
        super(router, activeRoute, messageService, dialogService);

        this.mySub = new Subscription();
    }

    ngOnInit(): void {
        this.onFetchApiData();
    }

    onFetchApiData() {
        this.fetching = true;
        this.mySub = this.userRolesConnection.findAll().subscribe({
            next: (res) => {
                this.tblDData = <UserRoles[]>res;
                this.model = <UserRoles[]>res;
            },
            error: (err) => {
                console.error('Error fetching data:', err);
                this.fetching = false;
            },
            complete: () => {
                this.fetching = false;
            }
        });
    }

    showPopover(event: Event, rowData: UserRoles) {
        if (this.popover) {
            this.selectedModel = rowData;
            (this.popover as any).toggle(event);
        } else {
            console.error('Popover reference is undefined.');
        }
    }

    override onEdit(object: UserRoles): void {
        const ref = this.dialogService.open(UserRoleSetupNewComponent, {
            width: '65vw',
            contentStyle: { 'max-height': '60vh', overflow: 'auto' },
            style: {
                header: {
                    padding: '5rem 1rem',
                    'font-size': '1.1rem'
                }
            },
            data: {
                formData: { ...object },
                mode: 'edit'
            },
            closable: true
        });

        ref.onClose.subscribe((result: UserRoles) => {
            if (result) {
                // If the dialog returns data (on save)
                this.fetching = true;
                this.userRolesConnection.update(result).subscribe({
                    next: (updatedItem) => {
                        this.messageBox.add({
                            severity: 'success',
                            summary: 'Success',
                            detail: `${object.name} updated successfully`
                        });
                        this.onFetchApiData();
                    },
                    error: (err) => {
                        this.messageBox.add({
                            severity: 'error',
                            summary: 'Error',
                            detail: `Failed to update ${object.name}`
                        });
                        this.fetching = false;
                    }
                });
            }
        });
    }

    onManageAvailbleForm(object: UserRoles): void {
        const ref = this.dialogService.open(UserRoleSetupNewComponent, {
            width: '65vw',
            contentStyle: { 'max-height': '60vh', overflow: 'auto' },
            style: {
                header: {
                    padding: '5rem 1rem',
                    'font-size': '1.1rem'
                }
            },
            data: {
                formData: { ...object },
                mode: 'manage'
            },
            closable: true
        });

        ref.onClose.subscribe((result: UserRoles) => {
            if (result) {
                // If the dialog returns data (on save)
                this.fetching = true;
                this.userRolesConnection.update(result).subscribe({
                    next: (updatedItem) => {
                        this.messageBox.add({
                            severity: 'success',
                            summary: 'Success',
                            detail: `${object.name} updated successfully`
                        });
                        this.onFetchApiData();
                    },
                    error: (err) => {
                        this.messageBox.add({
                            severity: 'error',
                            summary: 'Error',
                            detail: `Failed to update ${object.name}`
                        });
                        this.fetching = false;
                    }
                });
            }
        });
    }

    override onDelete(object: UserRoles): void {
        this.confirmationService.confirm({
            message: `Are you sure you want to delete "${object.name}"? This action cannot be undone.`,
            header: 'Confirm Deletion',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.fetching = true;
                this.userRolesConnection.delete(object.id!).subscribe({
                    next: () => {
                        this.messageBox.add({
                            severity: 'success',
                            summary: 'Success',
                            detail: `${object.name} deleted successfully`
                        });
                        this.onFetchApiData(); // Refresh the data
                    },
                    error: (err) => {
                        console.error('Error deleting entry:', err);
                        this.messageBox.add({
                            severity: 'error',
                            summary: 'Error',
                            detail: `Failed to delete ${object.name}`
                        });
                        this.fetching = false;
                    }
                });
            },
            reject: () => {
                // Optional: Add any action you want to perform when user rejects
            }
        });
    }
}
