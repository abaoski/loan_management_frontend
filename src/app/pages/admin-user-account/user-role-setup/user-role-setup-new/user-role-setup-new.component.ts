import { CommonModule } from '@angular/common';
import { Component, OnInit, Optional } from '@angular/core';
import { ReactiveFormsModule, FormsModule, FormGroup, FormBuilder } from '@angular/forms';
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
import { Subscription } from 'rxjs';
import { UserRoles } from '../../../../interface/user/user-role';
import { EntryPageComponent } from '../../../../layout/base/entry-page.component';
import { UserRolesApi } from '../../../../api/admin-user-account/user-roles.service';
import { Router, ActivatedRoute } from '@angular/router';
import { UserFormsAndModules } from '../../../../interface/admin-user-account/user-forms-and-modules';
import { TableModule } from 'primeng/table';
import { UserSelectedFormAndModule } from '../../../../interface/admin-user-account/user-role-setup';
import { UserRoleSetupFormDialogComponent } from '../user-role-setup-form-dialog/user-role-setup-form-dialog.component';
import { v4 as uuidv4 } from 'uuid';

@Component({
    selector: 'app-user-role-setup-new',
    imports: [CommonModule, TableModule, ReactiveFormsModule, CardModule, InputTextModule, FluidModule, ButtonModule, SelectModule, FormsModule, TextareaModule, CapitalizePipe, TooltipModule, ToastModule, ConfirmDialogModule],
    templateUrl: './user-role-setup-new.component.html',
    styleUrl: './user-role-setup-new.component.scss',
    providers: [MessageService, DialogService, ConfirmationService]
})
export class UserRoleSetupNewComponent extends EntryPageComponent implements OnInit {
    mode: string = 'new';
    mySub!: Subscription;
    model!: UserRoles;
    form!: FormGroup;

    tblDColumns = UserSelectedFormAndModule;
    tblDColumnDef = UserSelectedFormAndModule.map((c) => c.columnDef);
    tblDData: UserFormsAndModules[] = [];
    tblDSelect: UserFormsAndModules[] = [];

    fetching = false;

    constructor(
        private userRolesConnection: UserRolesApi,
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
        if (this.config?.data) {
            this.mode = this.config.data.mode || 'edit';
            if (this.config.data.formData) {
                console.log(this.config.data.formData);
                this.form.patchValue({
                    id: this.config.data.formData.id || '',
                    code: this.config.data.formData.code || '',
                    name: this.config.data.formData.name || '',
                    description: this.config.data.formData.description || ''
                });
            }
        } else {
            // Standalone mode - default to 'new'
            this.mode = 'new';
        }
    }

    onCreateForm(builder: FormBuilder) {
        this.form = builder.group({
            id: builder.control(''),
            code: builder.control('', { nonNullable: true }),
            name: builder.control('', { nonNullable: true }),
            description: builder.control('', { nonNullable: true }),
            userroleform: builder.array([])
        });
    }

    onForm() {
        const ref = this.dialogService.open(UserRoleSetupFormDialogComponent, {
            width: '65vw',
            contentStyle: { 'max-height': '60vh' },
            style: {
                header: {
                    padding: '5rem 1rem',
                    'font-size': '1.1rem'
                }
            },
            data: {
                mode: 'manage'
            },
            closable: true
        });

        ref.onClose.subscribe((result: UserFormsAndModules | UserFormsAndModules[]) => {
            if (!result) return;

            if (Array.isArray(result)) {
                this.tblDData = [...this.tblDData, ...result.filter((item) => !this.tblDData.some((existing) => existing.id === item.id))];
            } else {
                if (!this.tblDData.some((existing) => existing.id === result.id)) {
                    this.tblDData = [...this.tblDData, result];
                }
            }
        });
    }

    override onDelete(object: UserFormsAndModules): void {
        this.tblDData = this.tblDData.filter((item) => item !== object);
    }

    override onSubmit(): void {
        if (this.form.invalid) {
            return;
        }

        const data = this.form.getRawValue();
        data.userroleform = this.tblDData;

        if (this.mode === 'new') {
            data.id = uuidv4();
            this.mySub = this.userRolesConnection.create(data).subscribe({
                next: (response) => {
                    this.messageBox.add({ severity: 'success', summary: 'Success', detail: 'Record created successfully!' });
                    this.form.reset();
                    this.tblDData = [];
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
}
