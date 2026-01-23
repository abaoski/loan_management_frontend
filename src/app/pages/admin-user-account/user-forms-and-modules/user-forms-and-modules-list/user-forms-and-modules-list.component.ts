import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { EntryPageComponent } from '../../../../layout/base/entry-page.component';
import { Router, ActivatedRoute } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { UserFormsAndModules, UserFormsAndModulesColumn } from '../../../../interface/admin-user-account/user-forms-and-modules';
import { DialogService } from 'primeng/dynamicdialog';
import { Subscription } from 'rxjs';
import { UserFormsAndModuleApi } from '../../../../api/admin-user-account/user-forms-and-module.service';
import { ProgressBarModule } from 'primeng/progressbar';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ToggleButtonModule } from 'primeng/togglebutton';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { UserFormsAndModulesNewComponent } from '../user-forms-and-modules-new/user-forms-and-modules-new.component';

@Component({
    selector: 'app-user-forms-and-modules-list',
    imports: [CommonModule, TableModule, ProgressBarModule, ButtonModule, ToggleButtonModule, ToastModule, TooltipModule, ConfirmDialogModule],
    templateUrl: './user-forms-and-modules-list.component.html',
    styleUrl: './user-forms-and-modules-list.component.scss',
    providers: [MessageService, DialogService, ConfirmationService]
})
export class UserFormsAndModulesListComponent extends EntryPageComponent implements OnInit {
    tblDColumns = UserFormsAndModulesColumn;
    tblDColumnDef = UserFormsAndModulesColumn.map((c) => c.columnDef);
    tblDData: UserFormsAndModules[] = [];
    tblDSelect: UserFormsAndModules[] = [];

    fetching = false;

    mySub!: Subscription;

    actionsFrozen: boolean = false;

    constructor(
        private userFormsAndModulesConnection: UserFormsAndModuleApi,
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
        this.mySub = this.userFormsAndModulesConnection.findAll().subscribe({
            next: (res) => {
                this.tblDData = <UserFormsAndModules[]>res;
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

    override onEdit(object: UserFormsAndModules): void {
        const ref = this.dialogService.open(UserFormsAndModulesNewComponent, {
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

        ref.onClose.subscribe((result: UserFormsAndModules) => {
            if (result) {
                // If the dialog returns data (on save)
                this.fetching = true;
                this.userFormsAndModulesConnection.update(result).subscribe({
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

    override onDelete(object: UserFormsAndModules): void {
        this.confirmationService.confirm({
            message: `Are you sure you want to delete "${object.name}"? This action cannot be undone.`,
            header: 'Confirm Deletion',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.fetching = true;
                this.userFormsAndModulesConnection.delete(object.id).subscribe({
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
