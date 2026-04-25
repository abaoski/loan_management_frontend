import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { DialogService } from 'primeng/dynamicdialog';
import { EntryPageComponent } from '../../../layout/base/entry-page.component';
import { StaffApiService } from '../../../api/staff/staff.api.service';
import { IStaff } from '../../../interface/staff/staff';
import { IBudgetLog } from '../../../interface/staff/budget-log';
import { firstValueFrom } from 'rxjs';

@Component({
    selector: 'app-staff-detail',
    standalone: true,
    imports: [CommonModule, TableModule, ButtonModule, TagModule, ToastModule],
    templateUrl: './staff-detail.component.html',
    styleUrl: './staff-detail.component.scss',
    providers: [MessageService, DialogService]
})
export class StaffDetailComponent extends EntryPageComponent implements OnInit {
    staff: IStaff | null = null;
    budgetLog: IBudgetLog[] = [];
    loading = false;

    constructor(
        private staffApi: StaffApiService,
        router: Router,
        activeRoute: ActivatedRoute,
        messageService: MessageService,
        dialogService: DialogService
    ) {
        super(router, activeRoute, messageService, dialogService);
    }

    ngOnInit(): void {
        const id = this.activeRoute.snapshot.paramMap.get('id');
        if (id) {
            this.loadStaff(id);
            this.loadBudgetLog(id);
        }
    }

    async loadStaff(id: string) {
        this.loading = true;
        try {
            const s = await firstValueFrom(this.staffApi.findOneById(id)) as IStaff;
            this.staff = { ...s, budget_remaining: s.budget_allocated - s.budget_used };
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to load staff.' });
        } finally {
            this.loading = false;
        }
    }

    async loadBudgetLog(id: string) {
        try {
            this.budgetLog = await firstValueFrom(this.staffApi.getBudgetLog(id)) as IBudgetLog[];
        } catch { /* ignore */ }
    }

    onBack() {
        this.router.navigate(['../'], { relativeTo: this.activeRoute });
    }

    getStatusSeverity(status: string): 'success' | 'danger' | 'warn' | 'info' | 'secondary' | 'contrast' {
        return status === 'Active' ? 'success' : 'danger';
    }
}
