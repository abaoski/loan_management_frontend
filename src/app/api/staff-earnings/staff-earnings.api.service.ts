import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApiMainEndpointService } from '../main.api.service';

@Injectable({ providedIn: 'root' })
export class StaffEarningsApiService {
    api: string;
    http: HttpClient;

    constructor(apiMain: ApiMainEndpointService) {
        this.api = apiMain.urlLmsStaffEarnings;
        this.http = apiMain.http;
    }

    findAll() { return this.http.get(this.api); }
    findOneById(id: string) { return this.http.get(`${this.api}/${id}`); }
    create(body: any) { return this.http.post(this.api, body); }
    update(body: any) { const { id, ...rest } = body; return this.http.patch(`${this.api}/${id}`, rest); }
    finalize(id: string) { return this.http.patch(`${this.api}/${id}/finalize`, {}); }
    getCollectionsByPeriod(staffId: string, start: string, end: string) {
        return this.http.get(`${this.api}/collections`, { params: { staff_id: staffId, start, end } });
    }
    delete(id: string) { return this.http.delete(`${this.api}/${id}`); }
}
