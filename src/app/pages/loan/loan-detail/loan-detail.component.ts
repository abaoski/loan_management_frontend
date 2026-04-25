import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogService } from 'primeng/dynamicdialog';
import { EntryPageComponent } from '../../../layout/base/entry-page.component';
import { LoanApiService } from '../../../api/loan/loan.api.service';
import { ILoan } from '../../../interface/loan/loan';
import { firstValueFrom } from 'rxjs';

@Component({
    selector: 'app-loan-detail',
    standalone: true,
    imports: [CommonModule, ButtonModule, TagModule, ToastModule, ConfirmDialogModule],
    templateUrl: './loan-detail.component.html',
    styleUrl: './loan-detail.component.scss',
    providers: [MessageService, DialogService, ConfirmationService]
})
export class LoanDetailComponent extends EntryPageComponent implements OnInit {
    loan: ILoan | null = null;
    loading = false;

    constructor(
        private loanApi: LoanApiService,
        private confirmationService: ConfirmationService,
        router: Router,
        activeRoute: ActivatedRoute,
        messageService: MessageService,
        dialogService: DialogService
    ) {
        super(router, activeRoute, messageService, dialogService);
    }

    ngOnInit(): void {
        const id = this.activeRoute.snapshot.paramMap.get('id');
        if (id) this.loadLoan(id);
    }

    async loadLoan(id: string) {
        this.loading = true;
        try {
            this.loan = await firstValueFrom(this.loanApi.findOneById(id)) as ILoan;
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to load loan.' });
        } finally {
            this.loading = false;
        }
    }

    onViewSchedule() {
        this.router.navigate(['/lms/payment-schedule'], { queryParams: { loan_id: this.loan?.id } });
    }

    onViewCashAdvances() {
        this.router.navigate(['/lms/cash-advance'], { queryParams: { loan_id: this.loan?.id } });
    }

    onMarkDefaulted() {
        this.confirmationService.confirm({
            message: 'Are you sure you want to mark this loan as Defaulted?',
            icon: 'pi pi-exclamation-triangle',
            accept: async () => {
                try {
                    await firstValueFrom(this.loanApi.updateStatus(this.loan!.id, 'Defaulted'));
                    this.messageBox.add({ severity: 'success', summary: 'Success', detail: 'Loan marked as Defaulted.' });
                    this.loadLoan(this.loan!.id);
                } catch (err: any) {
                    this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to update loan status.' });
                }
            }
        });
    }

    onBack() {
        this.router.navigate(['../'], { relativeTo: this.activeRoute });
    }

    getStatusSeverity(status: string): 'success' | 'danger' | 'warn' | 'info' | 'secondary' | 'contrast' {
        if (status === 'Active') return 'success';
        if (status === 'Completed') return 'info';
        if (status === 'Defaulted') return 'danger';
        return 'secondary';
    }
}
