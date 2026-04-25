export interface IPaymentSchedule {
    id: string;
    loan_id: string;
    schedule_number: number;
    due_date: string;
    amount_due: number;
    cash_advance_deducted: number;
    adjusted_amount_due: number;
    status: 'Pending' | 'Paid' | 'Overdue' | 'Exempted';
    exemption_reason?: string;
}
