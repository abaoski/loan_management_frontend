import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApiMainEndpointService } from '../main.api.service';

@Injectable({
    providedIn: 'root'
})
export class UserRolesApi {
    api: string;
    http: HttpClient;

    constructor(apiMes: ApiMainEndpointService) {
        this.api = apiMes.urlUserRoleSetup;
        this.http = apiMes.http;
    }

    findAll() {
        return this.http.get(this.api);
    }

    findOneById(id: string) {
        return this.http.get(`${this.api}/${id}`);
    }

    create(body: any) {
        return this.http.post(this.api, body);
    }

    createUserRoleForm(body: any) {
        return this.http.post(`${this.api}/user-role-forms`, body);
    }

    update(body: any) {
        const { id, ...rest } = body;
        return this.http.patch(`${this.api}/${id}`, rest);
    }

    delete(id: string) {
        return this.http.delete(`${this.api}/${id}`);
    }

    deleteUserRolesForms(id: string) {
        return this.http.delete(`${this.api}/user-role-forms/${id}`);
    }
}
