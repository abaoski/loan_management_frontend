import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogService } from 'primeng/dynamicdialog';
import { EntryPageComponent } from '../../../layout/base/entry-page.component';
import { CashAdvanceApiService } from '../../../api/cash-advance/cash-advance.api.service';
import { LoanApiService } from '../../../api/loan/loan.api.service';
import { ContractApiService } from '../../../api/contract/contract.api.service';
import { ICashAdvance } from '../../../interface/cash-advance/cash-advance';
import { ILoan } from '../../../interface/loan/loan';
import { IContract } from '../../../interface/contract/contract';
import { firstValueFrom } from 'rxjs';
import { LmsRoles } from '../../../enums/lms-roles';
import { JwtHelperService } from '@auth0/angular-jwt';

interface CashAdvanceWithContract extends ICashAdvance {
    contract?: IContract;
    loan?: ILoan;
}

@Component({
    selector: 'app-cash-advance-list',
    standalone: true,
    imports: [CommonModule, TableModule, ButtonModule, ToastModule, TagModule, TooltipModule, ConfirmDialogModule],
    templateUrl: './cash-advance-list.component.html',
    styleUrl: './cash-advance-list.component.scss',
    providers: [MessageService, DialogService, ConfirmationService]
})
export class CashAdvanceListComponent extends EntryPageComponent implements OnInit {
    cashAdvances: CashAdvanceWithContract[] = [];
    loading = false;
    isMainLendor = false;
    currentUserId = '';

    constructor(
        private cashAdvanceApi: CashAdvanceApiService,
        private loanApi: LoanApiService,
        private contractApi: ContractApiService,
        private confirmationService: ConfirmationService,
        router: Router,
        activeRoute: ActivatedRoute,
        messageService: MessageService,
        dialogService: DialogService
    ) {
        super(router, activeRoute, messageService, dialogService);
        const token = localStorage.getItem('access_token') || '';
        const jwtHelper = new JwtHelperService();
        const payload = jwtHelper.decodeToken(token);
        this.isMainLendor = payload?.role === LmsRoles.MainLendor;
        this.currentUserId = payload?.sub || '';
    }

    ngOnInit(): void {
        this.loadCashAdvances();
    }

    async loadCashAdvances() {
        this.loading = true;
        try {
            const loanId = this.activeRoute.snapshot.queryParamMap.get('loan_id');
            
            let advances: ICashAdvance[];
            if (loanId) {
                advances = await firstValueFrom(this.cashAdvanceApi.findByLoan(loanId)) as ICashAdvance[];
            } else {
                advances = await firstValueFrom(this.cashAdvanceApi.findAll()) as ICashAdvance[];
            }
            
            // Load contract and loan data for each cash advance to determine approval mode and staff ownership
            const enriched = await Promise.all(
                advances.map(async (ca) => {
                    try {
                        const loan = await firstValueFrom(this.loanApi.findOneById(ca.loan_id)) as ILoan;
                        const contract = await firstValueFrom(this.contractApi.findOneById(loan.contract_id)) as IContract;
                        return { ...ca, contract, loan };
                    } catch {
                        return { ...ca, loan: undefined };
                    }
                })
            );

            // LendorStaff sees only their own borrowers' cash advances (filter by staff_id on loan)
            if (!this.isMainLendor) {
                this.cashAdvances = enriched.filter(ca => (ca as any).loan?.staff_id === this.currentUserId);
            } else {
                this.cashAdvances = enriched;
            }
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to load cash advances.' });
        } finally {
            this.loading = false;
        }
    }

    onCreateCashAdvance() {
        const loanId = this.activeRoute.snapshot.queryParamMap.get('loan_id');
        if (loanId) {
            this.router.navigate(['create'], { relativeTo: this.activeRoute, queryParams: { loanId } });
        } else {
            this.router.navigate(['create'], { relativeTo: this.activeRoute });
        }
    }

    async onApprove(cashAdvance: CashAdvanceWithContract) {
        try {
            await firstValueFrom(this.cashAdvanceApi.approve(cashAdvance.id));
            
            const message = cashAdvance.contract?.ca_approval_mode === 'Dual' && cashAdvance.approval_status === 'PendingApproval'
                ? 'Cash advance approved by staff. Awaiting MainLendor confirmation.'
                : 'Cash advance approved.';
            
            this.messageBox.add({ severity: 'success', summary: 'Success', detail: message });
            this.loadCashAdvances();
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to approve cash advance.' });
        }
    }

    onReject(cashAdvance: CashAdvanceWithContract) {
        this.confirmationService.confirm({
            message: 'Are you sure you want to reject this cash advance?',
            header: 'Confirm Rejection',
            icon: 'pi pi-exclamation-triangle',
            accept: async () => {
                try {
                    await firstValueFrom(this.cashAdvanceApi.reject(cashAdvance.id));
                    this.messageBox.add({ severity: 'success', summary: 'Success', detail: 'Cash advance rejected.' });
                    this.loadCashAdvances();
                } catch (err: any) {
                    this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to reject cash advance.' });
                }
            }
        });
    }

    getStatusSeverity(status: string): 'success' | 'danger' | 'warn' | 'info' | 'secondary' | 'contrast' {
        switch (status) {
            case 'FullyApproved':
            case 'Collected':
                return 'success';
            case 'PendingApproval':
                return 'warn';
            case 'StaffApproved':
                return 'info';
            case 'Rejected':
                return 'danger';
            case 'Deducted':
                return 'secondary';
            default:
                return 'secondary';
        }
    }

    isPendingMainLendorApproval(cashAdvance: CashAdvanceWithContract): boolean {
        return this.isMainLendor && cashAdvance.approval_status === 'StaffApproved';
    }

    canApprove(cashAdvance: CashAdvanceWithContract): boolean {
        // Staff-only mode: any user can approve if status is PendingApproval
        if (cashAdvance.contract?.ca_approval_mode === 'StaffOnly' && cashAdvance.approval_status === 'PendingApproval') {
            return true;
        }
        
        // Dual mode: staff approves first (PendingApproval), then MainLendor confirms (StaffApproved)
        if (cashAdvance.contract?.ca_approval_mode === 'Dual') {
            if (cashAdvance.approval_status === 'PendingApproval') {
                return !this.isMainLendor; // Staff can approve
            }
            if (cashAdvance.approval_status === 'StaffApproved' && this.isMainLendor) {
                return true; // MainLendor can confirm
            }
        }
        
        return false;
    }

    canReject(cashAdvance: CashAdvanceWithContract): boolean {
        return cashAdvance.approval_status === 'PendingApproval' || 
               (cashAdvance.approval_status === 'StaffApproved' && this.isMainLendor);
    }

    formatDate(dateString: string): string {
        return new Date(dateString).toLocaleDateString();
    }
}
