import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputNumberModule } from 'primeng/inputnumber';
import { CalendarModule } from 'primeng/calendar';
import { ToastModule } from 'primeng/toast';
import { CardModule } from 'primeng/card';
import { FluidModule } from 'primeng/fluid';
import { MessageModule } from 'primeng/message';
import { DialogService } from 'primeng/dynamicdialog';
import { EntryPageComponent } from '../../../layout/base/entry-page.component';
import { PaymentCollectionApiService } from '../../../api/payment-collection/payment-collection.api.service';
import { PaymentScheduleApiService } from '../../../api/payment-schedule/payment-schedule.api.service';
import { LoanApiService } from '../../../api/loan/loan.api.service';
import { IPaymentSchedule } from '../../../interface/payment-schedule/payment-schedule';
import { ILoan } from '../../../interface/loan/loan';
import { firstValueFrom } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';
import { JwtHelperService } from '@auth0/angular-jwt';
import { LmsRoles } from '../../../enums/lms-roles';

@Component({
    selector: 'app-collection-form',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        CardModule,
        InputNumberModule,
        CalendarModule,
        ButtonModule,
        ToastModule,
        FluidModule,
        MessageModule
    ],
    templateUrl: './collection-form.component.html',
    styleUrl: './collection-form.component.scss',
    providers: [MessageService, DialogService]
})
export class CollectionFormComponent extends EntryPageComponent implements OnInit {
    form!: FormGroup;
    loading = false;
    scheduleId: string | null = null;
    schedule: IPaymentSchedule | null = null;
    loan: ILoan | null = null;

    // Computed fields
    principalPortion = 0;
    interestCollected = 0;
    remittanceAmount = 0;
    commissionAmount = 0;
    difference = 0;
    showDifference = false;

    // Role check
    isLendorStaff = false;
    currentStaffId = '';

    constructor(
        private collectionApi: PaymentCollectionApiService,
        private scheduleApi: PaymentScheduleApiService,
        private loanApi: LoanApiService,
        private fb: FormBuilder,
        router: Router,
        activeRoute: ActivatedRoute,
        messageService: MessageService,
        dialogService: DialogService
    ) {
        super(router, activeRoute, messageService, dialogService);
        
        const token = localStorage.getItem('access_token') || '';
        const payload = new JwtHelperService().decodeToken(token);
        this.isLendorStaff = payload?.role === LmsRoles.LendorStaff;
        this.currentStaffId = payload?.sub || '';
    }

    ngOnInit(): void {
        this.initForm();
        this.scheduleId = this.activeRoute.snapshot.queryParamMap.get('schedule_id');
        
        if (this.scheduleId) {
            this.loadSchedule(this.scheduleId);
        }

        // Real-time computation on amount changes
        this.form.get('amount_collected')?.valueChanges.subscribe(() => this.computeInterestSplit());
        this.form.get('penalty')?.valueChanges.subscribe(() => this.computeInterestSplit());
    }

    initForm() {
        this.form = this.fb.group({
            amount_collected: [0, [Validators.required, Validators.min(0)]],
            collection_date: [new Date(), Validators.required],
            penalty: [0, [Validators.min(0)]]
        });
    }

    async loadSchedule(id: string) {
        try {
            this.schedule = await firstValueFrom(this.scheduleApi.findOneById(id)) as IPaymentSchedule;
            
            if (this.schedule) {
                // Load loan to get contract rates
                await this.loadLoan(this.schedule.loan_id);
                
                // Pre-fill amount_collected with adjusted_amount_due
                this.form.patchValue({
                    amount_collected: this.schedule.adjusted_amount_due
                });
                
                this.computeInterestSplit();
            }
        } catch (err: any) {
            this.messageBox.add({
                severity: 'error',
                summary: 'Error',
                detail: err?.error?.message || 'Failed to load schedule.'
            });
        }
    }

    async loadLoan(loanId: string) {
        try {
            this.loan = await firstValueFrom(this.loanApi.findOneById(loanId)) as ILoan;
            
            // Enforce LendorStaff can only collect on their own borrowers' loans
            if (this.isLendorStaff && this.loan.staff_id !== this.currentStaffId) {
                this.messageBox.add({
                    severity: 'error',
                    summary: 'Access Denied',
                    detail: 'You can only collect payments on your own borrowers\' loans.'
                });
                setTimeout(() => this.onCancel(), 2000);
            }
        } catch (err: any) {
            this.messageBox.add({
                severity: 'error',
                summary: 'Error',
                detail: err?.error?.message || 'Failed to load loan.'
            });
        }
    }

    computeInterestSplit() {
        if (!this.loan || !this.schedule) return;

        const amountCollected = this.form.get('amount_collected')?.value || 0;
        const penalty = this.form.get('penalty')?.value || 0;

        // Calculate principal portion (amount collected minus penalty)
        this.principalPortion = Math.max(0, amountCollected - penalty);

        // Calculate remittance and commission amounts from principal portion
        // remittance_amount = principal_portion × remittance_rate
        // commission_amount = principal_portion × commission_rate
        this.remittanceAmount = this.principalPortion * (this.loan.remittance_rate / 100);
        this.commissionAmount = this.principalPortion * (this.loan.commission_rate / 100);

        // Interest collected is the sum of remittance and commission
        this.interestCollected = this.remittanceAmount + this.commissionAmount;

        // Calculate difference (over/underpayment)
        this.difference = amountCollected - this.schedule.adjusted_amount_due;
        this.showDifference = Math.abs(this.difference) > 0.01; // Show if difference > 1 cent
    }

    override async onSubmit() {
        if (this.form.invalid || !this.schedule || !this.loan) {
            this.form.markAllAsTouched();
            return;
        }

        this.loading = true;
        const formData = this.form.value;

        const payload = {
            id: uuidv4(),
            schedule_id: this.scheduleId,
            loan_id: this.schedule.loan_id,
            amount_collected: formData.amount_collected,
            principal_portion: this.principalPortion,
            interest_collected: this.interestCollected,
            remittance_amount: this.remittanceAmount,
            commission_amount: this.commissionAmount,
            penalty_applied: formData.penalty || 0,
            collected_by: this.currentStaffId,
            collected_at: formData.collection_date
        };

        try {
            await firstValueFrom(this.collectionApi.create(payload));
            this.messageBox.add({
                severity: 'success',
                summary: 'Success',
                detail: 'Payment collected successfully.'
            });
            
            // Navigate back to payment schedule list
            setTimeout(() => {
                this.router.navigate(['/lms/loan', this.schedule?.loan_id, 'schedule']);
            }, 1000);
        } catch (err: any) {
            this.messageBox.add({
                severity: 'error',
                summary: 'Error',
                detail: err?.error?.message || 'Failed to record collection.'
            });
        } finally {
            this.loading = false;
        }
    }

    override onCancel() {
        if (this.schedule) {
            this.router.navigate(['/lms/loan', this.schedule.loan_id, 'schedule']);
        } else {
            this.router.navigate(['../'], { relativeTo: this.activeRoute });
        }
    }
}
