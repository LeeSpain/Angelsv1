import React from "react";
import { Link, useParams } from "react-router-dom";
import { useLanguage } from "../contexts/LanguageContext";
import { PublicNav, PublicFooter, BRAND } from "../components/public/PublicShell";
import { RECRUITMENT_RETENTION_MONTHS } from "../config/recruitment";
import NotFound from "./NotFound";

/**
 * Privacy, terms and cookie pages. DRAFT TEXT written by Claude, not yet checked by a lawyer.
 * See docs/LEGAL-CHECKS.md. Square brackets mark facts Lee or the lawyer must supply.
 */
type Section = { h: string; p: string[] };
type Doc = { title: string; intro: string; sections: Section[] };

const ENTITY = "Andalucia Nursing Care, S.L.U. (CIF B09987256), Avenida la Luz (CC El Zoco) 16, 04638 Mojácar, Almería";
const NOTE_EN = "Draft text, waiting for legal review before the site goes live.";
const NOTE_ES = "Texto en borrador, pendiente de revisión legal antes de publicar el sitio.";

const docs: Record<"en" | "es", Record<string, Doc>> = {
  en: {
    privacy: {
      title: "Privacy policy",
      intro: `Angels Nursing Care is run by ${ENTITY}. We are responsible for the personal data described below.`,
      sections: [
        { h: "What we collect", p: [
          "When you ask for prices or send a request: your name, phone, email, who the care is for, what is needed, your area and how soon. This can include health information you choose to tell us.",
          "When you apply for a job: your name, contact details, area, role, languages, qualification, right to work, availability and any note you add. We do not ask for ID, bank or health details at this stage.",
        ]},
        { h: "Why we use it", p: [
          "To reply to you, give you prices, arrange an assessment and, for job applications, to consider you for the role you applied for. We rely on your consent, and on taking steps you ask for before an agreement.",
        ]},
        { h: "How long we keep it", p: [
          "Care enquiries: [period to confirm].",
          `Job applications: we delete your details when the selection ends. If you tick the optional box to be kept for future vacancies, we keep them for ${RECRUITMENT_RETENTION_MONTHS} months and then delete them.`,
        ]},
        { h: "Who sees it", p: [
          "Our own team: the lead nurse for your area, Nicki and Tracy in the office, and those who need it to do their job. Service providers who help us run the site and send email act for us under contract: [list of providers to confirm]. We do not sell your data.",
        ]},
        { h: "Your rights", p: [
          "You can ask to see, correct or delete your data, to limit or object to how we use it, to take it with you, and to withdraw consent at any time. Contact us at " + BRAND.email + ". You can also complain to the Spanish data protection agency (AEPD, www.aepd.es).",
        ]},
        { h: "Contact", p: ["[Data protection contact: to confirm]. General: " + BRAND.email + "."] },
      ],
    },
    terms: {
      title: "Terms of use",
      intro: "These terms cover your use of this website.",
      sections: [
        { h: "About this site", p: ["The site is run by " + ENTITY + ". It gives general information about our services. It is not medical advice."] },
        { h: "Prices", p: ["Prices are shown after you send the \"Get your prices\" form and are for the services and areas shown. IVA is added at the rate stated. A written agreement is made before care starts."] },
        { h: "Emergencies", p: ["This site and our enquiry forms are not for emergencies. In an emergency call 112."] },
        { h: "Using the site", p: ["Please give true information and do not misuse the site. We may change or remove content at any time."] },
        { h: "Law", p: ["Spanish law applies. [Courts and consumer wording: to confirm]."] },
      ],
    },
    cookies: {
      title: "Cookies and storage",
      intro: "What this site stores on your device.",
      sections: [
        { h: "What we use", p: ["The site remembers your language choice and keeps your forms working. [Full list of cookies and similar storage: to confirm before launch]."] },
        { h: "What we do not use", p: ["[Analytics, advertising and tracking: to confirm. If any are added, this page and a consent banner must be updated first.]"] },
        { h: "Your choices", p: ["You can clear stored data in your browser settings at any time."] },
      ],
    },
  },
  es: {
    privacy: {
      title: "Política de privacidad",
      intro: `Angels Nursing Care está gestionada por ${ENTITY}. Somos responsables de los datos personales descritos a continuación.`,
      sections: [
        { h: "Qué datos recogemos", p: [
          "Cuando pides precios o envías una solicitud: tu nombre, teléfono, email, para quién es el cuidado, qué se necesita, tu zona y con qué urgencia. Puede incluir información de salud que decidas contarnos.",
          "Cuando solicitas un empleo: tu nombre, datos de contacto, zona, puesto, idiomas, titulación, derecho a trabajar, disponibilidad y cualquier nota que añadas. En esta fase no pedimos DNI, datos bancarios ni de salud.",
        ]},
        { h: "Para qué los usamos", p: [
          "Para responderte, darte precios, concertar una valoración y, en las solicitudes de empleo, valorar tu candidatura al puesto solicitado. Nos basamos en tu consentimiento y en la aplicación de medidas que solicitas antes de un acuerdo.",
        ]},
        { h: "Cuánto tiempo los guardamos", p: [
          "Consultas de cuidados: [plazo por confirmar].",
          `Solicitudes de empleo: borramos tus datos al terminar la selección. Si marcas la casilla opcional para que te guardemos para futuras vacantes, los conservamos ${RECRUITMENT_RETENTION_MONTHS} meses y después los borramos.`,
        ]},
        { h: "Quién los ve", p: [
          "Nuestro equipo: la enfermera o enfermero responsable de tu zona, Nicki y Tracy en la oficina, y quienes lo necesiten para su trabajo. Los proveedores que nos ayudan a gestionar la web y enviar correos actúan por nuestra cuenta bajo contrato: [lista de proveedores por confirmar]. No vendemos tus datos.",
        ]},
        { h: "Tus derechos", p: [
          "Puedes pedir acceder a tus datos, corregirlos o borrarlos, limitar u oponerte a su uso, llevártelos y retirar tu consentimiento en cualquier momento. Escríbenos a " + BRAND.email + ". También puedes reclamar ante la Agencia Española de Protección de Datos (AEPD, www.aepd.es).",
        ]},
        { h: "Contacto", p: ["[Contacto de protección de datos: por confirmar]. General: " + BRAND.email + "."] },
      ],
    },
    terms: {
      title: "Condiciones de uso",
      intro: "Estas condiciones regulan el uso de esta web.",
      sections: [
        { h: "Sobre este sitio", p: ["El sitio lo gestiona " + ENTITY + ". Ofrece información general sobre nuestros servicios. No es asesoramiento médico."] },
        { h: "Precios", p: ["Los precios se muestran tras enviar el formulario «Consigue tus precios» y corresponden a los servicios y zonas indicados. Se añade IVA al tipo indicado. Antes de empezar el cuidado se firma un acuerdo por escrito."] },
        { h: "Emergencias", p: ["Este sitio y nuestros formularios no son para emergencias. En una emergencia llama al 112."] },
        { h: "Uso del sitio", p: ["Da información veraz y no hagas un uso indebido del sitio. Podemos cambiar o retirar contenidos en cualquier momento."] },
        { h: "Legislación", p: ["Se aplica la ley española. [Tribunales y texto de consumidores: por confirmar]."] },
      ],
    },
    cookies: {
      title: "Cookies y almacenamiento",
      intro: "Qué guarda este sitio en tu dispositivo.",
      sections: [
        { h: "Qué usamos", p: ["El sitio recuerda tu idioma y mantiene tus formularios funcionando. [Lista completa de cookies y almacenamiento similar: por confirmar antes de publicar]."] },
        { h: "Qué no usamos", p: ["[Analítica, publicidad y seguimiento: por confirmar. Si se añade alguno, hay que actualizar antes esta página y añadir un banner de consentimiento.]"] },
        { h: "Tus opciones", p: ["Puedes borrar los datos guardados en los ajustes de tu navegador en cualquier momento."] },
      ],
    },
  },
};

export default function Legal() {
  const { doc } = useParams();
  const { language } = useLanguage();
  const lang = language === "es" ? "es" : "en";
  const d = doc ? docs[lang][doc] : undefined;
  if (!d) return <NotFound />;
  return (
    <div className="flex min-h-screen flex-col bg-white text-ink">
      <PublicNav />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-16">
        <p className="mb-6 rounded-xl bg-red-soft px-4 py-3 text-sm font-semibold text-red-dark">{lang === "es" ? NOTE_ES : NOTE_EN}</p>
        <h1 className="text-4xl font-extrabold tracking-[-0.02em]">{d.title}</h1>
        <p className="mt-4 leading-relaxed text-ink-soft">{d.intro}</p>
        {d.sections.map((s) => (
          <section key={s.h} className="mt-8">
            <h2 className="text-xl font-bold">{s.h}</h2>
            {s.p.map((t, i) => <p key={i} className="mt-2 leading-relaxed text-ink-soft">{t}</p>)}
          </section>
        ))}
        <p className="mt-12 text-sm text-ink-mute">
          <Link to="/legal/privacy" className="underline">{docs[lang].privacy.title}</Link> ·{" "}
          <Link to="/legal/terms" className="underline">{docs[lang].terms.title}</Link> ·{" "}
          <Link to="/legal/cookies" className="underline">{docs[lang].cookies.title}</Link>
        </p>
      </main>
      <PublicFooter />
    </div>
  );
}
