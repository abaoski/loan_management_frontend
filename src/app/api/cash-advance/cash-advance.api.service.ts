import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApiMainEndpointService } from '../main.api.service';

@Injectable({ providedIn: 'root' })
export class CashAdvanceApiService {
    api: string;
    http: HttpClient;

    constructor(apiMain: ApiMainEndpointService) {
        this.api = apiMain.urlLmsCashAdvance;
        this.http = apiMain.http;
    }

    findAll() { return this.http.get(this.api); }
    findByLoan(loanId: string) { return this.http.get(`${this.api}/loan/${loanId}`); }
    findOneById(id: string) { return this.http.get(`${this.api}/${id}`); }
    create(body: any) { return this.http.post(this.api, body); }
    approve(id: string) { return this.http.patch(`${this.api}/${id}/approve`, {}); }
    reject(id: string) { return this.http.patch(`${this.api}/${id}/reject`, {}); }
    delete(id: string) { return this.http.delete(`${this.api}/${id}`); }
}
