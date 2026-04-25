import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { ToastModule } from 'primeng/toast';
import { CardModule } from 'primeng/card';
import { FluidModule } from 'primeng/fluid';
import { TextareaModule } from 'primeng/textarea';
import { DialogService } from 'primeng/dynamicdialog';
import { EntryPageComponent } from '../../../layout/base/entry-page.component';
import { BorrowerApiService } from '../../../api/borrower/borrower.api.service';
import { StaffApiService } from '../../../api/staff/staff.api.service';
import { IStaff } from '../../../interface/staff/staff';
import { firstValueFrom } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';
import { LmsRoles } from '../../../enums/lms-roles';
import { JwtHelperService } from '@auth0/angular-jwt';

@Component({
    selector: 'app-borrower-form',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, CardModule, InputTextModule, SelectModule, ButtonModule, ToastModule, FluidModule, TextareaModule],
    templateUrl: './borrower-form.component.html',
    styleUrl: './borrower-form.component.scss',
    providers: [MessageService, DialogService]
})
export class BorrowerFormComponent extends EntryPageComponent implements OnInit {
    form!: FormGroup;
    loading = false;
    isEditMode = false;
    borrowerId: string | null = null;
    isMainLendor = false;
    staffOptions: { label: string; value: string }[] = [];
    private formJwtHelper = new JwtHelperService();

    govIdTypes = [
        { label: 'SSS', value: 'SSS' },
        { label: 'PhilHealth', value: 'PhilHealth' },
        { label: 'Pag-IBIG', value: 'Pag-IBIG' },
        { label: 'TIN', value: 'TIN' },
        { label: 'Passport', value: 'Passport' },
        { label: 'Driver\'s License', value: 'Drivers License' },
        { label: 'Voter\'s ID', value: 'Voters ID' },
        { label: 'National ID', value: 'National ID' }
    ];

    statusOptions = [
        { label: 'Active', value: 'Active' },
        { label: 'Blacklisted', value: 'Blacklisted' }
    ];

    constructor(
        private borrowerApi: BorrowerApiService,
        private staffApi: StaffApiService,
        private fb: FormBuilder,
        router: Router,
        activeRoute: ActivatedRoute,
        messageService: MessageService,
        dialogService: DialogService
    ) {
        super(router, activeRoute, messageService, dialogService);
        const token = localStorage.getItem('access_token') || '';
        const payload = this.formJwtHelper.decodeToken(token);
        this.isMainLendor = payload?.role === LmsRoles.MainLendor;
    }

    ngOnInit(): void {
        this.buildForm();
        if (this.isMainLendor) this.loadStaff();
        this.borrowerId = this.activeRoute.snapshot.paramMap.get('id');
        if (this.borrowerId) {
            this.isEditMode = true;
            this.loadBorrower(this.borrowerId);
        }
    }

    buildForm() {
        this.form = this.fb.group({
            full_name: ['', Validators.required],
            contact: ['', Validators.required],
            address: ['', Validators.required],
            gov_id_type: ['', Validators.required],
            gov_id_number: ['', Validators.required],
            assigned_staff_id: [null],
            status: ['Active', Validators.required]
        });
    }

    async loadStaff() {
        try {
            const staff = await firstValueFrom(this.staffApi.findAll()) as IStaff[];
            this.staffOptions = [{ label: '— Direct (No Staff) —', value: '' }, ...staff.filter(s => s.status === 'Active').map(s => ({ label: s.name, value: s.id }))];
        } catch { /* ignore */ }
    }

    async loadBorrower(id: string) {
        try {
            const b = await firstValueFrom(this.borrowerApi.findOneById(id)) as any;
            this.form.patchValue(b);
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to load borrower.' });
        }
    }

    override async onSubmit() {
        if (this.form.invalid) { this.form.markAllAsTouched(); return; }
        this.loading = true;
        const data = this.form.getRawValue();
        try {
            if (this.isEditMode && this.borrowerId) {
                await firstValueFrom(this.borrowerApi.update({ id: this.borrowerId, ...data }));
                this.messageBox.add({ severity: 'success', summary: 'Success', detail: 'Borrower updated.' });
            } else {
                data.id = uuidv4();
                await firstValueFrom(this.borrowerApi.create(data));
                this.messageBox.add({ severity: 'success', summary: 'Success', detail: 'Borrower registered.' });
            }
            setTimeout(() => this.router.navigate(['../'], { relativeTo: this.activeRoute }), 1000);
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to save borrower.' });
        } finally {
            this.loading = false;
        }
    }

    override onCancel() {
        this.router.navigate(['../'], { relativeTo: this.activeRoute });
    }
}
