import { UserRole } from '../types';

/**
 * The signed-in app: which screen group each role belongs to, and the tabs each group sees.
 * Follows the "Angels dashboards" canvas (docs/design/app/). Each role has its own menu;
 * the old one-menu-for-everyone sidebar is gone.
 *
 * Tabs only ever point at a screen that exists.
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
  // Recruiting and Joining are reached from Team, Sign-off from Money, Emails from Settings.
  owner: [
    T('/dashboard', 'Overview', 'Resumen'),
    T('/all-regions', 'Regions', 'Zonas'),
    T('/enquiries', 'Enquiries', 'Consultas'),
    T('/clients', 'Clients', 'Clientes'),
    T('/rota', 'Rota', 'Cuadrante'),
    T('/team', 'Team', 'Equipo'),
    T('/money', 'Money', 'Finanzas'),
    T('/incidents', 'Incidents', 'Incidentes'),
    T('/requests', 'Requests', 'Peticiones'),
    T('/messages', 'Messages', 'Mensajes'),
    T('/documents', 'Documents', 'Documentos'),
    T('/settings', 'Settings', 'Ajustes'),
  ],
  senior: [
    T('/dashboard', 'Overview', 'Resumen'),
    T('/enquiries', 'Enquiries', 'Consultas'),
    T('/clients', 'Clients', 'Clientes'),
    T('/rota', 'Rota', 'Cuadrante'),
    T('/team', 'Team', 'Equipo'),
    T('/money', 'Money', 'Finanzas'),
    T('/incidents', 'Incidents', 'Incidentes'),
    T('/requests', 'Requests', 'Peticiones'),
    T('/messages', 'Messages', 'Mensajes'),
    T('/documents', 'Documents', 'Documentos'),
    T('/settings', 'Settings', 'Ajustes'),
  ],
  leadNurse: [
    T('/dashboard', 'Today', 'Hoy'),
    T('/diary', 'Diary', 'Agenda'),
    T('/enquiries', 'Enquiries', 'Consultas'),
    T('/clients', 'Clients', 'Clientes'),
    T('/rota', 'Rota', 'Cuadrante'),
    T('/team', 'Team', 'Equipo'),
    T('/incidents', 'Incidents', 'Incidentes'),
    T('/requests', 'Requests', 'Peticiones'),
    T('/messages', 'Messages', 'Mensajes'),
    T('/documents', 'Documents', 'Documentos'),
    T('/settings', 'Settings', 'Ajustes'),
  ],
  office: [
    T('/dashboard', 'This week', 'Esta semana'),
    T('/enquiries', 'Enquiries', 'Consultas'),
    T('/clients', 'Clients', 'Clientes'),
    T('/rota', 'Rota', 'Cuadrante'),
    T('/team', 'Team', 'Equipo'),
    T('/money', 'Money', 'Finanzas'),
    T('/incidents', 'Incidents', 'Incidentes'),
    T('/requests', 'Requests', 'Peticiones'),
    T('/messages', 'Messages', 'Mensajes'),
    T('/documents', 'Documents', 'Documentos'),
    T('/settings', 'Settings', 'Ajustes'),
  ],
  hr: [
    T('/dashboard', 'Team', 'Equipo'),
    T('/joining', 'Joining', 'Altas'),
    T('/recruiting', 'Recruiting', 'Selección'),
    T('/rota', 'Rota', 'Cuadrante'),
    T('/requests', 'Requests', 'Peticiones'),
    T('/messages', 'Messages', 'Mensajes'),
    T('/documents', 'Documents', 'Documentos'),
    T('/settings', 'Settings', 'Ajustes'),
  ],
  accountant: [
    T('/dashboard', 'Money', 'Finanzas'),
    T('/documents', 'Documents', 'Documentos'),
    T('/settings', 'Settings', 'Ajustes'),
  ],
  carer: [],
  family: [],
  member: [],
  remote: [
    T('/dashboard', "Today's calls", 'Llamadas de hoy'),
  ],
};

/**
 * The screens the owner can open with "View as". Members, the home tablet and Angels Remote
 * have no login of their own until the database exists, so this is how they are reached.
 */
export const VIEW_AS: Array<{ key: string; group: AppGroup; path: string; en: string; es: string }> = [
  { key: 'senior', group: 'senior', path: '/dashboard', en: 'Nicki, clinical advisor', es: 'Nicki, asesora clínica' },
  { key: 'leadNurse', group: 'leadNurse', path: '/dashboard', en: 'Lead nurse', es: 'Enfermera responsable' },
  { key: 'office', group: 'office', path: '/dashboard', en: 'Tracy, office', es: 'Tracy, oficina' },
  { key: 'carer', group: 'carer', path: '/dashboard', en: 'Carer phone', es: 'Móvil del cuidador' },
  { key: 'liveIn', group: 'carer', path: '/home-tablet', en: 'Home tablet, live-in carer', es: 'Tableta del hogar, interna' },
  { key: 'family', group: 'family', path: '/dashboard', en: 'Family', es: 'Familia' },
  { key: 'member', group: 'member', path: '/dashboard', en: 'Member', es: 'Cliente' },
  { key: 'memberTablet', group: 'member', path: '/member/tablet', en: 'Member, home tablet', es: 'Cliente, tableta del hogar' },
  { key: 'remote', group: 'remote', path: '/dashboard', en: 'Angels Remote, welfare calls', es: 'Angels Remote, llamadas' },
];
