import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { ToastModule } from 'primeng/toast';
import { CardModule } from 'primeng/card';
import { FluidModule } from 'primeng/fluid';
import { PasswordModule } from 'primeng/password';
import { DialogService } from 'primeng/dynamicdialog';
import { EntryPageComponent } from '../../../layout/base/entry-page.component';
import { ApiMainEndpointService } from '../../../api/main.api.service';
import { firstValueFrom } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';
import { LmsRoles } from '../../../enums/lms-roles';

@Component({
    selector: 'app-user-account-form',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, CardModule, InputTextModule, SelectModule, ButtonModule, ToastModule, FluidModule, PasswordModule],
    templateUrl: './user-account-form.component.html',
    styleUrl: './user-account-form.component.scss',
    providers: [MessageService, DialogService]
})
export class UserAccountFormComponent extends EntryPageComponent implements OnInit {
    form!: FormGroup;
    loading = false;
    isEditMode = false;
    userId: string | null = null;
    private api: string;

    roleOptions = [
        { label: 'Main Lendor', value: LmsRoles.MainLendor },
        { label: 'Lendor Staff', value: LmsRoles.LendorStaff }
    ];

    statusOptions = [
        { label: 'Active', value: 'Active' },
        { label: 'Suspended', value: 'Suspended' }
    ];

    constructor(
        private apiMain: ApiMainEndpointService,
        private fb: FormBuilder,
        router: Router,
        activeRoute: ActivatedRoute,
        messageService: MessageService,
        dialogService: DialogService
    ) {
        super(router, activeRoute, messageService, dialogService);
        this.api = apiMain.urlLmsUserAccount;
    }

    ngOnInit(): void {
        this.buildForm();
        this.userId = this.activeRoute.snapshot.paramMap.get('id');
        if (this.userId) {
            this.isEditMode = true;
            this.loadUser(this.userId);
        }
    }

    buildForm() {
        this.form = this.fb.group({
            name: ['', Validators.required],
            username: ['', Validators.required],
            password: [''],
            role: [LmsRoles.LendorStaff, Validators.required],
            status: ['Active', Validators.required]
        });
    }

    async loadUser(id: string) {
        try {
            const user = await firstValueFrom(this.apiMain.http.get<any>(`${this.api}/${id}`));
            this.form.patchValue(user);
            this.form.get('password')?.clearValidators();
            this.form.get('password')?.updateValueAndValidity();
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to load user.' });
        }
    }

    override async onSubmit() {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }
        this.loading = true;
        const data = this.form.getRawValue();
        try {
            if (this.isEditMode && this.userId) {
                const { password, ...rest } = data;
                await firstValueFrom(this.apiMain.http.patch(`${this.api}/${this.userId}`, rest));
                this.messageBox.add({ severity: 'success', summary: 'Success', detail: 'User updated.' });
            } else {
                data.id = uuidv4();
                await firstValueFrom(this.apiMain.http.post(this.api, data));
                this.messageBox.add({ severity: 'success', summary: 'Success', detail: 'User created.' });
            }
            setTimeout(() => this.router.navigate(['../'], { relativeTo: this.activeRoute }), 1000);
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to save user.' });
        } finally {
            this.loading = false;
        }
    }

    override onCancel() {
        this.router.navigate(['../'], { relativeTo: this.activeRoute });
    }
}
