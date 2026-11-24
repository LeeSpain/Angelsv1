/**
 * Content for the six service pages (pages/ServicePage.tsx, /services/:slug).
 * One template, six data sets — see docs/briefs/WS4-service-pages.md.
 * Ported from docs/design/website/Service-*.dc.html. Bracket placeholders are
 * deliberate (CLAUDE.md) and must stay until Lee supplies the fact.
 */

export type ServiceSlug = "home-help" | "nursing" | "dementia" | "live-in" | "respite" | "welfare-calls";

export interface WhoForCard {
  title: string;
  text: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface ServiceLangContent {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  titleBefore: string;
  titleAccent: string;
  titleAfter: string;
  intro: string;
  included: string[];
  whoFor: WhoForCard[];
  howItWorks: string[];
  faq: FaqItem[];
  ctaTitle: string;
  ctaText: string;
  ctaLabel: string;
}

export interface ServiceContent {
  slug: ServiceSlug;
  comingSoon?: boolean;
  related: ServiceSlug[];
  en: ServiceLangContent;
  es: ServiceLangContent;
}

export const SERVICE_NAMES: Record<ServiceSlug, { en: string; es: string }> = {
  "home-help": { en: "Home help and personal care", es: "Ayuda en casa y cuidado personal" },
  nursing: { en: "Private nursing", es: "Enfermería privada" },
  dementia: { en: "Dementia and Alzheimer's care", es: "Cuidado de demencia y Alzheimer" },
  "live-in": { en: "Live-in care", es: "Cuidador interno" },
  respite: { en: "Respite and holiday care", es: "Respiro y cuidados vacacionales" },
  "welfare-calls": { en: "Daily welfare calls", es: "Llamadas diarias de bienestar" },
};

const STANDARD_CTA_LABEL = { en: "Get your prices", es: "Consigue tus precios" };

export const SERVICES: ServiceContent[] = [
  {
    slug: "home-help",
    related: ["live-in", "dementia", "respite"],
    en: {
      metaTitle: "Home help and personal care | Angels Nursing Care",
      metaDescription: "Visits from one hour, by day or night, to help with washing, dressing, meals, medication reminders and company — planned by a lead nurse in Almería, Murcia and Alicante.",
      eyebrow: "Home help and personal care",
      titleBefore: "Help at home, on",
      titleAccent: "your",
      titleAfter: "terms.",
      intro: "Visits from one hour, by day or night, to help with the everyday things that have become harder. Planned by our lead nurse and carried out by a small team who get to know you.",
      included: [
        "Washing, bathing and dressing",
        "Getting up and going to bed",
        "Preparing meals and drinks",
        "Reminders to take medication",
        "Light housework and laundry",
        "Shopping, errands and appointments",
        "Company, a walk or a coffee out",
        "Checking in after a hospital stay",
      ],
      whoFor: [
        { title: "Living alone", text: "When a few visits a day make the difference between managing and struggling." },
        { title: "After hospital", text: "Extra help for the first weeks home, reduced as you recover." },
        { title: "Supporting a partner", text: "When one of you is caring for the other and needs a hand." },
      ],
      howItWorks: [
        "Get your prices online or call us.",
        "Our lead nurse visits and writes your care plan with you.",
        "Your visits start at the times you choose, with the same small team.",
        "Your plan is reviewed as your needs change.",
      ],
      faq: [
        { q: "How long is a visit?", a: "Visits start from one hour. Many people have one or two visits a day; some have more." },
        { q: "Can I have help at night?", a: "Yes. Night hours are available, at a different rate from daytime visits." },
        { q: "Will I see the same carers?", a: "We keep a small team around each person, so you see familiar faces." },
        { q: "How do I pay?", a: "You receive one invoice each week for the hours delivered." },
      ],
      ctaTitle: "See your prices for home help",
      ctaText: "Two minutes, no obligation. Then book a home visit from your lead nurse.",
      ctaLabel: STANDARD_CTA_LABEL.en,
    },
    es: {
      metaTitle: "Ayuda en casa y cuidado personal | Angels Nursing Care",
      metaDescription: "Visitas desde una hora, de día o de noche, para ayudar con el aseo, el vestido, las comidas, los recordatorios de medicación y la compañía — en Almería, Murcia y Alicante.",
      eyebrow: "Ayuda en casa y cuidado personal",
      titleBefore: "Ayuda en casa, a",
      titleAccent: "tu",
      titleAfter: "manera.",
      intro: "Visitas desde una hora, de día o de noche, para ayudar con las cosas del día a día que se han vuelto más difíciles. Planificadas por nuestra enfermera referente y realizadas por un pequeño equipo que te conoce.",
      included: [
        "Aseo, baño y vestido",
        "Levantarse y acostarse",
        "Preparación de comidas y bebidas",
        "Recordatorios para tomar la medicación",
        "Tareas domésticas ligeras y colada",
        "Compra, recados y citas",
        "Compañía, un paseo o un café fuera",
        "Seguimiento tras una estancia hospitalaria",
      ],
      whoFor: [
        { title: "Viviendo solo/a", text: "Cuando unas pocas visitas al día marcan la diferencia entre llevarlo bien o con dificultad." },
        { title: "Tras el hospital", text: "Ayuda extra las primeras semanas en casa, reducida a medida que te recuperas." },
        { title: "Apoyando a tu pareja", text: "Cuando uno de los dos cuida del otro y necesita una mano." },
      ],
      howItWorks: [
        "Consigue tus precios online o llámanos.",
        "Nuestra enfermera referente te visita y escribe tu plan de cuidados contigo.",
        "Tus visitas empiezan a las horas que elijas, con el mismo equipo reducido.",
        "Tu plan se revisa según cambian tus necesidades.",
      ],
      faq: [
        { q: "¿Cuánto dura una visita?", a: "Las visitas empiezan desde una hora. Muchas personas tienen una o dos visitas al día; algunas más." },
        { q: "¿Puedo tener ayuda por la noche?", a: "Sí. Hay horas nocturnas disponibles, a una tarifa distinta a las visitas diurnas." },
        { q: "¿Veré siempre a los mismos cuidadores?", a: "Mantenemos un equipo reducido alrededor de cada persona, así ves caras conocidas." },
        { q: "¿Cómo pago?", a: "Recibes una factura cada semana por las horas realizadas." },
      ],
      ctaTitle: "Consigue tus precios de ayuda en casa",
      ctaText: "Dos minutos, sin compromiso. Después reserva una visita a domicilio de tu enfermera referente.",
      ctaLabel: STANDARD_CTA_LABEL.es,
    },
  },
  {
    slug: "nursing",
    related: ["home-help", "live-in", "dementia"],
    en: {
      metaTitle: "Private nursing | Angels Nursing Care",
      metaDescription: "Nursing at home from our nurses, planned and reviewed by the lead nurse for your area, in Almería, Murcia and Alicante.",
      eyebrow: "Private nursing",
      titleBefore: "Nursing care in your own",
      titleAccent: "home",
      titleAfter: ".",
      intro: "Nursing at home from our nurses, planned and reviewed by the lead nurse for your area, so you can be cared for where you feel most comfortable.",
      included: [
        "[Nursing tasks Angels offers, to confirm]",
        "Medication management",
        "Wound and dressing care",
        "Support after a hospital stay",
        "Monitoring of long-term conditions",
        "Working alongside your GP and hospital team",
      ],
      whoFor: [
        { title: "Coming home from hospital", text: "Nursing support so recovery continues safely at home." },
        { title: "Long-term conditions", text: "Regular checks and care for ongoing health needs." },
        { title: "Alongside home help", text: "Nursing visits added to an existing care package." },
      ],
      howItWorks: [
        "Get your prices online or call us.",
        "Our lead nurse visits to assess your nursing needs.",
        "We agree a nursing plan and price with you.",
        "Nurse visits start, and the plan is reviewed regularly.",
      ],
      faq: [
        { q: "How is nursing priced?", a: "Nursing depends on what's needed, so the price is confirmed after the assessment visit." },
        { q: "Do you work with my doctor?", a: "Yes. Your nurse works alongside your GP and hospital team." },
        { q: "Can nursing be combined with home help?", a: "Yes. Many people have home help with nursing visits added." },
        { q: "Do your nurses speak English?", a: "Our team speaks English and Spanish." },
      ],
      ctaTitle: "See your prices for nursing",
      ctaText: "Two minutes, no obligation. Then book a home visit from your lead nurse.",
      ctaLabel: STANDARD_CTA_LABEL.en,
    },
    es: {
      metaTitle: "Enfermería privada | Angels Nursing Care",
      metaDescription: "Enfermería a domicilio, planificada y revisada por la enfermera referente de tu zona, en Almería, Murcia y Alicante.",
      eyebrow: "Enfermería privada",
      titleBefore: "Cuidados de enfermería en tu propia",
      titleAccent: "casa",
      titleAfter: ".",
      intro: "Enfermería a domicilio de nuestras enfermeras, planificada y revisada por la enfermera referente de tu zona, para que te cuiden donde te sientas más cómodo/a.",
      included: [
        "[Tareas de enfermería que ofrece Angels, a confirmar]",
        "Gestión de la medicación",
        "Curas de heridas y vendajes",
        "Apoyo tras una estancia hospitalaria",
        "Seguimiento de condiciones crónicas",
        "Coordinación con tu médico y el equipo hospitalario",
      ],
      whoFor: [
        { title: "Al volver del hospital", text: "Apoyo de enfermería para que la recuperación continúe de forma segura en casa." },
        { title: "Condiciones crónicas", text: "Revisiones y cuidados regulares para necesidades de salud continuas." },
        { title: "Junto a la ayuda en casa", text: "Visitas de enfermería añadidas a un paquete de cuidados existente." },
      ],
      howItWorks: [
        "Consigue tus precios online o llámanos.",
        "Nuestra enfermera referente visita para valorar tus necesidades de enfermería.",
        "Acordamos un plan de enfermería y precio contigo.",
        "Empiezan las visitas de enfermería, y el plan se revisa regularmente.",
      ],
      faq: [
        { q: "¿Cómo se calcula el precio de enfermería?", a: "La enfermería depende de lo que se necesite, así que el precio se confirma tras la visita de valoración." },
        { q: "¿Trabajáis con mi médico?", a: "Sí. Tu enfermera trabaja junto a tu médico y el equipo hospitalario." },
        { q: "¿Se puede combinar enfermería con ayuda en casa?", a: "Sí. Muchas personas tienen ayuda en casa con visitas de enfermería añadidas." },
        { q: "¿Vuestras enfermeras hablan inglés?", a: "Nuestro equipo habla inglés y español." },
      ],
      ctaTitle: "Consigue tus precios de enfermería",
      ctaText: "Dos minutos, sin compromiso. Después reserva una visita a domicilio de tu enfermera referente.",
      ctaLabel: STANDARD_CTA_LABEL.es,
    },
  },
  {
    slug: "dementia",
    related: ["live-in", "respite", "home-help"],
    en: {
      metaTitle: "Dementia and Alzheimer's care | Angels Nursing Care",
      metaDescription: "Care for people living with dementia or Alzheimer's, built around a calm routine and the same small team, in Almería, Murcia and Alicante.",
      eyebrow: "Dementia and Alzheimer's care",
      titleBefore: "Familiar faces, a",
      titleAccent: "steady",
      titleAfter: "routine.",
      intro: "Care for people living with dementia or Alzheimer's, built around a calm routine and the same small team, so home stays familiar for as long as possible.",
      included: [
        "The same carers, so faces stay familiar",
        "A daily routine that suits the person",
        "Personal care given gently and patiently",
        "Meals, drinks and medication reminders",
        "Activities and company they enjoy",
        "Support and advice for the family",
        "Hourly visits or live-in care",
      ],
      whoFor: [
        { title: "Early stages", text: "A few visits a week to keep routines and independence going." },
        { title: "Growing needs", text: "More visits, or nights, as things change." },
        { title: "Families who are tired", text: "Respite or live-in care so the family can rest." },
      ],
      howItWorks: [
        "Get your prices online or call us.",
        "Our lead nurse visits and learns the person's life story and routines.",
        "We choose carers who suit them, and keep the team small.",
        "The plan is reviewed as needs change.",
      ],
      faq: [
        { q: "Is dementia care priced differently?", a: "It uses our hourly and live-in prices. You'll see them when you request your prices." },
        { q: "Can care move to live-in later?", a: "Yes. Many families start with visits and move to live-in care when needed." },
        { q: "Will the family be kept informed?", a: "Yes. Your lead nurse keeps the family up to date." },
        { q: "Do carers have dementia experience?", a: "[Training and experience to confirm]" },
      ],
      ctaTitle: "See your prices for dementia care",
      ctaText: "Two minutes, no obligation. Then book a home visit from your lead nurse.",
      ctaLabel: STANDARD_CTA_LABEL.en,
    },
    es: {
      metaTitle: "Cuidado de demencia y Alzheimer | Angels Nursing Care",
      metaDescription: "Cuidados para personas con demencia o Alzheimer, basados en una rutina tranquila y el mismo equipo reducido, en Almería, Murcia y Alicante.",
      eyebrow: "Cuidado de demencia y Alzheimer",
      titleBefore: "Caras conocidas, una rutina",
      titleAccent: "estable",
      titleAfter: ".",
      intro: "Cuidados para personas con demencia o Alzheimer, basados en una rutina tranquila y el mismo equipo reducido, para que el hogar siga siendo familiar el mayor tiempo posible.",
      included: [
        "Los mismos cuidadores, para que las caras sigan siendo familiares",
        "Una rutina diaria adaptada a la persona",
        "Cuidado personal dado con calma y paciencia",
        "Comidas, bebidas y recordatorios de medicación",
        "Actividades y compañía que disfrutan",
        "Apoyo y orientación para la familia",
        "Visitas por horas o cuidador interno",
      ],
      whoFor: [
        { title: "Fases iniciales", text: "Unas pocas visitas a la semana para mantener rutinas e independencia." },
        { title: "Necesidades crecientes", text: "Más visitas, o noches, a medida que cambian las cosas." },
        { title: "Familias cansadas", text: "Respiro o cuidador interno para que la familia descanse." },
      ],
      howItWorks: [
        "Consigue tus precios online o llámanos.",
        "Nuestra enfermera referente visita y conoce la historia y rutinas de la persona.",
        "Elegimos cuidadores que encajen, y mantenemos el equipo reducido.",
        "El plan se revisa a medida que cambian las necesidades.",
      ],
      faq: [
        { q: "¿El cuidado de demencia tiene un precio distinto?", a: "Usa nuestros precios por hora e interno. Los verás al pedir tus precios." },
        { q: "¿Puede pasar a cuidador interno más adelante?", a: "Sí. Muchas familias empiezan con visitas y pasan a cuidador interno cuando se necesita." },
        { q: "¿Se mantendrá informada a la familia?", a: "Sí. Tu enfermera referente mantiene a la familia al día." },
        { q: "¿Los cuidadores tienen experiencia en demencia?", a: "[Formación y experiencia a confirmar]" },
      ],
      ctaTitle: "Consigue tus precios de cuidado de demencia",
      ctaText: "Dos minutos, sin compromiso. Después reserva una visita a domicilio de tu enfermera referente.",
      ctaLabel: STANDARD_CTA_LABEL.es,
    },
  },
  {
    slug: "live-in",
    related: ["respite", "dementia", "nursing"],
    en: {
      metaTitle: "Live-in care | Angels Nursing Care",
      metaDescription: "A carer who lives in your home, day and night — an alternative to a care home. In Almería, Murcia and Alicante, and anywhere in Spain on request.",
      eyebrow: "Live-in care",
      titleBefore: "Someone there, day and",
      titleAccent: "night",
      titleAfter: ".",
      intro: "A carer who lives in your home, so there's always someone there. It's an alternative to moving into a care home, and lets couples stay together.",
      included: [
        "A carer living in your home",
        "Help day and night, as agreed in your plan",
        "Personal care, meals and medication reminders",
        "Housework, shopping and appointments",
        "Company, and keeping up hobbies and outings",
        "Written handovers when carers change over",
        "A care plan reviewed by your lead nurse",
      ],
      whoFor: [
        { title: "Instead of a care home", text: "Staying in your own home, with your own routines." },
        { title: "Couples", text: "Care for one or both of you, without being apart." },
        { title: "High needs", text: "When visits are no longer enough." },
      ],
      howItWorks: [
        "Get your prices online or call us.",
        "Our lead nurse visits and plans the care with you.",
        "We match a carer, and plan the changeovers.",
        "Care begins, with regular reviews from your lead nurse.",
      ],
      faq: [
        { q: "What does live-in care cost?", a: "Live-in care is priced by the week. You'll see the price when you request your prices." },
        { q: "Does the carer need a room?", a: "Yes, a private bedroom for the carer." },
        { q: "What happens when the carer has time off?", a: "Another carer from your team covers, with a written handover." },
        { q: "Can we try it for a short time?", a: "Yes. Live-in care is also available by the day for short stays." },
        { q: "Can I have live-in care outside your areas?", a: "Yes. Live-in care is available anywhere in Spain. Outside Almería, Murcia and Alicante there are extra costs, which we agree with you in writing before anything starts. Call us or send the form and tell us where you are." },
      ],
      ctaTitle: "See your prices for live-in care",
      ctaText: "Two minutes, no obligation. Then book a home visit from your lead nurse.",
      ctaLabel: STANDARD_CTA_LABEL.en,
    },
    es: {
      metaTitle: "Cuidador interno | Angels Nursing Care",
      metaDescription: "Un cuidador que vive en tu casa, día y noche — una alternativa a una residencia, en Almería, Murcia y Alicante, y en cualquier lugar de España a petición.",
      eyebrow: "Cuidador interno",
      titleBefore: "Alguien ahí, día y",
      titleAccent: "noche",
      titleAfter: ".",
      intro: "Un cuidador que vive en tu casa, para que siempre haya alguien ahí. Es una alternativa a ir a una residencia, y permite que las parejas sigan juntas.",
      included: [
        "Un cuidador que vive en tu casa",
        "Ayuda día y noche, según lo acordado en tu plan",
        "Cuidado personal, comidas y recordatorios de medicación",
        "Tareas domésticas, compra y citas",
        "Compañía, y mantener aficiones y salidas",
        "Relevos por escrito al cambiar de cuidador",
        "Un plan de cuidados revisado por tu enfermera referente",
      ],
      whoFor: [
        { title: "En lugar de una residencia", text: "Quedarte en tu propia casa, con tus propias rutinas." },
        { title: "Parejas", text: "Cuidados para uno o ambos, sin estar separados." },
        { title: "Necesidades altas", text: "Cuando las visitas ya no son suficientes." },
      ],
      howItWorks: [
        "Consigue tus precios online o llámanos.",
        "Nuestra enfermera referente visita y planifica los cuidados contigo.",
        "Emparejamos un cuidador, y planificamos los relevos.",
        "Empiezan los cuidados, con revisiones regulares de tu enfermera referente.",
      ],
      faq: [
        { q: "¿Cuánto cuesta el cuidador interno?", a: "El cuidador interno se cobra por semana. Verás el precio al pedir tus precios." },
        { q: "¿El cuidador necesita una habitación?", a: "Sí, un dormitorio privado para el cuidador." },
        { q: "¿Qué pasa cuando el cuidador libra?", a: "Otro cuidador de tu equipo cubre, con un relevo por escrito." },
        { q: "¿Podemos probarlo poco tiempo?", a: "Sí. El cuidador interno también está disponible por día para estancias cortas." },
        { q: "¿Puedo tener cuidador interno fuera de vuestras zonas?", a: "Sí. El cuidador interno está disponible en cualquier lugar de España. Fuera de Almería, Murcia y Alicante hay costes adicionales, que acordamos contigo por escrito antes de empezar. Llámanos o envía el formulario y cuéntanos dónde estás." },
      ],
      ctaTitle: "Consigue tus precios de cuidador interno",
      ctaText: "Dos minutos, sin compromiso. Después reserva una visita a domicilio de tu enfermera referente.",
      ctaLabel: STANDARD_CTA_LABEL.es,
    },
  },
  {
    slug: "respite",
    related: ["live-in", "home-help", "dementia"],
    en: {
      metaTitle: "Respite and holiday care | Angels Nursing Care",
      metaDescription: "Short-term care so a family carer can take a break, or care while relatives travel, in Almería, Murcia and Alicante.",
      eyebrow: "Respite and holiday care",
      titleBefore: "Time to",
      titleAccent: "rest",
      titleAfter: ", knowing they're cared for.",
      intro: "Short-term care so a family carer can take a break, or care while relatives travel. Available as visits or live-in care by the day.",
      included: [
        "Live-in care by the day, or hourly visits",
        "Cover while a family carer rests or travels",
        "The same care plan and routines kept going",
        "A lead nurse visit before the stay starts",
        "Easy to book again for the next break",
      ],
      whoFor: [
        { title: "Family carers", text: "Time off to rest, travel or simply recover." },
        { title: "Visiting from abroad", text: "Care in place while family are back home." },
        { title: "Trying care for the first time", text: "A short stay to see how it works." },
      ],
      howItWorks: [
        "Get your prices online or call us.",
        "Our lead nurse visits before the stay.",
        "We arrange the dates and the carer.",
        "Care runs for as long as you need, then hands back to you.",
      ],
      faq: [
        { q: "What's the shortest stay?", a: "[Minimum stay to confirm]" },
        { q: "How far ahead should we book?", a: "As early as you can, especially for holiday periods." },
        { q: "Can respite become ongoing care?", a: "Yes. Many families continue with visits or live-in care afterwards." },
        { q: "How is respite priced?", a: "By the day for live-in, or by the hour for visits." },
      ],
      ctaTitle: "See your prices for respite care",
      ctaText: "Two minutes, no obligation. Then book a home visit from your lead nurse.",
      ctaLabel: STANDARD_CTA_LABEL.en,
    },
    es: {
      metaTitle: "Respiro y cuidados vacacionales | Angels Nursing Care",
      metaDescription: "Cuidados temporales para que un cuidador familiar descanse, o cuidados mientras los familiares viajan, en Almería, Murcia y Alicante.",
      eyebrow: "Respiro y cuidados vacacionales",
      titleBefore: "Tiempo para",
      titleAccent: "descansar",
      titleAfter: ", sabiendo que están bien cuidados.",
      intro: "Cuidados temporales para que un cuidador familiar pueda descansar, o cuidados mientras los familiares viajan. Disponible como visitas o cuidador interno por día.",
      included: [
        "Cuidador interno por día, o visitas por horas",
        "Cobertura mientras un cuidador familiar descansa o viaja",
        "El mismo plan de cuidados y rutinas mantenidos",
        "Una visita de la enfermera referente antes de empezar la estancia",
        "Fácil de reservar de nuevo para el siguiente descanso",
      ],
      whoFor: [
        { title: "Cuidadores familiares", text: "Tiempo libre para descansar, viajar o simplemente recuperarse." },
        { title: "De visita desde el extranjero", text: "Cuidados en marcha mientras la familia está en su país." },
        { title: "Probando los cuidados por primera vez", text: "Una estancia corta para ver cómo funciona." },
      ],
      howItWorks: [
        "Consigue tus precios online o llámanos.",
        "Nuestra enfermera referente visita antes de la estancia.",
        "Organizamos las fechas y el cuidador.",
        "Los cuidados duran lo que necesites, y después se devuelve el control a la familia.",
      ],
      faq: [
        { q: "¿Cuál es la estancia más corta?", a: "[Estancia mínima a confirmar]" },
        { q: "¿Con cuánta antelación debemos reservar?", a: "Cuanto antes mejor, especialmente en periodos vacacionales." },
        { q: "¿El respiro puede convertirse en cuidado continuo?", a: "Sí. Muchas familias continúan después con visitas o cuidador interno." },
        { q: "¿Cómo se calcula el precio del respiro?", a: "Por día si es interno, o por hora si son visitas." },
      ],
      ctaTitle: "Consigue tus precios de respiro",
      ctaText: "Dos minutos, sin compromiso. Después reserva una visita a domicilio de tu enfermera referente.",
      ctaLabel: STANDARD_CTA_LABEL.es,
    },
  },
  {
    slug: "welfare-calls",
    comingSoon: true,
    related: ["home-help", "live-in", "respite"],
    en: {
      metaTitle: "Daily welfare calls (coming soon) | Angels Nursing Care",
      metaDescription: "A friendly call every day for people who live alone, with ICE Alarm stepping in if there's no answer. Coming soon to Almería, Murcia and Alicante.",
      eyebrow: "Daily welfare calls",
      titleBefore: "A friendly call, every",
      titleAccent: "day",
      titleAfter: ".",
      intro: "For people who live alone and don't need visits yet. We ring at the same time each day to check all is well, and let the family know. If there's no answer, ICE Alarm's team takes over.",
      included: [
        "A call every day, at a time you choose",
        "A short check: how you are, eating, sleeping, tablets",
        "The family sees each call in the Angels app",
        "Three tries if there's no answer",
        "Then ICE Alarm's team takes over",
        "An “I'm out today” option to avoid false alarms",
        "A named key holder on your record",
      ],
      whoFor: [
        { title: "Living alone", text: "A daily friendly voice and a safety net." },
        { title: "Families abroad", text: "Knowing someone checks in every day." },
        { title: "Alongside home help", text: "A call on the days without a visit." },
      ],
      howItWorks: [
        "Register your interest now.",
        "When the service opens, join ICE Alarm from your Angels account. Your details are passed across only with your agreement.",
        "Choose your daily call time.",
        "Calls start, and your family can follow them in the app.",
      ],
      faq: [
        { q: "When does it start?", a: "Soon. Register your interest and we'll tell you first." },
        { q: "Do I need ICE Alarm?", a: "Yes. ICE Alarm membership is needed, because their team takes over if you don't answer. A pendant is optional." },
        { q: "Who pays for what?", a: "Angels charges for the calls. ICE Alarm charges its membership separately." },
        { q: "What does it cost?", a: "[Price to be set before launch]" },
      ],
      ctaTitle: "Be the first to know",
      ctaText: "Register your interest and we'll tell you as soon as daily calls start in your area.",
      ctaLabel: "Register your interest",
    },
    es: {
      metaTitle: "Llamadas diarias de bienestar (próximamente) | Angels Nursing Care",
      metaDescription: "Una llamada diaria para personas que viven solas, con ICE Alarm interviniendo si no hay respuesta. Próximamente en Almería, Murcia y Alicante.",
      eyebrow: "Llamadas diarias de bienestar",
      titleBefore: "Una llamada cercana, cada",
      titleAccent: "día",
      titleAfter: ".",
      intro: "Para personas que viven solas y todavía no necesitan visitas. Llamamos a la misma hora cada día para comprobar que todo va bien, y avisamos a la familia. Si no hay respuesta, el equipo de ICE Alarm interviene.",
      included: [
        "Una llamada cada día, a la hora que elijas",
        "Una comprobación breve: cómo estás, comida, sueño, pastillas",
        "La familia ve cada llamada en la app de Angels",
        "Tres intentos si no hay respuesta",
        "Después interviene el equipo de ICE Alarm",
        "Una opción “hoy he salido” para evitar falsas alarmas",
        "Una persona con llave designada en tu ficha",
      ],
      whoFor: [
        { title: "Viviendo solo/a", text: "Una voz cercana cada día y una red de seguridad." },
        { title: "Familias en el extranjero", text: "Saber que alguien llama cada día." },
        { title: "Junto a la ayuda en casa", text: "Una llamada los días sin visita." },
      ],
      howItWorks: [
        "Regístrate ahora.",
        "Cuando el servicio abra, únete a ICE Alarm desde tu cuenta Angels. Tus datos solo se comparten con tu permiso.",
        "Elige tu hora de llamada diaria.",
        "Empiezan las llamadas, y tu familia puede seguirlas en la app.",
      ],
      faq: [
        { q: "¿Cuándo empieza?", a: "Pronto. Regístrate y te avisaremos primero." },
        { q: "¿Necesito ICE Alarm?", a: "Sí. Se necesita la membresía de ICE Alarm, porque su equipo interviene si no respondes. El colgante es opcional." },
        { q: "¿Quién paga qué?", a: "Angels cobra las llamadas. ICE Alarm cobra su membresía por separado." },
        { q: "¿Cuánto cuesta?", a: "[Precio a fijar antes del lanzamiento]" },
      ],
      ctaTitle: "Sé el primero en saberlo",
      ctaText: "Regístrate y te avisaremos en cuanto las llamadas diarias empiecen en tu zona.",
      ctaLabel: "Registrar mi interés",
    },
  },
];

export function getService(slug: string | undefined): ServiceContent | undefined {
  return SERVICES.find((s) => s.slug === slug);
}
