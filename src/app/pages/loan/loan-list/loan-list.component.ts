import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { DialogService } from 'primeng/dynamicdialog';
import { EntryPageComponent } from '../../../layout/base/entry-page.component';
import { LoanApiService } from '../../../api/loan/loan.api.service';
import { ILoan } from '../../../interface/loan/loan';
import { firstValueFrom } from 'rxjs';
import { LmsRoles } from '../../../enums/lms-roles';
import { JwtHelperService } from '@auth0/angular-jwt';

@Component({
    selector: 'app-loan-list',
    standalone: true,
    imports: [CommonModule, TableModule, ButtonModule, ToastModule, TagModule, TooltipModule],
    templateUrl: './loan-list.component.html',
    styleUrl: './loan-list.component.scss',
    providers: [MessageService, DialogService]
})
export class LoanListComponent extends EntryPageComponent implements OnInit {
    loans: ILoan[] = [];
    loading = false;
    isMainLendor = false;

    constructor(
        private loanApi: LoanApiService,
        router: Router,
        activeRoute: ActivatedRoute,
        messageService: MessageService,
        dialogService: DialogService
    ) {
        super(router, activeRoute, messageService, dialogService);
        const token = localStorage.getItem('access_token') || '';
        const payload = new JwtHelperService().decodeToken(token);
        this.isMainLendor = payload?.role === LmsRoles.MainLendor;
    }

    ngOnInit(): void {
        this.loadLoans();
    }

    async loadLoans() {
        this.loading = true;
        try {
            this.loans = await firstValueFrom(this.loanApi.findAll()) as ILoan[];
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to load loans.' });
        } finally {
            this.loading = false;
        }
    }

    onCreateLoan() {
        this.router.navigate(['create'], { relativeTo: this.activeRoute });
    }

    onViewDetail(loan: ILoan) {
        this.router.navigate([loan.id], { relativeTo: this.activeRoute });
    }

    getStatusSeverity(status: string): 'success' | 'danger' | 'warn' | 'info' | 'secondary' | 'contrast' {
        if (status === 'Active') return 'success';
        if (status === 'Completed') return 'info';
        if (status === 'Defaulted') return 'danger';
        return 'secondary';
    }
}
