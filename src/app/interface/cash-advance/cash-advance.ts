export interface ICashAdvance {
    id: string;
    loan_id: string;
    borrower_id: string;
    advance_amount: number;
    ca_interest_rate: number;
    ca_interest_amount: number;
    total_deductible: number;
    target_schedule_ids: string[];
    approval_status: 'PendingApproval' | 'StaffApproved' | 'FullyApproved' | 'Deducted' | 'Collected' | 'Rejected';
    created_at: string;
}
