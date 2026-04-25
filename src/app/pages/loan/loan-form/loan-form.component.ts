import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import { CalendarModule } from 'primeng/calendar';
import { ToastModule } from 'primeng/toast';
import { CardModule } from 'primeng/card';
import { FluidModule } from 'primeng/fluid';
import { TextareaModule } from 'primeng/textarea';
import { MessageModule } from 'primeng/message';
import { DialogService } from 'primeng/dynamicdialog';
import { EntryPageComponent } from '../../../layout/base/entry-page.component';
import { LoanApiService } from '../../../api/loan/loan.api.service';
import { ContractApiService } from '../../../api/contract/contract.api.service';
import { BorrowerApiService } from '../../../api/borrower/borrower.api.service';
import { IContract } from '../../../interface/contract/contract';
import { IBorrower } from '../../../interface/borrower/borrower';
import { firstValueFrom } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';
import { LmsRoles } from '../../../enums/lms-roles';
import { JwtHelperService } from '@auth0/angular-jwt';

@Component({
    selector: 'app-loan-form',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, CardModule, InputTextModule, InputNumberModule, SelectModule, CalendarModule, ButtonModule, ToastModule, FluidModule, TextareaModule, MessageModule],
    templateUrl: './loan-form.component.html',
    styleUrl: './loan-form.component.scss',
    providers: [MessageService, DialogService]
})
export class LoanFormComponent extends EntryPageComponent implements OnInit {
    form!: FormGroup;
    loading = false;
    isEditMode = false;
    loanId: string | null = null;
    isMainLendor = false;

    contracts: { label: string; value: string; data: IContract }[] = [];
    borrowers: { label: string; value: string }[] = [];

    totalExpected = 0;
    budgetRemaining = 0;
    budgetExceeded = false;
    duplicateLoanWarning = false;

    constructor(
        private loanApi: LoanApiService,
        private contractApi: ContractApiService,
        private borrowerApi: BorrowerApiService,
        private fb: FormBuilder,
        router: Router,
        activeRoute: ActivatedRoute,
        messageService: MessageService,
        dialogService: DialogService
    ) {
        super(router, activeRoute, messageService, dialogService);
        const token = localStorage.getItem('access_token') || '';
        const payload = new JwtHelperService().decodeToken(token);
        this.isMainLendor = payload?.role === LmsRoles.MainLendor;
    }

    ngOnInit(): void {
        this.initForm();
        this.loadContracts();
        this.loadBorrowers();
        this.loanId = this.activeRoute.snapshot.paramMap.get('id');
        if (this.loanId) {
            this.isEditMode = true;
            this.loadLoan(this.loanId);
        }

        this.form.get('principal')?.valueChanges.subscribe(() => this.computeTotalExpected());
        this.form.get('interest_rate')?.valueChanges.subscribe(() => this.computeTotalExpected());
        this.form.get('principal')?.valueChanges.subscribe(() => this.checkBudget());
    }

    initForm() {
        this.form = this.fb.group({
            borrower_id: ['', Validators.required],
            contract_id: ['', Validators.required],
            principal: [0, [Validators.required, Validators.min(1)]],
            start_date: ['', Validators.required],
            collateral_notes: [''],
            collateral_value: [0],
            interest_rate: [{ value: 0, disabled: true }],
            remittance_rate: [{ value: 0, disabled: true }],
            commission_rate: [{ value: 0, disabled: true }],
            penalty_rate: [{ value: 0, disabled: true }],
            payment_frequency: [{ value: '', disabled: true }],
            loan_term: [{ value: 0, disabled: true }]
        });
    }

    async loadContracts() {
        try {
            const all = await firstValueFrom(this.contractApi.findAll()) as IContract[];
            this.contracts = all.filter(c => c.status === 'Active').map(c => ({ label: c.name, value: c.id, data: c }));
        } catch { /* ignore */ }
    }

    async loadBorrowers() {
        try {
            const all = await firstValueFrom(this.borrowerApi.findAll()) as IBorrower[];
            this.borrowers = all.filter(b => b.status !== 'Blacklisted').map(b => ({ label: b.full_name, value: b.id }));
        } catch { /* ignore */ }
    }

    async loadLoan(id: string) {
        try {
            const loan = await firstValueFrom(this.loanApi.findOneById(id)) as any;
            this.form.patchValue(loan);
            this.computeTotalExpected();
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to load loan.' });
        }
    }

    onContractChange(contractId: string) {
        const selected = this.contracts.find(c => c.value === contractId);
        if (selected) {
            this.form.patchValue({
                interest_rate: selected.data.interest_rate,
                remittance_rate: selected.data.remittance_rate,
                commission_rate: selected.data.commission_rate,
                penalty_rate: selected.data.penalty_rate,
                payment_frequency: selected.data.payment_frequency,
                loan_term: selected.data.loan_term
            });
            this.computeTotalExpected();
        }
    }

    computeTotalExpected() {
        const principal = this.form.get('principal')?.value || 0;
        const rate = this.form.get('interest_rate')?.value || 0;
        this.totalExpected = principal * (1 + rate / 100);
    }

    async checkBudget() {
        const principal = this.form.get('principal')?.value || 0;
        if (principal > 0) {
            try {
                const payload = new JwtHelperService().decodeToken(localStorage.getItem('access_token') || '');
                const result = await firstValueFrom(this.loanApi.checkBudget(payload?.sub)) as any;
                this.budgetRemaining = result?.budget_remaining || 0;
                this.budgetExceeded = principal > this.budgetRemaining;
            } catch { /* ignore */ }
        }
    }

    override async onSubmit() {
        if (this.form.invalid || this.budgetExceeded) { this.form.markAllAsTouched(); return; }
        this.loading = true;
        const data = this.form.getRawValue();
        try {
            if (this.isEditMode && this.loanId) {
                await firstValueFrom(this.loanApi.update({ id: this.loanId, ...data }));
                this.messageBox.add({ severity: 'success', summary: 'Success', detail: 'Loan updated.' });
            } else {
                data.id = uuidv4();
                const result = await firstValueFrom(this.loanApi.create(data)) as any;
                this.messageBox.add({ severity: 'success', summary: 'Success', detail: 'Loan created.' });
                setTimeout(() => this.router.navigate(['../', result.id || data.id], { relativeTo: this.activeRoute }), 1000);
                return;
            }
            setTimeout(() => this.router.navigate(['../'], { relativeTo: this.activeRoute }), 1000);
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to save loan.' });
        } finally {
            this.loading = false;
        }
    }

    override onCancel() {
        this.router.navigate(['../'], { relativeTo: this.activeRoute });
    }
}
