import { Request, Response, NextFunction } from 'express';

// ---------------------------------------------------------------------------
// Role-Permission Matrix
// Mirrors the frontend RBAC config exactly.
// ---------------------------------------------------------------------------
const ALL_PERMISSIONS = [
  'dashboard:view_hr',
  'dashboard:view_finance',
  'staff:view_all',
  'staff:create',
  'staff:edit_clinical',
  'staff:manage_cases',
  'contract:request',
  'contract:verify_hr',
  'contract:sign_company',
  'payroll:view_dashboard',
  'payroll:calculate_taxes',
  'payroll:finalize',
  'finance:accountant_handover',
  'finance:view_roi',
  'finance:view_income',
  'finance:view_expenses',
  'invoice:view_all',
  'invoice:mark_paid',
  'system:manage_users',
  'system:inspection_mode',
] as const;

export type Permission = (typeof ALL_PERMISSIONS)[number];

const ROLE_PERMISSIONS: Record<string, readonly string[]> = {
  super_admin: ALL_PERMISSIONS,

  admin: ALL_PERMISSIONS.filter((p) => p !== 'system:manage_users'),

  hr_finance: [
    'dashboard:view_hr',
    'dashboard:view_finance',
    'staff:view_all',
    'staff:create',
    'staff:edit_clinical',
    'staff:manage_cases',
    'contract:request',
    'contract:verify_hr',
    'contract:sign_company',
    'payroll:view_dashboard',
    'system:inspection_mode',
  ],

  accountant: [
    'dashboard:view_finance',
    'finance:accountant_handover',
    'finance:view_roi',
    'finance:view_income',
    'finance:view_expenses',
    'staff:view_all',
    'staff:view_salary',
    'payroll:view_dashboard',
    'payroll:calculate_taxes',
    'payroll:finalize',
    'invoice:view_all',
    'invoice:mark_paid',
    'system:inspection_mode',
  ],

  regional_manager: [
    'dashboard:view_hr',
    'staff:view_all',
    'staff:edit_clinical',
    'invoice:view_all',
  ],

  lead_nurse: [
    'dashboard:view_hr',
    'staff:view_all',
    'staff:edit_clinical',
  ],

  scheduler: ['staff:view_all'],

  nurse: [],
  carer: [],
  family_member: [],
};

// ---------------------------------------------------------------------------
// Helper: check if a role has a specific permission
// ---------------------------------------------------------------------------
export function roleHasPermission(role: string, permission: string): boolean {
  const perms = ROLE_PERMISSIONS[role];
  if (!perms) return false;
  return perms.includes(permission);
}

// ---------------------------------------------------------------------------
// Middleware factory: authorize(...roles)
// Allows access if the authenticated user's role is in the provided list.
// ---------------------------------------------------------------------------
export function authorize(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        error: `Access denied. Required role(s): ${roles.join(', ')}. Your role: ${req.user.role}.`,
      });
      return;
    }

    next();
  };
}

// ---------------------------------------------------------------------------
// Middleware factory: requirePermission(permission)
// Allows access if the authenticated user's role grants the given permission.
// ---------------------------------------------------------------------------
export function requirePermission(permission: string) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    if (!roleHasPermission(req.user.role, permission)) {
      res.status(403).json({
        error: `Access denied. Missing permission: ${permission}.`,
      });
      return;
    }

    next();
  };
}
