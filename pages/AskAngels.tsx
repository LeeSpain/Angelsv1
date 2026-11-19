import React from "react";
import { Link } from "react-router-dom";
import { Phone } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";
import { PublicNav, PublicFooter, BRAND } from "../components/public/PublicShell";
import { RATES, IVA_RATE } from "../config/rates";

type Bubble = { from: string; text: string; note?: string };
type ConversationCard = { channelTitle: string; subtitle: string; footerLeft: string; messages: Bubble[] };

const copy = {
  en: {
    eyebrow: "Example conversation",
    breadcrumbHome: "Home",
    breadcrumbCurrent: "Ask Angels",
    title1: "Answers at any hour,",
    titleAccent: "and a person when it matters.",
    intro: "Ask Angels is our AI assistant. It answers in your language, books your visit with the right nurse, and hands over to a person whenever you want one, or whenever you need one.",
    lookTitle: "What it looks like",
    disclaimer: "Example conversations to show how it works. Names, times and the lead nurse's availability are illustrative.",
    talkToPerson: "Talk to a person",
    conversations: [
      {
        channelTitle: "Ask Angels",
        subtitle: "Pricing and booking, in English",
        footerLeft: "AI assistant · answers from our price list",
        messages: [
          { from: "Ask Angels", text: "Hello, I am Angels' AI assistant. I can answer questions about our care, and I can book a nurse's visit. A person is one tap away at any time." },
          { from: "You", text: "How much is live-in care in Almería?" },
          {
            from: "Ask Angels",
            text: `Live-in care starts at €${RATES.liveInWeek} a week plus ${IVA_RATE}% IVA for new clients. Your exact price is in your contract. Would you like me to arrange a free visit from the Almería lead nurse so she can plan it with you?`,
            note: "Quoted from the rate card",
          },
          { from: "You", text: "Yes please. Thursday morning?" },
          { from: "Ask Angels", text: "The Almería lead nurse is free on Thursday at 10:00 or 11:30. Which suits you?", note: "Reads the lead nurse's calendar" },
        ],
      },
      {
        channelTitle: "Ask Angels",
        subtitle: "Urgent care, in Spanish",
        footerLeft: "Emergencies go to a person, never wait",
        messages: [
          { from: "You", text: "Mi madre se ha caído y no se levanta." },
          { from: "Ask Angels", text: "Llame ahora al 112. Estoy avisando a una persona de Angels, que le llamará en un momento. No cuelgue si habla con emergencias.", note: "Emergency: a person is alerted at once" },
          { from: "Angels, [lead nurse name]", text: "Soy la enfermera de zona. Voy a llamarle ahora mismo.", note: "A person takes over" },
        ],
      },
      {
        channelTitle: "Ask Angels",
        subtitle: "Jobs, in English",
        footerLeft: "AI assistant · a person reads every application",
        messages: [
          { from: "You", text: "Do you need carers in Murcia? I am a nurse's assistant from Cartagena." },
          { from: "Ask Angels", text: "We do. A home carer or a night carer would suit you. Would you like to apply here in the chat? Your application goes to the Murcia lead nurse, who reads it herself.", note: "Never ranks or rejects anyone" },
          { from: "You", text: "What does it pay?" },
          { from: "Ask Angels", text: "I do not have a confirmed pay figure to give you. The lead nurse will tell you on your first call.", note: "Says so, rather than guessing" },
        ],
      },
    ] as ConversationCard[],
    rulesTitle: "The rules it keeps",
    rules: [
      { title: "It says it is an AI", text: "In the first line, in every language, on every channel." },
      { title: "It quotes only from the rate card", text: "Prices come from the live price list. If it is not on the list, it says so and offers a person." },
      { title: "It gives no medical advice", text: "Any health question is passed to the lead nurse, and emergencies to a person at once." },
      { title: "It books and follows up", text: "It reads the lead nurse's calendar and books the visit. If there is no time, the request goes to Nicki and the office." },
      { title: "It never decides who we hire", text: "It answers questions and takes applications. People choose." },
      { title: "A person is one tap away", text: "At every step, in every channel. A conversation can be handed to a colleague with the full history." },
    ],
    reachTitle: "Where you can reach it",
    reachText: "One assistant, one record. If you start on the website and finish on WhatsApp, nobody asks you to repeat yourself.",
    reach: [
      { channel: "On the website", detail: "A panel in the corner of every page" },
      { channel: "On WhatsApp", detail: "The same assistant, the same rules" },
      { channel: "By email", detail: "Replies to info@ at any hour, from a person's name once they take over" },
      { channel: "By phone", detail: "Phone calls go to people, as now" },
    ],
    ctaTitle: "Rather speak to someone? Call any time.",
  },
  es: {
    eyebrow: "Conversación de ejemplo",
    breadcrumbHome: "Inicio",
    breadcrumbCurrent: "Ask Angels",
    title1: "Respuestas a cualquier hora,",
    titleAccent: "y una persona cuando importa.",
    intro: "Ask Angels es nuestro asistente de IA. Responde en tu idioma, reserva tu visita con la enfermera adecuada, y pasa a una persona siempre que tú lo pidas, o siempre que haga falta.",
    lookTitle: "Cómo es",
    disclaimer: "Conversaciones de ejemplo para mostrar cómo funciona. Nombres, horas y la disponibilidad de la enfermera referente son ilustrativos.",
    talkToPerson: "Hablar con una persona",
    conversations: [
      {
        channelTitle: "Ask Angels",
        subtitle: "Precios y reservas, en inglés",
        footerLeft: "Asistente de IA · responde desde nuestra lista de precios",
        messages: [
          { from: "Ask Angels", text: "Hola, soy el asistente de IA de Angels. Puedo responder preguntas sobre nuestros cuidados, y reservar la visita de una enfermera. Una persona está a un toque en cualquier momento." },
          { from: "Tú", text: "¿Cuánto cuesta el cuidador interno en Almería?" },
          {
            from: "Ask Angels",
            text: `El cuidador interno empieza en ${RATES.liveInWeek} € a la semana más ${IVA_RATE}% de IVA para clientes nuevos. Tu precio exacto está en tu contrato. ¿Quieres que organice una visita gratuita de la enfermera referente de Almería para planificarlo contigo?`,
            note: "Citado desde la tarifa oficial",
          },
          { from: "Tú", text: "Sí, por favor. ¿El jueves por la mañana?" },
          { from: "Ask Angels", text: "La enfermera referente de Almería está libre el jueves a las 10:00 o a las 11:30. ¿Cuál te viene mejor?", note: "Lee la agenda de la enfermera referente" },
        ],
      },
      {
        channelTitle: "Ask Angels",
        subtitle: "Cuidado urgente, en español",
        footerLeft: "Las emergencias van a una persona, sin esperar",
        messages: [
          { from: "Usted", text: "Mi madre se ha caído y no se levanta." },
          { from: "Ask Angels", text: "Llame ahora al 112. Estoy avisando a una persona de Angels, que le llamará en un momento. No cuelgue si habla con emergencias.", note: "Emergencia: se avisa a una persona al instante" },
          { from: "Angels, [nombre de la enfermera referente]", text: "Soy la enfermera de zona. Voy a llamarle ahora mismo.", note: "Una persona toma el relevo" },
        ],
      },
      {
        channelTitle: "Ask Angels",
        subtitle: "Empleo, en inglés",
        footerLeft: "Asistente de IA · una persona lee cada solicitud",
        messages: [
          { from: "Tú", text: "¿Necesitáis cuidadores en Murcia? Soy auxiliar de enfermería de Cartagena." },
          { from: "Ask Angels", text: "Sí. Un puesto de cuidador/a a domicilio o nocturno te encajaría. ¿Quieres solicitarlo aquí en el chat? Tu solicitud llega a la enfermera referente de Murcia, que la lee ella misma.", note: "Nunca clasifica ni rechaza a nadie" },
          { from: "Tú", text: "¿Cuánto paga?" },
          { from: "Ask Angels", text: "No tengo una cifra de salario confirmada para darte. La enfermera referente te lo dirá en tu primera llamada.", note: "Lo dice claramente, en vez de inventar" },
        ],
      },
    ] as ConversationCard[],
    rulesTitle: "Las reglas que respeta",
    rules: [
      { title: "Dice que es una IA", text: "En la primera línea, en todos los idiomas, en todos los canales." },
      { title: "Solo cita la tarifa oficial", text: "Los precios vienen de la lista de precios en vigor. Si no está en la lista, lo dice y ofrece una persona." },
      { title: "No da consejo médico", text: "Cualquier pregunta de salud se pasa a la enfermera referente, y las emergencias a una persona al instante." },
      { title: "Reserva y hace seguimiento", text: "Lee la agenda de la enfermera referente y reserva la visita. Si no hay hora, la solicitud va a Nicki y a la oficina." },
      { title: "Nunca decide a quién contratamos", text: "Responde preguntas y recoge solicitudes. Las personas deciden." },
      { title: "Una persona está a un toque", text: "En cada paso, en cada canal. Una conversación puede pasarse a un compañero con todo el historial." },
    ],
    reachTitle: "Dónde puedes contactarlo",
    reachText: "Un asistente, un registro. Si empiezas en la web y terminas en WhatsApp, nadie te pide que te repitas.",
    reach: [
      { channel: "En la web", detail: "Un panel en la esquina de cada página" },
      { channel: "En WhatsApp", detail: "El mismo asistente, las mismas reglas" },
      { channel: "Por email", detail: "Responde a info@ a cualquier hora, con el nombre de una persona cuando toma el relevo" },
      { channel: "Por teléfono", detail: "Las llamadas van a personas, como ahora" },
    ],
    ctaTitle: "¿Prefieres hablar con alguien? Llama cuando quieras.",
  },
};

export default function AskAngels() {
  const { language } = useLanguage();
  const c = copy[language];

  return (
    <div className="min-h-screen bg-white text-ink">
      <PublicNav />

      {/* HERO */}
      <section className="bg-warm py-16 lg:py-24">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
            <Link to="/" className="hover:text-red-dark">
              {c.breadcrumbHome}
            </Link>{" "}
            <span aria-hidden="true">›</span> <span className="font-semibold text-ink">{c.breadcrumbCurrent}</span>
          </nav>
          <h1 className="max-w-4xl text-4xl font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-6xl">
            {c.title1} <em className="font-display font-medium italic text-red">{c.titleAccent}</em>
          </h1>
          <p className="max-w-2xl text-xl leading-relaxed text-ink-soft">{c.intro}</p>
        </div>
      </section>

      {/* EXAMPLE CONVERSATIONS */}
      <section className="bg-white py-20">
        <div className="mx-auto flex max-w-7xl flex-col gap-9 px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">{c.lookTitle}</h2>
          <div className="grid gap-8 lg:grid-cols-3">
            {c.conversations.map((conv) => (
              <div key={conv.subtitle} className="flex flex-col overflow-hidden rounded-[24px] bg-white shadow-lift">
                <div className="flex items-center justify-between gap-3 bg-char px-5 py-4">
                  <div className="flex flex-col">
                    <span className="text-[16px] font-bold text-white">{conv.channelTitle}</span>
                    <span className="text-[13px] text-white/70">{conv.subtitle}</span>
                  </div>
                  <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white/80">{c.eyebrow}</span>
                </div>
                <div className="flex min-h-[360px] flex-col gap-3.5 p-5">
                  {conv.messages.map((m, i) => {
                    const isYou = m.from === "You" || m.from === "Tú" || m.from === "Usted";
                    return (
                      <div key={i} className={`flex flex-col gap-1 ${isYou ? "items-end" : "items-start"}`}>
                        <span className="text-xs text-ink-mute">{m.from}</span>
                        <div className={`max-w-[86%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed ${isYou ? "bg-char text-white" : "bg-page text-ink"}`}>
                          {m.text}
                        </div>
                        {m.note && <span className="text-xs font-bold text-red-deep">{m.note}</span>}
                      </div>
                    );
                  })}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3.5 text-sm">
                  <span className="text-ink-mute">{conv.footerLeft}</span>
                  <a href={BRAND.phone1Href} className="font-bold text-red-dark">
                    {c.talkToPerson}
                  </a>
                </div>
              </div>
            ))}
          </div>
          <p className="text-sm text-ink-mute">{c.disclaimer}</p>
        </div>
      </section>

      {/* RULES */}
      <section className="bg-page py-20">
        <div className="mx-auto flex max-w-7xl flex-col gap-9 px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">{c.rulesTitle}</h2>
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {c.rules.map((r) => (
              <div key={r.title} className="flex flex-col gap-1.5 border-t-[1.5px] border-ink pt-4">
                <span className="text-xl font-bold">{r.title}</span>
                <span className="text-[15px] leading-relaxed text-ink-soft">{r.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* REACH */}
      <section className="bg-white py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.3fr] lg:px-8">
          <div className="flex flex-col gap-3.5">
            <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">{c.reachTitle}</h2>
            <p className="max-w-sm text-lg leading-relaxed text-ink-soft">{c.reachText}</p>
          </div>
          <ul className="flex flex-col border-b border-line">
            {c.reach.map((r) => (
              <li key={r.channel} className="flex items-center justify-between gap-4 border-t border-line py-3.5 text-[17px]">
                <span className="font-bold">{r.channel}</span>
                <span className="text-right text-ink-soft">{r.detail}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-char py-20">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <h2 className="max-w-2xl text-4xl font-extrabold leading-[1.02] tracking-[-0.03em] text-white sm:text-6xl">{c.ctaTitle}</h2>
          <div className="flex flex-wrap gap-3">
            <a href={BRAND.phone1Href} className="inline-flex min-h-[56px] items-center rounded-2xl bg-red-dark px-7 text-[17px] font-semibold text-white">
              {BRAND.phone1}
            </a>
            <a href={BRAND.phone2Href} className="inline-flex min-h-[56px] items-center gap-2 rounded-2xl border-[1.5px] border-white/40 px-7 text-[17px] font-semibold text-white">
              <Phone className="h-4 w-4" /> {BRAND.phone2}
            </a>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
