import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApiMainEndpointService } from '../main.api.service';

@Injectable({
    providedIn: 'root'
})
export class ItemMasterApi {
    api: string;
    http: HttpClient;

    constructor(apiMes: ApiMainEndpointService) {
        this.api = apiMes.urlItemMaster;
        this.http = apiMes.http;
    }

    findAll(params: any) {
        return this.http.get(this.api, { params: params });
    }

    findOneById(id: string) {
        return this.http.get(`${this.api}/${id}`);
    }

    findByGroupId(groupId: string) {
        return this.http.get(`${this.api}/by-group/${groupId}`);
    }

    create(body: any) {
        return this.http.post(this.api, body);
    }

    update(body: any) {
        const { id, ...rest } = body;
        return this.http.patch(`${this.api}/${id}`, rest);
    }

    delete(id: string) {
        return this.http.delete(`${this.api}/${id}`);
    }
}
