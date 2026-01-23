import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogService } from 'primeng/dynamicdialog';
import { ProgressBarModule } from 'primeng/progressbar';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { ToggleButtonModule } from 'primeng/togglebutton';
import { TooltipModule } from 'primeng/tooltip';
import { Subscription } from 'rxjs';
import { EntryPageComponent } from '../../../../layout/base/entry-page.component';
import { Router, ActivatedRoute } from '@angular/router';
import { ManageUserAccount, ManageUserAccountColumns } from '../../../../interface/admin-user-account/manage-user-account';
import { ManageUserAccountApi } from '../../../../api/admin-user-account/manage-user-account.service';
import { ManageUserAccountNewComponent } from '../manage-user-account-new/manage-user-account-new.component';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { UserRoles } from '../../../../interface/user/user-role';

@Component({
    selector: 'app-manage-user-account-list',
    imports: [CommonModule, TableModule, ReactiveFormsModule, ProgressBarModule, ButtonModule, ToggleButtonModule, InputTextModule, ToastModule, TooltipModule, ConfirmDialogModule],
    templateUrl: './manage-user-account-list.component.html',
    styleUrl: './manage-user-account-list.component.scss',
    providers: [MessageService, DialogService, ConfirmationService]
})
export class ManageUserAccountListComponent extends EntryPageComponent implements OnInit {
    tblDColumns = ManageUserAccountColumns;
    tblDColumnDef = ManageUserAccountColumns.map((c) => c.columnDef);
    tblDData: ManageUserAccount[] = [];
    tblDSelect: ManageUserAccount[] = [];

    password!: FormGroup;

    fetching = false;

    selectedModel!: ManageUserAccount;

    mySub!: Subscription;

    constructor(
        private manageUserAccountConnection: ManageUserAccountApi,
        router: Router,
        activeRoute: ActivatedRoute,
        messageService: MessageService,
        protected confirmationService: ConfirmationService,
        fBuilder: FormBuilder,
        dialogService: DialogService
    ) {
        super(router, activeRoute, messageService, dialogService);

        this.mySub = new Subscription();

        this.onCreateForm(fBuilder);
    }

    ngOnInit(): void {
        this.onFetchApiData();
    }

    onCreateForm(builder: FormBuilder) {
        this.password = builder.group({
            password: builder.control('', { nonNullable: true }),
            confirmPassword: builder.control('', { nonNullable: true })
        });
    }

    onFetchApiData() {
        this.fetching = true;
        this.mySub = this.manageUserAccountConnection.findAll().subscribe({
            next: (res) => {
                this.tblDData = <ManageUserAccount[]>res;
            },
            error: (err) => {
                this.fetching = false;
            },
            complete: () => {
                this.fetching = false;
            }
        });
    }

    override onEdit(object: ManageUserAccount): void {
        const ref = this.dialogService.open(ManageUserAccountNewComponent, {
            width: '65vw',
            contentStyle: { 'max-height': '70vh', overflow: 'auto' },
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

        ref.onClose.subscribe((result: ManageUserAccount) => {
            if (result) {
                // If the dialog returns data (on save)
                console.log(result);
                this.fetching = true;
                this.manageUserAccountConnection.update(result).subscribe({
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

    override onDelete(object: any): void {
        this.selectedModel = object;
        this.confirmationService.confirm({
            key: 'passwordKey',
            message: '',
            header: 'Confirm Password Change',
            reject: () => {
                this.messageBox.add({ severity: 'warn', summary: 'Cancelled', detail: 'Password change cancelled' });
            },
            acceptVisible: false,
            rejectVisible: false
        });
    }

    onSavePassword() {
        const data = { id: this.selectedModel.id, password: this.password.getRawValue().password };

        const dataPassword = this.password.getRawValue();
        if (!dataPassword.password || !dataPassword.confirmPassword) {
            this.messageBox.add({
                severity: 'error',
                summary: 'Password Validation Failed',
                detail: 'Please fill in both password fields.'
            });
            return;
        }

        if (dataPassword.password !== dataPassword.confirmPassword) {
            this.messageBox.add({
                severity: 'error',
                summary: 'Password Validation Failed',
                detail: 'Passwords do not match.'
            });
            return;
        }

        this.confirmationService.close();

        this.mySub = this.manageUserAccountConnection.createNewPassword(data).subscribe({
            next: (response) => {
                this.messageBox.add({
                    severity: 'success',
                    summary: 'Password Change Saved',
                    detail: 'Your password has been successfully updated.'
                });
                this.password.reset();
                // Navigate somewhere after creation if not in dialog
            },
            error: (err) => {
                this.messageBox.add({ severity: 'error', summary: 'Error', detail: 'Failed to create record.' });
                console.error(err);
            }
        });
    }
}
