import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { CardModule } from 'primeng/card';
import { ToastModule } from 'primeng/toast';
import { TagModule } from 'primeng/tag';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { FormsModule } from '@angular/forms';
import { DialogService } from 'primeng/dynamicdialog';
import { BaseComponent } from '../../../layout/base/base.component';
import { MonitoringApiService } from '../../../api/monitoring/monitoring.api.service';
import { firstValueFrom } from 'rxjs';

interface StaffSummary {
    staff_id: string;
    staff_name: string;
    total_loans: number;
    active_loans: number;
    completed_loans: number;
    defaulted_loans: number;
    total_principal: number;
    total_collected: number;
    budget_allocated: number;
    budget_used: number;
    budget_remaining: number;
}

interface CapitalSummary {
    total_capital_deployed: number;
    total_collections: number;
    total_remittance: number;
    total_commission: number;
    outstanding_principal: number;
}

interface OverdueItem {
    loan_id: string;
    borrower_name: string;
    staff_name: string;
    schedule_number: number;
    due_date: string;
    amount_due: number;
    days_overdue: number;
}

interface RemittanceItem {
    staff_id: string;
    staff_name: string;
    period: string;
    remittance_due: number;
    status: string;
}

interface CashAdvanceItem {
    id: string;
    borrower_name: string;
    staff_name: string;
    advance_amount: number;
    approval_status: string;
    created_at: string;
}

interface ContractUsage {
    contract_id: string;
    contract_name: string;
    active_loans: number;
    total_principal: number;
}

interface BudgetLogItem {
    staff_name: string;
    action: string;
    old_amount: number;
    new_amount: number;
    reason: string;
    adjusted_at: string;
}

@Component({
    selector: 'app-monitoring-dashboard',
    standalone: true,
    imports: [
        CommonModule,
        TableModule,
        CardModule,
        ButtonModule,
        ToastModule,
        TagModule,
        DropdownModule,
        CalendarModule,
        FormsModule
    ],
    templateUrl: './monitoring-dashboard.component.html',
    styleUrl: './monitoring-dashboard.component.scss',
    providers: [MessageService, DialogService]
})
export class MonitoringDashboardComponent extends BaseComponent implements OnInit {
    loading = false;
    
    // Filter values
    selectedStaff: string | null = null;
    dateRange: Date[] = [];
    selectedLoanStatus: string | null = null;
    selectedContractType: string | null = null;
    
    // Dashboard data
    staffSummaries: StaffSummary[] = [];
    capitalSummary: CapitalSummary | null = null;
    overdueItems: OverdueItem[] = [];
    remittanceItems: RemittanceItem[] = [];
    cashAdvances: CashAdvanceItem[] = [];
    contractUsage: ContractUsage[] = [];
    budgetLogs: BudgetLogItem[] = [];
    
    // Filter options
    staffOptions: any[] = [];
    loanStatusOptions = [
        { label: 'All', value: null },
        { label: 'Active', value: 'Active' },
        { label: 'Completed', value: 'Completed' },
        { label: 'Defaulted', value: 'Defaulted' }
    ];

    constructor(
        private monitoringApi: MonitoringApiService,
        router: Router,
        activeRoute: ActivatedRoute,
        messageService: MessageService,
        dialogService: DialogService
    ) {
        super(router, activeRoute, messageService, dialogService);
    }

    ngOnInit(): void {
        this.loadDashboardData();
    }

    async loadDashboardData() {
        this.loading = true;
        try {
            // Load all dashboard data from API
            const filters = this.buildFilters();
            
            const [
                staffSummaries,
                capitalSummary,
                overdueItems,
                remittanceItems,
                cashAdvances,
                contractUsage,
                budgetLogs
            ] = await Promise.all([
                firstValueFrom(this.monitoringApi.getStaffSummary(filters)),
                firstValueFrom(this.monitoringApi.getCapitalSummary(filters)),
                firstValueFrom(this.monitoringApi.getOverdueTracker(filters)),
                firstValueFrom(this.monitoringApi.getRemittanceTracker(filters)),
                firstValueFrom(this.monitoringApi.getCashAdvanceTracker(filters)),
                firstValueFrom(this.monitoringApi.getContractUsage(filters)),
                firstValueFrom(this.monitoringApi.getBudgetLog(filters))
            ]);
            
            this.staffSummaries = staffSummaries as StaffSummary[];
            this.capitalSummary = capitalSummary as CapitalSummary;
            this.overdueItems = overdueItems as OverdueItem[];
            this.remittanceItems = remittanceItems as RemittanceItem[];
            this.cashAdvances = cashAdvances as CashAdvanceItem[];
            this.contractUsage = contractUsage as ContractUsage[];
            this.budgetLogs = budgetLogs as BudgetLogItem[];
            
            // Build staff options for filter
            this.staffOptions = [
                { label: 'All Staff', value: null },
                ...this.staffSummaries.map(s => ({ label: s.staff_name, value: s.staff_id }))
            ];
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to load dashboard data.' });
        } finally {
            this.loading = false;
        }
    }

    buildFilters(): any {
        const filters: any = {};
        
        if (this.selectedStaff) {
            filters.staff_id = this.selectedStaff;
        }
        
        if (this.dateRange && this.dateRange.length === 2) {
            filters.start_date = this.dateRange[0].toISOString().split('T')[0];
            filters.end_date = this.dateRange[1].toISOString().split('T')[0];
        }
        
        if (this.selectedLoanStatus) {
            filters.loan_status = this.selectedLoanStatus;
        }
        
        if (this.selectedContractType) {
            filters.contract_type = this.selectedContractType;
        }
        
        return filters;
    }

    onFilterChange() {
        this.loadDashboardData();
    }

    onClearFilters() {
        this.selectedStaff = null;
        this.dateRange = [];
        this.selectedLoanStatus = null;
        this.selectedContractType = null;
        this.loadDashboardData();
    }

    getStatusSeverity(status: string): 'success' | 'danger' | 'warn' | 'info' | 'secondary' {
        switch (status) {
            case 'Finalized':
            case 'FullyApproved':
                return 'success';
            case 'PendingApproval':
            case 'Draft':
                return 'warn';
            case 'StaffApproved':
                return 'info';
            case 'Rejected':
                return 'danger';
            default:
                return 'secondary';
        }
    }

    formatDate(dateString: string): string {
        return new Date(dateString).toLocaleDateString();
    }

    isPendingApproval(cashAdvance: CashAdvanceItem): boolean {
        return cashAdvance.approval_status === 'PendingApproval' || cashAdvance.approval_status === 'StaffApproved';
    }
}
