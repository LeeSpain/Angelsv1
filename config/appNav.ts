import { UserRole } from '../types';

/**
 * The signed-in app: which screen group each role belongs to, and the tabs each group sees.
 * Follows the "Angels dashboards" canvas (docs/design/app/). Each role has its own menu;
 * the old one-menu-for-everyone sidebar is gone.
 *
 * Tabs only ever point at a screen that exists. Screens still waiting to be rebuilt from the
 * canvas (diary, joining board, emails...) are not listed until they are built.
 */
export type AppGroup = 'owner' | 'senior' | 'leadNurse' | 'office' | 'hr' | 'accountant' | 'carer' | 'family' | 'member' | 'remote';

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
    case 'family_member': return 'family';
    default: return 'office';
  }
};

export interface AppTab { path: string; en: string; es: string }

const T = (path: string, en: string, es: string): AppTab => ({ path, en, es });

export const TABS: Record<AppGroup, AppTab[]> = {
  owner: [
    T('/dashboard', 'Overview', 'Resumen'),
    T('/all-regions', 'Regions', 'Zonas'),
    T('/client-record', 'Client record', 'Ficha de cliente'),
    T('/sign-off', 'Weekly sign-off', 'Cierre semanal'),
    T('/joining', 'Staff joining', 'Incorporaciones'),
    T('/finance-roi', 'Money', 'Finanzas'),
    T('/hr-personnel', 'People', 'Equipo'),
    T('/applications', 'Recruiting', 'Selección'),
    T('/clients', 'Clients', 'Clientes'),
    T('/schedule', 'Rota', 'Cuadrante'),
    T('/messages', 'Messages', 'Mensajes'),
    T('/documents', 'Documents', 'Documentos'),
    T('/emails', 'Emails and notifications', 'Correos y avisos'),
    T('/settings', 'Settings', 'Ajustes'),
  ],
  senior: [
    T('/dashboard', 'Overview', 'Resumen'),
    T('/client-record', 'Client record', 'Ficha de cliente'),
    T('/remote-calls', 'Welfare calls', 'Llamadas de bienestar'),
    T('/clients', 'Clients', 'Clientes'),
    T('/hr-personnel', 'Staff', 'Personal'),
    T('/schedule', 'Rota', 'Cuadrante'),
    T('/messages', 'Messages', 'Mensajes'),
    T('/documents', 'Documents', 'Documentos'),
  ],
  leadNurse: [
    T('/dashboard', 'Today', 'Hoy'),
    T('/diary', 'Diary', 'Agenda'),
    T('/care-review', 'Care review', 'Revisión por vídeo'),
    T('/schedule', 'Rota', 'Cuadrante'),
    T('/clients', 'Clients', 'Clientes'),
    T('/hr-personnel', 'Staff', 'Personal'),
    T('/applications', 'Recruiting', 'Selección'),
    T('/messages', 'Messages', 'Mensajes'),
    T('/documents', 'Documents', 'Documentos'),
  ],
  office: [
    T('/dashboard', 'This week', 'Esta semana'),
    T('/joining', 'Staff joining', 'Incorporaciones'),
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
  family: [],
  member: [],
  remote: [
    T('/dashboard', "Today's calls", 'Llamadas de hoy'),
    T('/messages', 'Messages', 'Mensajes'),
  ],
};

/**
 * The screens the owner can open with "View as". Members, the home tablet and Angels Remote
 * have no login of their own until the database exists, so this is how they are reached.
 */
export const VIEW_AS: Array<{ key: string; group: AppGroup; path: string; en: string; es: string }> = [
  { key: 'senior', group: 'senior', path: '/dashboard', en: 'Nicki, all regions', es: 'Nicki, todas las zonas' },
  { key: 'leadNurse', group: 'leadNurse', path: '/dashboard', en: 'Lead nurse', es: 'Enfermera responsable' },
  { key: 'office', group: 'office', path: '/dashboard', en: 'Tracy, office', es: 'Tracy, oficina' },
  { key: 'carer', group: 'carer', path: '/dashboard', en: 'Carer phone', es: 'Móvil del cuidador' },
  { key: 'liveIn', group: 'carer', path: '/home-tablet', en: 'Home tablet, live-in carer', es: 'Tableta del hogar, interna' },
  { key: 'family', group: 'family', path: '/dashboard', en: 'Family', es: 'Familia' },
  { key: 'member', group: 'member', path: '/dashboard', en: 'Member', es: 'Cliente' },
  { key: 'memberTablet', group: 'member', path: '/member/tablet', en: 'Member, home tablet', es: 'Cliente, tableta del hogar' },
  { key: 'remote', group: 'remote', path: '/dashboard', en: 'Angels Remote, welfare calls', es: 'Angels Remote, llamadas' },
];
