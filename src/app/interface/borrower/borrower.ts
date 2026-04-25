export interface IBorrower {
    id: string;
    full_name: string;
    contact: string;
    address: string;
    gov_id_type: string;
    gov_id_number: string;
    assigned_staff_id?: string;
    assigned_staff_name?: string;
    status: 'Active' | 'Blacklisted';
}
