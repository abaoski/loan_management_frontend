import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
    selector: 'app-budget-adjust-dialog',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, InputNumberModule, InputTextModule, TextareaModule, ButtonModule],
    template: `
        <form [formGroup]="form" (ngSubmit)="onConfirm()">
            <div class="flex flex-col gap-4 p-2">
                <div class="field">
                    <label>New Budget Amount *</label>
                    <p-inputnumber formControlName="amount" [minFractionDigits]="2" [min]="0" class="w-full"></p-inputnumber>
                </div>
                <div class="field">
                    <label>Reason *</label>
                    <textarea pTextarea formControlName="reason" rows="3" class="w-full"></textarea>
                    <small class="text-red-500" *ngIf="form.get('reason')?.invalid && form.get('reason')?.touched">Reason is required.</small>
                </div>
                <div class="flex gap-2 justify-end">
                    <p-button type="submit" label="Confirm" icon="pi pi-check" [disabled]="form.invalid"></p-button>
                    <p-button type="button" label="Cancel" icon="pi pi-times" severity="secondary" (onClick)="onCancel()"></p-button>
                </div>
            </div>
        </form>
    `
})
export class BudgetAdjustDialogComponent {
    form: FormGroup;

    constructor(private ref: DynamicDialogRef, fb: FormBuilder) {
        this.form = fb.group({
            amount: [0, [Validators.required, Validators.min(0)]],
            reason: ['', Validators.required]
        });
    }

    onConfirm() {
        if (this.form.valid) {
            this.ref.close(this.form.getRawValue());
        }
    }

    onCancel() {
        this.ref.close();
    }
}
