export interface PolicySection {
    id: string;
    titleES: string;
    titleEN: string;
    contentES: string;
    contentEN: string;
    isRequired: boolean;
}

export const COMPANY_POLICIES: PolicySection[] = [
    // POLICY 1: CODE OF CONDUCT
    {
        id: 'code_of_conduct',
        titleES: 'Código de Conducta Profesional',
        titleEN: 'Professional Code of Conduct',
        contentES: `Como empleado/colaborador de Andalucia Nursing Care S.L.U. ("Angels Nursing Care"), usted se compromete a:

1. CONDUCTA PROFESIONAL
- Mantener siempre un comportamiento profesional, respetuoso y digno con clientes, familiares y compañeros.
- Llegar puntualmente a todas las citas programadas. En caso de retraso inevitable, notificar inmediatamente al coordinador.
- Vestir el uniforme proporcionado por la empresa de manera limpia y presentable en todo momento durante el servicio.
- Abstenerse de usar el teléfono móvil personal durante las visitas a clientes, excepto para comunicaciones de emergencia o relacionadas con el trabajo.
- No consumir alcohol ni sustancias que puedan afectar su capacidad de trabajo en las 12 horas previas a un turno.
- Representar a la empresa de manera positiva en todo momento.

2. RELACIÓN CON CLIENTES
- Tratar a todos los clientes con dignidad, respeto y compasión, independientemente de su condición, origen o circunstancias.
- Respetar la autonomía y las decisiones del cliente dentro del marco del plan de cuidados acordado.
- Mantener límites profesionales apropiados en todo momento.
- No aceptar regalos, herencias, préstamos ni favores financieros de clientes o sus familiares.
- No realizar tareas que estén fuera del plan de cuidados acordado sin autorización previa.

3. INTEGRIDAD Y HONESTIDAD
- Registrar con precisión y honestidad todas las actividades de cuidado, tiempos y observaciones.
- Informar inmediatamente de cualquier error, incidente o casi-incidente.
- No falsificar registros, firmas o documentación bajo ninguna circunstancia.

El incumplimiento de este código puede resultar en medidas disciplinarias, incluyendo el despido.`,
        contentEN: `As an employee/contractor of Andalucia Nursing Care S.L.U. ("Angels Nursing Care"), you agree to:

1. PROFESSIONAL CONDUCT
- Maintain professional, respectful, and dignified behavior at all times with clients, families, and colleagues.
- Arrive punctually for all scheduled appointments. If unavoidably delayed, notify the coordinator immediately.
- Wear the company-provided uniform in a clean and presentable manner at all times during service.
- Refrain from using personal mobile phones during client visits, except for emergency or work-related communications.
- Not consume alcohol or substances that may affect your ability to work within 12 hours prior to a shift.
- Represent the company positively at all times.

2. CLIENT RELATIONSHIPS
- Treat all clients with dignity, respect, and compassion regardless of their condition, background, or circumstances.
- Respect client autonomy and decisions within the agreed care plan framework.
- Maintain appropriate professional boundaries at all times.
- Do not accept gifts, inheritances, loans, or financial favors from clients or their families.
- Do not perform tasks outside the agreed care plan without prior authorization.

3. INTEGRITY AND HONESTY
- Accurately and honestly record all care activities, times, and observations.
- Report immediately any errors, incidents, or near-misses.
- Never falsify records, signatures, or documentation under any circumstances.

Breach of this code may result in disciplinary action, including termination.`,
        isRequired: true
    },

    // POLICY 2: CONFIDENTIALITY & DATA PROTECTION
    {
        id: 'confidentiality',
        titleES: 'Confidencialidad y Protección de Datos',
        titleEN: 'Confidentiality & Data Protection',
        contentES: `De conformidad con el Reglamento General de Protección de Datos (RGPD) UE 2016/679 y la Ley Orgánica 3/2018 de Protección de Datos Personales y Garantía de los Derechos Digitales (LOPDGDD), usted se compromete a:

1. INFORMACIÓN CONFIDENCIAL
- Toda información relativa a clientes, sus familiares, otros empleados y operaciones de la empresa es estrictamente confidencial.
- No divulgar, compartir ni discutir información de clientes con terceros no autorizados, incluyendo familiares propios, amigos o en redes sociales.
- No acceder a información de clientes que no estén bajo su cuidado directo.
- Mantener la confidencialidad incluso después de finalizar su relación laboral con la empresa.

2. PROTECCIÓN DE DATOS
- Utilizar los sistemas informáticos de la empresa únicamente para fines laborales autorizados.
- No copiar, descargar ni transferir datos de clientes a dispositivos personales.
- Proteger sus credenciales de acceso y no compartirlas con nadie.
- Notificar inmediatamente cualquier sospecha de brecha de seguridad o acceso no autorizado.

3. FOTOGRAFÍAS Y GRABACIONES
- Está estrictamente prohibido fotografiar, grabar o filmar a clientes, sus domicilios o documentación sin consentimiento expreso por escrito.
- No publicar información, imágenes o referencias a clientes en redes sociales bajo ninguna circunstancia.

4. CONSECUENCIAS
Las violaciones de confidencialidad pueden resultar en:
- Despido inmediato por causa justificada
- Responsabilidad civil por daños y perjuicios
- Posibles sanciones penales según la legislación vigente
- Sanciones administrativas de la AEPD de hasta 20 millones de euros

Responsable del Tratamiento: Andalucia Nursing Care S.L.U., CIF B09987256
Delegado de Protección de Datos: hr@angelsnursingcare.com`,
        contentEN: `In accordance with the General Data Protection Regulation (GDPR) EU 2016/679 and Spanish Organic Law 3/2018 on Personal Data Protection (LOPDGDD), you agree to:

1. CONFIDENTIAL INFORMATION
- All information relating to clients, their families, other employees, and company operations is strictly confidential.
- Do not disclose, share, or discuss client information with unauthorized third parties, including your own family, friends, or on social media.
- Do not access information about clients who are not under your direct care.
- Maintain confidentiality even after your employment relationship with the company ends.

2. DATA PROTECTION
- Use company computer systems only for authorized work purposes.
- Do not copy, download, or transfer client data to personal devices.
- Protect your access credentials and do not share them with anyone.
- Immediately report any suspected security breach or unauthorized access.

3. PHOTOGRAPHS AND RECORDINGS
- It is strictly prohibited to photograph, record, or film clients, their homes, or documentation without express written consent.
- Do not post information, images, or references to clients on social media under any circumstances.

4. CONSEQUENCES
Confidentiality violations may result in:
- Immediate dismissal for just cause
- Civil liability for damages
- Possible criminal penalties under current legislation
- Administrative fines from AEPD of up to 20 million euros

Data Controller: Andalucia Nursing Care S.L.U., CIF B09987256
Data Protection Officer: hr@angelsnursingcare.com`,
        isRequired: true
    },

    // POLICY 3: SAFEGUARDING
    {
        id: 'safeguarding',
        titleES: 'Política de Salvaguardia',
        titleEN: 'Safeguarding Policy',
        contentES: `Angels Nursing Care tiene el compromiso absoluto de proteger a los adultos vulnerables bajo nuestro cuidado. Todos los empleados tienen el deber legal y ético de actuar cuando sospechen abuso o negligencia.

1. DEFINICIÓN DE ABUSO
El abuso incluye, pero no se limita a:
- Abuso físico: golpes, empujones, restricción inapropiada, medicación incorrecta
- Abuso emocional/psicológico: intimidación, humillación, aislamiento, amenazas
- Abuso financiero: robo, fraude, coerción para cambiar testamentos, uso indebido de fondos
- Negligencia: no proporcionar cuidados necesarios, alimentos, medicación o higiene
- Abuso sexual: cualquier contacto sexual no consentido
- Abuso institucional: prácticas o culturas organizativas que causan daño

2. DEBER DE NOTIFICACIÓN
Usted DEBE informar inmediatamente si:
- Observa signos de abuso o negligencia (moratones inexplicables, cambios de comportamiento, miedo)
- Un cliente le revela información sobre abuso
- Tiene sospechas razonables de que un cliente está en riesgo
- Observa prácticas inapropiadas por parte de otros cuidadores

3. PROCEDIMIENTO DE NOTIFICACIÓN
a) Garantice la seguridad inmediata del cliente si está en peligro
b) Notifique a su supervisor/coordinador inmediatamente
c) Si no puede contactar con el supervisor, llame a la línea de emergencias de la empresa: +34 850 99 38 49
d) Documente todo lo observado con hechos objetivos (sin interpretaciones)
e) No investigue por su cuenta ni confronte al presunto abusador

4. PROTECCIÓN DEL DENUNCIANTE
- Todas las denuncias de buena fe están protegidas por la Ley 2/2023 de protección al informante
- No sufrirá represalias por denunciar sospechas de abuso
- Las denuncias pueden hacerse de forma confidencial

Responsable de Salvaguardia: Dirección de Enfermería
Contacto urgente: +34 850 99 38 49`,
        contentEN: `Angels Nursing Care is absolutely committed to protecting vulnerable adults in our care. All employees have a legal and ethical duty to act when they suspect abuse or neglect.

1. DEFINITION OF ABUSE
Abuse includes, but is not limited to:
- Physical abuse: hitting, pushing, inappropriate restraint, incorrect medication
- Emotional/psychological abuse: intimidation, humiliation, isolation, threats
- Financial abuse: theft, fraud, coercion to change wills, misuse of funds
- Neglect: failure to provide necessary care, food, medication, or hygiene
- Sexual abuse: any non-consensual sexual contact
- Institutional abuse: organizational practices or cultures that cause harm

2. DUTY TO REPORT
You MUST report immediately if:
- You observe signs of abuse or neglect (unexplained bruises, behavioral changes, fear)
- A client discloses information about abuse to you
- You have reasonable suspicions that a client is at risk
- You observe inappropriate practices by other caregivers

3. REPORTING PROCEDURE
a) Ensure the client's immediate safety if they are in danger
b) Notify your supervisor/coordinator immediately
c) If you cannot reach your supervisor, call the company emergency line: +34 850 99 38 49
d) Document everything observed with objective facts (without interpretations)
e) Do not investigate on your own or confront the alleged abuser

4. WHISTLEBLOWER PROTECTION
- All good faith reports are protected under Spanish Law 2/2023 on whistleblower protection
- You will not face retaliation for reporting suspected abuse
- Reports can be made confidentially

Safeguarding Lead: Director of Nursing
Emergency contact: +34 850 99 38 49`,
        isRequired: true
    },

    // POLICY 4: HEALTH & SAFETY
    {
        id: 'health_safety',
        titleES: 'Salud y Seguridad Laboral',
        titleEN: 'Health & Safety',
        contentES: `De conformidad con la Ley 31/1995 de Prevención de Riesgos Laborales, todos los empleados deben cumplir con las siguientes normas de seguridad:

1. RESPONSABILIDADES GENERALES
- Cuidar de su propia seguridad y la de las personas afectadas por sus acciones
- Utilizar correctamente los equipos de protección individual (EPIs) proporcionados
- Informar inmediatamente de cualquier situación de peligro
- Cooperar con la empresa en materia de prevención
- No poner fuera de funcionamiento los dispositivos de seguridad

2. CONTROL DE INFECCIONES
- Lavarse las manos antes y después del contacto con cada cliente
- Usar guantes desechables cuando sea apropiado
- Seguir los protocolos de higiene para prevenir la propagación de infecciones
- No trabajar si presenta síntomas de enfermedad contagiosa
- Desechar correctamente los materiales contaminados

3. MOVILIZACIÓN DE PACIENTES (MANEJO MANUAL)
- Utilizar siempre técnicas correctas de movilización según la formación recibida
- Usar los equipos de ayuda disponibles (grúas, tablas de transferencia)
- No intentar movilizaciones que excedan su capacidad física
- Solicitar ayuda cuando sea necesario
- Informar si el plan de movilización del cliente necesita revisión

4. SEGURIDAD EN EL DOMICILIO
- Evaluar los riesgos del entorno antes de comenzar el trabajo
- Informar de cualquier peligro identificado (cables sueltos, alfombras, iluminación deficiente)
- Conocer las rutas de evacuación de emergencia
- No utilizar equipos eléctricos defectuosos

5. INCIDENTES Y ACCIDENTES
- Informar TODOS los incidentes, accidentes y casi-incidentes en el plazo de 24 horas
- Buscar atención médica si sufre una lesión
- Completar el formulario de notificación de incidentes

El incumplimiento de las normas de seguridad puede resultar en medidas disciplinarias.`,
        contentEN: `In accordance with Spanish Law 31/1995 on Occupational Risk Prevention, all employees must comply with the following safety regulations:

1. GENERAL RESPONSIBILITIES
- Take care of your own safety and that of people affected by your actions
- Correctly use the personal protective equipment (PPE) provided
- Immediately report any dangerous situation
- Cooperate with the company on prevention matters
- Do not disable safety devices

2. INFECTION CONTROL
- Wash hands before and after contact with each client
- Use disposable gloves when appropriate
- Follow hygiene protocols to prevent the spread of infections
- Do not work if you have symptoms of a contagious illness
- Properly dispose of contaminated materials

3. PATIENT HANDLING (MANUAL HANDLING)
- Always use correct handling techniques as per training received
- Use available assistance equipment (hoists, transfer boards)
- Do not attempt moves that exceed your physical capacity
- Request help when necessary
- Report if the client's handling plan needs review

4. HOME SAFETY
- Assess environmental risks before starting work
- Report any identified hazards (loose cables, rugs, poor lighting)
- Know emergency evacuation routes
- Do not use faulty electrical equipment

5. INCIDENTS AND ACCIDENTS
- Report ALL incidents, accidents, and near-misses within 24 hours
- Seek medical attention if you suffer an injury
- Complete the incident notification form

Failure to comply with safety regulations may result in disciplinary action.`,
        isRequired: true
    },

    // POLICY 5: MEDICATION POLICY (NURSES ONLY)
    {
        id: 'medication',
        titleES: 'Política de Medicación',
        titleEN: 'Medication Policy',
        contentES: `Esta política aplica únicamente al personal de enfermería registrado y autorizado para administrar medicación.

1. PRINCIPIOS GENERALES
- Solo el personal de enfermería colegiado puede administrar medicación
- Siga siempre las "6 correctas": paciente correcto, medicamento correcto, dosis correcta, vía correcta, hora correcta, documentación correcta
- Nunca administre medicación sin prescripción médica válida
- Verifique alergias antes de cada administración

2. REGISTRO DE ADMINISTRACIÓN (MAR)
- Registre TODA administración de medicación inmediatamente después de realizarla
- Documente cualquier medicación rechazada, no disponible u omitida con el motivo
- Nunca pre-firme ni post-firme registros de medicación
- Informe inmediatamente de cualquier error de medicación, incluso si no causa daño aparente

3. ALMACENAMIENTO Y SEGURIDAD
- Verifique las condiciones de almacenamiento de la medicación del cliente
- Informe si la medicación está caducada o almacenada incorrectamente
- No deje medicación al alcance de personas no autorizadas
- Devuelva los medicamentos no utilizados según el protocolo

4. ERRORES DE MEDICACIÓN
En caso de error de medicación:
a) Evalúe el estado del cliente inmediatamente
b) Notifique a su supervisor y al médico responsable
c) Complete el formulario de incidentes
d) Documente todo en el expediente del cliente
e) Coopere plenamente con cualquier investigación

Los errores de medicación que no se notifiquen se consideran falta grave.`,
        contentEN: `This policy applies only to registered nursing staff authorized to administer medication.

1. GENERAL PRINCIPLES
- Only registered nursing staff may administer medication
- Always follow the "6 rights": right patient, right medication, right dose, right route, right time, right documentation
- Never administer medication without a valid medical prescription
- Verify allergies before each administration

2. MEDICATION ADMINISTRATION RECORD (MAR)
- Record ALL medication administration immediately after completing it
- Document any medication refused, unavailable, or omitted with the reason
- Never pre-sign or post-sign medication records
- Report immediately any medication error, even if it causes no apparent harm

3. STORAGE AND SECURITY
- Check the storage conditions of client medication
- Report if medication is expired or stored incorrectly
- Do not leave medication within reach of unauthorized persons
- Return unused medications according to protocol

4. MEDICATION ERRORS
In case of medication error:
a) Assess the client's condition immediately
b) Notify your supervisor and the responsible physician
c) Complete the incident form
d) Document everything in the client's record
e) Cooperate fully with any investigation

Medication errors that are not reported are considered gross misconduct.`,
        isRequired: true
    },

    // POLICY 6: SOCIAL MEDIA & COMMUNICATIONS
    {
        id: 'social_media',
        titleES: 'Redes Sociales y Comunicación',
        titleEN: 'Social Media & Communication',
        contentES: `1. USO DE REDES SOCIALES
Está estrictamente prohibido:
- Publicar cualquier información, fotografía o referencia a clientes, sus domicilios o familiares
- Mencionar el nombre de la empresa en publicaciones negativas o controvertidas
- Publicar contenido que pueda dañar la reputación de la empresa
- Contactar con clientes o sus familiares a través de redes sociales personales
- Usar dispositivos de la empresa para actividades personales en redes sociales

2. COMUNICACIÓN CON FAMILIAS
- Todas las comunicaciones con familiares deben realizarse a través de los canales oficiales de la empresa
- No proporcione su número de teléfono personal a clientes o familiares
- Derive todas las consultas sobre facturación, horarios o quejas a la oficina

3. REPRESENTACIÓN DE LA EMPRESA
- No hable en nombre de la empresa con medios de comunicación sin autorización
- Remita todas las consultas de prensa a la dirección
- Mantenga una imagen profesional en línea, ya que puede ser asociado con la empresa

4. DISPOSITIVOS PERSONALES
- No use su teléfono personal durante las visitas excepto para emergencias
- No fotografíe ni grabe a clientes con dispositivos personales
- No almacene datos de clientes en dispositivos personales

Las violaciones de esta política pueden resultar en despido inmediato.`,
        contentEN: `1. SOCIAL MEDIA USE
It is strictly prohibited to:
- Post any information, photographs, or references to clients, their homes, or families
- Mention the company name in negative or controversial posts
- Post content that could damage the company's reputation
- Contact clients or their families through personal social media
- Use company devices for personal social media activities

2. COMMUNICATION WITH FAMILIES
- All communications with families must be conducted through official company channels
- Do not provide your personal phone number to clients or families
- Refer all inquiries about billing, schedules, or complaints to the office

3. COMPANY REPRESENTATION
- Do not speak on behalf of the company to media without authorization
- Refer all press inquiries to management
- Maintain a professional online image, as you may be associated with the company

4. PERSONAL DEVICES
- Do not use your personal phone during visits except for emergencies
- Do not photograph or record clients with personal devices
- Do not store client data on personal devices

Violations of this policy may result in immediate dismissal.`,
        isRequired: true
    },

    // POLICY 7: ABSENCE & PUNCTUALITY
    {
        id: 'absence',
        titleES: 'Ausencias y Puntualidad',
        titleEN: 'Absence & Punctuality',
        contentES: `1. NOTIFICACIÓN DE AUSENCIAS
- Notifique CUALQUIER ausencia lo antes posible, y siempre antes del inicio de su turno
- Llame al +34 850 99 38 49 - no envíe solo mensajes de texto o correos electrónicos
- Proporcione información sobre la duración esperada de su ausencia
- Presente justificante médico para ausencias de más de 3 días

2. PUNTUALIDAD
- Llegue a las citas con tiempo suficiente para comenzar puntualmente
- Si prevé un retraso, notifique inmediatamente al coordinador
- Los retrasos repetidos sin justificación son causa de medidas disciplinarias

3. ABANDONO DE PUESTO
- NUNCA abandone a un cliente sin asegurar que otra persona cualificada asuma el cuidado
- El abandono de un cliente vulnerable se considera falta muy grave
- En caso de emergencia personal durante un turno, contacte inmediatamente con la oficina

4. CONSECUENCIAS
- Ausencias no notificadas: advertencia formal
- Patrón de ausencias injustificadas: proceso disciplinario
- Abandono de cliente: despido inmediato y posible notificación a autoridades

Las ausencias frecuentes afectan a los clientes y compañeros. Trabajamos en equipo para proporcionar cuidado continuo.`,
        contentEN: `1. ABSENCE NOTIFICATION
- Notify ANY absence as early as possible, and always before the start of your shift
- Call +34 850 99 38 49 - do not just send text messages or emails
- Provide information about the expected duration of your absence
- Submit medical certificate for absences of more than 3 days

2. PUNCTUALITY
- Arrive at appointments with enough time to start punctually
- If you anticipate a delay, notify the coordinator immediately
- Repeated delays without justification are cause for disciplinary action

3. ABANDONMENT OF POST
- NEVER leave a client without ensuring another qualified person takes over care
- Abandonment of a vulnerable client is considered gross misconduct
- In case of personal emergency during a shift, contact the office immediately

4. CONSEQUENCES
- Unnotified absences: formal warning
- Pattern of unjustified absences: disciplinary process
- Client abandonment: immediate dismissal and possible notification to authorities

Frequent absences affect clients and colleagues. We work as a team to provide continuous care.`,
        isRequired: true
    },

    // POLICY 8: COMPLAINTS PROCEDURE
    {
        id: 'complaints',
        titleES: 'Procedimiento de Quejas',
        titleEN: 'Complaints Procedure',
        contentES: `Angels Nursing Care se compromete a resolver las preocupaciones de manera justa y eficiente.

1. SI TIENE UNA QUEJA O PREOCUPACIÓN
a) Intente resolver el problema directamente con su supervisor inmediato
b) Si no se resuelve, presente una queja formal por escrito a hr@angelsnursingcare.com
c) Recibirá confirmación de recepción en 48 horas
d) La investigación se completará en 10 días laborables
e) Recibirá una respuesta por escrito con las conclusiones y acciones tomadas

2. PROTECCIÓN CONTRA REPRESALIAS
- Tiene derecho a plantear preocupaciones sin temor a represalias
- Las quejas de buena fe están protegidas, incluso si la investigación no las confirma
- Si sufre represalias por presentar una queja, esto se tratará como asunto disciplinario separado

3. CANAL DE DENUNCIA CONFIDENCIAL
Para asuntos graves (fraude, corrupción, peligro para la seguridad):
- Email confidencial: hr@angelsnursingcare.com (marque como "Confidencial")
- Las denuncias pueden ser anónimas
- Protección bajo la Ley 2/2023 de protección al informante

4. QUEJAS EXTERNAS
Si no está satisfecho con la resolución interna, puede contactar con:
- Inspección de Trabajo: para asuntos laborales
- AEPD: para asuntos de protección de datos
- Servicios Sociales de la Junta de Andalucía: para asuntos de bienestar de clientes`,
        contentEN: `Angels Nursing Care is committed to resolving concerns fairly and efficiently.

1. IF YOU HAVE A COMPLAINT OR CONCERN
a) Try to resolve the issue directly with your immediate supervisor
b) If not resolved, submit a formal complaint in writing to hr@angelsnursingcare.com
c) You will receive acknowledgment of receipt within 48 hours
d) Investigation will be completed within 10 working days
e) You will receive a written response with findings and actions taken

2. PROTECTION AGAINST RETALIATION
- You have the right to raise concerns without fear of retaliation
- Good faith complaints are protected, even if the investigation does not confirm them
- If you suffer retaliation for filing a complaint, this will be treated as a separate disciplinary matter

3. CONFIDENTIAL REPORTING CHANNEL
For serious matters (fraud, corruption, safety hazards):
- Confidential email: hr@angelsnursingcare.com (mark as "Confidential")
- Reports can be anonymous
- Protection under Spanish Law 2/2023 on whistleblower protection

4. EXTERNAL COMPLAINTS
If you are not satisfied with the internal resolution, you may contact:
- Labor Inspection: for employment matters
- AEPD: for data protection matters
- Social Services of the Junta de Andalucía: for client welfare matters`,
        isRequired: true
    },

    // POLICY 9: DISCIPLINARY POLICY
    {
        id: 'disciplinary',
        titleES: 'Política Disciplinaria',
        titleEN: 'Disciplinary Policy',
        contentES: `1. PRINCIPIOS
El procedimiento disciplinario es justo, consistente y proporcional. Su objetivo es corregir conductas, no castigar.

2. NIVELES DE SANCIÓN
- Advertencia verbal: para infracciones menores o primera vez
- Advertencia escrita: para infracciones repetidas o moderadas
- Suspensión de empleo y sueldo: mientras se investigan asuntos graves
- Despido: para infracciones graves o conducta continuada

3. FALTAS MUY GRAVES (DESPIDO INMEDIATO)
Las siguientes conductas se consideran causa de despido disciplinario:
- Abuso físico, verbal o sexual a un cliente
- Robo o apropiación indebida de bienes de clientes o de la empresa
- Abandono de un cliente vulnerable
- Falsificación de registros de cuidados o documentación
- Trabajar bajo los efectos del alcohol o drogas
- Violación grave de confidencialidad
- Acoso a compañeros, clientes o familiares
- Delitos penales relacionados con el empleo
- Negativa injustificada a seguir instrucciones legítimas que afecten la seguridad del cliente
- Errores de medicación no notificados (personal de enfermería)

4. SUS DERECHOS
- Derecho a ser informado de las alegaciones por escrito
- Derecho a una audiencia justa antes de cualquier sanción grave
- Derecho a estar acompañado en reuniones disciplinarias
- Derecho a apelar cualquier decisión disciplinaria
- Derecho a representación sindical si lo desea`,
        contentEN: `1. PRINCIPLES
The disciplinary procedure is fair, consistent, and proportionate. Its aim is to correct behavior, not to punish.

2. SANCTION LEVELS
- Verbal warning: for minor or first-time infractions
- Written warning: for repeated or moderate infractions
- Suspension from work and pay: while investigating serious matters
- Dismissal: for serious infractions or continued misconduct

3. GROSS MISCONDUCT (IMMEDIATE DISMISSAL)
The following behaviors are considered grounds for disciplinary dismissal:
- Physical, verbal, or sexual abuse of a client
- Theft or misappropriation of client or company property
- Abandonment of a vulnerable client
- Falsification of care records or documentation
- Working under the influence of alcohol or drugs
- Serious breach of confidentiality
- Harassment of colleagues, clients, or families
- Criminal offenses related to employment
- Unjustified refusal to follow legitimate instructions affecting client safety
- Unreported medication errors (nursing staff)

4. YOUR RIGHTS
- Right to be informed of allegations in writing
- Right to a fair hearing before any serious sanction
- Right to be accompanied at disciplinary meetings
- Right to appeal any disciplinary decision
- Right to union representation if desired`,
        isRequired: true
    },

    // POLICY 10: USE OF COMPANY SYSTEMS
    {
        id: 'systems',
        titleES: 'Uso de Sistemas de la Empresa',
        titleEN: 'Use of Company Systems',
        contentES: `1. APLICACIÓN MÓVIL Y SISTEMAS
- Use la aplicación de Angels Care únicamente para fines laborales
- Registre con precisión los horarios de entrada y salida
- Complete los registros de cuidados antes de finalizar cada visita
- Mantenga actualizada su disponibilidad en el sistema

2. SEGURIDAD
- No comparta sus credenciales de acceso con nadie
- Use contraseñas seguras y cámbielas regularmente
- Cierre sesión cuando no esté usando el sistema
- Informe inmediatamente si sospecha acceso no autorizado

3. REGISTROS DE CUIDADOS
- Los registros deben ser precisos, objetivos y profesionales
- Registre los cuidados inmediatamente después de proporcionarlos
- No pre-complete ni post-complete registros
- Use solo abreviaturas aprobadas
- Los registros son documentos legales y pueden ser requeridos en procedimientos judiciales

4. MONITORIZACIÓN
- La empresa puede monitorizar el uso de sistemas para garantizar el cumplimiento
- Los registros de geolocalización se utilizan para verificar las visitas
- Esto se realiza de conformidad con la LOPDGDD y el Estatuto de los Trabajadores

5. DISPOSITIVOS
- Cuide los dispositivos de la empresa proporcionados
- Informe de pérdida o daño inmediatamente
- No instale software no autorizado
- Devuelva todos los dispositivos al finalizar su empleo`,
        contentEN: `1. MOBILE APP AND SYSTEMS
- Use the Angels Care app only for work purposes
- Accurately record clock-in and clock-out times
- Complete care records before ending each visit
- Keep your availability updated in the system

2. SECURITY
- Do not share your login credentials with anyone
- Use strong passwords and change them regularly
- Log out when not using the system
- Report immediately if you suspect unauthorized access

3. CARE RECORDS
- Records must be accurate, objective, and professional
- Record care immediately after providing it
- Do not pre-complete or post-complete records
- Use only approved abbreviations
- Records are legal documents and may be required in legal proceedings

4. MONITORING
- The company may monitor system usage to ensure compliance
- Geolocation records are used to verify visits
- This is done in compliance with LOPDGDD and the Workers' Statute

5. DEVICES
- Take care of company devices provided
- Report loss or damage immediately
- Do not install unauthorized software
- Return all devices upon termination of employment`,
        isRequired: true
    }
];

// Company details for signature page
export const COMPANY_DETAILS = {
    legalName: 'Andalucia Nursing Care S.L.U.',
    tradingName: 'Angels Nursing Care',
    cif: 'B09987256',
    address: 'Avenida La Luz, Centro Comercial El Zoco, 16, 04638 Mojácar, Almería, España',
    phone: '+34 850 99 38 49',
    hrEmail: 'hr@angelsnursingcare.com',
    website: 'https://angelsnursingcare.com'
};