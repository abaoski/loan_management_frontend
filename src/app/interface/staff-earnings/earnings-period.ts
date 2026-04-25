export interface IEarningsPeriod {
    id: string;
    staff_id: string;
    staff_name: string;
    period_start: string;
    period_end: string;
    gross_amount: number;
    deductions: number;
    net_amount: number;
    remittance_due: number;
    status: 'Draft' | 'Finalized';
}
