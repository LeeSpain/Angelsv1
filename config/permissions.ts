
import { UserRole } from '../types';

export type Permission = 
    // STAFF
    | 'staff:view_all'
    | 'staff:create'
    | 'staff:edit_clinical' // Can edit medical/qualifications
    | 'staff:edit_financial' // Can edit bank/salary
    | 'staff:view_salary' // Can see hourly rate/salary
    | 'staff:delete'
    
    // CONTRACTS
    | 'contract:request'
    | 'contract:upload'
    | 'contract:verify_hr' // The HR Gateway check
    | 'contract:sign_company' // The Countersign
    | 'contract:file_legal' // Mark as filed with authorities
    
    // PAYROLL
    | 'payroll:view_dashboard'
    | 'payroll:edit_hours'
    | 'payroll:calculate_taxes'
    | 'payroll:finalize'
    
    // INVOICES
    | 'invoice:view_all'
    | 'invoice:create'
    | 'invoice:mark_paid'
    
    // SYSTEM
    | 'system:view_audit_logs'
    | 'system:inspection_mode' // Bulk export for authorities
    | 'system:manage_users';

type RolePermissions = Record<UserRole, Permission[]>;

export const ROLE_PERMISSIONS: RolePermissions = {
    super_admin: [
        'staff:view_all', 'staff:create', 'staff:edit_clinical', 'staff:edit_financial', 'staff:view_salary', 'staff:delete',
        'contract:request', 'contract:upload', 'contract:verify_hr', 'contract:sign_company', 'contract:file_legal',
        'payroll:view_dashboard', 'payroll:edit_hours', 'payroll:calculate_taxes', 'payroll:finalize',
        'invoice:view_all', 'invoice:create', 'invoice:mark_paid',
        'system:view_audit_logs', 'system:inspection_mode', 'system:manage_users'
    ],
    admin: [
        'staff:view_all', 'staff:create', 'staff:edit_clinical', 'staff:edit_financial', 'staff:view_salary', 'staff:delete',
        'contract:request', 'contract:upload', 'contract:verify_hr', 'contract:sign_company', 'contract:file_legal',
        'payroll:view_dashboard', 'payroll:edit_hours', 'payroll:calculate_taxes', 'payroll:finalize',
        'invoice:view_all', 'invoice:create', 'invoice:mark_paid',
        'system:inspection_mode'
    ],
    hr_finance: [
        'staff:view_all', 'staff:create', 'staff:edit_clinical', 'staff:edit_financial', 'staff:view_salary',
        'contract:request', 'contract:verify_hr', 'contract:sign_company',
        'payroll:view_dashboard', 'payroll:edit_hours',
        'invoice:view_all', 'invoice:create', 'invoice:mark_paid',
        'system:inspection_mode'
    ],
    accountant: [
        'staff:view_all', 'staff:view_salary', // Needs to know who to pay and how much
        'contract:upload', 'contract:file_legal', // Accountant prepares and files
        'payroll:view_dashboard', 'payroll:calculate_taxes', 'payroll:finalize',
        'invoice:view_all', 'invoice:mark_paid', // Reconciliation only
        'system:inspection_mode'
    ],
    regional_manager: [
        'staff:view_all', 'staff:edit_clinical',
        'invoice:view_all'
    ],
    lead_nurse: [
        'staff:view_all', 'staff:edit_clinical'
    ],
    scheduler: [
        'staff:view_all'
    ],
    nurse: [],
    carer: [],
    family_member: []
};

// Helper to check if a role has a permission
export const hasPermission = (role: UserRole, permission: Permission): boolean => {
    return ROLE_PERMISSIONS[role]?.includes(permission) || false;
};
