export interface Appointment {
    id?: string;
    appointmentId: string;
    donorId: string;
    donorName: string;
    appointmentType: 'drop-off' | 'pickup' | 'consultation';
    date: Date;
    startTime: string;
    endTime: string;
    status: 'confirmed' | 'pending' | 'completed' | 'cancelled';
    isFirstTime: boolean;
    notes?: string;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface AppointmentStats {
    totalToday: number;
    confirmed: number;
    pending: number;
    completionRate: number;
    completionRateChange: number;
    noShowsThisWeek: number;
    availableSlots: number;
}

export interface AppointmentSlot {
    date: Date;
    startTime: string;
    endTime: string;
    isAvailable: boolean;
}

export const AppointmentColumns = [
    {
        columnDef: 'appointmentId',
        header: 'Appointment ID',
        cell: (element: Appointment) => `${element.appointmentId}`
    },
    {
        columnDef: 'donorName',
        header: 'Donor Name',
        cell: (element: Appointment) => `${element.donorName}`
    },
    {
        columnDef: 'appointmentType',
        header: 'Type',
        cell: (element: Appointment) => `${element.appointmentType}`
    },
    {
        columnDef: 'date',
        header: 'Date',
        cell: (element: Appointment) => new Date(element.date).toLocaleDateString()
    },
    {
        columnDef: 'time',
        header: 'Time',
        cell: (element: Appointment) => `${element.startTime} - ${element.endTime}`
    },
    {
        columnDef: 'status',
        header: 'Status',
        cell: (element: Appointment) => `${element.status}`
    },
    {
        columnDef: 'actions',
        header: 'Actions',
        cell: (element: Appointment) => ''
    }
];