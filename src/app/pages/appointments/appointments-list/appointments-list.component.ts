import { CommonModule } from '@angular/common';
import {
    Component,
    OnDestroy,
    OnInit
} from '@angular/core';
import { Router } from '@angular/router';

import {
    ConfirmationService,
    MessageService
} from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { CardModule } from 'primeng/card';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogService } from 'primeng/dynamicdialog';
import { ProgressBarModule } from 'primeng/progressbar';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { Subscription } from 'rxjs';

import { AppointmentApiService } from '../../../api/appointment/appointment.service';
import {
    Appointment,
    AppointmentStats
} from '../../../interface/appointment/appointment';
import { AppointmentNewComponent } from '../appointment-new/appointment-new.component';

@Component({
    selector: 'app-appointments-list',
    standalone: true,
    imports: [
        CommonModule,
        ButtonModule,
        ProgressBarModule,
        ToastModule,
        TooltipModule,
        ConfirmDialogModule,
        CardModule,
        CalendarModule
    ],
    templateUrl: './appointments-list.component.html',
    styleUrl: './appointments-list.component.scss',
    providers: [MessageService, DialogService, ConfirmationService]
})
export class AppointmentsListComponent implements OnInit, OnDestroy {
    // View state
    title = 'Appointments';
    viewMode: 'calendar' | 'list' = 'calendar';
    fetching = false;

    // Data
    stats: AppointmentStats = {
        totalToday: 0,
        confirmed: 0,
        pending: 0,
        completionRate: 0,
        completionRateChange: 0,
        noShowsThisWeek: 0,
        availableSlots: 0
    };
    todayAppointments: Appointment[] = [];
    calendarAppointments: Map<string, Appointment[]> = new Map();
    selectedDate: Date = new Date();
    currentMonth: Date = new Date();

    // Subscriptions
    private subscriptions = new Subscription();

    constructor(
        private appointmentService: AppointmentApiService,
        private router: Router,
        private messageService: MessageService,
        private confirmationService: ConfirmationService,
        private dialogService: DialogService
    ) {}

    ngOnInit(): void {
        this.loadStats();
        this.loadTodayAppointments();
        this.loadMonthAppointments();
    }

    ngOnDestroy(): void {
        this.subscriptions.unsubscribe();
    }

    /**
     * Load appointment statistics
     */
    loadStats(): void {
        const sub = this.appointmentService.getStats().subscribe({
            next: (stats) => {
                this.stats = stats;
            },
            error: (err) => {
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Failed to load statistics'
                });
            }
        });
        this.subscriptions.add(sub);
    }

    /**
     * Load today's appointments
     */
    loadTodayAppointments(): void {
        this.fetching = true;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const sub = this.appointmentService.getByDateRange(today, tomorrow).subscribe({
            next: (appointments) => {
                this.todayAppointments = appointments.sort((a, b) => {
                    return a.startTime.localeCompare(b.startTime);
                });
                this.fetching = false;
            },
            error: (err) => {
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Failed to load today\'s appointments'
                });
                this.fetching = false;
            }
        });
        this.subscriptions.add(sub);
    }

    /**
     * Load appointments for current month
     */
    loadMonthAppointments(): void {
        const startOfMonth = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth(), 1);
        const endOfMonth = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth() + 1, 0);

        const sub = this.appointmentService.getByDateRange(startOfMonth, endOfMonth).subscribe({
            next: (appointments) => {
                this.calendarAppointments.clear();
                appointments.forEach(appointment => {
                    const dateKey = this.getDateKey(new Date(appointment.date));
                    if (!this.calendarAppointments.has(dateKey)) {
                        this.calendarAppointments.set(dateKey, []);
                    }
                    this.calendarAppointments.get(dateKey)!.push(appointment);
                });
            },
            error: (err) => {
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Failed to load month appointments'
                });
            }
        });
        this.subscriptions.add(sub);
    }

    /**
     * Toggle between calendar and list view
     */
    toggleView(mode: 'calendar' | 'list'): void {
        this.viewMode = mode;
    }

    /**
     * Navigate to previous month
     */
    previousMonth(): void {
        this.currentMonth = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth() - 1, 1);
        this.loadMonthAppointments();
    }

    /**
     * Navigate to next month
     */
    nextMonth(): void {
        this.currentMonth = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth() + 1, 1);
        this.loadMonthAppointments();
    }

    /**
     * Navigate to today
     */
    goToToday(): void {
        this.currentMonth = new Date();
        this.selectedDate = new Date();
        this.loadMonthAppointments();
    }

    /**
     * Get appointments for a specific date
     */
    getAppointmentsForDate(date: Date): Appointment[] {
        const dateKey = this.getDateKey(date);
        return this.calendarAppointments.get(dateKey) || [];
    }

    /**
     * Get date key for map
     */
    private getDateKey(date: Date): string {
        return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
    }

    /**
     * Open new appointment dialog
     */
onCreate(): void {
    this.router.navigate(['/appointments/create']);
}

    /**
     * Check in appointment
     */
    onCheckIn(appointment: Appointment): void {
        this.appointmentService.checkIn(appointment.id!).subscribe({
            next: () => {
                this.messageService.add({
                    severity: 'success',
                    summary: 'Success',
                    detail: 'Appointment checked in successfully'
                });
                this.loadStats();
                this.loadTodayAppointments();
                this.loadMonthAppointments();
            },
            error: (err) => {
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Failed to check in appointment'
                });
            }
        });
    }

    /**
     * Reschedule appointment
     */
    onReschedule(appointment: Appointment): void {
        const ref = this.dialogService.open(AppointmentNewComponent, {
            width: '70vw',
            contentStyle: { 'max-height': '80vh', overflow: 'auto' },
            header: 'Reschedule Appointment',
            data: {
                formData: { ...appointment },
                mode: 'reschedule'
            },
            closable: true
        });

        ref.onClose.subscribe((result: Appointment) => {
            if (result) {
                this.appointmentService.reschedule(
                    appointment.id!,
                    result.date,
                    result.startTime,
                    result.endTime
                ).subscribe({
                    next: () => {
                        this.messageService.add({
                            severity: 'success',
                            summary: 'Success',
                            detail: 'Appointment rescheduled successfully'
                        });
                        this.loadStats();
                        this.loadTodayAppointments();
                        this.loadMonthAppointments();
                    },
                    error: (err) => {
                        this.messageService.add({
                            severity: 'error',
                            summary: 'Error',
                            detail: 'Failed to reschedule appointment'
                        });
                    }
                });
            }
        });
    }

    /**
     * Cancel appointment
     */
    onCancelAppointment(appointment: Appointment): void {
        this.confirmationService.confirm({
            message: `Are you sure you want to cancel the appointment for ${appointment.donorName}?`,
            header: 'Confirm Cancellation',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.appointmentService.cancel(appointment.id!).subscribe({
                    next: () => {
                        this.messageService.add({
                            severity: 'success',
                            summary: 'Success',
                            detail: 'Appointment cancelled successfully'
                        });
                        this.loadStats();
                        this.loadTodayAppointments();
                        this.loadMonthAppointments();
                    },
                    error: (err) => {
                        this.messageService.add({
                            severity: 'error',
                            summary: 'Error',
                            detail: 'Failed to cancel appointment'
                        });
                    }
                });
            }
        });
    }

    /**
     * Get status color class
     */
    getStatusColor(status: string): string {
        switch (status) {
            case 'confirmed':
                return 'bg-teal-100 text-teal-700';
            case 'pending':
                return 'bg-orange-100 text-orange-700';
            case 'completed':
                return 'bg-blue-100 text-blue-700';
            case 'cancelled':
                return 'bg-red-100 text-red-700';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    }

    /**
     * Get calendar days for current month
     */
    getCalendarDays(): Date[][] {
        const year = this.currentMonth.getFullYear();
        const month = this.currentMonth.getMonth();
        
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        
        const startDate = new Date(firstDay);
        startDate.setDate(startDate.getDate() - startDate.getDay());
        
        const endDate = new Date(lastDay);
        endDate.setDate(endDate.getDate() + (6 - endDate.getDay()));
        
        const weeks: Date[][] = [];
        let currentWeek: Date[] = [];
        
        for (let date = new Date(startDate); date <= endDate; date.setDate(date.getDate() + 1)) {
            currentWeek.push(new Date(date));
            if (currentWeek.length === 7) {
                weeks.push(currentWeek);
                currentWeek = [];
            }
        }
        
        return weeks;
    }

    /**
     * Check if date is today
     */
    isToday(date: Date): boolean {
        const today = new Date();
        return date.getDate() === today.getDate() &&
               date.getMonth() === today.getMonth() &&
               date.getFullYear() === today.getFullYear();
    }

    /**
     * Check if date is in current month
     */
    isCurrentMonth(date: Date): boolean {
        return date.getMonth() === this.currentMonth.getMonth();
    }
}