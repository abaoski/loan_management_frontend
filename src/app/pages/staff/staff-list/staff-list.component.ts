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
import { StaffApiService } from '../../../api/staff/staff.api.service';
import { IStaff } from '../../../interface/staff/staff';
import { firstValueFrom } from 'rxjs';
import { BudgetAdjustDialogComponent } from '../budget-adjust-dialog/budget-adjust-dialog.component';

@Component({
    selector: 'app-staff-list',
    standalone: true,
    imports: [CommonModule, TableModule, ButtonModule, ToastModule, TagModule, TooltipModule],
    templateUrl: './staff-list.component.html',
    styleUrl: './staff-list.component.scss',
    providers: [MessageService, DialogService]
})
export class StaffListComponent extends EntryPageComponent implements OnInit {
    staffList: IStaff[] = [];
    loading = false;
    declare ref: DynamicDialogRef | undefined;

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
        this.loadStaff();
    }

    async loadStaff() {
        this.loading = true;
        try {
            this.staffList = await firstValueFrom(this.staffApi.findAll()) as IStaff[];
            this.staffList = this.staffList.map(s => ({
                ...s,
                budget_remaining: s.budget_allocated - s.budget_used
            }));
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to load staff.' });
        } finally {
            this.loading = false;
        }
    }

    onCreateStaff() {
        this.router.navigate(['create'], { relativeTo: this.activeRoute });
    }

    onViewDetail(staff: IStaff) {
        this.router.navigate([staff.id], { relativeTo: this.activeRoute });
    }

    onEditStaff(staff: IStaff) {
        this.router.navigate([staff.id, 'edit'], { relativeTo: this.activeRoute });
    }

    onAdjustBudget(staff: IStaff) {
        this.ref = this.dialogService.open(BudgetAdjustDialogComponent, {
            header: `Adjust Budget — ${staff.name}`,
            width: '400px',
            data: { staff }
        });
        this.ref.onClose.subscribe(async (result: { amount: number; reason: string } | undefined) => {
            if (result) {
                try {
                    await firstValueFrom(this.staffApi.adjustBudget(staff.id, result));
                    this.messageBox.add({ severity: 'success', summary: 'Success', detail: 'Budget adjusted.' });
                    this.loadStaff();
                } catch (err: any) {
                    this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to adjust budget.' });
                }
            }
        });
    }

    async onSuspend(staff: IStaff) {
        try {
            await firstValueFrom(this.staffApi.update({ id: staff.id, status: 'Suspended' }));
            this.messageBox.add({ severity: 'success', summary: 'Success', detail: `${staff.name} suspended.` });
            this.loadStaff();
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to suspend staff.' });
        }
    }

    async onReactivate(staff: IStaff) {
        try {
            await firstValueFrom(this.staffApi.update({ id: staff.id, status: 'Active' }));
            this.messageBox.add({ severity: 'success', summary: 'Success', detail: `${staff.name} reactivated.` });
            this.loadStaff();
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to reactivate staff.' });
        }
    }

    getStatusSeverity(status: string): 'success' | 'danger' | 'warn' | 'info' | 'secondary' | 'contrast' {
        return status === 'Active' ? 'success' : 'danger';
    }
}
