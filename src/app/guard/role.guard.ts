import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { JwtHelperService } from '@auth0/angular-jwt';

export const roleGuard: CanActivateFn = (route, state) => {
    const router = inject(Router);
    const jwtHelper = new JwtHelperService();

    const token = localStorage.getItem('access_token');
    if (!token) {
        router.navigate(['login']);
        return false;
    }

    const payload = jwtHelper.decodeToken(token);
    if (!payload) {
        router.navigate(['login']);
        return false;
    }

    if (payload.role === 'MainLendor') {
        return true;
    }

    router.navigate(['/']);
    return false;
};
