import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mic, MicOff, PhoneOff, UserPlus, Video, VideoOff, Volume2 } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import Standalone from '../../components/app/Standalone';
import { Chip, PageHead, SampleNote, btnPrimary, btnSecondary, card } from '../../components/app/ui';

/**
 * The three video call screens. Built from docs/design/app/VideoIncomingTablet.dc.html,
 * VideoCallPhone.dc.html and VideoCareReview.dc.html.
 * There is no camera, microphone or call here: these show the layout and the controls only.
 * Real calls need a video provider and the lawyer's line on video (phase 5 of the brief).
 */

const copy = {
  en: {
    calling: 'Sarah is', callingAccent: 'calling', who: 'Your daughter · video call', answer: 'Answer', notNow: 'Not now',
    ringNote: 'Sofía can answer for you. If nobody answers, Sarah is told and can leave you a message.',
    ringSample: 'Sample screen · only family you have approved can call this tablet',
    mum: 'Mum', status: '04:12 · good connection', notRecorded: 'Not recorded', videoOf: '[live video of Mum from the home tablet]', you: '[you]',
    withHer: 'Sofía is with her', addNurse: 'Add Lead Nurse 1 to the call', mute: 'Mute', unmute: 'Unmute', camOff: 'Camera off', camOn: 'Camera on', sound: 'Sound only', end: 'End call',
    phoneSample: 'Sample screen. If the picture breaks up, the call carries on with sound only.',
    rvTitle: 'Care review,', rvAccent: 'by video', rvSub: 'Client CL0537 · video call · 18 minutes · sample screen', logged: 'Logged on the client record',
    tabletVideo: '[live video from the home tablet]', clientWith: 'The client, with Sofía V. · Los Gallardos', sarah: 'Sarah, daughter · abroad', nurse: 'Lead Nurse 1',
    add: 'Add someone', showPlan: 'Show care plan', notesTitle: 'Review, as you talk', onlyYou: 'Only you can see these notes during the call',
    fields: ["The last 4 weeks, from the carers' records", 'Moving about and falls', 'Eating and medication', 'What the client and family want changed', 'What we agreed'],
    save: 'Save to the care record', summary: 'Send a summary to the family', saved: 'There is no live call on this sample screen, and nothing was saved or sent.',
  },
  es: {
    calling: 'Sarah te', callingAccent: 'llama', who: 'Tu hija · videollamada', answer: 'Contestar', notNow: 'Ahora no',
    ringNote: 'Sofía puede contestar por ti. Si nadie contesta, se avisa a Sarah y puede dejarte un mensaje.',
    ringSample: 'Pantalla de ejemplo · solo la familia que has aprobado puede llamar a esta tableta',
    mum: 'Mamá', status: '04:12 · buena conexión', notRecorded: 'No se graba', videoOf: '[vídeo en directo de mamá desde la tableta del hogar]', you: '[tú]',
    withHer: 'Sofía está con ella', addNurse: 'Añadir a Lead Nurse 1 a la llamada', mute: 'Silenciar', unmute: 'Activar micro', camOff: 'Apagar cámara', camOn: 'Encender cámara', sound: 'Solo sonido', end: 'Colgar',
    phoneSample: 'Pantalla de ejemplo. Si la imagen se corta, la llamada sigue solo con sonido.',
    rvTitle: 'Revisión de cuidados,', rvAccent: 'por vídeo', rvSub: 'Cliente CL0537 · videollamada · 18 minutos · pantalla de ejemplo', logged: 'Anotada en la ficha del cliente',
    tabletVideo: '[vídeo en directo desde la tableta del hogar]', clientWith: 'El cliente, con Sofía V. · Los Gallardos', sarah: 'Sarah, hija · en el extranjero', nurse: 'Lead Nurse 1',
    add: 'Añadir a alguien', showPlan: 'Mostrar plan de cuidados', notesTitle: 'Revisión, mientras habláis', onlyYou: 'Solo tú ves estas notas durante la llamada',
    fields: ['Las últimas 4 semanas, según los registros de las cuidadoras', 'Movilidad y caídas', 'Comida y medicación', 'Qué quieren cambiar el cliente y la familia', 'Qué hemos acordado'],
    save: 'Guardar en la ficha de cuidados', summary: 'Enviar un resumen a la familia', saved: 'En esta pantalla de ejemplo no hay llamada real, y no se ha guardado ni enviado nada.',
  },
};

const useCopy = () => { const { language } = useLanguage(); const lang: 'en' | 'es' = language === 'es' ? 'es' : 'en'; return { c: copy[lang], lang }; };
const round = 'flex min-h-[56px] min-w-[56px] flex-col items-center justify-center gap-1 rounded-2xl px-3 text-[13px] font-semibold';

/** Ringing on the member's home tablet. */
export const VideoIncomingTablet: React.FC = () => {
  const { c } = useCopy();
  const navigate = useNavigate();
  return (
    <Standalone warm width="tablet" bare>
      <div className="flex min-h-[80vh] flex-col items-center justify-center gap-6 text-center">
        <div aria-hidden="true" className="flex h-36 w-36 items-center justify-center rounded-full bg-red-soft text-6xl font-bold text-red-deep">S</div>
        <h1 className="text-[48px] font-extrabold leading-[56px] tracking-[-0.02em]">{c.calling} <span className="font-display font-normal italic text-red">{c.callingAccent}</span></h1>
        <p className="text-[24px] text-ink-soft">{c.who}</p>
        <div className="flex w-full max-w-[640px] flex-wrap gap-4">
          <button type="button" onClick={() => navigate('/family/call')} className="min-h-[96px] flex-1 basis-[220px] rounded-3xl bg-status-ok text-[30px] font-extrabold text-white">{c.answer}</button>
          <button type="button" onClick={() => navigate('/member/tablet')} className="min-h-[96px] flex-1 basis-[220px] rounded-3xl border-2 border-[#C9CDD2] bg-white text-[30px] font-extrabold">{c.notNow}</button>
        </div>
        <p className="max-w-[560px] text-[20px] text-ink-soft">{c.ringNote}</p>
        <p className="text-[15px] text-ink-mute">{c.ringSample}</p>
      </div>
    </Standalone>
  );
};

/** The call, on a family member's phone. */
export const VideoCallPhone: React.FC = () => {
  const { c } = useCopy();
  const navigate = useNavigate();
  const [muted, setMuted] = useState(false);
  const [cam, setCam] = useState(true);
  const [soundOnly, setSoundOnly] = useState(false);
  const [added, setAdded] = useState(false);
  return (
    <Standalone dark width="phone" bare>
      <div className="flex min-h-[88vh] flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <div><h1 className="text-[26px] font-extrabold">{c.mum}</h1><p className="text-sm text-[#C9CDD2]">{c.status}</p></div>
          <Chip>{c.notRecorded}</Chip>
        </div>
        <div className="relative flex flex-1 items-center justify-center rounded-3xl bg-char-3 p-6 text-center">
          {soundOnly ? <Volume2 className="h-16 w-16 text-[#C9CDD2]" aria-hidden="true" /> : <span className="text-[#C9CDD2]">{c.videoOf}</span>}
          <div className="absolute bottom-3 right-3 flex h-28 w-20 items-center justify-center rounded-xl bg-char-2 text-sm text-[#C9CDD2]">{cam ? c.you : <VideoOff className="h-5 w-5" aria-hidden="true" />}</div>
        </div>
        <p className="text-center text-[15px] text-[#C9CDD2]">{c.withHer}</p>
        <button type="button" aria-pressed={added} onClick={() => setAdded(!added)} className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[14px] border px-4 font-semibold ${added ? 'border-white bg-white text-char' : 'border-[#5B616B]'}`}><UserPlus className="h-4 w-4" />{c.addNurse}</button>
        <div className="flex gap-2">
          <button type="button" aria-pressed={muted} onClick={() => setMuted(!muted)} className={`${round} flex-1 ${muted ? 'bg-white text-char' : 'bg-char-3'}`}>{muted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}{muted ? c.unmute : c.mute}</button>
          <button type="button" aria-pressed={!cam} onClick={() => setCam(!cam)} className={`${round} flex-1 ${!cam ? 'bg-white text-char' : 'bg-char-3'}`}>{cam ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}{cam ? c.camOff : c.camOn}</button>
          <button type="button" aria-pressed={soundOnly} onClick={() => setSoundOnly(!soundOnly)} className={`${round} flex-1 ${soundOnly ? 'bg-white text-char' : 'bg-char-3'}`}><Volume2 className="h-5 w-5" />{c.sound}</button>
          <button type="button" onClick={() => navigate('/dashboard')} className={`${round} flex-1 bg-red-dark`}><PhoneOff className="h-5 w-5" />{c.end}</button>
        </div>
        <p className="text-center text-[13px] text-[#C9CDD2]">{c.phoneSample}</p>
      </div>
    </Standalone>
  );
};

/** The care review, on the lead nurse's laptop (inside the app frame). */
export const VideoCareReview: React.FC = () => {
  const { c, lang } = useCopy();
  const [notes, setNotes] = useState<string[]>(['', '', '', '', '']);
  const [saved, setSaved] = useState(false);
  const [muted, setMuted] = useState(false);
  const [cam, setCam] = useState(true);
  const tile = 'flex items-center justify-center rounded-2xl bg-char-3 p-4 text-center text-[#C9CDD2]';
  return (
    <>
      <PageHead title={c.rvTitle} accent={c.rvAccent} sub={c.rvSub}>
        <Chip>{c.notRecorded}</Chip><Chip tone="info">{c.logged}</Chip>
      </PageHead>
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <section className="flex min-w-0 flex-col gap-3 self-start rounded-2xl bg-char p-4 text-white">
          <div className={`${tile} min-h-[280px] flex-col gap-2`}><span>{c.tabletVideo}</span><span className="text-sm text-white">{c.clientWith}</span></div>
          <div className="grid grid-cols-2 gap-3">
            <div className={`${tile} min-h-[120px] flex-col gap-1`}><span>[Sarah]</span><span className="text-sm text-white">{c.sarah}</span></div>
            <div className={`${tile} min-h-[120px] flex-col gap-1`}><span>{c.you}</span><span className="text-sm text-white">{c.nurse}</span></div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={muted} onClick={() => setMuted(!muted)} className={`min-h-[44px] flex-1 basis-[120px] rounded-[14px] px-3 text-sm font-semibold ${muted ? 'bg-white text-char' : 'bg-char-3'}`}>{muted ? c.unmute : c.mute}</button>
            <button type="button" aria-pressed={!cam} onClick={() => setCam(!cam)} className={`min-h-[44px] flex-1 basis-[120px] rounded-[14px] px-3 text-sm font-semibold ${!cam ? 'bg-white text-char' : 'bg-char-3'}`}>{cam ? c.camOff : c.camOn}</button>
            <button type="button" onClick={() => setSaved(true)} className="min-h-[44px] flex-1 basis-[120px] rounded-[14px] bg-char-3 px-3 text-sm font-semibold">{c.add}</button>
            <Link to="/clients" className="inline-flex min-h-[44px] flex-1 basis-[120px] items-center justify-center rounded-[14px] bg-char-3 px-3 text-sm font-semibold">{c.showPlan}</Link>
            <Link to="/diary" className="inline-flex min-h-[44px] flex-1 basis-[120px] items-center justify-center rounded-[14px] bg-red-dark px-3 text-sm font-bold">{c.end}</Link>
          </div>
        </section>
        <section className={card}>
          <h2 className="text-[20px] font-bold">{c.notesTitle}</h2>
          <p className="text-sm text-ink-soft">{c.onlyYou}</p>
          <div className="mt-3 flex flex-col gap-3">
            {c.fields.map((f, i) => (
              <label key={f} className="block">
                <span className="text-sm font-semibold">{f}</span>
                <textarea rows={2} value={notes[i]} onChange={(e) => setNotes(notes.map((n, j) => (j === i ? e.target.value : n)))} className="mt-1 w-full rounded-xl border border-[#C9CDD2] px-3 py-2 outline-none focus:border-red-dark" />
              </label>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => setSaved(true)} className={btnPrimary}>{c.save}</button>
            <button type="button" onClick={() => setSaved(true)} className={btnSecondary}>{c.summary}</button>
          </div>
          {saved && <p role="status" className="mt-2 text-sm text-ink-mute">{c.saved}</p>}
        </section>
      </div>
      <SampleNote lang={lang} />
    </>
  );
};
