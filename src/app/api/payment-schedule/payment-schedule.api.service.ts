import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApiMainEndpointService } from '../main.api.service';

@Injectable({ providedIn: 'root' })
export class PaymentScheduleApiService {
    api: string;
    http: HttpClient;

    constructor(apiMain: ApiMainEndpointService) {
        this.api = apiMain.urlLmsPaymentSchedule;
        this.http = apiMain.http;
    }

    findByLoan(loanId: string) { return this.http.get(`${this.api}/loan/${loanId}`); }
    findOneById(id: string) { return this.http.get(`${this.api}/${id}`); }
    exempt(id: string, reason: string) { return this.http.patch(`${this.api}/${id}/exempt`, { reason }); }
}
