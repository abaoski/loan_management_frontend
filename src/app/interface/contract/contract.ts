export interface IContract {
    id: string;
    name: string;
    payment_frequency: 'Weekly' | 'Every15Days' | 'Monthly' | 'Custom';
    custom_interval_days?: number;
    interest_rate: number;
    remittance_rate: number;
    commission_rate: number;
    penalty_rate: number;
    loan_term: number;
    cash_advance_allowed: boolean;
    ca_interest_rate_default: number;
    ca_approval_mode: 'StaffOnly' | 'Dual';
    exemption_allowed: boolean;
    max_exemptions: number;
    status: 'Active' | 'Archived';
    active_loan_count?: number;
}
