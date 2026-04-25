import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApiMainEndpointService } from '../main.api.service';

@Injectable({ providedIn: 'root' })
export class AuditLogApiService {
    api: string;
    http: HttpClient;

    constructor(apiMain: ApiMainEndpointService) {
        this.api = apiMain.urlLmsAuditLog;
        this.http = apiMain.http;
    }

    findAll(params?: any) { return this.http.get(this.api, { params }); }
    findOneById(id: string) { return this.http.get(`${this.api}/${id}`); }
}
