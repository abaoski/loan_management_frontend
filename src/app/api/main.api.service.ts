import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';

@Injectable({
    providedIn: 'root'
})
export class ApiMainEndpointService {
    private urlBase = environment.apiUrl;

    constructor(public http: HttpClient) {}

    urlAuthLogin: string = `${this.urlBase}${'auth/login'}`;

    //region Admin User Account

    urlUserFormAndModules: string = `${this.urlBase}${'setup-user-forms'}`;

    urlUserRoleSetup: string = `${this.urlBase}${'setup-user-roles'}`;

    urlManageUserAccount: string = `${this.urlBase}${'setup-user'}`;
}
