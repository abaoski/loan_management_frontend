import { Component, OnInit, Optional } from '@angular/core';
import { EntryPageComponent } from '../../../../layout/base/entry-page.component';
import { Subscription } from 'rxjs';
import { UserFormsAndModules } from '../../../../interface/admin-user-account/user-forms-and-modules';
import { UserFormsAndModuleApi } from '../../../../api/admin-user-account/user-forms-and-module.service';
import { Router, ActivatedRoute } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { DialogService, DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { FluidModule } from 'primeng/fluid';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { CommonModule } from '@angular/common';
import { CapitalizePipe } from '../../../../pipe/capitalize.pipe';
import { TooltipModule } from 'primeng/tooltip';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { v4 as uuidv4 } from 'uuid';
import { ToastModule } from 'primeng/toast';

@Component({
    selector: 'app-user-forms-and-modules-new',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, CardModule, InputTextModule, FluidModule, ButtonModule, SelectModule, FormsModule, TextareaModule, CapitalizePipe, TooltipModule, ToastModule, ConfirmDialogModule],
    templateUrl: './user-forms-and-modules-new.component.html',
    styleUrl: './user-forms-and-modules-new.component.scss',
    providers: [MessageService, DialogService, ConfirmationService]
})
export class UserFormsAndModulesNewComponent extends EntryPageComponent implements OnInit {
    mode: string = 'new';
    mySub!: Subscription;
    model!: UserFormsAndModules;
    form!: FormGroup;

    constructor(
        private userFormsAndModulesConnection: UserFormsAndModuleApi,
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
                this.form.patchValue({
                    id: this.config.data.formData.id || '',
                    code: this.config.data.formData.code || '',
                    name: this.config.data.formData.name || '',
                    parent_form: this.config.data.formData.parent_form || '',
                    form: this.config.data.formData.form || '',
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
            parent_form: builder.control('', { nonNullable: true }),
            form: builder.control('', { nonNullable: true }),
            description: builder.control('', { nonNullable: true })
        });
    }

    override onReset(): void {
        this.confirmationService.confirm({
            message: 'Are you sure you want to reset?',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                if (this.mode === 'edit' && this.config?.data?.formData) {
                    // Reset to original values in edit mode
                    this.form.patchValue(this.config.data.formData);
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
            this.mySub = this.userFormsAndModulesConnection.create(data).subscribe({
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
