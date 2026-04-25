import { Routes } from '@angular/router';

export default [
    { path: '', loadComponent: () => import('./collection-form/collection-form.component').then((m) => m.CollectionFormComponent) }
] as Routes;
