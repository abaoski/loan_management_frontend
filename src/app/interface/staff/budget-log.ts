export interface IBudgetLog {
    id: string;
    staff_id: string;
    changed_by: string;
    previous_value: number;
    new_value: number;
    reason: string;
    timestamp: string;
}
