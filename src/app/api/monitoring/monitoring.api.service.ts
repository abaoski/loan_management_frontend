import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApiMainEndpointService } from '../main.api.service';

@Injectable({ providedIn: 'root' })
export class MonitoringApiService {
    api: string;
    http: HttpClient;

    constructor(apiMain: ApiMainEndpointService) {
        this.api = apiMain.urlLmsMonitoring;
        this.http = apiMain.http;
    }

    getStaffSummary(params?: any) { return this.http.get(`${this.api}/staff-summary`, { params }); }
    getCapitalSummary(params?: any) { return this.http.get(`${this.api}/capital-summary`, { params }); }
    getOverdueTracker(params?: any) { return this.http.get(`${this.api}/overdue`, { params }); }
    getRemittanceTracker(params?: any) { return this.http.get(`${this.api}/remittance`, { params }); }
    getCashAdvanceTracker(params?: any) { return this.http.get(`${this.api}/cash-advance`, { params }); }
    getContractUsage(params?: any) { return this.http.get(`${this.api}/contract-usage`, { params }); }
    getBudgetLog(params?: any) { return this.http.get(`${this.api}/budget-log`, { params }); }
}
