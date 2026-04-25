import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { DropdownModule } from 'primeng/dropdown';
import { InputNumberModule } from 'primeng/inputnumber';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { TagModule } from 'primeng/tag';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogService } from 'primeng/dynamicdialog';
import { EntryPageComponent } from '../../../layout/base/entry-page.component';
import { StaffEarningsApiService } from '../../../api/staff-earnings/staff-earnings.api.service';
import { StaffApiService } from '../../../api/staff/staff.api.service';
import { IStaff } from '../../../interface/staff/staff';
import { IEarningsPeriod } from '../../../interface/staff-earnings/earnings-period';
import { firstValueFrom } from 'rxjs';
import { LmsRoles } from '../../../enums/lms-roles';
import { JwtHelperService } from '@auth0/angular-jwt';

interface CollectionDetail {
    collection_id: string;
    loan_id: string;
    borrower_name: string;
    collection_date: string;
    amount_collected: number;
    commission_amount: number;
    remittance_amount: number;
    ca_commission_amount?: number;
}

@Component({
    selector: 'app-earnings-period-form',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        ButtonModule,
        CalendarModule,
        DropdownModule,
        InputNumberModule,
        TableModule,
        ToastModule,
        TagModule,
        ConfirmDialogModule
    ],
    templateUrl: './earnings-period-form.component.html',
    styleUrl: './earnings-period-form.component.scss',
    providers: [MessageService, DialogService, ConfirmationService]
})
export class EarningsPeriodFormComponent extends EntryPageComponent implements OnInit {
    form!: FormGroup;
    loading = false;
    isMainLendor = false;
    currentUserId = '';
    isViewMode = false;
    earningsPeriod: IEarningsPeriod | null = null;
    
    staffList: IStaff[] = [];
    collections: CollectionDetail[] = [];
    
    grossAmount = 0;
    netAmount = 0;
    totalRemittance = 0;

    constructor(
        private fb: FormBuilder,
        private earningsApi: StaffEarningsApiService,
        private staffApi: StaffApiService,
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
        this.initForm();
        this.loadStaff();
        this.checkViewMode();
        this.setupFormListeners();
    }

    initForm() {
        this.form = this.fb.group({
            staff_id: [this.isMainLendor ? null : this.currentUserId, [Validators.required]],
            period_start: [null, [Validators.required]],
            period_end: [null, [Validators.required]],
            deductions: [0, [Validators.min(0)]]
        });

        if (!this.isMainLendor) {
            this.form.get('staff_id')?.disable();
        }
    }

    async loadStaff() {
        if (!this.isMainLendor) return;
        
        try {
            this.staffList = await firstValueFrom(this.staffApi.findAll()) as IStaff[];
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to load staff.' });
        }
    }

    async checkViewMode() {
        const id = this.activeRoute.snapshot.paramMap.get('id');
        if (id) {
            this.isViewMode = true;
            await this.loadEarningsPeriod(id);
        }
    }

    async loadEarningsPeriod(id: string) {
        this.loading = true;
        try {
            this.earningsPeriod = await firstValueFrom(this.earningsApi.findOneById(id)) as IEarningsPeriod;
            
            this.form.patchValue({
                staff_id: this.earningsPeriod.staff_id,
                period_start: new Date(this.earningsPeriod.period_start),
                period_end: new Date(this.earningsPeriod.period_end),
                deductions: this.earningsPeriod.deductions
            });

            // Load collections for this period
            await this.loadCollections();
            
            // If finalized, disable form
            if (this.earningsPeriod.status === 'Finalized') {
                this.form.disable();
            }
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to load earnings period.' });
        } finally {
            this.loading = false;
        }
    }

    setupFormListeners() {
        this.form.get('staff_id')?.valueChanges.subscribe(() => {
            if (this.form.get('period_start')?.value && this.form.get('period_end')?.value) {
                this.loadCollections();
            }
        });

        this.form.get('period_start')?.valueChanges.subscribe(() => {
            if (this.form.get('staff_id')?.value && this.form.get('period_end')?.value) {
                this.loadCollections();
            }
        });

        this.form.get('period_end')?.valueChanges.subscribe(() => {
            if (this.form.get('staff_id')?.value && this.form.get('period_start')?.value) {
                this.loadCollections();
            }
        });

        this.form.get('deductions')?.valueChanges.subscribe(() => {
            this.computeNetAmount();
        });
    }

    async loadCollections() {
        const staffId = this.form.get('staff_id')?.value;
        const periodStart = this.form.get('period_start')?.value;
        const periodEnd = this.form.get('period_end')?.value;

        if (!staffId || !periodStart || !periodEnd) return;

        try {
            const startDate = new Date(periodStart).toISOString().split('T')[0];
            const endDate = new Date(periodEnd).toISOString().split('T')[0];
            
            this.collections = await firstValueFrom(
                this.earningsApi.getCollectionsByPeriod(staffId, startDate, endDate)
            ) as CollectionDetail[];
            
            this.computeGrossAmount();
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to load collections.' });
        }
    }

    computeGrossAmount() {
        // Gross = sum of commission_amount + ca_commission_amount from all collections
        this.grossAmount = this.collections.reduce((sum, c) => {
            return sum + c.commission_amount + (c.ca_commission_amount || 0);
        }, 0);
        
        this.totalRemittance = this.collections.reduce((sum, c) => sum + c.remittance_amount, 0);
        
        this.computeNetAmount();
    }

    computeNetAmount() {
        const deductions = this.form.get('deductions')?.value || 0;
        this.netAmount = this.grossAmount - deductions;
    }

    override async onSubmit() {
        if (this.form.invalid) {
            this.messageBox.add({ severity: 'warn', summary: 'Validation Error', detail: 'Please fill all required fields.' });
            return;
        }

        if (this.collections.length === 0) {
            this.messageBox.add({ severity: 'warn', summary: 'Validation Error', detail: 'No collections found for the selected period.' });
            return;
        }

        this.loading = true;
        try {
            const payload = {
                staff_id: this.form.get('staff_id')?.value,
                period_start: new Date(this.form.get('period_start')?.value).toISOString().split('T')[0],
                period_end: new Date(this.form.get('period_end')?.value).toISOString().split('T')[0],
                gross_amount: this.grossAmount,
                deductions: this.form.get('deductions')?.value || 0,
                net_amount: this.netAmount,
                remittance_due: this.totalRemittance,
                status: 'Draft'
            };

            if (this.earningsPeriod) {
                await firstValueFrom(this.earningsApi.update({ id: this.earningsPeriod.id, ...payload }));
                this.messageBox.add({ severity: 'success', summary: 'Success', detail: 'Earnings period updated successfully.' });
            } else {
                await firstValueFrom(this.earningsApi.create(payload));
                this.messageBox.add({ severity: 'success', summary: 'Success', detail: 'Earnings period created successfully.' });
            }
            
            this.router.navigate(['/lms/earnings']);
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to save earnings period.' });
        } finally {
            this.loading = false;
        }
    }

    onFinalize() {
        this.confirmationService.confirm({
            message: 'Are you sure you want to finalize this earnings period? This action cannot be undone.',
            header: 'Confirm Finalization',
            icon: 'pi pi-exclamation-triangle',
            accept: async () => {
                if (!this.earningsPeriod) return;
                
                try {
                    await firstValueFrom(this.earningsApi.finalize(this.earningsPeriod.id));
                    this.messageBox.add({ severity: 'success', summary: 'Success', detail: 'Earnings period finalized.' });
                    this.router.navigate(['/lms/earnings']);
                } catch (err: any) {
                    this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to finalize earnings period.' });
                }
            }
        });
    }

    override onCancel() {
        this.router.navigate(['/lms/earnings']);
    }

    formatDate(dateString: string): string {
        return new Date(dateString).toLocaleDateString();
    }

    get isFinalized(): boolean {
        return this.earningsPeriod?.status === 'Finalized';
    }
}
