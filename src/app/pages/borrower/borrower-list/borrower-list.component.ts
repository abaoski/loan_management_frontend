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
import { BorrowerApiService } from '../../../api/borrower/borrower.api.service';
import { StaffApiService } from '../../../api/staff/staff.api.service';
import { IBorrower } from '../../../interface/borrower/borrower';
import { IStaff } from '../../../interface/staff/staff';
import { firstValueFrom } from 'rxjs';
import { LmsRoles } from '../../../enums/lms-roles';
import { JwtHelperService } from '@auth0/angular-jwt';
import { ReassignBorrowerDialogComponent } from '../reassign-borrower-dialog/reassign-borrower-dialog.component';

@Component({
    selector: 'app-borrower-list',
    standalone: true,
    imports: [CommonModule, TableModule, ButtonModule, ToastModule, TagModule, TooltipModule],
    templateUrl: './borrower-list.component.html',
    styleUrl: './borrower-list.component.scss',
    providers: [MessageService, DialogService]
})
export class BorrowerListComponent extends EntryPageComponent implements OnInit {
    borrowers: IBorrower[] = [];
    loading = false;
    isMainLendor = false;
    declare ref: DynamicDialogRef | undefined;

    constructor(
        private borrowerApi: BorrowerApiService,
        private staffApi: StaffApiService,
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
    }

    ngOnInit(): void {
        this.loadBorrowers();
    }

    async loadBorrowers() {
        this.loading = true;
        try {
            this.borrowers = await firstValueFrom(this.borrowerApi.findAll()) as IBorrower[];
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to load borrowers.' });
        } finally {
            this.loading = false;
        }
    }

    onCreateBorrower() {
        this.router.navigate(['create'], { relativeTo: this.activeRoute });
    }

    onViewDetail(borrower: IBorrower) {
        this.router.navigate([borrower.id], { relativeTo: this.activeRoute });
    }

    onEditBorrower(borrower: IBorrower) {
        this.router.navigate([borrower.id, 'edit'], { relativeTo: this.activeRoute });
    }

    async onBlacklist(borrower: IBorrower) {
        try {
            await firstValueFrom(this.borrowerApi.blacklist(borrower.id));
            this.messageBox.add({ severity: 'success', summary: 'Success', detail: `${borrower.full_name} blacklisted.` });
            this.loadBorrowers();
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to blacklist borrower.' });
        }
    }

    async onReassign(borrower: IBorrower) {
        const staffList = await firstValueFrom(this.staffApi.findAll()) as IStaff[];
        this.ref = this.dialogService.open(ReassignBorrowerDialogComponent, {
            header: `Reassign — ${borrower.full_name}`,
            width: '400px',
            data: { staffList }
        });
        this.ref.onClose.subscribe(async (result: { staff_id: string | null } | undefined) => {
            if (result !== undefined) {
                try {
                    await firstValueFrom(this.borrowerApi.reassign(borrower.id, result));
                    this.messageBox.add({ severity: 'success', summary: 'Success', detail: 'Borrower reassigned.' });
                    this.loadBorrowers();
                } catch (err: any) {
                    this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to reassign borrower.' });
                }
            }
        });
    }

    getStatusSeverity(status: string): 'success' | 'danger' | 'warn' | 'info' | 'secondary' | 'contrast' {
        return status === 'Active' ? 'success' : 'danger';
    }
}
