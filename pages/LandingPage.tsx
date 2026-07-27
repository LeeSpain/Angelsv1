import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  HeartHandshake,
  Stethoscope,
  Brain,
  Activity,
  Sun,
  Home,
  ShieldCheck,
  Users,
  CalendarCheck,
  ClipboardList,
  Phone,
  Mail,
  MapPin,
  Star,
  CheckCircle2,
  Loader2,
  Quote,
  Heart,
  Moon,
  Armchair,
  X,
} from "lucide-react";
import { api } from "../services/api";
import { TEAM, TEAM_FACES, PARTNERS, HERO_PHOTO, REGION_IMAGES } from "../config/assets";
import { useLanguage } from "../contexts/LanguageContext";
import Seo from "../components/Seo";
import { PublicNav, PublicFooter, SmartImage, REGIONS, BRAND } from "../components/public/PublicShell";

/* ------------------------------------------------------------------ */
/* Bilingual page copy                                                 */
/* ------------------------------------------------------------------ */
const copy = {
  en: {
    seoTitle: "Angels Nursing Care | Private Home Nursing on Spain's Costas",
    seoDesc: "Nursing and home care for English-speaking families across the Costa del Sol, Costa Blanca, Costa Almería and Costa Cálida. Licensed, insured, English and Spanish speaking.",
    heroEyebrow: "Lifestyle Supported Living",
    heroTitle1: "Continue your life in Spain,",
    heroTitleAccent: "beautifully",
    heroTitle2: "supported.",
    heroText:
      "Nursing and home care from a team that speaks your language and knows your coast — so staying in the home you love never means managing alone.",
    heroCta: "Book a free care assessment",
    heroCta2: "Our services",
    heroChips: ["Licensed & insured in Spain", "Nurse-led team", "English & Spanish"],
    heroCard1Title: "Care visit confirmed",
    heroCard1Text: "Today · 09:30 · Marbella",
    heroCard2Quote: "“They gave Dad his independence back — and gave us our sleep back.”",
    heroCard2Who: "Family · Costa Blanca",
    heroFacesTitle: "Your local team",
    heroFacesText: "real Angels, on your coast",
    stats: [
      { value: "24/7", label: "A real person answers, any hour" },
      { value: "4", label: "Costas covered — Sol, Blanca, Almería, Cálida" },
      { value: "500+", label: "Families supported to stay in Spain" },
      { value: "100%", label: "Vetted, licensed & insured team" },
    ],
    servicesEyebrow: "What we do",
    servicesTitle1: "Every kind of care,",
    servicesAccent: "one",
    servicesTitle2: "trusted team.",
    servicesText:
      "From an hour of home help to full private nursing, each care plan is built around one person: yours.",
    servicesMore: "Learn more",
    servicesModalCta: "Book a free assessment",
    servicesModalClose: "Close",
    services: [
      {
        icon: HeartHandshake,
        title: "Home Help & Personal Care",
        text: "Washing, dressing, meals and companionship — delivered with dignity and warmth, on your schedule.",
        long: "Our home care visits support independence while providing the practical help needed for a safe and comfortable life at home.",
        benefits: ["Personal hygiene and dressing assistance", "Meal preparation and hydration support", "Light domestic duties and organisation", "Companionship and wellbeing checks", "Medication reminders and prompts"],
      },
      {
        icon: Stethoscope,
        title: "Private Nursing",
        text: "Registered nurses for medication management, wound care, injections and complex clinical needs at home.",
        long: "Clinical support delivered at home. Our nursing care focuses on safety, continuity, and collaboration with your GP or specialist.",
        benefits: ["Post-operative recovery support", "Complex wound dressing and care", "Catheter and stoma management", "Vital signs monitoring and reporting", "Palliative and comfort-focused support"],
      },
      {
        icon: Moon,
        title: "Night Care",
        text: "Sleeping or waking nights — reassurance, safety and support from dusk until morning.",
        long: "Night-time can be the most challenging period. We offer both sleeping nights (reassurance) and waking nights (active support).",
        benefits: ["Evening and morning routines", "Toileting and continence support", "Safety monitoring for dementia or wandering", "Reassurance and comfort through the night", "Respite for family caregivers"],
      },
      {
        icon: Brain,
        title: "Dementia & Alzheimer's Care",
        text: "Specialist carers trained in memory care, keeping loved ones safe, settled and gently stimulated.",
        long: "Specialist memory care built on routine, familiarity and patience — supporting your loved one and the whole family around them.",
        benefits: ["Carers trained in dementia best practice", "Consistent, familiar faces and routines", "Gentle cognitive stimulation and activity", "Safety planning for the home", "Guidance and respite for family"],
      },
      {
        icon: Activity,
        title: "Post-operative Recovery",
        text: "Support after surgery or hospital discharge — mobility, medication and confidence, back on your feet.",
        long: "A safe bridge from hospital to home. We coordinate with your surgeon or hospital team so recovery stays on plan.",
        benefits: ["Hospital discharge coordination", "Mobility and physiotherapy support", "Medication management", "Wound care with nursing oversight", "Progress updates for family and clinicians"],
      },
      {
        icon: Sun,
        title: "Respite & Holiday Care",
        text: "Short-term cover so family carers can rest, or extra support while you enjoy Spain on holiday.",
        long: "Short-term care with full-service standards — whether the family carer needs a break or you need support during a stay on the coast.",
        benefits: ["Flexible short-term arrangements", "Holiday and travel support", "Full handover to and from family carers", "Same vetted team and standards", "Available across all four costas"],
      },
      {
        icon: Home,
        title: "Live-in Care",
        text: "Round-the-clock reassurance from a carefully matched carer living alongside your loved one.",
        long: "A high-quality alternative to residential care. A dedicated professional lives in the home to support daily life.",
        benefits: ["Consistent one-to-one support", "Flexible daily scheduling", "Stay in familiar surroundings", "Household and lifestyle assistance", "Enhanced safety and fall prevention"],
      },
      {
        icon: Armchair,
        title: "Independent Living",
        text: "Lifestyle support that keeps you in charge — help with the parts of life you choose to hand over.",
        long: "Our Lifestyle Supported Living approach: you stay independent and in control, with a trusted team behind you for the rest.",
        benefits: ["Errands, appointments and transport", "Home organisation and admin help", "Social connection and activities", "Wellbeing check-ins for family peace of mind", "Scales up smoothly if needs change"],
      },
    ],
    howEyebrow: "How it works",
    howTitle: "From first call to first visit, in three steps.",
    how: [
      {
        icon: Phone,
        title: "Talk to a nurse",
        text: "A free, no-pressure conversation and home assessment — in English or Spanish, usually within 48 hours.",
      },
      {
        icon: ClipboardList,
        title: "Your personal care plan",
        text: "We design a plan around routines, health needs and budget, and agree everything in writing first.",
      },
      {
        icon: CalendarCheck,
        title: "Matched carer & updates",
        text: "We hand-match your carer and keep family informed with clear, regular updates — wherever they live.",
      },
    ],
    standardsEyebrow: "Our standards",
    standardsTitle1: "The rigour of a clinic.",
    standardsAccent: "warmth",
    standardsTitle2: "The",
    standardsTitle3: "of family.",
    standards: [
      { icon: ShieldCheck, title: "Licensed & insured", text: "Fully registered in Spain, RGPD-compliant, with verified credentials for every professional." },
      { icon: Users, title: "Hand-picked team", text: "Background checks, clinical references and in-person interviews — we hire fewer than 1 in 10 applicants." },
      { icon: Star, title: "Continuity of care", text: "The same familiar faces, not a rota of strangers. Your carer knows your name, your routine, your coffee order." },
    ],
    areasEyebrow: "Where we care",
    areasTitle: "At home along Spain's southern coast.",
    areasText: "Local teams in four regions — led by coordinators who know every town, clinic and hospital on their patch.",
    areasCta: "View region",
    teamEyebrow: "Your Angels",
    teamTitle: "Real people, on your coast.",
    teamText: "No call centres, no strangers — the team who answer the phone are the team who knock on the door.",
    partnersTitle: "Proud to work alongside",
    testimonialsEyebrow: "Families' words",
    testimonialsTitle: "Trusted by families near and far.",
    testimonials: [
      {
        quote:
          "Mum is in Marbella; we're in Manchester. Angels send us an update after every visit and nothing is ever too much trouble. The peace of mind is priceless.",
        name: "Sarah W.",
        detail: "Daughter of a client, Costa del Sol",
      },
      {
        quote:
          "After Dad's hip operation their nurse had him walking to the beach café within six weeks. Professional, punctual, and genuinely kind.",
        name: "James & Elena R.",
        detail: "Family of a client, Costa Blanca",
      },
      {
        quote:
          "Finding English-speaking dementia care in Spain felt impossible until we found Angels. Their carer is now part of our family.",
        name: "Margaret H.",
        detail: "Wife of a client, Costa Cálida",
      },
    ],
    careersEyebrow: "Careers",
    careersTitle1: "Nurses & carers: do the work you",
    careersAccent: "trained",
    careersTitle2: "for.",
    careersText:
      "Fair pay, small caseloads and real clinical support — plus full help with TIE/NIE paperwork and ongoing training. Join a team that treats its people the way it treats its clients.",
    careersCta: "Apply to join Angels",
    contactEyebrow: "Contact",
    contactTitle1: "Let's talk about the care your family",
    contactAccent: "needs.",
    contactText:
      "Tell us a little about your situation and a care coordinator — not a call centre — will reply within one working day.",
    form: {
      name: "Full name",
      email: "Email",
      phone: "Phone (optional)",
      region: "Region",
      interest: "What do you need help with?",
      interestOptions: ["Not sure yet", "Home help & personal care", "Private nursing", "Dementia care", "Post-operative recovery", "Respite / holiday care", "Live-in care"],
      message: "Tell us about your situation",
      consent: "I agree to be contacted about my enquiry and accept the privacy policy (RGPD).",
      privacyLink: "Read the privacy policy",
      submit: "Send enquiry",
      sending: "Sending…",
      sentTitle: "Thank you — we've received your enquiry.",
      sentText: "A care coordinator will contact you within one working day. If it's urgent, call us any time.",
      error: "Something went wrong. Please try again or call us directly.",
    },
    orCall: "Prefer to talk?",
  },
  es: {
    seoTitle: "Angels Nursing Care | Enfermería privada a domicilio en las costas de España",
    seoDesc: "Enfermería y cuidados a domicilio para familias en la Costa del Sol, Costa Blanca, Costa Almería y Costa Cálida. Con licencia, asegurados, en inglés y español.",
    heroEyebrow: "Lifestyle Supported Living",
    heroTitle1: "Continúa tu vida en España,",
    heroTitleAccent: "maravillosamente",
    heroTitle2: "acompañada.",
    heroText:
      "Enfermería y cuidados a domicilio de un equipo que habla tu idioma y conoce tu costa — para que quedarte en el hogar que amas nunca signifique arreglártelas solo.",
    heroCta: "Solicitar valoración gratuita",
    heroCta2: "Nuestros servicios",
    heroChips: ["Licencia y seguro en España", "Equipo liderado por enfermeras", "Inglés y español"],
    heroCard1Title: "Visita confirmada",
    heroCard1Text: "Hoy · 09:30 · Marbella",
    heroCard2Quote: "“Le devolvieron a papá su independencia — y a nosotros el sueño.”",
    heroCard2Who: "Familia · Costa Blanca",
    heroFacesTitle: "Tu equipo local",
    heroFacesText: "Angels de verdad, en tu costa",
    stats: [
      { value: "24/7", label: "Una persona real responde, a cualquier hora" },
      { value: "4", label: "Costas cubiertas — Sol, Blanca, Almería, Cálida" },
      { value: "500+", label: "Familias apoyadas para quedarse en España" },
      { value: "100%", label: "Equipo verificado, con licencia y seguro" },
    ],
    servicesEyebrow: "Qué hacemos",
    servicesTitle1: "Todos los cuidados,",
    servicesAccent: "un",
    servicesTitle2: "equipo de confianza.",
    servicesText:
      "Desde una hora de ayuda en casa hasta enfermería privada completa, cada plan se construye alrededor de una persona: la tuya.",
    servicesMore: "Más información",
    servicesModalCta: "Solicitar valoración gratuita",
    servicesModalClose: "Cerrar",
    services: [
      {
        icon: HeartHandshake,
        title: "Ayuda en Casa y Cuidado Personal",
        text: "Aseo, vestido, comidas y compañía — con dignidad y calidez, según tu horario.",
        long: "Nuestras visitas de cuidado en el hogar apoyan la independencia al tiempo que brindan la ayuda práctica necesaria para una vida segura y cómoda.",
        benefits: ["Asistencia en higiene personal y vestido", "Preparación de comidas e hidratación", "Tareas domésticas ligeras", "Acompañamiento y control de bienestar", "Recordatorios de medicación"],
      },
      {
        icon: Stethoscope,
        title: "Enfermería Privada",
        text: "Enfermeras tituladas para medicación, curas, inyecciones y necesidades clínicas complejas en casa.",
        long: "Soporte clínico entregado en casa. Nuestra enfermería se centra en la seguridad, la continuidad y la colaboración con su médico.",
        benefits: ["Soporte postoperatorio", "Curas de heridas complejas", "Gestión de catéteres y estomas", "Monitorización de constantes", "Soporte paliativo y de confort"],
      },
      {
        icon: Moon,
        title: "Cuidado Nocturno",
        text: "Noches de descanso o de vigilia — tranquilidad, seguridad y apoyo hasta la mañana.",
        long: "La noche puede ser el periodo más difícil. Ofrecemos tanto noches de acompañamiento como de vigilia activa.",
        benefits: ["Rutinas de noche y mañana", "Asistencia para ir al baño", "Monitorización de seguridad (demencia)", "Tranquilidad y confort nocturno", "Respiro para cuidadores familiares"],
      },
      {
        icon: Brain,
        title: "Cuidado de Demencia y Alzheimer",
        text: "Cuidadores especializados en memoria, manteniendo a sus seres queridos seguros y tranquilos.",
        long: "Cuidado especializado en memoria basado en rutina, familiaridad y paciencia — apoyando a su ser querido y a toda la familia.",
        benefits: ["Cuidadores formados en demencia", "Caras y rutinas consistentes", "Estimulación cognitiva suave", "Plan de seguridad para el hogar", "Orientación y respiro para la familia"],
      },
      {
        icon: Activity,
        title: "Recuperación Postoperatoria",
        text: "Apoyo tras cirugía o alta hospitalaria — movilidad, medicación y confianza.",
        long: "Un puente seguro del hospital a casa. Coordinamos con su cirujano o equipo hospitalario para que la recuperación siga el plan.",
        benefits: ["Coordinación del alta hospitalaria", "Apoyo de movilidad y fisioterapia", "Gestión de la medicación", "Curas con supervisión de enfermería", "Informes para familia y médicos"],
      },
      {
        icon: Sun,
        title: "Respiro y Cuidados Vacacionales",
        text: "Cobertura temporal para que los cuidadores familiares descansen, o apoyo extra durante sus vacaciones.",
        long: "Cuidados temporales con estándares completos — para que el cuidador familiar descanse o para apoyarle durante su estancia en la costa.",
        benefits: ["Acuerdos flexibles de corta duración", "Apoyo en vacaciones y viajes", "Traspaso completo con la familia", "El mismo equipo verificado", "Disponible en las cuatro costas"],
      },
      {
        icon: Home,
        title: "Cuidador Interno",
        text: "Tranquilidad las 24 horas con un cuidador cuidadosamente seleccionado que convive con su ser querido.",
        long: "Una alternativa de alta calidad a las residencias. Un profesional vive en el hogar para apoyar la vida diaria.",
        benefits: ["Soporte uno a uno constante", "Horarios diarios flexibles", "Permanecer en un entorno familiar", "Asistencia en el hogar", "Mayor seguridad y prevención de caídas"],
      },
      {
        icon: Armchair,
        title: "Vida Independiente",
        text: "Apoyo de estilo de vida que te mantiene al mando — ayuda solo en lo que tú decidas delegar.",
        long: "Nuestro enfoque Lifestyle Supported Living: mantienes tu independencia y el control, con un equipo de confianza detrás para todo lo demás.",
        benefits: ["Recados, citas y transporte", "Organización del hogar y gestiones", "Conexión social y actividades", "Controles de bienestar para la familia", "Se amplía fácilmente si cambian las necesidades"],
      },
    ],
    howEyebrow: "Cómo funciona",
    howTitle: "De la primera llamada a la primera visita, en tres pasos.",
    how: [
      { icon: Phone, title: "Habla con una enfermera", text: "Una conversación y valoración a domicilio gratuita y sin compromiso — normalmente en 48 horas." },
      { icon: ClipboardList, title: "Tu plan de cuidados personal", text: "Diseñamos un plan según rutinas, salud y presupuesto, todo acordado por escrito." },
      { icon: CalendarCheck, title: "Cuidador asignado e informes", text: "Asignamos a tu cuidador y mantenemos informada a la familia con informes claros y regulares." },
    ],
    standardsEyebrow: "Nuestros estándares",
    standardsTitle1: "El rigor de una clínica.",
    standardsAccent: "calidez",
    standardsTitle2: "La",
    standardsTitle3: "de una familia.",
    standards: [
      { icon: ShieldCheck, title: "Licencia y seguro", text: "Registrados en España, cumplimiento RGPD y credenciales verificadas de cada profesional." },
      { icon: Users, title: "Equipo seleccionado", text: "Antecedentes, referencias clínicas y entrevistas presenciales — contratamos a menos de 1 de cada 10." },
      { icon: Star, title: "Continuidad de cuidados", text: "Las mismas caras conocidas, no un desfile de desconocidos. Tu cuidador conoce tu nombre y tu rutina." },
    ],
    areasEyebrow: "Dónde cuidamos",
    areasTitle: "En casa, a lo largo de la costa sur de España.",
    areasText: "Equipos locales en cuatro regiones — con coordinadores que conocen cada pueblo, clínica y hospital de su zona.",
    areasCta: "Ver región",
    teamEyebrow: "Tus Angels",
    teamTitle: "Personas reales, en tu costa.",
    teamText: "Sin call centers, sin desconocidos — el equipo que responde al teléfono es el que llama a tu puerta.",
    partnersTitle: "Orgullosos de colaborar con",
    testimonialsEyebrow: "Palabras de familias",
    testimonialsTitle: "La confianza de familias cercanas y lejanas.",
    testimonials: [
      { quote: "Mamá está en Marbella; nosotros en Manchester. Angels nos envía un informe tras cada visita. La tranquilidad no tiene precio.", name: "Sarah W.", detail: "Hija de una clienta, Costa del Sol" },
      { quote: "Tras la operación de cadera de papá, su enfermera lo tenía caminando a la cafetería de la playa en seis semanas. Profesionales y amables.", name: "James y Elena R.", detail: "Familia de un cliente, Costa Blanca" },
      { quote: "Encontrar cuidado de demencia en inglés en España parecía imposible hasta que encontramos Angels. Su cuidadora ya es parte de la familia.", name: "Margaret H.", detail: "Esposa de un cliente, Costa Cálida" },
    ],
    careersEyebrow: "Empleo",
    careersTitle1: "Enfermeras y cuidadores: haced el trabajo para el que os",
    careersAccent: "formasteis.",
    careersTitle2: "",
    careersText:
      "Salario justo, carga de trabajo razonable y apoyo clínico real — además de ayuda completa con el TIE/NIE y formación continua.",
    careersCta: "Únete a Angels",
    contactEyebrow: "Contacto",
    contactTitle1: "Hablemos de los cuidados que tu familia",
    contactAccent: "necesita.",
    contactText:
      "Cuéntanos tu situación y un coordinador de cuidados — no un call center — te responderá en un día laborable.",
    form: {
      name: "Nombre completo",
      email: "Email",
      phone: "Teléfono (opcional)",
      region: "Región",
      interest: "¿En qué necesitas ayuda?",
      interestOptions: ["No estoy seguro", "Ayuda en casa y cuidado personal", "Enfermería privada", "Cuidado de demencia", "Recuperación postoperatoria", "Respiro / vacaciones", "Cuidador interno"],
      message: "Cuéntanos tu situación",
      consent: "Acepto ser contactado sobre mi consulta y la política de privacidad (RGPD).",
      privacyLink: "Leer la política de privacidad",
      submit: "Enviar consulta",
      sending: "Enviando…",
      sentTitle: "Gracias — hemos recibido tu consulta.",
      sentText: "Un coordinador te contactará en un día laborable. Si es urgente, llámanos a cualquier hora.",
      error: "Algo salió mal. Inténtalo de nuevo o llámanos directamente.",
    },
    orCall: "¿Prefieres hablar?",
  },
};






/* ------------------------------------------------------------------ */

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="inline-flex items-center gap-2 rounded-full bg-red-soft px-4 py-2 text-[11.5px] font-bold uppercase tracking-[0.2em] text-red-deep">
      <Heart className="h-3 w-3" fill="currentColor" strokeWidth={0} /> {children}
    </p>
  );
}

const inputCls =
  "w-full rounded-xl border border-line bg-page px-4 py-3 text-[15px] outline-none transition-colors focus:border-red focus:bg-white focus:ring-2 focus:ring-red-soft";

export default function LandingPage() {
  const { language } = useLanguage();
  const c = copy[language];

  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedService, setSelectedService] = useState<(typeof c.services)[number] | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const modalOpenerRef = useRef<HTMLElement | null>(null);

  /* Modal accessibility: close on Escape, keep Tab inside the dialog while it is
     open, move focus into it on open, and return focus to the card that opened
     it on close. Without this a keyboard user tabs straight out of the dialog
     into the page behind it and cannot find their way back. */
  useEffect(() => {
    if (!selectedService) return;

    const node = modalRef.current;
    const FOCUSABLE = 'a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])';
    node?.querySelector<HTMLElement>(FOCUSABLE)?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedService(null);
        return;
      }
      if (e.key !== "Tab" || !node) return;
      const items = Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    // Stop the page behind the dialog scrolling under it.
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      modalOpenerRef.current?.focus();
    };
  }, [selectedService]);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    region: "Costa del Sol",
    serviceInterest: "Not sure yet",
    message: "",
    consent: false,
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await api.public.contact(form as unknown as Record<string, unknown>);
      setSent(true);
    } catch {
      setError(c.form.error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-ink">
      <PublicNav />
      <Seo title={c.seoTitle} description={c.seoDesc} path={"/"} image={HERO_PHOTO} />


      <main id="main">
      {/* ============ HERO ============ */}
      <section className="relative overflow-hidden">
        <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12 lg:px-8 lg:pb-24 lg:pt-16">
          <div className="animate-fade-up">
            <Eyebrow>{c.heroEyebrow}</Eyebrow>
            <h1 className="mt-6 text-[44px] font-extrabold leading-[1.03] tracking-[-0.03em] sm:text-6xl lg:text-[68px]">
              {c.heroTitle1}
              <br />
              <em className="font-display font-medium italic tracking-normal text-red">{c.heroTitleAccent}</em>{" "}
              {c.heroTitle2}
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-soft">{c.heroText}</p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/appointment-request"
                className="group inline-flex items-center gap-2.5 rounded-2xl bg-red-dark px-7 py-4 text-[15.5px] font-bold text-white shadow-red transition-all hover:-translate-y-0.5 hover:bg-red-deep"
              >
                {c.heroCta}
                <ArrowRight className="h-[18px] w-[18px] transition-transform group-hover:translate-x-1" />
              </Link>
              <a
                href="#services"
                className="inline-flex items-center gap-2 rounded-2xl border-[1.5px] border-line bg-white px-7 py-4 text-[15.5px] font-bold text-ink transition-colors hover:border-red hover:text-red-dark"
              >
                {c.heroCta2}
              </a>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
              {c.heroChips.map((chip) => (
                <span key={chip} className="inline-flex items-center gap-2 text-sm font-semibold text-ink-soft">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-soft text-[11px] font-extrabold text-red-deep">✓</span>
                  {chip}
                </span>
              ))}
            </div>
          </div>

          {/* Hero visual */}
          <div className="relative mx-auto w-full max-w-md animate-fade-up delay-200 lg:max-w-none">
            <div className="absolute -right-16 -top-14 -z-10 hidden h-80 w-80 rounded-full bg-red-soft sm:block" />
            <SmartImage
              src={HERO_PHOTO}
              alt="An Angels nurse caring for a client in their own home"
              className="aspect-[4/4.6] w-full rounded-[26px] shadow-lift"
              width={800}
              height={920}
              priority
            />
            {/* visit confirmed */}
            <div className="absolute -left-4 top-10 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-lift sm:-left-8">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-soft">
                <Heart className="h-[18px] w-[18px] text-red" fill="currentColor" strokeWidth={0} />
              </span>
              <div>
                <p className="text-sm font-bold">{c.heroCard1Title}</p>
                <p className="text-xs text-ink-mute">{c.heroCard1Text}</p>
              </div>
            </div>
            {/* team faces */}
            <div className="absolute -left-4 bottom-16 flex items-center gap-3 rounded-full bg-white py-2 pl-2.5 pr-5 shadow-lift sm:-left-8">
              <div className="flex -space-x-2.5">
                {TEAM_FACES.map((f) => (
                  <span key={f} className="h-9 w-9 overflow-hidden rounded-full border-[2.5px] border-white bg-gradient-to-br from-red-tint to-page">
                    <img src={f} alt="" width={300} height={300} loading="lazy" className="h-full w-full object-cover" onError={(e) => ((e.target as HTMLImageElement).style.display = "none")} />
                  </span>
                ))}
              </div>
              <div className="text-[12.5px] font-bold leading-tight">
                {c.heroFacesTitle}
                <span className="block font-medium text-ink-mute">{c.heroFacesText}</span>
              </div>
            </div>
            {/* charcoal review */}
            <div className="absolute -right-3 bottom--6 -bottom-6 max-w-[250px] rounded-2xl bg-char px-5 py-4 text-white shadow-lift sm:-right-5">
              <div className="flex gap-0.5 text-gold-star">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5" fill="currentColor" strokeWidth={0} />
                ))}
              </div>
              <p className="mt-2 text-[13.5px] leading-snug text-white/90">{c.heroCard2Quote}</p>
              <p className="mt-2 text-[10.5px] font-bold uppercase tracking-[0.12em] text-white/70">{c.heroCard2Who}</p>
            </div>
          </div>
        </div>

        {/* Stats strip */}
        <div className="border-y border-line bg-page">
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-line px-4 sm:px-6 md:grid-cols-4 lg:px-8">
            {c.stats.map((s) => (
              <div key={s.label} className="flex items-center gap-4 px-5 py-6">
                <p className="text-2xl font-extrabold tracking-tight text-red sm:text-[26px]">{s.value}</p>
                <p className="text-[12.5px] font-semibold leading-snug text-ink-soft">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ SERVICES ============ */}
      <section id="services" className="scroll-mt-24 py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <Eyebrow>{c.servicesEyebrow}</Eyebrow>
            <h2 className="mt-5 text-4xl font-extrabold tracking-[-0.02em] sm:text-5xl">
              {c.servicesTitle1} <em className="font-display font-medium italic text-red">{c.servicesAccent}</em> {c.servicesTitle2}
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-ink-soft">{c.servicesText}</p>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {c.services.map((s) => (
              <button
                type="button"
                key={s.title}
                onClick={(e) => {
                  modalOpenerRef.current = e.currentTarget;
                  setSelectedService(s);
                }}
                aria-haspopup="dialog"
                className="group rounded-3xl border border-line bg-white p-7 text-left shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-red-tint hover:shadow-lift"
              >
                <span className="inline-flex h-[48px] w-[48px] items-center justify-center rounded-2xl bg-red-soft">
                  <s.icon className="h-6 w-6 text-red" strokeWidth={1.8} />
                </span>
                <h3 className="mt-5 text-[17px] font-bold leading-snug tracking-tight">{s.title}</h3>
                <p className="mt-2.5 text-[14.5px] leading-relaxed text-ink-soft">{s.text}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-red-dark">
                  {c.servicesMore}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ============ HOW IT WORKS ============ */}
      <section className="border-y border-line bg-page py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Eyebrow>{c.howEyebrow}</Eyebrow>
            <h2 className="mt-5 text-4xl font-extrabold tracking-[-0.02em] sm:text-5xl">{c.howTitle}</h2>
          </div>

          <div className="relative mt-16 grid gap-10 md:grid-cols-3">
            <div className="absolute left-[16.6%] right-[16.6%] top-7 hidden border-t-2 border-dashed border-red-tint md:block" />
            {c.how.map((step, i) => (
              <div key={step.title} className="relative text-center">
                <div className="relative z-10 mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red shadow-red">
                  <step.icon className="h-6 w-6 text-white" strokeWidth={1.8} />
                </div>
                <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-ink-mute">
                  {language === "en" ? "Step" : "Paso"} {i + 1}
                </p>
                <h3 className="mt-2 text-xl font-bold tracking-tight">{step.title}</h3>
                <p className="mx-auto mt-3 max-w-xs leading-relaxed text-ink-soft">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ STANDARDS ============ */}
      <section id="standards" className="scroll-mt-24 py-20 lg:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="relative order-2 lg:order-1">
            <div className="absolute -left-10 -top-10 -z-10 h-64 w-64 rounded-full bg-red-soft" />
            <SmartImage
              src="https://images.unsplash.com/photo-1544910403-1a48c48a7b68?auto=format&fit=crop&q=80&w=900"
              alt="Caring hands"
              className="aspect-[4/3] rounded-[26px] shadow-lift"
            />
          </div>
          <div className="order-1 lg:order-2">
            <Eyebrow>{c.standardsEyebrow}</Eyebrow>
            <h2 className="mt-5 text-4xl font-extrabold tracking-[-0.02em] sm:text-5xl">
              {c.standardsTitle1}
              <br />
              {c.standardsTitle2} <em className="font-display font-medium italic text-red">{c.standardsAccent}</em> {c.standardsTitle3}
            </h2>
            <div className="mt-10 space-y-8">
              {c.standards.map((s) => (
                <div key={s.title} className="flex gap-5">
                  <span className="flex h-12 w-12 flex-none items-center justify-center rounded-2xl bg-red-soft">
                    <s.icon className="h-[22px] w-[22px] text-red" strokeWidth={1.8} />
                  </span>
                  <div>
                    <h3 className="text-lg font-bold">{s.title}</h3>
                    <p className="mt-1.5 leading-relaxed text-ink-soft">{s.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============ REGIONS ============ */}
      <section id="areas" className="scroll-mt-24 border-y border-line bg-page py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <Eyebrow>{c.areasEyebrow}</Eyebrow>
            <h2 className="mt-5 text-4xl font-extrabold tracking-[-0.02em] sm:text-5xl">{c.areasTitle}</h2>
            <p className="mt-5 text-lg leading-relaxed text-ink-soft">{c.areasText}</p>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {REGIONS.map((r) => (
              <Link
                key={r.slug}
                to={`/regions/${r.slug}`}
                className="group overflow-hidden rounded-3xl border border-line bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
              >
                <SmartImage
                  src={REGION_IMAGES[r.slug]}
                  alt={r.name}
                  className="aspect-[16/11]"
                  imgClassName="transition-transform duration-500 group-hover:scale-105"
                />
                <div className="p-6">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-red" />
                    <h3 className="text-lg font-bold tracking-tight">{r.name}</h3>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-ink-mute">{r.towns}</p>
                  <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-red-dark">
                    {c.areasCta}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============ TESTIMONIALS ============ */}
      <section className="py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Eyebrow>{c.testimonialsEyebrow}</Eyebrow>
            <h2 className="mt-5 text-4xl font-extrabold tracking-[-0.02em] sm:text-5xl">{c.testimonialsTitle}</h2>
          </div>

          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {c.testimonials.map((t) => (
              <figure key={t.name} className="flex flex-col rounded-3xl border border-line bg-white p-8 shadow-soft">
                <Quote className="h-8 w-8 text-red-tint" fill="currentColor" strokeWidth={0} />
                <blockquote className="mt-4 flex-1 leading-relaxed text-ink-soft">“{t.quote}”</blockquote>
                <figcaption className="mt-6 border-t border-line pt-5">
                  <p className="font-bold">{t.name}</p>
                  <p className="text-sm text-ink-mute">{t.detail}</p>
                  <div className="mt-2 flex gap-0.5 text-gold-star">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5" fill="currentColor" strokeWidth={0} />
                    ))}
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ============ TEAM & PARTNERS ============ */}
      <section id="team" className="scroll-mt-24 border-y border-line bg-page py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Eyebrow>{c.teamEyebrow}</Eyebrow>
            <h2 className="mt-5 text-4xl font-extrabold tracking-[-0.02em] sm:text-5xl">{c.teamTitle}</h2>
            <p className="mt-5 text-lg leading-relaxed text-ink-soft">{c.teamText}</p>
          </div>

          <div className="mt-14 flex flex-wrap items-start justify-center gap-x-10 gap-y-10">
            {TEAM.map((m) => (
              <div key={m.name} className="w-28 text-center sm:w-32">
                <div className="mx-auto h-24 w-24 overflow-hidden rounded-full border-4 border-white bg-gradient-to-br from-red-tint to-page shadow-soft sm:h-28 sm:w-28">
                  <img
                    src={m.img}
                    alt={`${m.name}, ${m.region}`}
                    width={300}
                    height={300}
                    loading="lazy"
                    className="h-full w-full object-cover"
                    onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
                  />
                </div>
                <p className="mt-3 text-sm font-bold leading-tight">{m.name}</p>
                <p className="mt-0.5 text-xs text-ink-mute">{m.region}</p>
              </div>
            ))}
          </div>

          <div className="mt-16 border-t border-line pt-10">
            <p className="text-center text-xs font-bold uppercase tracking-[0.24em] text-ink-mute">{c.partnersTitle}</p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-12 gap-y-6">
              {PARTNERS.map((p) => (
                <img
                  key={p.name}
                  src={p.img}
                  alt={p.name}
                  width={140}
                  height={48}
                  loading="lazy"
                  className="h-10 w-auto max-w-[140px] object-contain opacity-70 grayscale transition hover:opacity-100 hover:grayscale-0 sm:h-12"
                  onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============ CAREERS ============ */}
      <section id="careers" className="scroll-mt-24 bg-char py-20 text-white lg:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_0.8fr] lg:px-8">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-[11.5px] font-bold uppercase tracking-[0.2em] text-red-tint">
              <Heart className="h-3 w-3" fill="currentColor" strokeWidth={0} /> {c.careersEyebrow}
            </p>
            <h2 className="mt-5 text-4xl font-extrabold tracking-[-0.02em] text-white sm:text-5xl">
              {c.careersTitle1} <em className="font-display font-medium italic text-red">{c.careersAccent}</em> {c.careersTitle2}
            </h2>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/70">{c.careersText}</p>
            <Link
              to="/careers/apply"
              className="group mt-8 inline-flex items-center gap-2.5 rounded-2xl bg-red-dark px-7 py-4 text-[15.5px] font-bold text-white shadow-red transition-all hover:-translate-y-0.5 hover:bg-red-deep"
            >
              {c.careersCta}
              <ArrowRight className="h-[18px] w-[18px] transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          <SmartImage
            src={TEAM[5].img}
            alt="Jayne, an Angels care professional"
            className="aspect-square max-w-sm rounded-[26px] border-4 border-white/10 shadow-lift lg:justify-self-end"
          />
        </div>
      </section>

      {/* ============ CONTACT ============ */}
      <section id="contact" className="scroll-mt-24 py-20 lg:py-28">
        <div className="mx-auto grid max-w-7xl gap-14 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
          <div>
            <Eyebrow>{c.contactEyebrow}</Eyebrow>
            <h2 className="mt-5 text-4xl font-extrabold tracking-[-0.02em] sm:text-5xl">
              {c.contactTitle1} <em className="font-display font-medium italic text-red">{c.contactAccent}</em>
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-ink-soft">{c.contactText}</p>

            <div className="mt-10 space-y-4">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-ink-mute">{c.orCall}</p>
              <a href={BRAND.phone1Href} className="flex items-center gap-4 rounded-2xl border border-line bg-white p-5 shadow-soft transition-colors hover:border-red-tint">
                <span className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-red-soft">
                  <Phone className="h-5 w-5 text-red" />
                </span>
                <div>
                  <p className="font-bold">{BRAND.phone1}</p>
                  <p className="text-sm text-ink-mute">24/7</p>
                </div>
              </a>
              <a href={BRAND.phone2Href} className="flex items-center gap-4 rounded-2xl border border-line bg-white p-5 shadow-soft transition-colors hover:border-red-tint">
                <span className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-red-soft">
                  <Phone className="h-5 w-5 text-red" />
                </span>
                <div>
                  <p className="font-bold">{BRAND.phone2}</p>
                  <p className="text-sm text-ink-mute">{language === "en" ? "Office hours" : "Horario de oficina"}</p>
                </div>
              </a>
              <a href={BRAND.emailHref} className="flex items-center gap-4 rounded-2xl border border-line bg-white p-5 shadow-soft transition-colors hover:border-red-tint">
                <span className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-red-soft">
                  <Mail className="h-5 w-5 text-red" />
                </span>
                {/* min-w-0 + break-all: the email is a 26-character unbreakable
                    word that otherwise sets the card's min-content width and
                    forces the whole page to scroll sideways on a 320px phone. */}
                <div className="min-w-0">
                  <p className="break-all font-bold">{BRAND.email}</p>
                  <p className="text-sm text-ink-mute">RGPD/GDPR</p>
                </div>
              </a>
            </div>
          </div>

          <div className="rounded-[26px] border border-line bg-white p-8 shadow-lift sm:p-10">
            {sent ? (
              <div className="flex h-full flex-col items-center justify-center py-16 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-red-soft">
                  <CheckCircle2 className="h-8 w-8 text-red" />
                </span>
                <h3 className="mt-6 text-2xl font-extrabold tracking-tight">{c.form.sentTitle}</h3>
                <p className="mt-3 max-w-sm leading-relaxed text-ink-soft">{c.form.sentText}</p>
              </div>
            ) : (
              <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold text-ink-soft">{c.form.name} *</span>
                  <input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className={inputCls} />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold text-ink-soft">{c.form.email} *</span>
                  <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold text-ink-soft">{c.form.phone}</span>
                  <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold text-ink-soft">{c.form.region}</span>
                  <select value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} className={inputCls}>
                    {REGIONS.map((r) => (
                      <option key={r.slug}>{r.name}</option>
                    ))}
                  </select>
                </label>
                <label className="block sm:col-span-2">
                  <span className="mb-1.5 block text-sm font-semibold text-ink-soft">{c.form.interest}</span>
                  <select value={form.serviceInterest} onChange={(e) => setForm({ ...form, serviceInterest: e.target.value })} className={inputCls}>
                    {c.form.interestOptions.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                </label>
                <label className="block sm:col-span-2">
                  <span className="mb-1.5 block text-sm font-semibold text-ink-soft">{c.form.message}</span>
                  <textarea rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className={`${inputCls} resize-none`} />
                </label>
                <label className="flex items-start gap-3 sm:col-span-2">
                  <input
                    type="checkbox"
                    required
                    checked={form.consent}
                    onChange={(e) => setForm({ ...form, consent: e.target.checked })}
                    className="mt-1 h-4 w-4 rounded border-line accent-[#E74C3C]"
                  />
                  <span className="text-sm leading-relaxed text-ink-mute">
                    {c.form.consent}{" "}
                    <Link to="/privacy" className="font-semibold text-red-dark underline underline-offset-2 hover:text-red-deep">
                      {c.form.privacyLink}
                    </Link>
                  </span>
                </label>
                {error && <p className="text-sm font-semibold text-red-deep sm:col-span-2">{error}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2.5 rounded-2xl bg-red-dark px-7 py-4 text-[15.5px] font-bold text-white shadow-red transition-all hover:-translate-y-0.5 hover:bg-red-deep disabled:opacity-60 sm:col-span-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-[18px] w-[18px] animate-spin" /> {c.form.sending}
                    </>
                  ) : (
                    <>
                      {c.form.submit} <ArrowRight className="h-[18px] w-[18px]" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ============ SERVICE DETAIL MODAL ============ */}
      {selectedService && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-char/60 p-4 backdrop-blur-sm sm:items-center"
          onClick={() => setSelectedService(null)}
        >
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-modal-title"
            className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-[26px] border border-line bg-white p-8 shadow-lift sm:p-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <span className="inline-flex h-[52px] w-[52px] items-center justify-center rounded-2xl bg-red-soft">
                <selectedService.icon className="h-6 w-6 text-red" strokeWidth={1.8} />
              </span>
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                className="rounded-full p-2 text-ink-mute transition-colors hover:bg-page hover:text-ink"
                aria-label={c.servicesModalClose}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <h3 id="service-modal-title" className="mt-5 text-2xl font-extrabold tracking-tight">{selectedService.title}</h3>
            <p className="mt-3 leading-relaxed text-ink-soft">{selectedService.long}</p>
            <ul className="mt-6 space-y-3">
              {selectedService.benefits.map((b) => (
                <li key={b} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-red-soft text-[11px] font-extrabold text-red-deep">✓</span>
                  <span className="text-[15px] leading-relaxed text-ink-soft">{b}</span>
                </li>
              ))}
            </ul>
            <Link
              to="/appointment-request"
              className="mt-8 inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-red-dark px-7 py-4 text-[15.5px] font-bold text-white shadow-red transition-all hover:-translate-y-0.5 hover:bg-red-deep"
            >
              {c.servicesModalCta} <ArrowRight className="h-[18px] w-[18px]" />
            </Link>
          </div>
        </div>
      )}
      </main>


      <PublicFooter />
    </div>
  );
}
