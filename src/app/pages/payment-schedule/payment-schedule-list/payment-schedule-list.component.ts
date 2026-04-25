import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { EntryPageComponent } from '../../../layout/base/entry-page.component';
import { PaymentScheduleApiService } from '../../../api/payment-schedule/payment-schedule.api.service';
import { IPaymentSchedule } from '../../../interface/payment-schedule/payment-schedule';
import { firstValueFrom } from 'rxjs';
import { ExemptScheduleDialogComponent } from '../exempt-schedule-dialog/exempt-schedule-dialog.component';

@Component({
    selector: 'app-payment-schedule-list',
    standalone: true,
    imports: [CommonModule, TableModule, ButtonModule, ToastModule, TagModule, TooltipModule],
    templateUrl: './payment-schedule-list.component.html',
    styleUrl: './payment-schedule-list.component.scss',
    providers: [MessageService, DialogService]
})
export class PaymentScheduleListComponent extends EntryPageComponent implements OnInit {
    schedules: IPaymentSchedule[] = [];
    loading = false;
    loanId: string | null = null;
    declare ref: DynamicDialogRef | undefined;

    // Summary totals
    totalAmountDue = 0;
    totalCollected = 0;
    totalExempted = 0;
    totalOutstanding = 0;

    constructor(
        private scheduleApi: PaymentScheduleApiService,
        router: Router,
        activeRoute: ActivatedRoute,
        messageService: MessageService,
        dialogService: DialogService
    ) {
        super(router, activeRoute, messageService, dialogService);
    }

    ngOnInit(): void {
        this.loanId = this.activeRoute.snapshot.queryParamMap.get('loan_id') || this.activeRoute.snapshot.paramMap.get('loan_id');
        if (this.loanId) {
            this.loadSchedules(this.loanId);
        }
    }

    async loadSchedules(loanId: string) {
        this.loading = true;
        try {
            const raw = await firstValueFrom(this.scheduleApi.findByLoan(loanId)) as IPaymentSchedule[];
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            this.schedules = raw.map(s => ({
                ...s,
                adjusted_amount_due: s.amount_due - s.cash_advance_deducted,
                status: (s.status !== 'Paid' && s.status !== 'Exempted' && new Date(s.due_date) < today) ? 'Overdue' : s.status
            }));
            this.computeSummary();
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to load schedules.' });
        } finally {
            this.loading = false;
        }
    }

    computeSummary() {
        this.totalAmountDue = this.schedules.reduce((sum, s) => sum + s.amount_due, 0);
        this.totalCollected = this.schedules.filter(s => s.status === 'Paid').reduce((sum, s) => sum + s.adjusted_amount_due, 0);
        this.totalExempted = this.schedules.filter(s => s.status === 'Exempted').reduce((sum, s) => sum + s.amount_due, 0);
        this.totalOutstanding = this.schedules.filter(s => s.status !== 'Paid' && s.status !== 'Exempted').reduce((sum, s) => sum + s.adjusted_amount_due, 0);
    }

    onExempt(schedule: IPaymentSchedule) {
        this.ref = this.dialogService.open(ExemptScheduleDialogComponent, {
            header: `Exempt Schedule #${schedule.schedule_number}`,
            width: '400px'
        });
        this.ref.onClose.subscribe(async (reason: string | undefined) => {
            if (reason) {
                try {
                    await firstValueFrom(this.scheduleApi.exempt(schedule.id, reason));
                    this.messageBox.add({ severity: 'success', summary: 'Success', detail: 'Schedule exempted.' });
                    if (this.loanId) this.loadSchedules(this.loanId);
                } catch (err: any) {
                    this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to exempt schedule.' });
                }
            }
        });
    }

    onCollect(schedule: IPaymentSchedule) {
        this.router.navigate(['/lms/payment-collection'], { queryParams: { schedule_id: schedule.id, loan_id: this.loanId } });
    }

    isTerminal(status: string): boolean {
        return status === 'Paid' || status === 'Exempted';
    }

    getStatusSeverity(status: string): 'success' | 'danger' | 'warn' | 'info' | 'secondary' | 'contrast' {
        if (status === 'Paid') return 'success';
        if (status === 'Overdue') return 'danger';
        if (status === 'Exempted') return 'secondary';
        return 'info';
    }

    onBack() {
        this.router.navigate(['../'], { relativeTo: this.activeRoute });
    }
}
