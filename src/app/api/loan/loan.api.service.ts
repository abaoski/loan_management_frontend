import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApiMainEndpointService } from '../main.api.service';

@Injectable({ providedIn: 'root' })
export class LoanApiService {
    api: string;
    http: HttpClient;

    constructor(apiMain: ApiMainEndpointService) {
        this.api = apiMain.urlLmsLoan;
        this.http = apiMain.http;
    }

    findAll() { return this.http.get(this.api); }
    findOneById(id: string) { return this.http.get(`${this.api}/${id}`); }
    create(body: any) { return this.http.post(this.api, body); }
    update(body: any) { const { id, ...rest } = body; return this.http.patch(`${this.api}/${id}`, rest); }
    updateStatus(id: string, status: string) { return this.http.patch(`${this.api}/${id}/status`, { status }); }
    checkBudget(staffId: string) { return this.http.get(`${this.api}/budget-check/${staffId}`); }
    delete(id: string) { return this.http.delete(`${this.api}/${id}`); }
}
