import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import { CheckboxModule } from 'primeng/checkbox';
import { ToastModule } from 'primeng/toast';
import { CardModule } from 'primeng/card';
import { FluidModule } from 'primeng/fluid';
import { DialogService } from 'primeng/dynamicdialog';
import { EntryPageComponent } from '../../../layout/base/entry-page.component';
import { ContractApiService } from '../../../api/contract/contract.api.service';
import { IContract } from '../../../interface/contract/contract';
import { firstValueFrom } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';

function rateSplitValidator(control: AbstractControl): ValidationErrors | null {
    const form = control as FormGroup;
    const interest = form.get('interest_rate')?.value || 0;
    const remittance = form.get('remittance_rate')?.value || 0;
    const commission = form.get('commission_rate')?.value || 0;
    const sum = Math.round((remittance + commission) * 1000) / 1000;
    const interestRounded = Math.round(interest * 1000) / 1000;
    if (sum !== interestRounded) {
        return { rateSplitInvalid: true };
    }
    return null;
}

@Component({
    selector: 'app-contract-form',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, CardModule, InputTextModule, InputNumberModule, SelectModule, CheckboxModule, ButtonModule, ToastModule, FluidModule],
    templateUrl: './contract-form.component.html',
    styleUrl: './contract-form.component.scss',
    providers: [MessageService, DialogService]
})
export class ContractFormComponent extends EntryPageComponent implements OnInit {
    form!: FormGroup;
    loading = false;
    isEditMode = false;
    contractId: string | null = null;
    existingContract: IContract | null = null;

    frequencyOptions = [
        { label: 'Weekly', value: 'Weekly' },
        { label: 'Every 15 Days', value: 'Every15Days' },
        { label: 'Monthly', value: 'Monthly' },
        { label: 'Custom', value: 'Custom' }
    ];

    approvalModeOptions = [
        { label: 'Staff Only', value: 'StaffOnly' },
        { label: 'Dual', value: 'Dual' }
    ];

    constructor(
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
        this.contractId = this.activeRoute.snapshot.paramMap.get('id');
        if (this.contractId) {
            this.isEditMode = true;
            this.loadContract(this.contractId);
        }
    }

    buildForm() {
        this.form = this.fb.group({
            name: ['', Validators.required],
            payment_frequency: ['Weekly', Validators.required],
            custom_interval_days: [null],
            interest_rate: [0, [Validators.required, Validators.min(0)]],
            remittance_rate: [0, [Validators.required, Validators.min(0)]],
            commission_rate: [0, [Validators.required, Validators.min(0)]],
            penalty_rate: [0, [Validators.required, Validators.min(0)]],
            loan_term: [1, [Validators.required, Validators.min(1)]],
            cash_advance_allowed: [false],
            ca_interest_rate_default: [0],
            ca_approval_mode: ['StaffOnly'],
            exemption_allowed: [false],
            max_exemptions: [0]
        }, { validators: rateSplitValidator });
    }

    async loadContract(id: string) {
        try {
            this.existingContract = await firstValueFrom(this.contractApi.findOneById(id)) as IContract;
            this.form.patchValue(this.existingContract);
            if (this.existingContract.status === 'Archived') {
                this.form.get('interest_rate')?.disable();
                this.form.get('remittance_rate')?.disable();
                this.form.get('commission_rate')?.disable();
                this.form.get('penalty_rate')?.disable();
            }
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to load contract.' });
        }
    }

    get isCustomFrequency(): boolean {
        return this.form.get('payment_frequency')?.value === 'Custom';
    }

    get hasRateSplitError(): boolean {
        return this.form.hasError('rateSplitInvalid') && (this.form.get('remittance_rate')?.dirty || this.form.get('commission_rate')?.dirty || false);
    }

    override async onSubmit() {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }
        this.loading = true;
        const data = this.form.getRawValue();
        try {
            if (this.isEditMode && this.contractId) {
                await firstValueFrom(this.contractApi.update({ id: this.contractId, ...data }));
                this.messageBox.add({ severity: 'success', summary: 'Success', detail: 'Contract updated.' });
            } else {
                data.id = uuidv4();
                await firstValueFrom(this.contractApi.create(data));
                this.messageBox.add({ severity: 'success', summary: 'Success', detail: 'Contract created.' });
            }
            setTimeout(() => this.router.navigate(['../'], { relativeTo: this.activeRoute }), 1000);
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to save contract.' });
        } finally {
            this.loading = false;
        }
    }

    override onCancel() {
        this.router.navigate(['../'], { relativeTo: this.activeRoute });
    }
}
