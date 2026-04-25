import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApiMainEndpointService } from '../main.api.service';

@Injectable({ providedIn: 'root' })
export class BorrowerApiService {
    api: string;
    http: HttpClient;

    constructor(apiMain: ApiMainEndpointService) {
        this.api = apiMain.urlLmsBorrower;
        this.http = apiMain.http;
    }

    findAll() { return this.http.get(this.api); }
    findOneById(id: string) { return this.http.get(`${this.api}/${id}`); }
    create(body: any) { return this.http.post(this.api, body); }
    update(body: any) { const { id, ...rest } = body; return this.http.patch(`${this.api}/${id}`, rest); }
    blacklist(id: string) { return this.http.patch(`${this.api}/${id}/blacklist`, {}); }
    reassign(id: string, body: { staff_id: string | null }) { return this.http.patch(`${this.api}/${id}/reassign`, body); }
    delete(id: string) { return this.http.delete(`${this.api}/${id}`); }
}
