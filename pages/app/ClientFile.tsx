import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { api } from '../../services/api';
import { Client, Invoice, Shift, Staff, User } from '../../types';
import { displayRegion } from '../../config/regions';
import { Chip, Empty, Field, PageHead, SectionHead, Tone, btnPrimary, btnSecondary, card, fmtDate, fmtMoney, inputCls, tdCls, thCls } from '../../components/app/ui';

/**
 * One client's record, opened from the Clients list (/clients/:id).
 * Layout from docs/design/app/NickiStepThrough.dc.html: breadcrumb, header, then the nine parts
 * of the record as tabs. Every tab shows the client's real record from services/api.ts and says
 * so plainly when a part is empty. Notes, medication, care plan tasks and contacts can be added.
 */

const copy = {
  en: {
    clients: 'Clients', back: 'Back to clients', message: 'Messages', plan: 'Plan a visit', notFound: 'This client is not in the list any more.',
    tabs: ['Overview', 'Care plan', 'Visits', 'Medication', 'Family', 'Care team', 'Messages', 'Documents', 'Invoices'], tabsLabel: 'Parts of the record',
    status: { Active: 'Active', Assessment: 'Assessment', Inactive: 'Inactive', Lead: 'Enquiry' } as Record<string, string>,
    level: { Low: 'Low', Medium: 'Medium', High: 'High', Standard: 'Standard', Pending: 'To assess' } as Record<string, string>,
    details: 'Details', keyFacts: 'Key facts', notes: 'Notes', addNote: 'Add a note', notePh: 'What happened, or what the team should know', save: 'Save', none: 'None recorded',
    k: { need: 'Main need', level: 'Care level', born: 'Born', contact: 'Contact', address: 'Address', billing: 'Pays', gp: 'GP', access: 'Getting in', conditions: 'Conditions', allergies: 'Allergies', dnr: 'Resuscitation wishes', dnrYes: 'Do not resuscitate on file', dnrNo: 'Nothing on file' },
    noNotes: 'No notes yet.',
    planTitle: 'Care plan', pattern: 'Weekly pattern', noPattern: 'No weekly pattern set yet. It is agreed at the assessment.', service: 'Service', from: 'from',
    tasks: 'What the carers do each visit', noTasks: 'No tasks written yet.', addTask: 'Add a task', taskPh: 'For example: wash and dress', required: 'Every visit',
    planNote: 'Sign-off by a lead nurse and review dates arrive with the care records phase.',
    visits: 'Visits and shifts', noVisits: 'No visits planned or done for this client.', cols: ['Date', 'Time', 'Carer', 'Type', 'Status'], noCarer: 'No carer',
    vs: { Scheduled: 'Planned', Confirmed: 'Confirmed', Sent: 'Sent', Draft: 'Draft', Completed: 'Done', 'In Progress': 'Under way', Cancelled: 'Cancelled' } as Record<string, string>,
    meds: 'Medication', noMeds: 'No medication on the record.', addMed: 'Add a medicine', medName: 'Name', dose: 'Dose', freq: 'When', active: 'Current', stopped: 'Stopped',
    medNote: 'Recording each dose as given, refused or not given arrives with the care records phase.',
    family: 'Family and contacts', noContacts: 'No emergency contacts on the record.', addContact: 'Add a contact', cname: 'Name', relation: 'Relationship', phone: 'Phone',
    access: 'Who can see what', noAccess: 'Nobody in the family has app access yet. Family logins arrive with the family phase.',
    al: { 'View Only': 'Billing only', 'Clinical Access': 'Wellbeing only', 'Full Access': 'Everything' } as Record<string, string>,
    team: 'Care team', noTeam: 'Nobody has visited this client yet. The team appears here once visits are planned.', visitsCount: (n: number) => (n === 1 ? '1 visit' : `${n} visits`), docsOk: 'documents in order', docsNot: 'documents need attention',
    msgs: 'Messages', msgsText: 'Each client has one conversation, shared by the family, the lead nurse and the office.', openMsgs: 'Open messages',
    docs: 'Documents', noDocs: 'No documents filed for this client. Contracts and consents are filed here once signing is switched on.',
    invoices: 'Invoices', noInv: 'No invoices for this client.', icols: ['Number', 'Date', 'Total', 'Status'], openMoney: 'Open money',
    is: { Draft: 'Draft', Sent: 'Sent', Overdue: 'Overdue', Paid: 'Paid', Void: 'Void', 'Partially Paid': 'Part paid' } as Record<string, string>,
  },
  es: {
    clients: 'Clientes', back: 'Volver a clientes', message: 'Mensajes', plan: 'Planificar una visita', notFound: 'Este cliente ya no está en la lista.',
    tabs: ['Resumen', 'Plan de cuidados', 'Visitas', 'Medicación', 'Familia', 'Equipo', 'Mensajes', 'Documentos', 'Facturas'], tabsLabel: 'Partes de la ficha',
    status: { Active: 'Activo', Assessment: 'Valoración', Inactive: 'Inactivo', Lead: 'Consulta' } as Record<string, string>,
    level: { Low: 'Bajo', Medium: 'Medio', High: 'Alto', Standard: 'Estándar', Pending: 'Por valorar' } as Record<string, string>,
    details: 'Datos', keyFacts: 'Datos clave', notes: 'Notas', addNote: 'Añadir nota', notePh: 'Qué ha pasado, o qué debe saber el equipo', save: 'Guardar', none: 'Nada registrado',
    k: { need: 'Necesidad principal', level: 'Nivel de cuidado', born: 'Nacimiento', contact: 'Contacto', address: 'Dirección', billing: 'Pago', gp: 'Médico', access: 'Acceso a la casa', conditions: 'Enfermedades', allergies: 'Alergias', dnr: 'Voluntades de reanimación', dnrYes: 'Consta orden de no reanimar', dnrNo: 'No consta nada' },
    noNotes: 'Aún no hay notas.',
    planTitle: 'Plan de cuidados', pattern: 'Pauta semanal', noPattern: 'Aún no hay pauta semanal. Se acuerda en la valoración.', service: 'Servicio', from: 'desde',
    tasks: 'Qué hacen las cuidadoras en cada visita', noTasks: 'Aún no hay tareas escritas.', addTask: 'Añadir tarea', taskPh: 'Por ejemplo: aseo y vestido', required: 'En cada visita',
    planNote: 'La firma de la enfermera responsable y las fechas de revisión llegan con la fase de registros de cuidados.',
    visits: 'Visitas y turnos', noVisits: 'No hay visitas previstas ni hechas para este cliente.', cols: ['Fecha', 'Hora', 'Cuidador', 'Tipo', 'Estado'], noCarer: 'Sin cuidador',
    vs: { Scheduled: 'Prevista', Confirmed: 'Confirmada', Sent: 'Enviada', Draft: 'Borrador', Completed: 'Hecha', 'In Progress': 'En curso', Cancelled: 'Cancelada' } as Record<string, string>,
    meds: 'Medicación', noMeds: 'No hay medicación en la ficha.', addMed: 'Añadir medicamento', medName: 'Nombre', dose: 'Dosis', freq: 'Cuándo', active: 'Actual', stopped: 'Retirado',
    medNote: 'Registrar cada dosis como dada, rechazada o no dada llega con la fase de registros de cuidados.',
    family: 'Familia y contactos', noContacts: 'No hay contactos de urgencia en la ficha.', addContact: 'Añadir contacto', cname: 'Nombre', relation: 'Parentesco', phone: 'Teléfono',
    access: 'Quién ve qué', noAccess: 'Nadie de la familia tiene acceso a la aplicación todavía. Los accesos de familia llegan con la fase de familias.',
    al: { 'View Only': 'Solo facturación', 'Clinical Access': 'Solo bienestar', 'Full Access': 'Todo' } as Record<string, string>,
    team: 'Equipo de cuidados', noTeam: 'Nadie ha visitado aún a este cliente. El equipo aparece aquí cuando se planifican visitas.', visitsCount: (n: number) => (n === 1 ? '1 visita' : `${n} visitas`), docsOk: 'documentos en regla', docsNot: 'documentos por revisar',
    msgs: 'Mensajes', msgsText: 'Cada cliente tiene una conversación, compartida por la familia, la enfermera responsable y la oficina.', openMsgs: 'Abrir mensajes',
    docs: 'Documentos', noDocs: 'No hay documentos archivados para este cliente. Los contratos y consentimientos se archivan aquí cuando se active la firma.',
    invoices: 'Facturas', noInv: 'No hay facturas de este cliente.', icols: ['Número', 'Fecha', 'Total', 'Estado'], openMoney: 'Abrir finanzas',
    is: { Draft: 'Borrador', Sent: 'Enviada', Overdue: 'Vencida', Paid: 'Pagada', Void: 'Anulada', 'Partially Paid': 'Pago parcial' } as Record<string, string>,
  },
};

const statusTone: Record<string, Tone> = { Active: 'ok', Assessment: 'info', Inactive: 'grey', Lead: 'due' };
const invTone: Record<string, Tone> = { Paid: 'ok', Overdue: 'red', Sent: 'info', 'Partially Paid': 'due' };
const visTone: Record<string, Tone> = { Completed: 'ok', 'In Progress': 'info', Confirmed: 'ok', Draft: 'due' };

const ClientFile: React.FC<{ user: User; canMoney?: boolean }> = ({ user, canMoney }) => {
  const { id } = useParams<{ id: string }>();
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const [client, setClient] = useState<Client | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [tab, setTab] = useState(0);
  const [note, setNote] = useState('');
  const [task, setTask] = useState('');
  const [med, setMed] = useState({ name: '', dosage: '', frequency: '' });
  const [contact, setContact] = useState({ name: '', relationship: '', phone: '' });

  const load = () => api.clients.list().then((list) => { setClient(list.find((x) => x.id === id) || null); setLoaded(true); }).catch(() => setLoaded(true));
  useEffect(() => {
    load();
    api.shifts.list().then((all) => setShifts(all.filter((s) => s.clientId === id).sort((a, b) => (b.date + b.startTime).localeCompare(a.date + a.startTime)))).catch(() => {});
    api.staff.list().then(setStaff).catch(() => {});
    api.invoices.list().then((all) => setInvoices(all.filter((i) => i.clientId === id))).catch(() => {});
  }, [id]);

  if (!loaded) return null;
  if (!client) return (<><Empty>{c.notFound}</Empty><Link to="/clients" className={`${btnSecondary} self-start`}>{c.back}</Link></>);

  const update = async (data: Partial<Client>) => { await api.clients.update(client.id, data); await load(); };
  const addNote = async (e: React.FormEvent) => { e.preventDefault(); if (!note.trim()) return; await update({ recentNotes: [{ id: `n${Date.now()}`, date: new Date().toISOString(), category: 'General', content: note.trim(), isFlagged: false, createdBy: user.name }, ...(client.recentNotes || [])] }); setNote(''); };
  const addTask = async (e: React.FormEvent) => { e.preventDefault(); if (!task.trim()) return; await update({ careTasks: [...(client.careTasks || []), { id: `t${Date.now()}`, title: task.trim(), category: 'General', isRequired: true, isCompleted: false }] }); setTask(''); };
  const addMed = async (e: React.FormEvent) => { e.preventDefault(); if (!med.name.trim()) return; await update({ medications: [...(client.medications || []), { ...med, name: med.name.trim(), active: true }] }); setMed({ name: '', dosage: '', frequency: '' }); };
  const addContact = async (e: React.FormEvent) => { e.preventDefault(); if (!contact.name.trim()) return; await update({ emergencyContacts: [...(client.emergencyContacts || []), contact] }); setContact({ name: '', relationship: '', phone: '' }); };

  const staffOf = (sid: string) => staff.find((s) => s.id === sid);
  const teamIds = Array.from(new Set(shifts.map((s) => s.staffId).filter(Boolean)));
  const rows = (pairs: Array<[string, string]>) => (
    <dl className="mt-2 divide-y divide-line">
      {pairs.map(([k, v]) => <div key={k} className="grid gap-1 py-2.5 sm:grid-cols-[170px_1fr]"><dt className="text-sm font-semibold text-ink-soft">{k}</dt><dd className="break-words">{v || c.none}</dd></div>)}
    </dl>
  );
  const invTotal = (i: Invoice) => Number((i as any).total ?? i.subtotal + (i.taxAmount ?? i.taxTotal ?? 0));

  return (
    <>
      <nav aria-label={c.clients} className="flex flex-wrap items-center gap-1.5 text-sm text-ink-soft">
        <Link to="/clients" className="inline-flex min-h-[44px] items-center font-semibold text-red-dark hover:text-red-deep">{c.clients}</Link>
        <span aria-hidden="true">›</span><span>{displayRegion(client.region)}</span>
        <span aria-hidden="true">›</span><span className="font-semibold text-ink">{client.firstName} {client.lastName}</span>
      </nav>

      <PageHead title={`${client.firstName} ${client.lastName},`} accent={client.city} sub={[displayRegion(client.region), client.primaryCondition, c.level[client.careLevel] || client.careLevel].filter(Boolean).join(' · ')}>
        <Chip tone={statusTone[client.status] || 'grey'}>{c.status[client.status] || client.status}</Chip>
        <Link to="/messages" className={btnSecondary}>{c.message}</Link>
        <Link to="/rota" className={btnPrimary}>{c.plan}</Link>
      </PageHead>

      <div className="flex gap-1 overflow-x-auto border-b border-line" role="tablist" aria-label={c.tabsLabel}>
        {c.tabs.map((t, i) => (
          <button key={t} type="button" role="tab" aria-selected={tab === i} onClick={() => setTab(i)}
            className={`min-h-[44px] whitespace-nowrap border-b-[3px] px-3.5 text-[15px] ${tab === i ? 'border-red font-bold text-ink' : 'border-transparent font-medium text-ink-soft hover:text-ink'}`}>{t}</button>
        ))}
      </div>

      {tab === 0 && (
        <div className="grid gap-5 lg:grid-cols-2">
          <section className={card}>
            <SectionHead title={c.details} />
            {rows([[c.k.need, client.primaryCondition], [c.k.level, c.level[client.careLevel] || client.careLevel], [c.k.born, fmtDate(client.dob, lang)], [c.k.contact, [client.phone, client.email].filter(Boolean).join(' · ')], [c.k.address, [client.address, client.postalCode, client.city].filter(Boolean).join(', ')], [c.k.billing, client.billingType]])}
          </section>
          <section className={card}>
            <SectionHead title={c.keyFacts} />
            {rows([[c.k.conditions, (client.medicalConditions || []).map((m) => m.name).join(', ')], [c.k.allergies, (client.allergies || []).join(', ')], [c.k.dnr, client.dnrStatus ? c.k.dnrYes : c.k.dnrNo], [c.k.gp, [client.gpName, client.gpClinic, client.gpPhone].filter(Boolean).join(' · ')], [c.k.access, client.accessInstructions || '']])}
          </section>
          <section className={`${card} lg:col-span-2`}>
            <SectionHead title={c.notes} right={<Chip>{(client.recentNotes || []).length}</Chip>} />
            <form onSubmit={addNote} className="mt-2 flex flex-wrap gap-2">
              <label className="min-w-[220px] flex-1"><span className="sr-only">{c.addNote}</span><input value={note} onChange={(e) => setNote(e.target.value)} placeholder={c.notePh} className={inputCls} /></label>
              <button type="submit" className={btnPrimary}>{c.addNote}</button>
            </form>
            {(client.recentNotes || []).length === 0 ? <p className="mt-3 text-ink-soft">{c.noNotes}</p> : (
              <ul className="mt-2 divide-y divide-line">
                {(client.recentNotes || []).map((n) => <li key={n.id} className="py-2.5"><div className="text-sm font-semibold text-ink-soft">{[n.createdBy, fmtDate(n.date, lang)].filter(Boolean).join(' · ')}</div><div>{n.content}</div></li>)}
              </ul>
            )}
          </section>
        </div>
      )}

      {tab === 1 && (
        <div className="grid gap-5 lg:grid-cols-2">
          <section className={card}>
            <SectionHead title={c.pattern} />
            {!client.careRequirement || !(client.careRequirement.weeklyPattern || []).length ? <p className="mt-2 text-ink-soft">{c.noPattern}</p> : (
              <>
                <p className="mt-1 text-ink-soft">{c.service}: {client.careRequirement.serviceType} · {c.from} {fmtDate(client.careRequirement.startDate, lang)}</p>
                <ul className="mt-2 divide-y divide-line">{client.careRequirement.weeklyPattern.map((s, i) => <li key={i} className="flex justify-between gap-3 py-2.5"><span className="font-semibold">{s.day}</span><span className="tabular-nums">{[s.startTime, s.endTime].filter(Boolean).join(' – ')}</span></li>)}</ul>
              </>
            )}
          </section>
          <section className={card}>
            <SectionHead title={c.tasks} right={<Chip>{(client.careTasks || []).length}</Chip>} />
            <form onSubmit={addTask} className="mt-2 flex flex-wrap gap-2">
              <label className="min-w-[200px] flex-1"><span className="sr-only">{c.addTask}</span><input value={task} onChange={(e) => setTask(e.target.value)} placeholder={c.taskPh} className={inputCls} /></label>
              <button type="submit" className={btnPrimary}>{c.addTask}</button>
            </form>
            {(client.careTasks || []).length === 0 ? <p className="mt-3 text-ink-soft">{c.noTasks}</p> : (
              <ul className="mt-2 divide-y divide-line">{(client.careTasks || []).map((t) => <li key={t.id} className="flex items-center justify-between gap-3 py-2.5"><span>{t.title}</span>{t.isRequired && <Chip>{c.required}</Chip>}</li>)}</ul>
            )}
            <p className="mt-3 text-sm text-ink-mute">{c.planNote}</p>
          </section>
        </div>
      )}

      {tab === 2 && (
        <section className={card}>
          <SectionHead title={c.visits} right={<Link to="/rota" className={`${btnSecondary} min-h-[40px] text-sm`}>{c.plan}</Link>} />
          {shifts.length === 0 ? <div className="mt-3"><Empty>{c.noVisits}</Empty></div> : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-[15px]">
                <thead><tr className="border-b border-line">{c.cols.map((h) => <th key={h} scope="col" className={thCls}>{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-line">
                  {shifts.map((s) => { const st = staffOf(s.staffId); return (
                    <tr key={s.id}>
                      <td className={`${tdCls} tabular-nums`}>{fmtDate(s.date, lang)}</td>
                      <td className={`${tdCls} tabular-nums`}>{s.startTime} – {s.endTime}</td>
                      <td className={tdCls}>{st ? `${st.firstName} ${st.lastName}` : c.noCarer}</td>
                      <td className={tdCls}>{s.type}</td>
                      <td className={tdCls}><Chip tone={visTone[s.status] || 'grey'}>{c.vs[s.status] || s.status}</Chip></td>
                    </tr>); })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {tab === 3 && (
        <section className={card}>
          <SectionHead title={c.meds} right={<Chip>{(client.medications || []).length}</Chip>} />
          <form onSubmit={addMed} className="mt-2 grid gap-3 sm:grid-cols-[1.4fr_1fr_1fr_auto] sm:items-end">
            <Field label={c.medName}><input required value={med.name} onChange={(e) => setMed({ ...med, name: e.target.value })} className={inputCls} /></Field>
            <Field label={c.dose}><input value={med.dosage} onChange={(e) => setMed({ ...med, dosage: e.target.value })} className={inputCls} /></Field>
            <Field label={c.freq}><input value={med.frequency} onChange={(e) => setMed({ ...med, frequency: e.target.value })} className={inputCls} /></Field>
            <button type="submit" className={btnPrimary}>{c.addMed}</button>
          </form>
          {(client.medications || []).length === 0 ? <p className="mt-3 text-ink-soft">{c.noMeds}</p> : (
            <ul className="mt-3 divide-y divide-line">
              {(client.medications || []).map((m, i) => <li key={i} className="flex flex-wrap items-center justify-between gap-2 py-2.5"><span><span className="font-semibold">{m.name}</span><span className="text-ink-soft">{[m.dosage, m.frequency].filter(Boolean).length ? ` · ${[m.dosage, m.frequency].filter(Boolean).join(' · ')}` : ''}</span></span><Chip tone={m.active ? 'ok' : 'grey'}>{m.active ? c.active : c.stopped}</Chip></li>)}
            </ul>
          )}
          <p className="mt-3 text-sm text-ink-mute">{c.medNote}</p>
        </section>
      )}

      {tab === 4 && (
        <div className="grid gap-5 lg:grid-cols-2">
          <section className={card}>
            <SectionHead title={c.family} right={<Chip>{(client.emergencyContacts || []).length}</Chip>} />
            <form onSubmit={addContact} className="mt-2 grid gap-3 sm:grid-cols-3">
              <Field label={c.cname}><input required value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} className={inputCls} /></Field>
              <Field label={c.relation}><input value={contact.relationship} onChange={(e) => setContact({ ...contact, relationship: e.target.value })} className={inputCls} /></Field>
              <Field label={c.phone}><input type="tel" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} className={inputCls} /></Field>
              <div className="sm:col-span-3"><button type="submit" className={btnPrimary}>{c.addContact}</button></div>
            </form>
            {(client.emergencyContacts || []).length === 0 ? <p className="mt-3 text-ink-soft">{c.noContacts}</p> : (
              <ul className="mt-3 divide-y divide-line">{(client.emergencyContacts || []).map((e, i) => <li key={i} className="py-2.5"><div className="font-semibold">{e.name}</div><div className="text-sm text-ink-soft">{[e.relationship, e.phone, e.email].filter(Boolean).join(' · ')}</div></li>)}</ul>
            )}
          </section>
          <section className={card}>
            <SectionHead title={c.access} />
            {(client.familyAccess || []).length === 0 ? <p className="mt-2 text-ink-soft">{c.noAccess}</p> : (
              <ul className="mt-2 divide-y divide-line">{(client.familyAccess || []).map((f) => <li key={f.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5"><span><span className="font-semibold">{f.name}</span><span className="text-ink-soft"> · {f.relationship}</span></span><Chip tone="info">{c.al[f.accessLevel] || f.accessLevel}</Chip></li>)}</ul>
            )}
          </section>
        </div>
      )}

      {tab === 5 && (
        <section className={card}>
          <SectionHead title={c.team} right={<Link to="/team" className={`${btnSecondary} min-h-[40px] text-sm`}>{lang === 'es' ? 'Abrir equipo' : 'Open team'}</Link>} />
          {teamIds.length === 0 ? <div className="mt-3"><Empty>{c.noTeam}</Empty></div> : (
            <ul className="mt-2 divide-y divide-line">
              {teamIds.map((sid) => { const st = staffOf(sid); if (!st) return null; const n = shifts.filter((s) => s.staffId === sid).length; const ok = st.complianceStatus === 'Compliant'; return (
                <li key={sid} className="flex flex-wrap items-center gap-3 py-3">
                  <div aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-page text-sm font-bold text-ink-soft">{st.firstName[0]}{st.lastName[0]}</div>
                  <div className="min-w-[180px] flex-1"><div className="font-semibold">{st.firstName} {st.lastName} · {st.role}</div><div className="text-sm text-ink-soft">{c.visitsCount(n)}</div></div>
                  <Chip tone={ok ? 'ok' : 'due'}>{ok ? c.docsOk : c.docsNot}</Chip>
                </li>); })}
            </ul>
          )}
        </section>
      )}

      {tab === 6 && (
        <section className={card}>
          <SectionHead title={c.msgs} />
          <p className="mt-1 text-ink-soft">{c.msgsText}</p>
          <Link to="/messages" className={`${btnPrimary} mt-3`}>{c.openMsgs}</Link>
        </section>
      )}

      {tab === 7 && (
        <section className={card}>
          <SectionHead title={c.docs} right={<Chip>{(client.documents || []).length}</Chip>} />
          {(client.documents || []).length === 0 ? <div className="mt-3"><Empty>{c.noDocs}</Empty></div> : (
            <ul className="mt-2 divide-y divide-line">{(client.documents || []).map((d) => <li key={d.id} className="flex flex-wrap justify-between gap-2 py-2.5"><span className="font-semibold">{d.name}</span><span className="text-sm text-ink-soft">{[d.type, fmtDate(d.date, lang)].filter(Boolean).join(' · ')}</span></li>)}</ul>
          )}
        </section>
      )}

      {tab === 8 && (
        <section className={card}>
          <SectionHead title={c.invoices} right={canMoney ? <Link to="/money" className={`${btnSecondary} min-h-[40px] text-sm`}>{c.openMoney}</Link> : undefined} />
          {invoices.length === 0 ? <div className="mt-3"><Empty>{c.noInv}</Empty></div> : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[480px] text-left text-[15px]">
                <thead><tr className="border-b border-line">{c.icols.map((h) => <th key={h} scope="col" className={thCls}>{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-line">
                  {invoices.map((i) => <tr key={i.id}><td className={`${tdCls} font-semibold tabular-nums`}>{i.number}</td><td className={`${tdCls} tabular-nums`}>{fmtDate(i.date, lang)}</td><td className={`${tdCls} font-semibold tabular-nums`}>{fmtMoney(invTotal(i), lang)}</td><td className={tdCls}><Chip tone={invTone[i.status] || 'grey'}>{c.is[i.status] || i.status}</Chip></td></tr>)}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </>
  );
};

export default ClientFile;
