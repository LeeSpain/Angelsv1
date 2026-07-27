import React from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, Mail, Phone, AlertTriangle } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";
import Seo from "../components/Seo";
import { PublicNav, PublicFooter, BRAND } from "../components/public/PublicShell";

/**
 * Privacy policy / Política de privacidad.
 *
 * This is an honest RGPD template, NOT legal advice. Every company-specific fact
 * that only Lee can supply is marked with the CONFIRM sentinel and rendered as a
 * visible amber chip, so nothing unverified can be mistaken for a settled fact.
 * See docs/AUDIT-REPORT.md → DECISIONS NEEDED.
 */
const CONFIRM = "[LEE TO CONFIRM]";

/** Renders body text, turning any [LEE TO CONFIRM] into a visible chip. */
function Body({ text }: { text: string }) {
  const parts = text.split(CONFIRM);
  return (
    <>
      {parts.map((p, i) => (
        <React.Fragment key={i}>
          {p}
          {i < parts.length - 1 && (
            <mark className="mx-0.5 inline-flex items-center gap-1 rounded-md bg-[#FFF4D6] px-1.5 py-0.5 align-baseline text-[12.5px] font-bold uppercase tracking-wide text-[#7A5A00]">
              <AlertTriangle className="h-3 w-3" aria-hidden="true" />
              {CONFIRM}
            </mark>
          )}
        </React.Fragment>
      ))}
    </>
  );
}

const copy = {
  en: {
    seoTitle: "Privacy policy | Angels Nursing Care",
    seoDesc: "How Angels Nursing Care collects, uses, stores and protects your personal data under the RGPD/GDPR, and the rights you have over it.",
    eyebrow: "Legal",
    title: "Privacy policy",
    updated: "Last updated 27 July 2026",
    intro:
      "Angels Nursing Care provides nursing and home care across southern Spain. To arrange care we necessarily handle personal information — sometimes about health, sometimes about people who are vulnerable. This page explains plainly what we collect, why, how long we keep it, and the rights you have over it under the EU General Data Protection Regulation (RGPD/GDPR) and Spanish data protection law.",
    draftTitle: "Draft — pending company details",
    draftText:
      "This policy is complete in structure but some entries can only be supplied by the company: our registered company number, registered address, data protection contact, and exact retention periods. Those are marked below. Please have it reviewed by a Spanish data protection professional before the site goes live on the public domain.",
    sections: [
      {
        h: "1. Who is responsible for your data",
        p: `The data controller is Angels Nursing Care S.L., registered in Spain under company number (CIF) ${CONFIRM}, with its registered address at ${CONFIRM}. You can reach us about anything on this page by email at ${BRAND.email} or by phone on ${BRAND.phone1}. Our data protection contact is ${CONFIRM}.`,
      },
      {
        h: "2. What we collect",
        p: "When you request a free assessment we collect your name, email address, telephone number, the town and region where care is needed, the type of care you are asking about, your anticipated start date, and whatever you choose to tell us about the situation. If you are arranging care for someone else, that includes their first and last name and where they live.",
        list: [
          "Identity and contact details — yours, and those of the person needing care.",
          "Care information you provide in the free-text box, which may describe health conditions, mobility, medication or current support. Under Article 9 RGPD this is a special category of personal data and receives extra protection.",
          "Recruitment data if you apply to work with us: role, region, right to work status, availability, driving licence, years of experience and qualifications.",
          "Basic technical data from your browser needed to serve the site securely.",
        ],
      },
      {
        h: "3. Why we are allowed to use it (lawful basis)",
        list: [
          "Your consent (Art. 6(1)(a)) — given by ticking the box on the enquiry, assessment and careers forms. You can withdraw it at any time, and withdrawing it does not affect anything done before you did.",
          "Explicit consent for health-related information (Art. 9(2)(a)) — the care details you choose to give us so we can assess needs safely.",
          "Steps taken at your request before entering a contract (Art. 6(1)(b)) — arranging and carrying out the assessment itself.",
          "Our legitimate interest (Art. 6(1)(f)) in running and securing the service, balanced against your rights.",
        ],
      },
      {
        h: "4. What we use it for",
        list: [
          "Calling you back and arranging the free assessment.",
          "Matching you with the right local team and building a written care plan and quote.",
          "Assessing job applications and verifying qualifications and right to work.",
          "Meeting our legal, insurance and clinical record-keeping duties.",
        ],
        p: "We do not sell your data, and we do not use it for automated decision-making or profiling.",
      },
      {
        h: "5. How long we keep it",
        p: `Enquiries that do not become care arrangements are kept for ${CONFIRM}. Care records are kept for ${CONFIRM}, reflecting the retention periods required of care providers in Spain. Unsuccessful job applications are kept for ${CONFIRM}. After those periods data is securely deleted.`,
      },
      {
        h: "6. Who else sees it",
        p: `Your information is seen by the Angels coordinator and care professionals involved in your care. It may also be handled by the service providers that run our systems — website hosting, email, and care-management software — who act on our instructions only. Our current providers are ${CONFIRM}. We share information with third parties outside that group only where you ask us to, or where the law requires it.`,
      },
      {
        h: "7. Where your data is held",
        p: `Our website is served from infrastructure inside the European Economic Area. Where any provider processes data outside the EEA, that transfer is covered by the European Commission's Standard Contractual Clauses or an adequacy decision. The current hosting arrangement is ${CONFIRM}.`,
      },
      {
        h: "8. Your rights",
        list: [
          "Access — ask for a copy of the personal data we hold about you.",
          "Rectification — have inaccurate or incomplete data corrected.",
          "Erasure — ask us to delete your data where there is no overriding legal duty to keep it.",
          "Restriction — ask us to pause use of your data while a concern is resolved.",
          "Portability — receive the data you gave us in a portable electronic format.",
          "Objection — object to processing based on our legitimate interests.",
          "Withdraw consent — at any time, without affecting what was lawful beforehand.",
        ],
        p: `To use any of these rights, email ${BRAND.email}. We reply within one month. If you are not satisfied with our answer you can complain to the Spanish supervisory authority, the Agencia Española de Protección de Datos (www.aepd.es).`,
      },
      {
        h: "9. Cookies",
        p: "This site does not use advertising or tracking cookies. It stores your language choice and, if you log into the staff and client platform, the information needed to keep you signed in. Nothing on this site profiles you or follows you to other websites.",
      },
      {
        h: "10. Changes to this policy",
        p: "If we change how we handle personal data we will update this page and change the date at the top. Material changes affecting people already using our services will be communicated directly.",
      },
    ],
    contactTitle: "Questions about your data?",
    contactText: "Talk to a real person — no ticket system.",
    back: "Back to home",
  },
  es: {
    seoTitle: "Política de privacidad | Angels Nursing Care",
    seoDesc: "Cómo Angels Nursing Care recoge, usa, guarda y protege tus datos personales conforme al RGPD, y los derechos que tienes sobre ellos.",
    eyebrow: "Legal",
    title: "Política de privacidad",
    updated: "Última actualización: 27 de julio de 2026",
    intro:
      "Angels Nursing Care presta servicios de enfermería y cuidados a domicilio en el sur de España. Para organizar los cuidados tratamos necesariamente datos personales — a veces de salud, a veces de personas vulnerables. Esta página explica con claridad qué recogemos, por qué, cuánto tiempo lo conservamos y qué derechos tienes según el Reglamento General de Protección de Datos (RGPD) y la normativa española.",
    draftTitle: "Borrador — pendiente de datos de la empresa",
    draftText:
      "Esta política está completa en su estructura, pero algunos datos solo puede facilitarlos la empresa: el CIF, el domicilio social, el contacto de protección de datos y los plazos exactos de conservación. Están marcados más abajo. Conviene que un profesional español de protección de datos la revise antes de publicar el sitio en el dominio público.",
    sections: [
      {
        h: "1. Quién es responsable de tus datos",
        p: `El responsable del tratamiento es Angels Nursing Care S.L., con CIF ${CONFIRM} y domicilio social en ${CONFIRM}. Puedes contactarnos sobre cualquier punto de esta página en ${BRAND.email} o en el teléfono ${BRAND.phone1}. Nuestro contacto de protección de datos es ${CONFIRM}.`,
      },
      {
        h: "2. Qué recogemos",
        p: "Cuando solicitas una valoración gratuita recogemos tu nombre, email, teléfono, el municipio y la región donde se necesitan los cuidados, el tipo de cuidados, la fecha de inicio prevista y lo que decidas contarnos sobre la situación. Si organizas los cuidados para otra persona, eso incluye su nombre, apellidos y dónde vive.",
        list: [
          "Datos de identidad y contacto — tuyos y de la persona que necesita cuidados.",
          "Información sobre los cuidados que escribas en el campo libre, que puede describir estado de salud, movilidad, medicación o apoyo actual. Según el artículo 9 del RGPD es una categoría especial de datos y recibe protección reforzada.",
          "Datos de selección de personal si te presentas a un puesto: puesto, región, permiso de trabajo, disponibilidad, carnet de conducir, años de experiencia y titulaciones.",
          "Datos técnicos básicos de tu navegador, necesarios para servir el sitio de forma segura.",
        ],
      },
      {
        h: "3. Por qué podemos tratarlos (base jurídica)",
        list: [
          "Tu consentimiento (art. 6.1.a) — otorgado al marcar la casilla en los formularios de contacto, valoración y empleo. Puedes retirarlo cuando quieras, sin que ello afecte a lo realizado antes.",
          "Consentimiento explícito para datos de salud (art. 9.2.a) — los detalles de cuidados que nos facilitas para poder valorar las necesidades con seguridad.",
          "Actuaciones precontractuales a petición tuya (art. 6.1.b) — organizar y realizar la propia valoración.",
          "Nuestro interés legítimo (art. 6.1.f) en prestar y proteger el servicio, ponderado con tus derechos.",
        ],
      },
      {
        h: "4. Para qué los usamos",
        list: [
          "Devolverte la llamada y organizar la valoración gratuita.",
          "Asignarte el equipo local adecuado y elaborar un plan de cuidados y presupuesto por escrito.",
          "Valorar candidaturas y verificar titulaciones y permiso de trabajo.",
          "Cumplir nuestras obligaciones legales, de seguros y de documentación clínica.",
        ],
        p: "No vendemos tus datos ni los usamos para decisiones automatizadas ni elaboración de perfiles.",
      },
      {
        h: "5. Cuánto tiempo los conservamos",
        p: `Las consultas que no se convierten en servicio se conservan durante ${CONFIRM}. Los historiales de cuidados se conservan durante ${CONFIRM}, conforme a los plazos exigidos a los prestadores de cuidados en España. Las candidaturas no seleccionadas se conservan durante ${CONFIRM}. Transcurridos esos plazos, los datos se eliminan de forma segura.`,
      },
      {
        h: "6. Quién más los ve",
        p: `Tu información la ven el coordinador de Angels y los profesionales que participan en tus cuidados. También pueden tratarla los proveedores que operan nuestros sistemas — alojamiento web, correo electrónico y software de gestión de cuidados — que actúan únicamente siguiendo nuestras instrucciones. Nuestros proveedores actuales son ${CONFIRM}. Solo compartimos información con terceros ajenos a ese grupo si nos lo pides o si la ley lo exige.`,
      },
      {
        h: "7. Dónde se alojan tus datos",
        p: `Nuestro sitio web se sirve desde infraestructura situada en el Espacio Económico Europeo. Cuando algún proveedor trate datos fuera del EEE, la transferencia se ampara en las Cláusulas Contractuales Tipo de la Comisión Europea o en una decisión de adecuación. El alojamiento actual es ${CONFIRM}.`,
      },
      {
        h: "8. Tus derechos",
        list: [
          "Acceso — solicitar una copia de los datos personales que tenemos sobre ti.",
          "Rectificación — corregir datos inexactos o incompletos.",
          "Supresión — pedir que los eliminemos cuando no exista un deber legal de conservarlos.",
          "Limitación — pedir que pausemos su uso mientras se resuelve una incidencia.",
          "Portabilidad — recibir en formato electrónico portable los datos que nos facilitaste.",
          "Oposición — oponerte al tratamiento basado en nuestro interés legítimo.",
          "Retirar el consentimiento — en cualquier momento, sin efecto retroactivo sobre lo ya lícito.",
        ],
        p: `Para ejercer cualquiera de estos derechos, escribe a ${BRAND.email}. Respondemos en el plazo de un mes. Si no estás conforme con nuestra respuesta, puedes reclamar ante la Agencia Española de Protección de Datos (www.aepd.es).`,
      },
      {
        h: "9. Cookies",
        p: "Este sitio no utiliza cookies publicitarias ni de seguimiento. Guarda tu preferencia de idioma y, si accedes a la plataforma de clientes y personal, lo necesario para mantener la sesión iniciada. Nada en este sitio elabora perfiles ni te sigue a otras webs.",
      },
      {
        h: "10. Cambios en esta política",
        p: "Si cambiamos la forma de tratar los datos personales, actualizaremos esta página y la fecha del encabezado. Los cambios relevantes para quienes ya usan nuestros servicios se comunicarán directamente.",
      },
    ],
    contactTitle: "¿Dudas sobre tus datos?",
    contactText: "Habla con una persona real — sin sistemas de tickets.",
    back: "Volver al inicio",
  },
};

export default function Privacy() {
  const { language } = useLanguage();
  const c = copy[language];

  return (
    <div className="flex min-h-screen flex-col bg-white text-ink">
      <PublicNav />
      <Seo title={c.seoTitle} description={c.seoDesc} path={"/privacy"} />

      <main id="main" className="flex-1">
        <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:py-20">
          <p className="inline-flex items-center gap-2 rounded-full bg-red-soft px-4 py-2 text-[11.5px] font-bold uppercase tracking-[0.2em] text-red-deep">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> {c.eyebrow}
          </p>
          <h1 className="mt-5 text-4xl font-extrabold tracking-[-0.02em] sm:text-5xl">{c.title}</h1>
          <p className="mt-3 text-sm font-semibold text-ink-mute">{c.updated}</p>
          <p className="mt-6 text-lg leading-relaxed text-ink-soft">{c.intro}</p>

          <div className="mt-8 rounded-2xl border border-[#F2D98B] bg-[#FFFBF0] p-5">
            <p className="flex items-center gap-2 text-sm font-extrabold text-[#7A5A00]">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" /> {c.draftTitle}
            </p>
            <p className="mt-2 text-[15px] leading-relaxed text-[#6B5310]">{c.draftText}</p>
          </div>

          <div className="mt-12 space-y-10">
            {c.sections.map((s) => (
              <section key={s.h}>
                <h2 className="text-xl font-extrabold tracking-tight">{s.h}</h2>
                {s.p && !s.list && (
                  <p className="mt-3 leading-relaxed text-ink-soft">
                    <Body text={s.p} />
                  </p>
                )}
                {s.list && (
                  <>
                    {s.p && !("listAfter" in s) && (
                      <p className="mt-3 leading-relaxed text-ink-soft">
                        <Body text={s.p} />
                      </p>
                    )}
                    <ul className="mt-4 space-y-2.5">
                      {s.list.map((li) => (
                        <li key={li} className="flex items-start gap-3">
                          <span
                            className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-red"
                            aria-hidden="true"
                          />
                          <span className="leading-relaxed text-ink-soft">
                            <Body text={li} />
                          </span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </section>
            ))}
          </div>

          <div className="mt-14 rounded-[26px] border border-line bg-page p-8">
            <h2 className="text-xl font-extrabold tracking-tight">{c.contactTitle}</h2>
            <p className="mt-2 text-ink-soft">{c.contactText}</p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:gap-6">
              <a href={BRAND.emailHref} className="inline-flex items-center gap-2.5 font-bold text-red-dark hover:text-red-deep">
                <Mail className="h-4 w-4" aria-hidden="true" /> {BRAND.email}
              </a>
              <a href={BRAND.phone1Href} className="inline-flex items-center gap-2.5 font-bold text-red-dark hover:text-red-deep">
                <Phone className="h-4 w-4" aria-hidden="true" /> {BRAND.phone1}
              </a>
            </div>
          </div>

          <Link to="/" className="mt-10 inline-flex items-center gap-2 font-bold text-red-dark hover:text-red-deep">
            ← {c.back}
          </Link>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
