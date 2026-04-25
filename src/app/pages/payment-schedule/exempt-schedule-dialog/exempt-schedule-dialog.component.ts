import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TextareaModule } from 'primeng/textarea';
import { DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
    selector: 'app-exempt-schedule-dialog',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, TextareaModule, ButtonModule],
    template: `
        <form [formGroup]="form" (ngSubmit)="onConfirm()">
            <div class="flex flex-col gap-4 p-2">
                <div class="field">
                    <label>Reason for Exemption *</label>
                    <textarea pTextarea formControlName="reason" rows="3" class="w-full" placeholder="Enter reason..."></textarea>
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
export class ExemptScheduleDialogComponent {
    form: FormGroup;

    constructor(private ref: DynamicDialogRef, fb: FormBuilder) {
        this.form = fb.group({ reason: ['', Validators.required] });
    }

    onConfirm() {
        if (this.form.valid) {
            this.ref.close(this.form.getRawValue().reason);
        }
    }

    onCancel() {
        this.ref.close();
    }
}
