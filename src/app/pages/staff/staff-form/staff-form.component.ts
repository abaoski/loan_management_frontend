import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import { ToastModule } from 'primeng/toast';
import { CardModule } from 'primeng/card';
import { FluidModule } from 'primeng/fluid';
import { DialogService } from 'primeng/dynamicdialog';
import { EntryPageComponent } from '../../../layout/base/entry-page.component';
import { StaffApiService } from '../../../api/staff/staff.api.service';
import { ContractApiService } from '../../../api/contract/contract.api.service';
import { IContract } from '../../../interface/contract/contract';
import { firstValueFrom } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';

@Component({
    selector: 'app-staff-form',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, CardModule, InputTextModule, InputNumberModule, SelectModule, ButtonModule, ToastModule, FluidModule],
    templateUrl: './staff-form.component.html',
    styleUrl: './staff-form.component.scss',
    providers: [MessageService, DialogService]
})
export class StaffFormComponent extends EntryPageComponent implements OnInit {
    form!: FormGroup;
    loading = false;
    isEditMode = false;
    staffId: string | null = null;
    contracts: { label: string; value: string }[] = [];

    constructor(
        private staffApi: StaffApiService,
        private contractApi: ContractApiService,
        private fb: FormBuilder,
        router: Router,
        activeRoute: ActivatedRoute,
        messageService: MessageService,
        dialogService: DialogService
    ) {
        super(router, activeRoute, messageService, dialogService);
    }

    ngOnInit(): void {
        this.buildForm();
        this.loadContracts();
        this.staffId = this.activeRoute.snapshot.paramMap.get('id');
        if (this.staffId) {
            this.isEditMode = true;
            this.loadStaff(this.staffId);
        }
    }

    buildForm() {
        this.form = this.fb.group({
            name: ['', Validators.required],
            email: ['', [Validators.required, Validators.email]],
            contact: ['', Validators.required],
            budget_allocated: [0, [Validators.required, Validators.min(0)]],
            default_contract_id: [null]
        });
    }

    async loadContracts() {
        try {
            const all = await firstValueFrom(this.contractApi.findAll()) as IContract[];
            this.contracts = [
                { label: '— None —', value: '' },
                ...all.filter(c => c.status === 'Active').map(c => ({ label: c.name, value: c.id }))
            ];
        } catch { /* ignore */ }
    }

    async loadStaff(id: string) {
        try {
            const staff = await firstValueFrom(this.staffApi.findOneById(id)) as any;
            this.form.patchValue(staff);
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to load staff.' });
        }
    }

    override async onSubmit() {
        if (this.form.invalid) { this.form.markAllAsTouched(); return; }
        this.loading = true;
        const data = this.form.getRawValue();
        try {
            if (this.isEditMode && this.staffId) {
                await firstValueFrom(this.staffApi.update({ id: this.staffId, ...data }));
                this.messageBox.add({ severity: 'success', summary: 'Success', detail: 'Staff updated.' });
            } else {
                data.id = uuidv4();
                await firstValueFrom(this.staffApi.create(data));
                this.messageBox.add({ severity: 'success', summary: 'Success', detail: 'Staff created.' });
            }
            setTimeout(() => this.router.navigate(['../'], { relativeTo: this.activeRoute }), 1000);
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to save staff.' });
        } finally {
            this.loading = false;
        }
    }

    override onCancel() {
        this.router.navigate(['../'], { relativeTo: this.activeRoute });
    }
}
