export interface IAuditLog {
    id: string;
    action_type: string;
    entity_affected: string;
    description: string;
    performed_by: string;
    timestamp: string;
    details?: Record<string, any>;
}
