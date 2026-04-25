import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApiMainEndpointService } from '../main.api.service';

@Injectable({ providedIn: 'root' })
export class PaymentCollectionApiService {
    api: string;
    http: HttpClient;

    constructor(apiMain: ApiMainEndpointService) {
        this.api = apiMain.urlLmsPaymentCollection;
        this.http = apiMain.http;
    }

    findByLoan(loanId: string) { return this.http.get(`${this.api}/loan/${loanId}`); }
    create(body: any) { return this.http.post(this.api, body); }
}
