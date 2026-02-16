import { CommonModule } from '@angular/common';
import {
    Component,
    OnInit
} from '@angular/core';
import {
    FormBuilder,
    FormGroup,
    ReactiveFormsModule,
    Validators
} from '@angular/forms';
import {
    ActivatedRoute,
    Router
} from '@angular/router';

import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { CheckboxModule } from 'primeng/checkbox';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';

import { AppointmentApiService } from '../../../api/appointment/appointment.service';
import { Appointment } from '../../../interface/appointment/appointment';

interface AppointmentType {
    label: string;
    value: 'drop-off' | 'pickup' | 'consultation';
}

interface TimeSlot {
    label: string;
    value: string;
}

@Component({
    selector: 'app-appointment-new',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        ButtonModule,
        CalendarModule,
        DropdownModule,
        InputTextModule,
        CheckboxModule
    ],
    templateUrl: './appointment-new.component.html',
    styleUrl: './appointment-new.component.scss',
    providers: [MessageService]
})
export class AppointmentNewComponent implements OnInit {
    appointmentForm!: FormGroup;
    mode: 'create' | 'edit' = 'create';
    appointmentId?: string;
    
    appointmentTypes: AppointmentType[] = [
        { label: 'Drop-off', value: 'drop-off' },
        { label: 'Pick-up', value: 'pickup' },
        { label: 'Consultation', value: 'consultation' }
    ];

    timeSlots: TimeSlot[] = [
        { label: '8:00 AM', value: '8:00 AM' },
        { label: '8:30 AM', value: '8:30 AM' },
        { label: '9:00 AM', value: '9:00 AM' },
        { label: '9:30 AM', value: '9:30 AM' },
        { label: '10:00 AM', value: '10:00 AM' },
        { label: '10:30 AM', value: '10:30 AM' },
        { label: '11:00 AM', value: '11:00 AM' },
        { label: '11:30 AM', value: '11:30 AM' },
        { label: '12:00 PM', value: '12:00 PM' },
        { label: '12:30 PM', value: '12:30 PM' },
        { label: '1:00 PM', value: '1:00 PM' },
        { label: '1:30 PM', value: '1:30 PM' },
        { label: '2:00 PM', value: '2:00 PM' },
        { label: '2:30 PM', value: '2:30 PM' },
        { label: '3:00 PM', value: '3:00 PM' },
        { label: '3:30 PM', value: '3:30 PM' },
        { label: '4:00 PM', value: '4:00 PM' },
        { label: '4:30 PM', value: '4:30 PM' },
        { label: '5:00 PM', value: '5:00 PM' }
    ];

    minDate: Date = new Date();

    constructor(
        private fb: FormBuilder,
        private router: Router,
        private route: ActivatedRoute,
        private appointmentService: AppointmentApiService,
        private messageService: MessageService
    ) {}

    ngOnInit(): void {
        this.initializeForm();
        
        // Check if editing
        this.route.params.subscribe(params => {
            if (params['id']) {
                this.mode = 'edit';
                this.appointmentId = params['id'];
                this.loadAppointment(params['id']);
            }
        });
    }

    initializeForm(): void {
        this.appointmentForm = this.fb.group({
            appointmentId: [{ value: '', disabled: true }],
            donorId: ['', Validators.required],
            donorName: ['', Validators.required],
            appointmentType: ['drop-off', Validators.required],
            date: [null, Validators.required],
            startTime: ['', Validators.required],
            endTime: ['', Validators.required],
            status: ['pending'],
            isFirstTime: [false],
            notes: ['']
        });
    }

    loadAppointment(id: string): void {
        this.appointmentService.findById(id).subscribe({
            next: (appointment) => {
                this.appointmentForm.patchValue({
                    appointmentId: appointment.appointmentId,
                    donorId: appointment.donorId,
                    donorName: appointment.donorName,
                    appointmentType: appointment.appointmentType,
                    date: new Date(appointment.date),
                    startTime: appointment.startTime,
                    endTime: appointment.endTime,
                    status: appointment.status,
                    isFirstTime: appointment.isFirstTime,
                    notes: appointment.notes
                });
            },
            error: (err) => {
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Failed to load appointment'
                });
                this.router.navigate(['/appointments']);
            }
        });
    }

    onSave(): void {
        if (this.appointmentForm.valid) {
            const formValue = this.appointmentForm.getRawValue();
            const appointment: Appointment = {
                ...formValue,
                id: this.appointmentId
            };

            if (this.mode === 'create') {
                this.appointmentService.create(appointment).subscribe({
                    next: () => {
                        this.messageService.add({
                            severity: 'success',
                            summary: 'Success',
                            detail: 'Appointment created successfully'
                        });
                        this.router.navigate(['/appointments']);
                    },
                    error: (err) => {
                        this.messageService.add({
                            severity: 'error',
                            summary: 'Error',
                            detail: 'Failed to create appointment'
                        });
                    }
                });
            } else {
                this.appointmentService.update(appointment).subscribe({
                    next: () => {
                        this.messageService.add({
                            severity: 'success',
                            summary: 'Success',
                            detail: 'Appointment updated successfully'
                        });
                        this.router.navigate(['/appointments']);
                    },
                    error: (err) => {
                        this.messageService.add({
                            severity: 'error',
                            summary: 'Error',
                            detail: 'Failed to update appointment'
                        });
                    }
                });
            }
        } else {
            this.markFormGroupTouched(this.appointmentForm);
        }
    }

    onCancel(): void {
        this.router.navigate(['/appointments']);
    }

    private markFormGroupTouched(formGroup: FormGroup): void {
        Object.keys(formGroup.controls).forEach(key => {
            const control = formGroup.get(key);
            control?.markAsTouched();

            if (control instanceof FormGroup) {
                this.markFormGroupTouched(control);
            }
        });
    }

    isFieldInvalid(fieldName: string): boolean {
        const field = this.appointmentForm.get(fieldName);
        return !!(field && field.invalid && (field.dirty || field.touched));
    }

    getFieldError(fieldName: string): string {
        const field = this.appointmentForm.get(fieldName);
        if (field?.hasError('required')) {
            return 'This field is required';
        }
        return '';
    }
}