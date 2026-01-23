import { Component, OnInit } from '@angular/core';
import { TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { Tooltip } from 'primeng/tooltip';

interface Column {
    field: string;
    header: string;
    customExportHeader?: string;
    class?: string;
}

interface ExportColumn {
    title: string;
    dataKey: string;
}

@Component({
    selector: 'app-business-application-list',
    templateUrl: './business-application-list.component.html',
    styleUrls: ['./business-application-list.component.scss'],
    standalone: true,
    imports: [TableModule, CommonModule, ButtonModule, Tooltip]
})
export class BusinessApplicationListComponent implements OnInit {
    title: string = 'Business - List';

    business_application!: any[];

    selectedProducts!: any[];

    cols!: Column[];

    exportColumns!: ExportColumn[];

    tooltipOptions = {
        showDelay: 150,
        autoHide: false,
        tooltipEvent: 'hover',
        tooltipPosition: 'left'
    };

    ngOnInit() {
        this.cols = [
            { field: 'transaction_no', header: 'Transaction No', class: 'text-xs th-bg min-w-[200px]' },
            { field: 'user_name', header: 'User Name', class: 'text-xs th-bg min-w-[200px]' },
            { field: 'application_type', header: 'Application Type', class: 'text-xs th-bg min-w-[200px]' },
            { field: 'payment_type', header: 'Payment Type', class: 'text-xs th-bg min-w-[200px]' },
            { field: 'tax_year', header: 'Tax Year', class: 'text-xs th-bg min-w-[200px]' },
            { field: 'business_name', header: 'Business Name', class: 'text-xs th-bg min-w-[200px]' },
            { field: 'business_started_date', header: 'Started Date', class: 'text-xs th-bg min-w-[200px]' },
            { field: 'business_permit_no', header: 'Permit No', class: 'text-xs th-bg min-w-[200px]' },
            { field: 'remarks', header: 'Remarks', class: 'text-xs th-bg min-w-[200px]' }
        ];

        this.exportColumns = this.cols
            .filter((col) => col.field !== 'action') // exclude action from export
            .map((col) => ({ title: col.header, dataKey: col.field }));

        this.business_application = [
            {
                id: '1',
                transaction_no: 'TXN-001',
                user_id: 'U001',
                user_name: 'John Doe',
                application_type: 'New',
                payment_type: 'Cash',
                tax_year: '2024',
                organization_type: 'Sole Proprietorship',
                business_name: 'Doe Electronics',
                trade_name: 'JD Gadgets',
                business_started_date: '2020-01-15',
                business_permit_no: 'BP-12345',
                business_permit_issued_date: '2024-01-01',
                bir_permit_no: 'BIR-67890',
                bir_issued_date: '2024-01-05',
                tin_no: '123-456-789',
                dtiseccda_registration_date: '2020-01-10',
                dtiseccda_registration_no: 'DTI-001',
                ctc_no: 'CTC-10001',
                ctc_issued_date: '2024-01-02',
                plate_no: 'ABC-1234',
                signage_name: 'Doe Electronics Sign',
                business_longitude: '120.9842',
                business_latitude: '14.5995',
                business_actual_address: '123 Main St, Manila',
                remarks: 'First-time registrant'
            },
            {
                id: '2',
                transaction_no: 'TXN-002',
                user_id: 'U002',
                user_name: 'Jane Smith',
                application_type: 'Renewal',
                payment_type: 'Online',
                tax_year: '2024',
                organization_type: 'Corporation',
                business_name: 'Smith & Co.',
                trade_name: 'SmithCorp',
                business_started_date: '2015-06-01',
                business_permit_no: 'BP-54321',
                business_permit_issued_date: '2024-02-01',
                bir_permit_no: 'BIR-09876',
                bir_issued_date: '2024-02-03',
                tin_no: '987-654-321',
                dtiseccda_registration_date: '2015-06-10',
                dtiseccda_registration_no: 'SEC-002',
                ctc_no: 'CTC-10002',
                ctc_issued_date: '2024-02-02',
                plate_no: 'XYZ-5678',
                signage_name: 'SmithCorp Sign',
                business_longitude: '121.0437',
                business_latitude: '14.6760',
                business_actual_address: '456 Business Rd, Quezon City',
                remarks: 'Renewed permit'
            }
        ];
    }

    onView(row: any) {
        console.log('Viewing:', row);
    }

    onViewDetails(rowData: any): void {
        // TODO: Handle View Details action
    }

    onViewAssessment(rowData: any): void {
        // TODO: Handle View Business Assessment action
    }

    onViewAttachments(rowData: any): void {
        // TODO: Handle View Attached Files action
    }

    onViewFindings(rowData: any): void {
        // TODO: Handle View Business Findings action
    }

    onViewNotice(rowData: any): void {
        // TODO: Handle View Notice to Comply action
    }

    onViewRemarks(rowData: any): void {
        // TODO: Handle View Remarks action
    }
}
