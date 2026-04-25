export interface IPaymentCollection {
    id: string;
    schedule_id: string;
    loan_id: string;
    amount_collected: number;
    principal_portion: number;
    interest_collected: number;
    remittance_amount: number;
    commission_amount: number;
    penalty_applied: number;
    collected_by: string;
    collected_by_name: string;
    collected_at: string;
}
