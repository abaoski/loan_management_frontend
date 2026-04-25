import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputNumberModule } from 'primeng/inputnumber';
import { MultiSelectModule } from 'primeng/multiselect';
import { ToastModule } from 'primeng/toast';
import { MessageModule } from 'primeng/message';
import { DialogService } from 'primeng/dynamicdialog';
import { EntryPageComponent } from '../../../layout/base/entry-page.component';
import { CashAdvanceApiService } from '../../../api/cash-advance/cash-advance.api.service';
import { LoanApiService } from '../../../api/loan/loan.api.service';
import { PaymentScheduleApiService } from '../../../api/payment-schedule/payment-schedule.api.service';
import { ContractApiService } from '../../../api/contract/contract.api.service';
import { ILoan } from '../../../interface/loan/loan';
import { IPaymentSchedule } from '../../../interface/payment-schedule/payment-schedule';
import { IContract } from '../../../interface/contract/contract';
import { firstValueFrom } from 'rxjs';

@Component({
    selector: 'app-cash-advance-form',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        ButtonModule,
        InputNumberModule,
        MultiSelectModule,
        ToastModule,
        MessageModule
    ],
    templateUrl: './cash-advance-form.component.html',
    styleUrl: './cash-advance-form.component.scss',
    providers: [MessageService, DialogService]
})
export class CashAdvanceFormComponent extends EntryPageComponent implements OnInit {
    form!: FormGroup;
    loading = false;
    loan: ILoan | null = null;
    contract: IContract | null = null;
    schedules: IPaymentSchedule[] = [];
    selectedSchedules: IPaymentSchedule[] = [];
    
    caInterestAmount = 0;
    totalDeductible = 0;
    validationError = '';

    constructor(
        private fb: FormBuilder,
        private cashAdvanceApi: CashAdvanceApiService,
        private loanApi: LoanApiService,
        private scheduleApi: PaymentScheduleApiService,
        private contractApi: ContractApiService,
        router: Router,
        activeRoute: ActivatedRoute,
        messageService: MessageService,
        dialogService: DialogService
    ) {
        super(router, activeRoute, messageService, dialogService);
    }

    ngOnInit(): void {
        this.initForm();
        this.loadLoanData();
        this.setupFormListeners();
    }

    initForm() {
        this.form = this.fb.group({
            advance_amount: [0, [Validators.required, Validators.min(0.01)]],
            ca_interest_rate: [0, [Validators.required, Validators.min(0)]],
            target_schedule_ids: [[], [Validators.required]]
        });
    }

    async loadLoanData() {
        const loanId = this.activeRoute.snapshot.queryParamMap.get('loanId');
        if (!loanId) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: 'Loan ID is required.' });
            this.router.navigate(['../'], { relativeTo: this.activeRoute });
            return;
        }

        try {
            this.loan = await firstValueFrom(this.loanApi.findOneById(loanId)) as ILoan;
            
            // Load contract to get CA interest rate default
            this.contract = await firstValueFrom(this.contractApi.findOneById(this.loan.contract_id)) as IContract;
            
            // Pre-fill CA interest rate from contract
            this.form.patchValue({
                ca_interest_rate: this.contract.ca_interest_rate_default
            });

            // Load pending schedules for this loan
            const allSchedules = await firstValueFrom(this.scheduleApi.findByLoan(loanId)) as IPaymentSchedule[];
            this.schedules = allSchedules.filter(s => s.status === 'Pending' || s.status === 'Overdue');
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to load loan data.' });
        }
    }

    setupFormListeners() {
        // Listen to advance amount changes
        this.form.get('advance_amount')?.valueChanges.subscribe(() => {
            this.computeCashAdvance();
        });

        // Listen to CA interest rate changes
        this.form.get('ca_interest_rate')?.valueChanges.subscribe(() => {
            this.computeCashAdvance();
        });

        // Listen to target schedule selection changes
        this.form.get('target_schedule_ids')?.valueChanges.subscribe((scheduleIds: string[]) => {
            this.selectedSchedules = this.schedules.filter(s => scheduleIds.includes(s.id));
            this.validateTotalDeductible();
        });
    }

    computeCashAdvance() {
        const advanceAmount = this.form.get('advance_amount')?.value || 0;
        const caInterestRate = this.form.get('ca_interest_rate')?.value || 0;

        this.caInterestAmount = advanceAmount * caInterestRate;
        this.totalDeductible = advanceAmount + this.caInterestAmount;

        this.validateTotalDeductible();
    }

    validateTotalDeductible() {
        this.validationError = '';

        if (this.selectedSchedules.length === 0) {
            return;
        }

        // Check if total deductible would cause any adjusted_amount_due to go below zero
        const deductiblePerSchedule = this.totalDeductible / this.selectedSchedules.length;

        for (const schedule of this.selectedSchedules) {
            const newAdjustedAmount = schedule.adjusted_amount_due - deductiblePerSchedule;
            if (newAdjustedAmount < 0) {
                this.validationError = `Total deductible would cause Schedule #${schedule.schedule_number} adjusted amount to go below zero. Reduce advance amount or select more schedules.`;
                break;
            }
        }
    }

    override async onSubmit() {
        if (this.form.invalid) {
            this.messageBox.add({ severity: 'warn', summary: 'Validation Error', detail: 'Please fill all required fields.' });
            return;
        }

        if (this.validationError) {
            this.messageBox.add({ severity: 'error', summary: 'Validation Error', detail: this.validationError });
            return;
        }

        if (!this.loan) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: 'Loan data not loaded.' });
            return;
        }

        this.loading = true;
        try {
            const payload = {
                loan_id: this.loan.id,
                borrower_id: this.loan.borrower_id,
                advance_amount: this.form.value.advance_amount,
                ca_interest_rate: this.form.value.ca_interest_rate,
                ca_interest_amount: this.caInterestAmount,
                total_deductible: this.totalDeductible,
                target_schedule_ids: this.form.value.target_schedule_ids
            };

            await firstValueFrom(this.cashAdvanceApi.create(payload));
            this.messageBox.add({ severity: 'success', summary: 'Success', detail: 'Cash advance created successfully.' });
            this.router.navigate(['/lms/cash-advance']);
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to create cash advance.' });
        } finally {
            this.loading = false;
        }
    }

    override onCancel() {
        this.router.navigate(['/lms/cash-advance']);
    }

    getScheduleLabel(schedule: IPaymentSchedule): string {
        return `Schedule #${schedule.schedule_number} - Due: ${new Date(schedule.due_date).toLocaleDateString()} - Adjusted: ${schedule.adjusted_amount_due.toFixed(2)}`;
    }
}
