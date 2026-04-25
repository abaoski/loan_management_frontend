export interface IStaff {
    id: string;
    name: string;
    email: string;
    contact: string;
    budget_allocated: number;
    budget_used: number;
    budget_remaining: number;
    default_contract_id?: string;
    status: 'Active' | 'Suspended';
}
