import { CommonModule } from '@angular/common';
import { Component, OnInit, Optional } from '@angular/core';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { FluidModule } from 'primeng/fluid';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { CapitalizePipe } from '../../../../pipe/capitalize.pipe';
import { MessageService, ConfirmationService } from 'primeng/api';
import { DialogService, DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { EntryPageComponent } from '../../../../layout/base/entry-page.component';
import { Router, ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { UserFormsAndModuleApi } from '../../../../api/admin-user-account/user-forms-and-module.service';
import { DropdownModule } from 'primeng/dropdown';
import { v4 as uuidv4 } from 'uuid';
import { ManageUserAccountApi } from '../../../../api/admin-user-account/manage-user-account.service';
import { UserRoles } from '../../../../interface/user/user-role';

@Component({
    selector: 'app-manage-user-account-new',
    imports: [CommonModule, ReactiveFormsModule, CardModule, DropdownModule, InputTextModule, FluidModule, ButtonModule, SelectModule, FormsModule, TextareaModule, CapitalizePipe, TooltipModule, ToastModule, ConfirmDialogModule],
    templateUrl: './manage-user-account-new.component.html',
    styleUrl: './manage-user-account-new.component.scss',
    providers: [MessageService, DialogService, ConfirmationService]
})
export class ManageUserAccountNewComponent extends EntryPageComponent implements OnInit {
    roleModel: { label: string; value: UserRoles }[] = [{ label: '‎', value: {} }];
    mode = 'new';

    form!: FormGroup;
    password!: FormGroup;

    mySub!: Subscription;

    typeOptions = [
        { label: 'Administrator', value: '3' },
        { label: 'User', value: '2' },
        { label: 'Guest', value: '1' }
    ];

    filteredTypes: any[] = [];

    constructor(
        private manageUserAccountConnection: ManageUserAccountApi,
        router: Router,
        activeRoute: ActivatedRoute,
        messageService: MessageService,
        dialogService: DialogService,
        private confirmationService: ConfirmationService,
        fBuilder: FormBuilder,
        @Optional() public config?: DynamicDialogConfig,
        @Optional() private dialogRef?: DynamicDialogRef
    ) {
        super(router, activeRoute, messageService, dialogService);
        this.mySub = new Subscription();
        this.onCreateForm(fBuilder);
    }

    ngOnInit(): void {
        this.form.get('password')?.disable();
        const rolesData = localStorage.getItem('roles');

        if (rolesData) {
            this.roleModel.push(
                JSON.parse(rolesData).map((role: any) => ({
                    label: role.name,
                    value: role
                }))
            );
        } else {
            this.roleModel = [];
        }

        if (this.config?.data) {
            this.mode = this.config.data.mode || 'edit';
            if (this.config.data.formData) {
                this.form.patchValue({
                    id: this.config.data.formData.id || '',
                    code: this.config.data.formData.code || '',
                    name: this.config.data.formData.name || '',
                    username: this.config.data.formData.username || '',
                    password: this.config.data.formData.password || '',
                    description: this.config.data.formData.description || '',
                    type: this.typeOptions.find((t) => t.value === String(this.config?.data.formData.type))?.value || null,
                    level: this.config.data.formData.level || '',
                    userrole: this.roleModel.find((r) => r?.value?.id === this.config?.data?.formData?.userrole?.id)?.value || null
                });
            }
        } else {
            // Standalone mode - default to 'new'
            this.mode = 'new';
        }
    }

    onCreateForm(builder: FormBuilder) {
        this.form = builder.group({
            id: builder.control('', { nonNullable: true }),
            code: builder.control('', { nonNullable: true }),
            name: builder.control('', { nonNullable: true }),
            username: builder.control('', { nonNullable: true }),
            password: builder.control('', { nonNullable: true }),
            description: builder.control('', { nonNullable: true }),
            type: builder.control('', { nonNullable: true }),
            level: builder.control('', { nonNullable: true }),
            userrole: builder.control('', { nonNullable: true })
        });

        this.password = builder.group({
            password: builder.control('', { nonNullable: true }),
            confirmPassword: builder.control('', { nonNullable: true })
        });
    }

    onSetPassword() {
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
        const data = this.password.getRawValue();
        if (!data.password || !data.confirmPassword) {
            this.messageBox.add({
                severity: 'error',
                summary: 'Password Validation Failed',
                detail: 'Please fill in both password fields.'
            });
            return;
        }

        if (data.password !== data.confirmPassword) {
            this.messageBox.add({
                severity: 'error',
                summary: 'Password Validation Failed',
                detail: 'Passwords do not match.'
            });
            return;
        }

        this.confirmationService.close();

        this.form.patchValue({
            password: data.password
        });

        this.password.reset();

        this.messageBox.add({
            severity: 'success',
            summary: 'Password Change Saved',
            detail: 'Your password has been successfully updated.'
        });
    }

    override onReset(): void {
        this.confirmationService.confirm({
            message: 'Are you sure you want to reset?',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                if (this.mode === 'edit' && this.config?.data?.formData) {
                    // Reset to original values in edit mode
                    this.form.patchValue({
                        ...this.config.data.formData,
                        type: this.typeOptions.find((t) => t.value === String(this.config?.data.formData.type))?.value || null,
                        userrole: this.roleModel.find((r) => r?.value?.id === this.config?.data?.formData?.userrole?.id)?.value || null
                    });
                } else {
                    // Clear form in new mode
                    this.form.reset();
                }
            },
            reject: () => {}
        });
    }

    override onSubmit(): void {
        if (this.form.invalid) {
            return;
        }

        const data = this.form.getRawValue();

        if (this.mode === 'new') {
            data.id = uuidv4();
            this.mySub = this.manageUserAccountConnection.create(data).subscribe({
                next: (response) => {
                    this.messageBox.add({ severity: 'success', summary: 'Success', detail: 'Record created successfully!' });
                    this.form.reset();
                    // Navigate somewhere after creation if not in dialog
                },
                error: (err) => {
                    this.messageBox.add({ severity: 'error', summary: 'Error', detail: 'Failed to create record.' });
                    console.error(err);
                }
            });
        } else {
            if (this.dialogRef) {
                this.dialogRef.close(data);
            }
        }
    }

    ngOnDestroy(): void {
        if (this.mySub) {
            this.mySub.unsubscribe();
        }
    }
}
