import { Routes } from '@angular/router';

import { authGuard } from './app/guard/auth.guard';
import { loginGuard } from './app/guard/login.guard';
import { AppLayout } from './app/layout/component/app.layout';
import { Login } from './app/pages/auth/login/login';
import { Dashboard } from './app/pages/dashboard/dashboard';
import { Landing } from './app/pages/landing/landing';
import { Notfound } from './app/pages/notfound/notfound';

export const appRoutes: Routes = [
    { path: 'login', component: Login, canActivate: [loginGuard] },
    {
        path: '',
        component: AppLayout,
        canActivate: [authGuard],
        children: [
            { path: '', component: Dashboard },
            { path: '', loadChildren: () => import('./app/pages/pages.routes').then((m) => m.default) }
        ]
    },
    { path: 'landing', component: Landing },
    { path: 'notfound', component: Notfound },
    { path: 'auth', loadChildren: () => import('./app/pages/auth/auth.routes') },
    { path: '**', redirectTo: '/notfound' }
];
