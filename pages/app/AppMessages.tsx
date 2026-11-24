import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { api } from '../../services/api';
import Thread from '../../components/app/Thread';
import { Chip, PageHead, SampleNote, btnPrimary, btnSecondary, card, L, tx, Bi } from '../../components/app/ui';

/**
 * Messages. Built from docs/design/app/Messages.dc.html and MessagesPhone.dc.html.
 * Sample conversations from the canvas. You can write a reply or a staff-only note to see how
 * the thread behaves; it is kept in memory only and nothing is sent to anyone until the
 * database and email are connected. Translate, attach and hand-over arrive then too.
 */

const copy = {
  en: {
    title: 'Messages,', accent: 'today', sub: 'One conversation per client, shared with the family · sample data',
    filters: ['All', 'Needs reply', 'Families', 'Staff', 'Teams'], list: 'Conversations',
    notWatched: 'Messages are not watched for emergencies. Families see the office phone number here, answered at any hour.',
    staffNote: 'Staff-only note', cannotSee: 'the family cannot see this', you: 'You', read: 'not sent · sample',
    reply: 'Reply to family', replyStaff: 'Reply', note: 'Staff-only note', send: 'Send', add: 'Add note',
    placeholder: 'Write your reply', placeholderNote: 'Write a note only staff can see', writeLabel: 'Message',
    about: 'About this conversation', inConv: 'In this conversation', openClient: 'Open client record', openRota: 'Open rota',
    carersNote: 'Carers are not in family conversations. Nicki and Lee can open any conversation.',
    times: 'Reply times', waiting: 'Family messages waiting', longest: 'Longest wait', hours: '2 hours',
    escalate: 'A family message with no reply after 4 working hours goes to the office.',
    back: 'All conversations', empty: 'No conversations in this group.', realCarer: 'carer', realFamily: 'family', realMember: 'member', waitingReply: 'Needs reply', answered: 'Answered',
    oversightReal: 'You are reading this conversation. The lead nurse or the office answers.',
    oversight: 'You are reading this conversation. The lead nurse answers the family; you can leave a staff-only note.',
  },
  es: {
    title: 'Mensajes,', accent: 'hoy', sub: 'Una conversación por cliente, compartida con la familia · datos de ejemplo',
    filters: ['Todas', 'Por responder', 'Familias', 'Personal', 'Equipos'], list: 'Conversaciones',
    notWatched: 'Los mensajes no se vigilan para urgencias. Las familias ven aquí el teléfono de la oficina, atendido a cualquier hora.',
    staffNote: 'Nota interna', cannotSee: 'la familia no puede verla', you: 'Tú', read: 'no enviado · ejemplo',
    reply: 'Responder a la familia', replyStaff: 'Responder', note: 'Nota interna', send: 'Enviar', add: 'Añadir nota',
    placeholder: 'Escribe tu respuesta', placeholderNote: 'Escribe una nota que solo ve el personal', writeLabel: 'Mensaje',
    about: 'Sobre esta conversación', inConv: 'En esta conversación', openClient: 'Abrir ficha del cliente', openRota: 'Abrir cuadrante',
    carersNote: 'Los cuidadores no están en las conversaciones con familias. Nicki y Lee pueden abrir cualquier conversación.',
    times: 'Tiempos de respuesta', waiting: 'Mensajes de familias en espera', longest: 'Mayor espera', hours: '2 horas',
    escalate: 'Un mensaje de una familia sin respuesta tras 4 horas laborables pasa a la oficina.',
    back: 'Todas las conversaciones', empty: 'No hay conversaciones en este grupo.', realCarer: 'cuidador', realFamily: 'familia', realMember: 'cliente', waitingReply: 'Por responder', answered: 'Respondida',
    oversightReal: 'Estás leyendo esta conversación. Responde la enfermera responsable o la oficina.',
    oversight: 'Estás leyendo esta conversación. La enfermera responsable responde a la familia; tú puedes dejar una nota interna.',
  },
};

type Group = 'family' | 'staff' | 'team';
interface Msg { from: Bi; time: string; text: Bi; kind: 'them' | 'me' | 'note' | 'event' }
interface Conv {
  id: string; group: Group; name: Bi; when: Bi; needsReply?: boolean; unread?: number;
  heading: Bi; meta: Bi; thread: Msg[];
  client?: { title: string; detail: Bi; carer: Bi }; people?: Array<[Bi, Bi]>;
}

const CONVS: Conv[] = [
  {
    id: 'sarah', group: 'family', name: L('Sarah · family of CL0590', 'Sarah · familia de CL0590'), when: L('08:31', '08:31'),
    heading: L('Sarah · daughter of client CL0590', 'Sarah · hija del cliente CL0590'),
    meta: L('Lead family contact · with you and Tracy · saved on the client record', 'Contacto principal de la familia · contigo y con Tracy · guardado en la ficha del cliente'),
    client: { title: 'CL0590', detail: L('Arboleas · hourly care, 7 hours a week', 'Arboleas · cuidado por horas, 7 horas a la semana'), carer: L('Regular carer: Ana M.', 'Cuidadora habitual: Ana M.') },
    people: [
      [L('Sarah, daughter', 'Sarah, hija'), L('Lead contact · sees wellbeing and billing', 'Contacto principal · ve bienestar y facturación')],
      [L('Lead Nurse 1', 'Lead Nurse 1'), L('Owns this conversation', 'Responsable de esta conversación')],
      [L('Tracy, office', 'Tracy, oficina'), L('For invoice questions', 'Para dudas de facturas')],
    ],
    thread: [
      { kind: 'them', from: L('Sarah', 'Sarah'), time: '08:12', text: L('Morning. Mum has a hospital appointment on Friday at 11. Could the carer go with her?', 'Buenos días. Mi madre tiene cita en el hospital el viernes a las 11. ¿Podría acompañarla la cuidadora?') },
      { kind: 'note', from: L('Lead Nurse 1', 'Lead Nurse 1'), time: '08:20', text: L('Ana is free Friday 10:00 to 13:00. Three extra hours, chargeable.', 'Ana está libre el viernes de 10:00 a 13:00. Tres horas extra, facturables.') },
      { kind: 'me', from: L('You', 'Tú'), time: '08:24', text: L('Good morning Sarah. Yes, Ana can go with her on Friday from 10:00 to 13:00. That is 3 extra hours at the usual rate. Shall I book it?', 'Buenos días, Sarah. Sí, Ana puede acompañarla el viernes de 10:00 a 13:00. Son 3 horas extra a la tarifa habitual. ¿Lo reservo?') },
      { kind: 'them', from: L('Sarah', 'Sarah'), time: '08:31', text: L('Yes please, thank you.', 'Sí, por favor, gracias.') },
      { kind: 'event', from: L('', ''), time: '', text: L("Extra visit booked for Friday 10:00 to 13:00 · on the rota and this week's invoice", 'Visita extra reservada para el viernes de 10:00 a 13:00 · en el cuadrante y en la factura de esta semana') },
    ],
  },
  {
    id: 'cl0611', group: 'family', needsReply: true, name: L('Family of CL0611', 'Familia de CL0611'), when: L('Waiting 2 h', 'En espera 2 h'),
    heading: L('Family of client CL0611', 'Familia del cliente CL0611'), meta: L('Written in Spanish · with you and Tracy', 'Escrito en español · contigo y con Tracy'),
    client: { title: 'CL0611', detail: L('Albox · hourly care', 'Albox · cuidado por horas'), carer: L('Saturday visit has no carer yet', 'La visita del sábado aún no tiene cuidador') },
    thread: [{ kind: 'them', from: L('Family', 'Familia'), time: '07:05', text: L('¿A qué hora llega la cuidadora el sábado?', '¿A qué hora llega la cuidadora el sábado?') }],
  },
  {
    id: 'carmen', group: 'staff', needsReply: true, unread: 1, name: L('Carmen P. · carer', 'Carmen P. · cuidadora'), when: L('07:48', '07:48'),
    heading: L('Carmen P. · carer', 'Carmen P. · cuidadora'), meta: L('Direct message', 'Mensaje directo'),
    thread: [{ kind: 'them', from: L('Carmen P.', 'Carmen P.'), time: '07:48', text: L('Can I swap my Saturday shift?', '¿Puedo cambiar mi turno del sábado?') }],
  },
  {
    id: 'team', group: 'team', name: L('Almería care team', 'Equipo de Almería'), when: L('Yesterday', 'Ayer'),
    heading: L('Almería care team', 'Equipo de cuidados de Almería'), meta: L('Team group · read by 21 of 24', 'Grupo del equipo · leído por 21 de 24'),
    thread: [{ kind: 'me', from: L('You', 'Tú'), time: L('Yesterday', 'Ayer').en, text: L("Next week's rota is out.", 'Ya está el cuadrante de la semana que viene.') }],
  },
  {
    id: 'leads', group: 'team', name: L('Lead nurses, Nicki and Lee', 'Enfermeras responsables, Nicki y Lee'), when: L('Yesterday', 'Ayer'),
    heading: L('Lead nurses, Nicki and Lee', 'Enfermeras responsables, Nicki y Lee'), meta: L('Leadership group', 'Grupo de dirección'),
    thread: [{ kind: 'them', from: L('Nicki', 'Nicki'), time: '', text: L('Clinical meeting moved to Thursday.', 'La reunión clínica pasa al jueves.') }],
  },
  {
    id: 'tracy', group: 'staff', name: L('Tracy · office', 'Tracy · oficina'), when: L('Mon', 'Lun'),
    heading: L('Tracy · office', 'Tracy · oficina'), meta: L('Direct message', 'Mensaje directo'),
    thread: [{ kind: 'them', from: L('Tracy', 'Tracy'), time: '', text: L('Invoice query on CL0598, can you check the hours?', 'Duda con la factura de CL0598, ¿puedes revisar las horas?') }],
  },
  {
    id: 'company', group: 'team', name: L('Company announcements', 'Avisos de la empresa'), when: L('Fri', 'Vie'),
    heading: L('Company announcements', 'Avisos de la empresa'), meta: L('Everyone reads, only leadership posts', 'Todos leen, solo publica la dirección'),
    thread: [{ kind: 'them', from: L('Lee', 'Lee'), time: '', text: L('Christmas rota requests are open.', 'Ya se pueden pedir turnos de Navidad.') }],
  },
];

const AppMessages: React.FC<{ oversight?: boolean; userName: string }> = ({ oversight, userName }) => {
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const [filter, setFilter] = useState(0);
  const [openId, setOpenId] = useState<string | null>(oversight ? 'leads' : 'sarah');
  const [phoneList, setPhoneList] = useState(true);
  const [mode, setMode] = useState<'reply' | 'note'>('reply');
  const [draft, setDraft] = useState('');
  const [added, setAdded] = useState<Record<string, Msg[]>>({});

  // Real conversations with carers, families and members (services/api.ts threads).
  const [real, setReal] = useState<Array<{ id: string; threadId: string; group: Group; name: string; last: any; waiting: boolean }>>([]);
  useEffect(() => {
    api.threads.all().then((all) => {
      setReal(Object.keys(all).filter((k) => all[k].length).map((k) => {
        const msgs = all[k]; const last = msgs[msgs.length - 1];
        const who = (msgs.find((m: any) => m.side === 'them') || last).from;
        const kind = k.split(':')[0];
        const label = kind === 'carer' ? c.realCarer : kind === 'family' ? c.realFamily : c.realMember;
        return { id: `real:${k}`, threadId: k, group: (kind === 'carer' ? 'staff' : 'family') as Group, name: `${who} · ${label}`, last, waiting: last.side === 'them' };
      }));
    }).catch(() => setReal([]));
  }, [openId, lang]);
  const realOpen = real.find((r) => r.id === openId);
  const realShown = real.filter((x) => (filter === 1 ? x.waiting : filter === 2 ? x.group === 'family' : filter === 3 ? x.group === 'staff' : filter === 4 ? false : true));

  const needs = CONVS.filter((x) => x.needsReply).length + real.filter((r) => r.waiting).length;
  const shown = CONVS.filter((x) => (filter === 1 ? x.needsReply : filter === 2 ? x.group === 'family' : filter === 3 ? x.group === 'staff' : filter === 4 ? x.group === 'team' : true));
  const conv = CONVS.find((x) => x.id === openId) || CONVS[0];
  const thread = [...conv.thread, ...(added[conv.id] || [])];
  const isFamily = conv.group === 'family';
  // Oversight (Lee, Nicki): family conversations can be read and annotated, not answered.
  const lockedToNote = isFamily && !!oversight;
  const noteMode = isFamily && (mode === 'note' || lockedToNote);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const now = new Date().toLocaleTimeString(lang === 'es' ? 'es-ES' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
    const msg: Msg = { kind: noteMode ? 'note' : 'me', from: L('You', 'Tú'), time: now, text: L(text, text) };
    setAdded((a) => ({ ...a, [conv.id]: [...(a[conv.id] || []), msg] }));
    setDraft('');
  };

  return (
    <>
      <PageHead title={c.title} accent={c.accent} sub={c.sub} />

      <div className="grid gap-5 lg:grid-cols-[320px_1fr] xl:grid-cols-[320px_1fr_300px]">
        {/* Conversation list */}
        <section aria-label={c.list} className={`${card} ${phoneList ? '' : 'hidden lg:block'} p-3`}>
          <div className="flex flex-wrap gap-1.5 px-1 pb-2" role="group" aria-label={c.list}>
            {c.filters.map((f, i) => (
              <button key={f} type="button" aria-pressed={filter === i} onClick={() => setFilter(i)}
                className={`min-h-[40px] rounded-full border px-3 text-sm font-semibold ${filter === i ? 'border-char bg-char text-white' : 'border-[#C9CDD2] bg-white text-ink-soft'}`}>
                {f}{i === 1 ? ` ${needs}` : ''}
              </button>
            ))}
          </div>
          {shown.length + realShown.length === 0 && <p className="p-3 text-sm text-ink-mute">{c.empty}</p>}
          <ul>
            {realShown.map((r) => (
              <li key={r.id}>
                <button type="button" onClick={() => { setOpenId(r.id); setPhoneList(false); }} aria-current={openId === r.id ? 'true' : undefined}
                  className={`flex w-full flex-col gap-0.5 rounded-xl px-3 py-2.5 text-left ${openId === r.id ? 'bg-red-soft' : 'hover:bg-page'}`}>
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-semibold">{r.name}</span>
                    <span className={`shrink-0 text-[13px] ${r.waiting ? 'font-bold text-status-due' : 'text-ink-mute'}`}>{r.waiting ? c.waitingReply : c.answered}</span>
                  </span>
                  <span className="line-clamp-1 text-sm text-ink-soft">{r.last.text}</span>
                </button>
              </li>
            ))}
            {shown.map((x) => {
              const last = x.thread[x.thread.length - 1];
              const active = !realOpen && x.id === conv.id;
              return (
                <li key={x.id}>
                  <button type="button" onClick={() => { setOpenId(x.id); setPhoneList(false); setMode('reply'); }}
                    aria-current={active ? 'true' : undefined}
                    className={`flex w-full flex-col gap-0.5 rounded-xl px-3 py-2.5 text-left ${active ? 'bg-red-soft' : 'hover:bg-page'}`}>
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-semibold">{tx(x.name, lang)}</span>
                      <span className={`shrink-0 text-[13px] ${x.needsReply ? 'font-bold text-status-due' : 'text-ink-mute'}`}>{tx(x.when, lang)}</span>
                    </span>
                    <span className="line-clamp-1 text-sm text-ink-soft">{tx(last.text, lang)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        {realOpen && (
          <div className={`${phoneList ? 'hidden lg:flex' : 'flex'} min-w-0 flex-col gap-3`}>
            <button type="button" onClick={() => setPhoneList(true)} className="min-h-[44px] self-start text-sm font-bold text-red-dark lg:hidden">← {c.back}</button>
            <h2 className="text-[18px] font-bold">{realOpen.name}</h2>
            <Thread threadId={realOpen.threadId} me={userName} side="team" title={realOpen.name} lang={lang}
              readOnly={oversight && realOpen.group === 'family' ? c.oversightReal : undefined} />
          </div>
        )}

        {/* The conversation */}
        <section aria-label={tx(conv.heading, lang)} className={`${card} ${realOpen ? 'hidden' : phoneList ? 'hidden lg:flex' : 'flex'} flex-col p-0`}>
          <div className="border-b border-line p-4">
            <button type="button" onClick={() => setPhoneList(true)} className="mb-1 min-h-[44px] text-sm font-bold text-red-dark lg:hidden">← {c.back}</button>
            <h2 className="text-[18px] font-bold">{tx(conv.heading, lang)}</h2>
            <p className="text-sm text-ink-soft">{tx(conv.meta, lang)}</p>
          </div>
          {isFamily && <p className="border-b border-line bg-page px-4 py-2.5 text-sm text-ink-soft">{c.notWatched}</p>}

          <ol className="flex flex-1 flex-col gap-3 p-4">
            {thread.map((m, i) => {
              if (m.kind === 'event') return <li key={i} className="self-center rounded-full bg-status-ok-soft px-4 py-1.5 text-center text-[13px] font-semibold text-status-ok">{tx(m.text, lang)}</li>;
              if (m.kind === 'note') return (
                <li key={i} className="self-stretch rounded-xl border border-dashed border-[#D9B25A] bg-status-due-soft p-3">
                  <div className="flex items-center gap-1.5 text-[13px] font-bold text-status-due"><Lock className="h-3.5 w-3.5" aria-hidden="true" />{c.staffNote} · {tx(m.from, lang)} · {m.time} · {c.cannotSee}</div>
                  <p className="mt-1">{tx(m.text, lang)}</p>
                </li>
              );
              const mine = m.kind === 'me';
              return (
                <li key={i} className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${mine ? 'self-end bg-char text-white' : 'self-start bg-page'}`}>
                  <div className={`text-[13px] font-semibold ${mine ? 'text-[#C9CDD2]' : 'text-ink-soft'}`}>{tx(m.from, lang)}{m.time ? ` · ${m.time}` : ''}{mine && i >= conv.thread.length ? ` · ${c.read}` : ''}</div>
                  <p>{tx(m.text, lang)}</p>
                </li>
              );
            })}
          </ol>

          <form onSubmit={send} className="border-t border-line p-4">
            {lockedToNote && <p className="mb-2 rounded-xl bg-status-info-soft px-3 py-2 text-sm font-semibold text-status-info">{c.oversight}</p>}
            {isFamily && !lockedToNote && (
              <div className="mb-2 flex gap-2" role="group" aria-label={c.writeLabel}>
                <button type="button" aria-pressed={mode === 'reply'} onClick={() => setMode('reply')} className={`min-h-[40px] rounded-full border px-3.5 text-sm font-semibold ${mode === 'reply' ? 'border-char bg-char text-white' : 'border-[#C9CDD2] bg-white text-ink-soft'}`}>{c.reply}</button>
                <button type="button" aria-pressed={mode === 'note'} onClick={() => setMode('note')} className={`min-h-[40px] rounded-full border px-3.5 text-sm font-semibold ${mode === 'note' ? 'border-status-due bg-status-due-soft text-status-due' : 'border-[#C9CDD2] bg-white text-ink-soft'}`}>{c.note}</button>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              <label className="min-w-[200px] flex-1">
                <span className="sr-only">{c.writeLabel}</span>
                <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={2}
                  placeholder={noteMode ? c.placeholderNote : c.placeholder}
                  className={`w-full rounded-xl border px-3 py-2.5 text-[15px] outline-none focus:border-red-dark ${noteMode ? 'border-[#D9B25A] bg-status-due-soft' : 'border-[#C9CDD2] bg-white'}`} />
              </label>
              <button type="submit" className={`${btnPrimary} self-end`}>{noteMode ? c.add : c.send}</button>
            </div>
          </form>
        </section>

        {/* Context */}
        <aside aria-label={c.about} className={`hidden flex-col gap-5 ${realOpen ? '' : 'xl:flex'}`}>
          {conv.client && (
            <section className={card}>
              <h3 className="text-lg font-bold">{conv.client.title}</h3>
              <p className="text-sm text-ink-soft">{tx(conv.client.detail, lang)}</p>
              <p className="mt-1 text-sm text-ink-soft">{tx(conv.client.carer, lang)}</p>
              <div className="mt-3 flex flex-col gap-2">
                <Link to="/rota" className={`${btnSecondary} min-h-[40px] text-sm`}>{c.openRota}</Link>
                <Link to="/clients" className={`${btnSecondary} min-h-[40px] text-sm`}>{c.openClient}</Link>
              </div>
            </section>
          )}
          {conv.people && (
            <section className={card}>
              <h3 className="font-bold">{c.inConv}</h3>
              <ul className="mt-2 divide-y divide-line">
                {conv.people.map(([n, d]) => (
                  <li key={n.en} className="py-2.5"><div className="font-semibold">{tx(n, lang)}</div><div className="text-sm text-ink-soft">{tx(d, lang)}</div></li>
                ))}
              </ul>
              <p className="mt-2 text-sm text-ink-mute">{c.carersNote}</p>
            </section>
          )}
          <section className={card}>
            <h3 className="font-bold">{c.times}</h3>
            <ul className="mt-2 divide-y divide-line">
              <li className="flex items-center justify-between py-2.5"><span>{c.waiting}</span><Chip tone="due">2</Chip></li>
              <li className="flex items-center justify-between py-2.5"><span>{c.longest}</span><span className="font-bold">{c.hours}</span></li>
            </ul>
            <p className="mt-2 text-sm text-ink-mute">{c.escalate}</p>
          </section>
        </aside>
      </div>

      <SampleNote lang={lang} />
    </>
  );
};

export default AppMessages;
