
import { UserRole } from '../types';

export type Permission = 
    // DASHBOARDS
    | 'dashboard:view_hr'
    | 'dashboard:view_finance'
    
    // STAFF / HR
    | 'staff:view_all'
    | 'staff:create'
    | 'staff:edit_clinical' 
    | 'staff:edit_financial' 
    | 'staff:view_salary' 
    | 'staff:delete'
    | 'staff:manage_cases'
    
    // CONTRACTS
    | 'contract:request'
    | 'contract:upload'
    | 'contract:verify_hr'
    | 'contract:sign_company'
    | 'contract:file_legal'
    
    // PAYROLL
    | 'payroll:view_dashboard'
    | 'payroll:edit_hours'
    | 'payroll:calculate_taxes'
    | 'payroll:finalize'
    
    // FINANCE / ROI
    | 'finance:view_income'
    | 'finance:view_expenses'
    | 'finance:view_roi'
    | 'finance:manage_vat'
    | 'finance:month_close'
    | 'finance:accountant_handover'
    
    // INVOICES
    | 'invoice:view_all'
    | 'invoice:create'
    | 'invoice:mark_paid'
    
    // SYSTEM
    | 'system:view_audit_logs'
    | 'system:inspection_mode' 
    | 'system:manage_users';

type RolePermissions = Record<UserRole, Permission[]>;

export const ROLE_PERMISSIONS: RolePermissions = {
    super_admin: [
        'dashboard:view_hr', 'dashboard:view_finance',
        'staff:view_all', 'staff:create', 'staff:edit_clinical', 'staff:edit_financial', 'staff:view_salary', 'staff:delete', 'staff:manage_cases',
        'contract:request', 'contract:upload', 'contract:verify_hr', 'contract:sign_company', 'contract:file_legal',
        'payroll:view_dashboard', 'payroll:edit_hours', 'payroll:calculate_taxes', 'payroll:finalize',
        'finance:view_income', 'finance:view_expenses', 'finance:view_roi', 'finance:manage_vat', 'finance:month_close', 'finance:accountant_handover',
        'invoice:view_all', 'invoice:create', 'invoice:mark_paid',
        'system:view_audit_logs', 'system:inspection_mode', 'system:manage_users'
    ],
    admin: [
        'dashboard:view_hr', 'dashboard:view_finance',
        'staff:view_all', 'staff:create', 'staff:edit_clinical', 'staff:edit_financial', 'staff:view_salary', 'staff:delete', 'staff:manage_cases',
        'contract:request', 'contract:upload', 'contract:verify_hr', 'contract:sign_company', 'contract:file_legal',
        'payroll:view_dashboard', 'payroll:edit_hours', 'payroll:calculate_taxes', 'payroll:finalize',
        'finance:view_income', 'finance:view_expenses', 'finance:view_roi', 'finance:manage_vat', 'finance:month_close', 'finance:accountant_handover',
        'invoice:view_all', 'invoice:create', 'invoice:mark_paid',
        'system:inspection_mode'
    ],
    hr_finance: [
        'dashboard:view_hr', 'dashboard:view_finance',
        'staff:view_all', 'staff:create', 'staff:edit_clinical', 'staff:manage_cases',
        'contract:request', 'contract:verify_hr', 'contract:sign_company',
        'payroll:view_dashboard',
        'system:inspection_mode'
    ],
    accountant: [
        'dashboard:view_finance',
        'finance:accountant_handover', 'finance:view_roi', 'finance:view_income', 'finance:view_expenses',
        'staff:view_all', 'staff:view_salary',
        'payroll:view_dashboard', 'payroll:calculate_taxes', 'payroll:finalize',
        'invoice:view_all', 'invoice:mark_paid',
        'system:inspection_mode'
    ],
    regional_manager: [
        'dashboard:view_hr',
        'staff:view_all', 'staff:edit_clinical',
        'invoice:view_all'
    ],
    lead_nurse: [
        'dashboard:view_hr',
        'staff:view_all', 'staff:edit_clinical'
    ],
    scheduler: [
        'staff:view_all'
    ],
    nurse: [],
    carer: [],
    family_member: []
};

export const hasPermission = (role: UserRole, permission: Permission): boolean => {
    return ROLE_PERMISSIONS[role]?.includes(permission) || false;
};
