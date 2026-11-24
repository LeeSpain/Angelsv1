import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Lang, btnPrimary, card } from './ui';

/**
 * One real conversation between a carer or a family and the Angels team, kept through
 * services/api.ts (threads). Used on the carer phone, the family dashboard and, from the
 * team's side, in Messages.
 */
const copy = {
  en: { empty: 'No messages yet. Write the first one.', ph: 'Write a message', send: 'Send', label: 'Message', you: 'You', team: 'Angels team',
        note: 'Messages are not watched for emergencies. For anything urgent, call the office. If a life is in danger, call 112.' },
  es: { empty: 'Aún no hay mensajes. Escribe el primero.', ph: 'Escribe un mensaje', send: 'Enviar', label: 'Mensaje', you: 'Tú', team: 'Equipo de Angels',
        note: 'Los mensajes no se vigilan para urgencias. Para algo urgente, llama a la oficina. Si una vida corre peligro, llama al 112.' },
};

const Thread: React.FC<{ threadId: string; me: string; side: 'them' | 'team'; title: string; lang: Lang; showNote?: boolean; readOnly?: string }> = ({ threadId, me, side, title, lang, showNote, readOnly }) => {
  const c = copy[lang];
  const [msgs, setMsgs] = useState<any[]>([]);
  const [text, setText] = useState('');
  const load = () => api.threads.get(threadId).then(setMsgs).catch(() => setMsgs([]));
  useEffect(() => { load(); }, [threadId]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    await api.threads.send(threadId, me, side, text.trim(), title);
    setText(''); await load();
  };
  const time = (iso: string) => new Date(iso).toLocaleString(lang === 'es' ? 'es-ES' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  return (
    <section className={`${card} flex flex-col p-0`}>
      {showNote && <p className="rounded-t-2xl border-b border-line bg-page px-4 py-2.5 text-sm text-ink-soft">{c.note}</p>}
      <ol className="flex min-h-[220px] flex-1 flex-col gap-3 p-4">
        {msgs.length === 0 && <li className="m-auto text-center text-ink-soft">{c.empty}</li>}
        {msgs.map((m) => {
          const mine = m.side === side;
          return (
            <li key={m.id} className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${mine ? 'self-end bg-char text-white' : 'self-start bg-page'}`}>
              <div className={`text-[13px] font-semibold ${mine ? 'text-[#C9CDD2]' : 'text-ink-soft'}`}>{mine ? c.you : m.side === 'team' ? `${c.team} · ${m.from}` : m.from} · {time(m.at)}</div>
              <p className="whitespace-pre-wrap break-words">{m.text}</p>
            </li>
          );
        })}
      </ol>
      {readOnly ? <p className="border-t border-line px-4 py-3 text-sm font-semibold text-status-info">{readOnly}</p> : (
      <form onSubmit={send} className="flex flex-wrap gap-2 border-t border-line p-4">
        <label className="min-w-[180px] flex-1"><span className="sr-only">{c.label}</span>
          <textarea rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder={c.ph} className="w-full rounded-xl border border-[#C9CDD2] px-3 py-2.5 text-[15px] outline-none focus:border-red-dark" />
        </label>
        <button type="submit" className={`${btnPrimary} self-end`}>{c.send}</button>
      </form>
      )}
    </section>
  );
};

export default Thread;
