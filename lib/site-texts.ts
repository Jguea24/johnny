/**
 * Every text of the site that the administrator can change: [label in the panel, original text].
 * Saved texts live in site_settings as `text.<id>`.
 */
export const textGroups = {
  "Menú": {
    nav_home: ["Inicio", "Inicio"],
    nav_services: ["Servicios", "Servicios"],
    nav_digital: ["Servicios digitales", "Servicios digitales"],
    nav_projects: ["Proyectos", "Proyectos"],
    nav_team: ["Equipo", "Equipo"],
    nav_contact: ["Contacto", "Contacto"],
    nav_book: ["Botón de citas", "Agendar cita"],
  },
  "WhatsApp y botones comunes": {
    whatsapp_phone: ["Número de WhatsApp, con código de país", "593989894314"],
    whatsapp_message: ["Mensaje inicial de WhatsApp", "Hola Johnny, estoy interesado en tus servicios tecnológicos."],
    whatsapp_write: ["Botón para escribir", "Escribir por WhatsApp"],
    whatsapp_ask: ["Botón para consultar un servicio", "Consultar por WhatsApp"],
    book: ["Botón para agendar", "Agendar una cita"],
    details: ["Enlace a los detalles", "Ver detalles"],
    price_from: ["Antes del precio", "Desde"],
    youtube: ["Aviso de tutorial", "Tutorial de YouTube"],
  },
  "Inicio: servicios": {
    services_title: ["Título", "Qué podemos hacer por ti"],
    services_text: ["Descripción", "Trabajamos con personas, emprendimientos, empresas e instituciones."],
    services_all: ["Enlace", "Ver todos los servicios"],
  },
  "Inicio: cómo trabajamos": {
    benefits_title: ["Título", "Cómo es trabajar con nosotros"],
    benefit1_title: ["Primer punto", "Eliges tu hora en línea"],
    benefit1_text: ["Primer punto, descripción", "Ves las horas libres, reservas la que te sirve y te confirmamos la cita."],
    benefit1_action: ["Primer punto, enlace", "Agendar cita"],
    benefit2_title: ["Segundo punto", "Sabes cómo va tu solicitud"],
    benefit2_text: ["Segundo punto, descripción", "Desde tu cuenta consultas el estado de cada servicio que pides."],
    benefit2_action: ["Segundo punto, enlace", "Ver mis solicitudes"],
    benefit3_title: ["Tercer punto", "Preguntas antes de pedir"],
    benefit3_text: ["Tercer punto, descripción", "Nos escribes por WhatsApp y resuelves tus dudas sin crear una cuenta."],
    benefit3_action: ["Tercer punto, enlace", "Escribir por WhatsApp"],
  },
  "Inicio: horas libres": {
    slots_title: ["Título", "Próximas horas libres"],
    slots_text: ["Descripción", "Elige una hora y cuéntanos qué necesitas. Las horas son de Ecuador."],
  },
  "Inicio: proyectos": {
    projects_title: ["Título", "Proyectos y tutoriales"],
    projects_all: ["Enlace", "Ver todos los proyectos"],
  },
  "Inicio: equipo": {
    team_label: ["Etiqueta", "SOBRE NOSOTROS"],
    team_title: ["Título", "Las personas detrás de nuestra tecnología"],
    team_text: ["Descripción", "Un equipo multidisciplinario comprometido con desarrollar soluciones tecnológicas innovadoras, seguras y confiables."],
    founder_role: ["Cargo del fundador", "Fundador y líder tecnológico"],
    founder_profession: ["Profesión del fundador", "Tecnólogo en Desarrollo de Software y estudiante de Ingeniería en Tecnologías de la Información"],
    team_members: ["Título de los colaboradores", "Equipo de colaboradores"],
    team_more: ["Enlace para abrir la descripción", "Conocer más"],
    team_less: ["Enlace para cerrar la descripción", "Ver menos"],
  },
  "Inicio: testimonios": {
    testimonials_label: ["Etiqueta", "TESTIMONIOS"],
    testimonials_title: ["Título", "Lo que dicen nuestros clientes"],
    testimonials_text: ["Descripción", "Experiencias de personas que confían en nuestros servicios."],
  },
  "Contacto": {
    contact_title: ["Título", "Cuéntanos qué necesitas"],
    contact_text: ["Descripción", "Escríbenos por WhatsApp, reserva una hora o envía el formulario."],
  },
  "Página de servicios": {
    services_page_title: ["Título", "Servicios"],
    services_page_text: ["Descripción", "Compara lo que hacemos, mira desde cuánto cuesta y pide lo que necesites."],
    service_request: ["Enlace para solicitar", "Solicitar servicio"],
    service_ask_title: ["Ficha del servicio, título del formulario", "¿Te interesa este servicio?"],
    service_ask_text: ["Ficha del servicio, descripción del formulario", "Envía una solicitud desde tu cuenta y podrás consultar su estado."],
  },
  "Página de servicios digitales": {
    digital_page_title: ["Título", "Servicios digitales"],
    digital_page_text: ["Descripción", "Licencias, suscripciones y productos digitales, con entrega coordinada por WhatsApp."],
    digital_order: ["Botón para solicitar", "Solicitar este plan"],
    digital_availability: ["Botón si no está disponible", "Consultar disponibilidad"],
    digital_details: ["Botón de detalles", "Ver detalles y condiciones"],
    digital_ask_title: ["Ficha del plan, título de consulta", "¿Tienes dudas sobre este plan?"],
    digital_ask_text: ["Ficha del plan, descripción de consulta", "Consulta condiciones, disponibilidad o la modalidad de entrega por WhatsApp."],
  },
  "Página de proyectos": {
    projects_page_title: ["Título", "Proyectos y tutoriales"],
    projects_page_text: ["Descripción", "Trabajos publicados y las tecnologías que usan."],
  },
  "Pie de página": {
    footer_explore: ["Título de los enlaces", "Explorar"],
    footer_account: ["Enlace a la cuenta", "Mi cuenta"],
    footer_contact: ["Título del contacto", "Contacto y redes"],
    footer_rights: ["Derechos", "Todos los derechos reservados."],
  },
  "Acceso y registro": {
    auth_tagline: ["Debajo del logo", "Asesoría Tecnológica"],
    auth_label: ["Etiqueta", "ASESORÍA Y FORMACIÓN"],
    auth_title: ["Frase principal", "Tecnología útil para tus ideas y proyectos."],
    auth_area1: ["Primera área", "Desarrollo de software"],
    auth_area2: ["Segunda área", "Datos y geotecnologías"],
    auth_area3: ["Tercera área", "Cursos y capacitación"],
    auth_note: ["Nota al pie", "Acceso seguro para clientes y administración"],
    login_label: ["Iniciar sesión, etiqueta", "Tu espacio"],
    login_title: ["Iniciar sesión, título", "Iniciar sesión"],
    login_text: ["Iniciar sesión, descripción", "Accede a tus citas, cursos y servicios. El panel correspondiente a tu cuenta se abrirá automáticamente."],
    register_label: ["Crear cuenta, etiqueta", "Únete"],
    register_title: ["Crear cuenta, título", "Crear cuenta"],
    register_text: ["Crear cuenta, descripción", "Con tu cuenta agendas citas y ves tus solicitudes. Te enviaremos un código para verificar tu correo."],
    recovery_label: ["Contraseña, etiqueta", "Seguridad de cuenta"],
    recovery_title: ["Recuperar contraseña, título", "Recuperar contraseña"],
    recovery_text: ["Recuperar contraseña, descripción", "Te enviaremos un enlace si existe una cuenta con el correo indicado."],
    reset_title: ["Contraseña nueva, título", "Define una contraseña nueva"],
    reset_text: ["Contraseña nueva, descripción", "Elige una contraseña nueva para completar la recuperación."],
  },
  "Citas y cuenta del cliente": {
    booking_greeting: ["Agendar, saludo antes del nombre", "Hola"],
    booking_title: ["Agendar, título si la cuenta no tiene nombre", "Agendar una cita"],
    booking_text: ["Agendar, descripción", "Elige el servicio, el día y la hora que te queden mejor."],
    booking_empty_title: ["Sin horas libres, título", "No hay horarios libres en este momento"],
    booking_empty_text: ["Sin horas libres, descripción", "Escríbenos y coordinamos una hora contigo."],
    appointments_title: ["Mis citas, título", "Mis citas"],
    appointments_empty: ["Mis citas, si no hay ninguna", "Todavía no tienes citas"],
    profile_title: ["Mi perfil, título", "Mi perfil"],
    requests_title: ["Mis solicitudes, título", "Mis solicitudes"],
    requests_text: ["Mis solicitudes, descripción", "Consulta tus solicitudes y el estado más reciente registrado."],
    requests_empty_title: ["Sin solicitudes, título", "Todavía no tienes solicitudes."],
    requests_empty_text: ["Sin solicitudes, descripción", "Explora los servicios publicados para enviar una solicitud."],
  },
  "Resultados de Google": {
    seo_home: ["Inicio, después del nombre del sitio", "Soluciones Tecnológicas"],
    seo_services_title: ["Servicios, título", "Servicios tecnológicos"],
    seo_services_text: ["Servicios, descripción", "Explora los servicios tecnológicos disponibles y encuentra una solución para tus necesidades."],
    seo_digital_title: ["Servicios digitales, título", "Servicios digitales"],
    seo_digital_text: ["Servicios digitales, descripción", "Conoce y consulta los servicios digitales disponibles."],
    seo_projects_title: ["Proyectos, título", "Proyectos"],
    seo_projects_text: ["Proyectos, descripción", "Explora proyectos tecnológicos publicados y conoce las herramientas utilizadas."],
    seo_contact_title: ["Contacto, título", "Contacto"],
    seo_contact_text: ["Contacto, descripción", "Escribe para conversar sobre tu proyecto o necesidad tecnológica."],
  },
} as const;

type Groups = typeof textGroups;
export type TextId = { [Name in keyof Groups]: keyof Groups[Name] }[keyof Groups];
export type SiteTexts = Record<TextId, string>;

export const maxTextLength = 1000;

export const defaultTexts = Object.fromEntries(
  Object.values(textGroups).flatMap((texts) => Object.entries(texts).map(([id, [, text]]) => [id, text])),
) as SiteTexts;
