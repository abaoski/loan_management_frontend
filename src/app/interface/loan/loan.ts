export interface ILoan {
    id: string;
    borrower_id: string;
    borrower_name: string;
    contract_id: string;
    contract_name: string;
    staff_id?: string;
    staff_name?: string;
    principal: number;
    interest_rate: number;
    remittance_rate: number;
    commission_rate: number;
    penalty_rate: number;
    payment_frequency: string;
    loan_term: number;
    start_date: string;
    collateral_notes?: string;
    collateral_value?: number;
    total_expected: number;
    status: 'Active' | 'Completed' | 'Defaulted';
}
