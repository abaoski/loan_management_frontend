import { Routes } from '@angular/router';

import { AppointmentNewComponent } from './appointment-new/appointment-new.component';
import { AppointmentsListComponent } from './appointments-list/appointments-list.component';

export default [
    {
        path: '',
        component: AppointmentsListComponent
    },
    {
        path: 'create',
        component: AppointmentNewComponent
    },
    {
        path: 'edit/:id',
        component: AppointmentNewComponent
    }
] as Routes;