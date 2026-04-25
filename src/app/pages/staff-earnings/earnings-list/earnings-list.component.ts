import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { DialogService } from 'primeng/dynamicdialog';
import { EntryPageComponent } from '../../../layout/base/entry-page.component';
import { StaffEarningsApiService } from '../../../api/staff-earnings/staff-earnings.api.service';
import { IEarningsPeriod } from '../../../interface/staff-earnings/earnings-period';
import { firstValueFrom } from 'rxjs';
import { LmsRoles } from '../../../enums/lms-roles';
import { JwtHelperService } from '@auth0/angular-jwt';

@Component({
    selector: 'app-earnings-list',
    standalone: true,
    imports: [CommonModule, TableModule, ButtonModule, ToastModule, TagModule, TooltipModule],
    templateUrl: './earnings-list.component.html',
    styleUrl: './earnings-list.component.scss',
    providers: [MessageService, DialogService, ConfirmationService]
})
export class EarningsListComponent extends EntryPageComponent implements OnInit {
    earnings: IEarningsPeriod[] = [];
    loading = false;
    isMainLendor = false;
    currentUserId = '';

    constructor(
        private earningsApi: StaffEarningsApiService,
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
        this.loadEarnings();
    }

    async loadEarnings() {
        this.loading = true;
        try {
            const allEarnings = await firstValueFrom(this.earningsApi.findAll()) as IEarningsPeriod[];
            
            // LendorStaff sees only their own earnings
            if (!this.isMainLendor) {
                this.earnings = allEarnings.filter(e => e.staff_id === this.currentUserId);
            } else {
                this.earnings = allEarnings;
            }
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to load earnings.' });
        } finally {
            this.loading = false;
        }
    }

    onCreateEarningsPeriod() {
        this.router.navigate(['create'], { relativeTo: this.activeRoute });
    }

    onViewDetails(earning: IEarningsPeriod) {
        this.router.navigate([earning.id], { relativeTo: this.activeRoute });
    }

    getStatusSeverity(status: string): 'success' | 'info' | 'secondary' {
        return status === 'Finalized' ? 'success' : 'info';
    }

    formatDate(dateString: string): string {
        return new Date(dateString).toLocaleDateString();
    }
}
