import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { TagModule } from 'primeng/tag';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { FormsModule } from '@angular/forms';
import { DialogService } from 'primeng/dynamicdialog';
import { EntryPageComponent } from '../../../layout/base/entry-page.component';
import { AuditLogApiService } from '../../../api/audit-log/audit-log.api.service';
import { IAuditLog } from '../../../interface/audit-log/audit-log';
import { firstValueFrom } from 'rxjs';

@Component({
    selector: 'app-audit-log-list',
    standalone: true,
    imports: [
        CommonModule,
        TableModule,
        ButtonModule,
        ToastModule,
        TagModule,
        DropdownModule,
        CalendarModule,
        FormsModule
    ],
    templateUrl: './audit-log-list.component.html',
    styleUrl: './audit-log-list.component.scss',
    providers: [MessageService, DialogService]
})
export class AuditLogListComponent extends EntryPageComponent implements OnInit {
    auditLogs: IAuditLog[] = [];
    loading = false;
    totalRecords = 0;
    
    // Pagination
    first = 0;
    rows = 10;
    
    // Filters
    selectedStaff: string | null = null;
    dateRange: Date[] = [];
    selectedActionType: string | null = null;
    selectedContract: string | null = null;
    selectedBorrower: string | null = null;
    selectedLoan: string | null = null;
    
    // Filter options
    staffOptions: any[] = [];
    actionTypeOptions = [
        { label: 'All', value: null },
        { label: 'Create', value: 'Create' },
        { label: 'Update', value: 'Update' },
        { label: 'Delete', value: 'Delete' },
        { label: 'Approve', value: 'Approve' },
        { label: 'Reject', value: 'Reject' },
        { label: 'Finalize', value: 'Finalize' }
    ];
    
    expandedRows: any = {};

    constructor(
        private auditLogApi: AuditLogApiService,
        router: Router,
        activeRoute: ActivatedRoute,
        messageService: MessageService,
        dialogService: DialogService
    ) {
        super(router, activeRoute, messageService, dialogService);
    }

    ngOnInit(): void {
        this.loadAuditLogs();
    }

    async loadAuditLogs() {
        this.loading = true;
        try {
            const filters = this.buildFilters();
            const response: any = await firstValueFrom(
                this.auditLogApi.findAll(filters)
            );
            
            this.auditLogs = response.data || response;
            this.totalRecords = response.total || this.auditLogs.length;
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to load audit logs.' });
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
        
        if (this.selectedActionType) {
            filters.action_type = this.selectedActionType;
        }
        
        if (this.selectedContract) {
            filters.contract_id = this.selectedContract;
        }
        
        if (this.selectedBorrower) {
            filters.borrower_id = this.selectedBorrower;
        }
        
        if (this.selectedLoan) {
            filters.loan_id = this.selectedLoan;
        }
        
        return filters;
    }

    onFilterChange() {
        this.first = 0;
        this.loadAuditLogs();
    }

    onClearFilters() {
        this.selectedStaff = null;
        this.dateRange = [];
        this.selectedActionType = null;
        this.selectedContract = null;
        this.selectedBorrower = null;
        this.selectedLoan = null;
        this.first = 0;
        this.loadAuditLogs();
    }

    onPageChange(event: any) {
        this.first = event.first;
        this.rows = event.rows;
        this.loadAuditLogs();
    }

    getActionSeverity(action: string): 'success' | 'danger' | 'warn' | 'info' | 'secondary' {
        switch (action) {
            case 'Create':
                return 'success';
            case 'Delete':
                return 'danger';
            case 'Update':
                return 'info';
            case 'Approve':
            case 'Finalize':
                return 'success';
            case 'Reject':
                return 'danger';
            default:
                return 'secondary';
        }
    }

    formatDate(dateString: string): string {
        return new Date(dateString).toLocaleString();
    }
}
