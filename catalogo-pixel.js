// Edita aquí los diálogos, los enlaces y el contenido de las seis secciones.
// Cada sección contiene [nombre, diálogo del destino, lista de fichas].
// Cada ficha contiene [título, subtítulo, descripción, fotos, diálogo del gatito, enlaces, campos].
// Las dos últimas listas son opcionales. Usan pares [nombre, dirección web] y [nombre, valor].
// En fotos, usa [] o una lista de { file: "archivo.jpg", alt: "Texto alternativo" }.
// Los archivos se guardan en imagenes/. El orden de las fichas determina sus enlaces.

const guia = {
  mapa: [
    "¡Miau! Bienvenidos a la bahía de Chimbote.\nElige un lugar del mapa y te acompaño a explorarlo.",
    "Desde aquí ya se ve Isla Blanca. Si quieres conocer los proyectos de Sofia, te espero en el taller de la playa.",
    "¿Buscas algo en especial? Usa la lupa para encontrar una ficha en cualquier destino."
  ],
  buscar: "Escribe un nombre, una tecnología o un lugar. ¡Buscaré en los seis destinos!",
  lista: "Elige una ficha para conocer los detalles o usa la lupa para buscar en todo el mapa.",
  galeria: "Usa las flechas para recorrer la galería. Cada ficha tiene su propio álbum.",
  ampliar: "Elige la foto para verla en grande. Usa las flechas para recorrer el álbum."
};

const perfiles = [
  ["LinkedIn", "https://www.linkedin.com/in/sofia-flores-garcia-7082272b6/"],
  ["GitHub", "https://github.com/flowerSof"]
];

// Álbumes de Viajes. La herramienta local actualiza solo el álbum elegido.
// En Viajes, el cuarto campo de cada ficha es la clave del álbum.
const fotosViajes = {
  "arequipa": [],
  "cusco": [
    {
      "file": "viajes-787e13ca-525c-438c-8c8b-4f5a56db9601.jpg"
    }
  ],
  "ancash": [],
  "trujillo": [
    {
      "file": "viajes-10f0fe65-12df-4936-b902-82c0188f1071.jpg"
    },
    {
      "file": "viajes-940ffb06-a73f-4e2c-86ae-3e6ed53a3b96.jpg"
    }
  ],
  "madrid": [
    {
      "file": "viajes-d4c350f9-9a9e-4950-8465-6da3157f3473.jpg"
    },
    {
      "file": "viajes-521c8a67-250f-40c9-baca-bfe0e712dc40.jpg"
    }
  ],
  "valencia": [],
  "toledo": []
};

const catalogo = {
  "proyectos": ["Proyectos", "¡Llegamos al taller! Elige una ficha para conocer qué problema resolvió Sofia y ver su galería.", [
    ["Manguito", "Diseño de producto · En exploración", "Propuesta de app y widgets con alertas de calor y riego para agricultores de mango. Usa como referencia datos de la estación SEDIR.", [], "¿Cuándo regar los mangos? Manguito explora cómo avisar a tiempo si hace mucho calor."],
    ["ITAM Platform", "Desarrollo full-stack · Corte Superior de Justicia del Santa", "Prueba de concepto cliente-servidor para inventario y gestión de activos TI y monitoreo SNMP de impresoras, con FastAPI, React y PostgreSQL. Versión 1.1.0 en febrero de 2026.", [], "¡Hasta las impresoras tienen algo que contar! Aquí puedes ver cómo Sofia monitoreó los equipos."],
    ["KUNTUR", "Mantenimiento predictivo · 2026", "Plataforma para mantenimiento predictivo y diagnóstico de causa raíz de electrobombas industriales. Obtuvo el tercer lugar en el Hackathon PERUMEC.", [], "¿Qué le pasa a una electrobomba antes de fallar? Eso investiga el equipo de KUNTUR."],
    ["Conduce+", "Emprendimiento · 2026", "Aplicación gamificada de recompensas por conducción segura, desarrollada en equipo para un reto de la AAP. Finalista del Innovation Challenge.", [], "¡Premios al volante! Conduce+ convierte la conducción segura en un reto."],
    ["SIGNIFY", "Visión por computador", "Proyecto de reconocimiento de lengua de señas en el que Sofia fue cofundadora y desarrolladora. Usó OpenCV y agrupamiento y se trabajó en colaboración con comunidades sordas. Segundo lugar en ISC 2024.", [], "En SIGNIFY, Sofia trabajó con comunidades sordas en el reconocimiento de la lengua de señas."],
    ["Refri+", "App móvil · Piloto", "Sofia lideró el desarrollo tecnológico de una app para gestionar alimentos en casa. El piloto abarcó cinco hogares e incluía inventario, recetas y lista de compras.", [], "¿Qué queda en la refri? Cinco hogares probaron esta idea para organizar sus alimentos."],
    ["FitPe", "Sostenibilidad · 2026", "Diseño en Kotlin y MVP web en Python con Gemini para generar recetas peruanas según presupuesto e ingredientes por vencer.", [], "Dime qué ingredientes tienes y cuánto quieres gastar. ¡FitPe te sugiere una receta peruana!"],
    ["TinkuyArt", "Marketplace · 2026", "Plataforma de arte, artesanía y comisiones personalizadas. Sofia trabajó en el diseño, la propuesta de valor, el modelo de ingresos y las alianzas.", [], "Este es el rincón de los artistas. En TinkuyArt también puedes encargar una pieza a medida."],
    ["Cire Math Tutor", "IA educativa · Hack4Edu 2025", "Tutor web de matemáticas con IA generativa que ofrece explicaciones y retos interactivos. Proyecto en equipo también conocido como SCIRE-MathTutorIA.", [], "¿Una pista para resolver un problema de mates? Este tutor propone explicaciones y retos."],
    ["Road to Space", "Simulación · NASA Space Apps Challenge 2025", "Propuesta grupal de simulaciones interactivas para entrenamiento de astronautas.", [], "¡Rumbo al espacio! Aquí el equipo imaginó cómo entrenar a futuros astronautas."],
    ["Automatización electoral por WhatsApp", "Codiseño · CADE Universitario 2025", "Sofia codiseñó una propuesta de automatización electoral por WhatsApp durante CADE Universitario.", [], "Este proyecto nació en CADE Universitario. ¿Cómo sería automatizar tareas electorales desde WhatsApp?"],
    ["Control de locadores", "Desarrollo web · DGA UNS · 2025", "Migración del flujo de Google Forms, Sheets y Apps Script a una aplicación web local con Java Spring Boot y PostgreSQL.", [], "De formularios y hojas de cálculo a una aplicación local. ¡Sigue la pista de este proyecto en la UNS!"],
    ["Plataforma corporativa dual", "Diseño web · 2026", "Diseño de una web para los servicios de seguridad física y las soluciones de software y gestión TI de una empresa.", [], "Dos tipos de servicios en una misma web. Así planteó Sofia el diseño para esta empresa."],
    ["InnovaLab", "Arquitectura de sistemas · ECOS Foundation", "Evaluó más de 15 módulos, planteó más de 20 mejoras y diseñó una arquitectura orientada a microservicios.", [], "¡Más de quince módulos por revisar! Aquí Sofia propuso mejoras para InnovaLab."],
    ["Indicadores y procesos ETL", "Analítica · Naal Corporation", "Modelado de datos, implementación de procesos ETL y tableros de Power BI para más de diez indicadores.", [], "¿Cómo se llega de los datos a un tablero? Sigue el trabajo de Sofia con ETL y Power BI."],
    ["Tableros de seguimiento de cursos", "Power BI · Laboral.AI", "Tableros para seguir la planificación, calidad y avance de cursos.", [], "Estos tableros ayudan a seguir los cursos desde la planificación hasta su avance."],
    ["Auditoría basada en riesgos", "Trabajo académico aplicado · Laboral.AI", "Sofia lideró el trabajo de auditoría y coordinó el enlace con la empresa.", [], "En esta auditoría, Sofia fue el enlace entre su equipo y la empresa."],
    ["Tesis sobre tonos de piel", "Investigación · En desarrollo", "Evalúa modelos de agrupamiento sobre datos espectrales CIELAB para representar tonos de piel. El título y el alcance definitivo están en revisión.", [], "Esta investigación sigue en desarrollo. El título y el alcance aún están en revisión."],
    ["Centro de datos para la UNS", "Diseño académico", "Evaluación de posibles emplazamientos con una matriz multicriterio.", [], "¿Dónde construir un centro de datos? Hay varios criterios que poner en la balanza."],
    ["Café Andino S.A.C.", "Análisis académico", "Análisis de la cadena de valor de Porter aplicado a la empresa.", [], "¡Huele a café! Aquí Sofia exploró la cadena de valor de una empresa."],
    ["Web de PERUMEC", "UX/UI · Mockups", "Diseños de ponencias, talleres, concursos y un buscador de embajadores.", [], "¿Buscas a un embajador de PERUMEC? Ese buscador forma parte del diseño de Sofia."],
    ["Donde florecen las ideas", "Desarrollo web · Portafolio personal", "Blog desarrollado en HTML, CSS y JavaScript y desplegado en Vercel. El portafolio en curso presenta un mapa de secciones y un Capuchino.", [], "De un blog a este mapa. ¡Ahora me toca a mí acompañarte por el portafolio!"],
    ["Investigación en la UC3M", "GIAA · Colmenarejo · Octubre–noviembre de 2026", "Estancia de 30 días con el Dr. José Manuel Molina López. Analizó 11 234 mediciones, comparó 65 configuraciones y evaluó seis modelos con datos externos. Entregó un protocolo, un atlas cromático y dos propuestas de paleta.", [{ "file": "madrid-uc3m.jpg", "alt": "Sofia frente a la entrada del campus de Colmenarejo de la Universidad Carlos III de Madrid." }], "¡Llegamos a Colmenarejo! Mira la entrada al campus donde Sofia investigó durante 30 días."],
    ["Representación de Emprende UNS", "Universidad Carlos III de Madrid", "Representó a Emprende UNS ante la Dirección de Emprendimiento de la UC3M.", [], "¿Qué conecta a la UNS y a la UC3M? En este caso, el emprendimiento universitario."]
  ]],
  "logros": ["Logros", "Este mirador reúne premios y reconocimientos. Cada ficha tiene su espacio para fotos, diplomas o constancias.", [
    ["Primer puesto en Ingeniería de Sistemas", "Reconocimiento académico · UNS · Junio de 2026", "Primer lugar en rendimiento académico de la promoción, reconocido durante la Semana de Ingeniería.", [{ "file": "primer-puesto.jpg", "position": "50% 63%", "alt": "Entrega del reconocimiento en el auditorio de la UNS durante la Semana de Ingeniería de 2026." }], "¡Primer puesto de la promoción! En la foto puedes ver el reconocimiento durante la Semana de Ingeniería."],
    ["3.er lugar · Hackathon PERUMEC", "KUNTUR · Cusco · Agosto de 2026", "Reconocimiento obtenido en equipo con Cristina Solangel Tarazona Silva y Jhoser Simeon Acero.", [], "¡Tercer lugar en Cusco! El proyecto KUNTUR también te espera en el taller."],
    ["2.º lugar · ISC 2024", "SIGNIFY", "Segundo lugar con el proyecto de reconocimiento de lengua de señas mediante visión por computador.", [], "¡Segundo lugar para SIGNIFY! Puedes conocer el proyecto en el taller del mapa."],
    ["Finalista · Innovation Challenge", "Conduce+ · Arequipa · Junio de 2026", "Clasificación a la final con la propuesta de conducción segura para el reto de la AAP.", [], "Conduce+ llegó a la final en Arequipa. ¡En Proyectos te cuento en qué consistió el reto!"],
    ["Ganadora de Incuba UNS", "Emprendimiento · 2025", "Reconocimiento de Incuba UNS. Se puede añadir aquí el proyecto y la constancia.", [], "¡Un logro en Incuba UNS! Quedan por añadir los detalles del proyecto y su constancia."],
    ["Subvención de movilidad académica", "UNS · 2026", "Subvención de S/ 17 000 para realizar la pasantía de investigación de 30 días en la UC3M.", [], "Esta subvención ayudó a Sofia a investigar en Madrid. ¡Visita Proyectos para conocer su investigación en la UC3M!"]
  ]],
  "eventos": ["Eventos", "¡Llegamos a la carpa! Aquí puedes abrir un evento y recorrer sus fotos cuando la galería esté lista.", [
    ["Ceremonia de egreso · Promoción 2022", "UNS · 15 de enero de 2027 · Programada", "Representante de la promoción en la coordinación del auditorio y los ensayos.", [], "Apunta la fecha en el calendario. La ceremonia está programada para enero de 2027."],
    ["Experiencias de internacionalización UNS", "Seminario · 2026", "Exposición sobre la investigación realizada en la Universidad Carlos III de Madrid.", [{ "file": "eventos-658e94c5-1345-41a3-b109-d6f54a3a9a58.jpg" }], "De Madrid a la UNS. Aquí Sofia compartió lo que investigó durante su pasantía."],
    ["AI Applicator Sprint", "Bootcamp virtual · Octubre de 2026", "Participación en la organización del bootcamp.", [], "¡Un bootcamp desde casa! Sofia ayudó a organizar este encuentro virtual."],
    ["Reapertura del Auditorio EPISI", "UNS · 9 de octubre de 2026", "Organizadora y maestra de ceremonias de la reapertura y el seminario.", [], "¡Se abren las puertas del auditorio! Esta vez, Sofia también estuvo al micrófono."],
    ["Despega Norte 2026", "UNS · 26 de septiembre de 2026", "Organizó el encuentro para conectar a estudiantes universitarios con empresas.", [{ "file": "eventos-d4ae15b9-83fa-4337-b3d0-71002e0622d1.jpg" }, { "file": "eventos-86240b7e-a6bb-4563-9af9-87889f24cc3a.jpg" }, { "file": "eventos-7aa8a605-7e83-40cd-a3d8-423e22fb3d56.jpg" }], "En este encuentro, Sofia ayudó a reunir a estudiantes y empresas."],
    ["PERUMEC 2026", "Cusco · 1 al 8 de agosto de 2026", "Embajadora de la UNS. Participó en el hackathon con KUNTUR y organizó la sesión informativa oficial del 20 de mayo junto con Sofia Benites Capurro.", [{ "file": "eventos-35e27683-d748-43dd-a958-f0f9d8dc2f53.jpg" }, { "file": "eventos-372e45f2-380e-44dd-80b6-fbaeb1249498.jpg" }, { "file": "eventos-5f49cd56-6cb9-4625-81c9-e9437ebed3a5.jpg" }], "¡Bienvenida a Cusco, delegación de la UNS! Aquí puedes ver una foto de Sofia en PERUMEC."],
    ["Summit TIC Norte · 4.ª edición", "UPAO · 15 al 18 de julio de 2026", "Asistente al encuentro tecnológico.", [{ "file": "eventos-3ec23129-2a6e-4b31-9278-450a677ae401.jpg" }, { "file": "eventos-9a63844d-2979-4e76-bd23-f4698f3a8afb.jpg" }, { "file": "eventos-c68c12f4-4c11-48e8-b9a9-5e12ebb8b147.jpg" }], "Este encuentro tecnológico llevó a Sofia a la cuarta edición de Summit TIC Norte."],
    ["Innovation Challenge 2026", "Arequipa · Junio de 2026", "Participó con Conduce+ en el reto de la Asociación Automotriz del Perú.", [], "¡Parada en Arequipa! Aquí el equipo presentó su propuesta para conducir con seguridad."],
    ["Semana de Ingeniería", "UNS · 11 de junio de 2026", "Asistencia a la jornada en la que se enmarca el reconocimiento académico.", [], "En esta jornada se reconoció el rendimiento de Sofia. Encontrarás la foto en Logros."],
    ["CADE Universitario 2026", "Lima · 5 al 8 de mayo de 2026", "Facilitadora en el encuentro de liderazgo estudiantil.", [], "En esta edición de CADE Universitario, Sofia participó como facilitadora."],
    ["Integración Sistemas 2026-I", "UNS · 17 de abril de 2026", "Organizadora de la bienvenida para estudiantes de Sistemas.", [], "¡Hora de dar la bienvenida a los nuevos estudiantes de Sistemas!"],
    ["Elecciones Generales 2026", "JNE · 12 de abril de 2026", "Responsable fiscalizadora de local de votación.", [], "En la jornada electoral, Sofia estuvo a cargo de la fiscalización de un local de votación."],
    ["Despega Norte · 2.ª edición", "Trujillo · Abril de 2026", "Asistente al encuentro en la Cámara de Comercio de La Libertad.", [], "¡Nos vamos a Trujillo! Sofia asistió a la segunda edición de Despega Norte."],
    ["Hack4Edu 2025", "Hackathon educativo", "Participó en equipo con Cire Math Tutor.", [], "Aquí nació la propuesta del tutor de matemáticas. Puedes buscarlo como Cire Math Tutor."],
    ["NASA Space Apps Challenge 2025", "Hackathon", "Participó con Road to Space, una propuesta de simulaciones para entrenamiento de astronautas.", [], "¡Despegamos! El equipo de Road to Space imaginó un entrenamiento para astronautas."],
    ["CADE Universitario 2025", "Liderazgo estudiantil", "Delegada seleccionada. Codiseñó una propuesta de automatización electoral por WhatsApp.", [], "Sofia fue delegada en esta edición de CADE y ayudó a diseñar una propuesta electoral."],
    ["Talleres GDG y meetups", "Comunidad tecnológica · Chimbote", "Asistencia a talleres de Google Developer Groups y encuentros de tecnología.", [], "También hay encuentros de tecnología en Chimbote. ¡Vamos a conocerlos!"]
  ]],
  "voluntariado": ["Voluntariados", "En este rincón de la playa encontrarás las iniciativas de mentoría, voluntariado y representación de Sofia.", [
    ["Talento Guía", "PRONABEC · Mentoría", "Acompañamiento y mentoría a becarios.", [{ "file": "voluntariado-891e9c7d-53ad-4503-a94c-6cd7a63d653f.jpg" }, { "file": "voluntariado-867e4d35-66a9-4aa7-b945-6a98b8c10dec.jpg" }], "A veces hace falta una guía. En esta iniciativa, Sofia acompañó a otros becarios."],
    ["Voluntariado EsSalud", "Acompañamiento socioemocional", "Participación en actividades de apoyo socioemocional.", [{ "file": "voluntariado-d6f19d5e-aea3-4251-8dd0-0e6fd057211e.jpg" }, { "file": "voluntariado-a2587e89-5b93-44d4-b1c6-17e89496fc79.jpg" }], "En EsSalud, Sofia participó en actividades de acompañamiento socioemocional."],
    ["Defensoría Universitaria", "UNS · Comunidad estudiantil", "Charlas sobre derechos y deberes estudiantiles.", [{ "file": "voluntariado-450b2757-47c6-4ea2-b305-be122a391530.jpg" }, { "file": "voluntariado-bd428200-2a95-4baf-91c1-2c43535e8ba1.jpg" }], "¿Conoces tus derechos y deberes como estudiante? Ese fue el tema de estas charlas."],
    ["Delegación INVCUBA UNS", "Difusión de emprendimiento", "Difusión de programas de emprendimiento para la comunidad universitaria.", [], "Por aquí se difundieron oportunidades para emprender en la universidad."],
    ["Squad QUANTUM", "Laboral Hero · Comunidad", "Lideró iniciativas y talleres sobre IA, análisis de datos y metodologías ágiles.", [], "IA, datos y metodologías ágiles. ¡Hay varios temas por descubrir en estos talleres!"],
    ["Representación estudiantil", "Consejo de Facultad de Ingeniería · UNS", "Representa a más de 300 estudiantes desde enero de 2026.", [], "Más de 300 estudiantes tienen voz a través de esta representación en el Consejo de Facultad."],
    ["Iniciativa ASME UNS", "Liderazgo estudiantil", "Impulsó la sección estudiantil como Chair y preparó estatuto, padrón, expediente y plan. Reconocimiento interno pendiente.", [], "La iniciativa ya tiene un plan. El reconocimiento interno todavía está pendiente."]
  ]],
  "viajes": ["Viajes", "¡Sube al velero! Elige un destino para recorrer los álbumes de Perú y España.", [
    ["Arequipa", "Perú · Junio de 2026", "En Arequipa, Sofia presentó Conduce+ con su equipo en la final del Innovation Challenge.", "arequipa", "¡Llegamos a Arequipa! Aquí se disputó la final del reto de conducción segura."],
    ["Cusco", "Perú · Agosto de 2026", "Viaje a Cusco para participar en PERUMEC como embajadora de la UNS y competir en el hackathon con KUNTUR.", "cusco", "¡Estamos en Cusco! En Eventos también puedes ver la foto de PERUMEC."],
    ["Áncash", "Perú", "Áncash es la región de la bahía de Chimbote, que inspiró el paisaje de este mapa.", "ancash", "¡Volvimos a Áncash! Desde la playa del mapa podemos ver Isla Blanca."],
    ["Trujillo", "Perú · Abril de 2026", "Visita a Trujillo para asistir a la segunda edición de Despega Norte en la Cámara de Comercio de La Libertad.", "trujillo", "¡Parada en Trujillo! Aquí Sofia asistió a Despega Norte."],
    ["Madrid", "España · Octubre–noviembre de 2026", "Recuerdos de la estancia en Madrid y del campus de Colmenarejo de la Universidad Carlos III de Madrid.", "madrid", "¡Llegamos a Madrid! En Proyectos encontrarás la investigación de Sofia en la UC3M."],
    ["Valencia", "España · 1 de noviembre de 2026", "Visita a Valencia el 1 de noviembre, durante la estancia de Sofia en España.", "valencia", "¡Siguiente parada, Valencia! Aquí empieza la bitácora de noviembre."],
    ["Toledo", "España · 23 de octubre de 2026", "Visita a Toledo el 23 de octubre, antes del viaje a Valencia.", "toledo", "¡Bienvenidos a Toledo! Esta fue la parada de octubre en la ruta por España."]
  ]],
  "sobre-mi": ["Sobre mí", "¡Te esperaba en el arco de El Dorado! Aquí puedes conocer a Sofia y a Soldado.", [
    ["Sofia Sharon Flores García", "Product Owner · UX/UI · Full-stack", "Formación en Ingeniería de Sistemas e Informática en la UNS. Me gusta unir diseño, código e investigación y explorar formas de hacer más inclusiva la tecnología.", [], "¡Te presento a Sofia! Aquí encontrarás también sus perfiles de LinkedIn y GitHub."],
    ["Soldado", "Un rincón personal", "Aquí irán las fotos y recuerdos de Soldado.", [{ "file": "soldado-principal.jpg", "position": "50% 42%", "alt": "Primer plano de Soldado, un perrito de pelo claro y rizado." }, { "file": "sobre-mi-df6c8f8b-0ced-4d63-b09c-e4dfec55d336.jpg" }], "¡Este es Soldado! Acércate a la foto para conocerlo mejor."]
  ]]
};

for (const ficha of catalogo.viajes[2]) ficha[3] = fotosViajes[ficha[3]];
