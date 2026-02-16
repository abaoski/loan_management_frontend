import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

import {
    Observable,
    of
} from 'rxjs';

import { environment } from '../../../environments/environment';
import {
    Appointment,
    AppointmentSlot,
    AppointmentStats
} from '../../interface/appointment/appointment';

@Injectable({
    providedIn: 'root'
})
export class AppointmentApiService {
    private apiUrl = `${environment.apiUrl}/appointments`;

    constructor(private http: HttpClient) {}

    /**
     * Fetch all appointments
     */
    findAll(): Observable<Appointment[]> {
        // TODO: Replace with actual API call when backend is ready
        // return this.http.get<Appointment[]>(this.apiUrl);
        return of(this.getMockAppointments());
    }

    /**
     * Fetch appointment by ID
     */
    findById(id: string): Observable<Appointment> {
        // TODO: Replace with actual API call when backend is ready
        // return this.http.get<Appointment>(`${this.apiUrl}/${id}`);
        const mockAppointments = this.getMockAppointments();
        return of(mockAppointments.find(a => a.id === id)!);
    }

    /**
     * Create new appointment
     */
    create(appointment: Appointment): Observable<Appointment> {
        // TODO: Replace with actual API call when backend is ready
        // return this.http.post<Appointment>(this.apiUrl, appointment);
        return of({ ...appointment, id: this.generateId() });
    }

    /**
     * Update existing appointment
     */
    update(appointment: Appointment): Observable<Appointment> {
        // TODO: Replace with actual API call when backend is ready
        // return this.http.put<Appointment>(`${this.apiUrl}/${appointment.id}`, appointment);
        return of(appointment);
    }

    /**
     * Delete appointment
     */
    delete(id: string): Observable<void> {
        // TODO: Replace with actual API call when backend is ready
        // return this.http.delete<void>(`${this.apiUrl}/${id}`);
        return of(undefined);
    }

    /**
     * Check-in appointment
     */
    checkIn(id: string): Observable<Appointment> {
        // TODO: Replace with actual API call when backend is ready
        // return this.http.patch<Appointment>(`${this.apiUrl}/${id}/check-in`, {});
        const mockAppointments = this.getMockAppointments();
        const appointment = mockAppointments.find(a => a.id === id);
        return of({ ...appointment!, status: 'completed' });
    }

    /**
     * Reschedule appointment
     */
    reschedule(id: string, newDate: Date, newStartTime: string, newEndTime: string): Observable<Appointment> {
        // TODO: Replace with actual API call when backend is ready
        // return this.http.patch<Appointment>(`${this.apiUrl}/${id}/reschedule`, { newDate, newStartTime, newEndTime });
        const mockAppointments = this.getMockAppointments();
        const appointment = mockAppointments.find(a => a.id === id);
        return of({ ...appointment!, date: newDate, startTime: newStartTime, endTime: newEndTime });
    }

    /**
     * Cancel appointment
     */
    cancel(id: string): Observable<Appointment> {
        // TODO: Replace with actual API call when backend is ready
        // return this.http.patch<Appointment>(`${this.apiUrl}/${id}/cancel`, {});
        const mockAppointments = this.getMockAppointments();
        const appointment = mockAppointments.find(a => a.id === id);
        return of({ ...appointment!, status: 'cancelled' });
    }

    /**
     * Fetch appointment statistics
     */
    getStats(): Observable<AppointmentStats> {
        // TODO: Replace with actual API call when backend is ready
        // return this.http.get<AppointmentStats>(`${this.apiUrl}/stats`);
        return of({
            totalToday: 8,
            confirmed: 6,
            pending: 2,
            completionRate: 94,
            completionRateChange: 2,
            noShowsThisWeek: 3,
            availableSlots: 12
        });
    }

    /**
     * Fetch available slots for a specific date
     */
    getAvailableSlots(date: Date): Observable<AppointmentSlot[]> {
        // TODO: Replace with actual API call when backend is ready
        // return this.http.get<AppointmentSlot[]>(`${this.apiUrl}/available-slots?date=${date.toISOString()}`);
        return of([]);
    }

    /**
     * Fetch appointments by date range
     */
    getByDateRange(startDate: Date, endDate: Date): Observable<Appointment[]> {
        // TODO: Replace with actual API call when backend is ready
        // return this.http.get<Appointment[]>(`${this.apiUrl}/range?start=${startDate.toISOString()}&end=${endDate.toISOString()}`);
        return of(this.getMockAppointments().filter(a => {
            const appointmentDate = new Date(a.date);
            return appointmentDate >= startDate && appointmentDate <= endDate;
        }));
    }

    /**
     * Generate mock appointments for development
     * Remove this when backend is ready
     */
    private getMockAppointments(): Appointment[] {
        return [
            {
                id: '1',
                appointmentId: 'D-00001',
                donorId: 'donor-1',
                donorName: 'Maria Santos',
                appointmentType: 'drop-off',
                date: new Date(2026, 1, 16),
                startTime: '9:00 AM',
                endTime: '9:30 AM',
                status: 'confirmed',
                isFirstTime: true,
                notes: ''
            },
            {
                id: '2',
                appointmentId: 'D-00002',
                donorId: 'donor-2',
                donorName: 'Maria Santos',
                appointmentType: 'drop-off',
                date: new Date(2026, 1, 16),
                startTime: '9:00 AM',
                endTime: '9:30 AM',
                status: 'confirmed',
                isFirstTime: true,
                notes: ''
            },
            {
                id: '3',
                appointmentId: 'D-00003',
                donorId: 'donor-3',
                donorName: 'Maria Santos',
                appointmentType: 'drop-off',
                date: new Date(2026, 1, 16),
                startTime: '9:00 AM',
                endTime: '9:30 AM',
                status: 'pending',
                isFirstTime: true,
                notes: ''
            },
            {
                id: '4',
                appointmentId: 'D-00004',
                donorId: 'donor-4',
                donorName: 'Maria Santos',
                appointmentType: 'drop-off',
                date: new Date(2026, 1, 16),
                startTime: '9:00 AM',
                endTime: '9:30 AM',
                status: 'pending',
                isFirstTime: true,
                notes: ''
            }
        ];
    }

    /**
     * Generate unique ID
     * Remove this when backend is ready
     */
    private generateId(): string {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
}