import { UserRole } from '../types';

/**
 * The signed-in app: which screen group each role belongs to, and the tabs each group sees.
 * Follows the "Angels dashboards" canvas (docs/design/app/). Each role has its own menu;
 * the old one-menu-for-everyone sidebar is gone.
 *
 * Tabs only ever point at a screen that exists. Screens still waiting to be rebuilt from the
 * canvas (diary, joining board, emails...) are not listed until they are built.
 */
export type AppGroup = 'owner' | 'senior' | 'leadNurse' | 'office' | 'hr' | 'accountant' | 'carer';

export const groupForRole = (role: UserRole): AppGroup => {
  switch (role) {
    case 'super_admin': return 'owner';
    case 'regional_manager': return 'senior';
    case 'lead_nurse':
    case 'scheduler': return 'leadNurse';
    case 'admin': return 'office';
    case 'hr_finance': return 'hr';
    case 'accountant': return 'accountant';
    case 'nurse':
    case 'carer': return 'carer';
    default: return 'office';
  }
};

export interface AppTab { path: string; en: string; es: string }

const T = (path: string, en: string, es: string): AppTab => ({ path, en, es });

export const TABS: Record<AppGroup, AppTab[]> = {
  owner: [
    T('/dashboard', 'Overview', 'Resumen'),
    T('/all-regions', 'Regions', 'Zonas'),
    T('/sign-off', 'Weekly sign-off', 'Cierre semanal'),
    T('/finance-roi', 'Money', 'Finanzas'),
    T('/hr-personnel', 'People', 'Equipo'),
    T('/applications', 'Recruiting', 'Selección'),
    T('/clients', 'Clients', 'Clientes'),
    T('/schedule', 'Rota', 'Cuadrante'),
    T('/messages', 'Messages', 'Mensajes'),
    T('/documents', 'Documents', 'Documentos'),
    T('/settings', 'Settings', 'Ajustes'),
  ],
  senior: [
    T('/dashboard', 'Overview', 'Resumen'),
    T('/clients', 'Clients', 'Clientes'),
    T('/hr-personnel', 'Staff', 'Personal'),
    T('/schedule', 'Rota', 'Cuadrante'),
    T('/messages', 'Messages', 'Mensajes'),
    T('/documents', 'Documents', 'Documentos'),
  ],
  leadNurse: [
    T('/dashboard', 'Today', 'Hoy'),
    T('/diary', 'Diary', 'Agenda'),
    T('/schedule', 'Rota', 'Cuadrante'),
    T('/clients', 'Clients', 'Clientes'),
    T('/hr-personnel', 'Staff', 'Personal'),
    T('/applications', 'Recruiting', 'Selección'),
    T('/messages', 'Messages', 'Mensajes'),
    T('/documents', 'Documents', 'Documentos'),
  ],
  office: [
    T('/dashboard', 'This week', 'Esta semana'),
    T('/finance-roi', 'Invoices and payments', 'Facturas y pagos'),
    T('/clients', 'Clients', 'Clientes'),
    T('/hr-personnel', 'Staff admin', 'Gestión de personal'),
    T('/applications', 'Recruiting', 'Selección'),
    T('/schedule', 'Rota', 'Cuadrante'),
    T('/messages', 'Messages', 'Mensajes'),
    T('/documents', 'Documents', 'Documentos'),
    T('/settings', 'Settings', 'Ajustes'),
  ],
  hr: [
    T('/dashboard', 'Today', 'Hoy'),
    T('/hr-personnel', 'Team', 'Equipo'),
    T('/applications', 'Recruiting', 'Selección'),
    T('/schedule', 'Rota', 'Cuadrante'),
    T('/messages', 'Messages', 'Mensajes'),
    T('/documents', 'Documents', 'Documentos'),
  ],
  accountant: [
    T('/dashboard', 'Today', 'Hoy'),
    T('/accountant', 'Accountant view', 'Vista del contable'),
    T('/finance-roi', 'Money', 'Finanzas'),
    T('/documents', 'Documents', 'Documentos'),
  ],
  carer: [],
};

/** The screens the owner can open with "View as". */
export const VIEW_AS: Array<{ role: UserRole; en: string; es: string }> = [
  { role: 'regional_manager', en: 'Nicki, all regions', es: 'Nicki, todas las zonas' },
  { role: 'lead_nurse', en: 'Lead nurse', es: 'Enfermera responsable' },
  { role: 'admin', en: 'Tracy, office', es: 'Tracy, oficina' },
  { role: 'carer', en: 'Carer phone', es: 'Móvil del cuidador' },
];
