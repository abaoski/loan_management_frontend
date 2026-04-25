import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { IStaff } from '../../../interface/staff/staff';

@Component({
    selector: 'app-reassign-borrower-dialog',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, SelectModule, ButtonModule],
    template: `
        <form [formGroup]="form" (ngSubmit)="onConfirm()">
            <div class="flex flex-col gap-4 p-2">
                <div class="field">
                    <label>Assign to Staff</label>
                    <p-select formControlName="staff_id" [options]="staffOptions" optionLabel="label" optionValue="value" placeholder="Select staff or Direct"></p-select>
                </div>
                <div class="flex gap-2 justify-end">
                    <p-button type="submit" label="Confirm" icon="pi pi-check"></p-button>
                    <p-button type="button" label="Cancel" icon="pi pi-times" severity="secondary" (onClick)="onCancel()"></p-button>
                </div>
            </div>
        </form>
    `
})
export class ReassignBorrowerDialogComponent implements OnInit {
    form: FormGroup;
    staffOptions: { label: string; value: string | null }[] = [];

    constructor(
        private ref: DynamicDialogRef,
        private config: DynamicDialogConfig,
        fb: FormBuilder
    ) {
        this.form = fb.group({ staff_id: [null] });
    }

    ngOnInit(): void {
        const staffList: IStaff[] = this.config.data?.staffList || [];
        this.staffOptions = [
            { label: '— Direct (No Staff) —', value: null },
            ...staffList.map(s => ({ label: s.name, value: s.id }))
        ];
    }

    onConfirm() {
        this.ref.close({ staff_id: this.form.getRawValue().staff_id });
    }

    onCancel() {
        this.ref.close();
    }
}
