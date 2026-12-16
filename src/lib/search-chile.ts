/**
 * Páginas de FSV Search para búsquedas desde Chile: una por intención ("herramienta SEO Chile", "posicionamiento web",
 * "SEO para pymes", "SEO local", "SEO para tiendas") y guías informativas con vocabulario chileno. Todo lo que se afirma
 * del producto existe en la app (CMS detectados, Google Maps, ubicación Chile, Mercado Pago, precios del plan); no se
 * citan cifras de mercado ni promesas de posiciones.
 */
import type { FeaturePage, Guide } from "./search-marketing";

export const SOLUTION_PAGES: FeaturePage[] = [
  {
    slug: "herramienta-seo-chile",
    name: "Herramienta SEO para Chile",
    title: "Herramienta SEO hecha en Chile, en español y en pesos — FSV Search",
    description: "Software SEO con datos de Google Chile: auditoría técnica, Search Console, keywords con volumen en Chile, rankings y briefs con IA. Pago en pesos con Mercado Pago. Prueba 7 días gratis.",
    h1: "La herramienta SEO pensada para sitios en Chile",
    lead: "FSV Search mide tu sitio con los resultados de google.cl, el volumen de búsqueda de Chile y tus datos reales de Search Console. Todo en español, con soporte local y pago en pesos con Mercado Pago.",
    img: { src: "/brand/fsv-search-dashboard.png", alt: "Resumen de un proyecto en FSV Search con tareas priorizadas" },
    steps: [
      ["Crea tu cuenta", "Siete días gratis, sin tarjeta. Escribe el dominio de tu sitio y elige Chile como país."],
      ["Conecta Google", "Search Console (y Analytics, si quieres) en un clic, solo con permiso de lectura."],
      ["Sigue el plan", "La app te dice qué arreglar primero, en qué páginas y cómo comprobar que quedó bien."],
    ],
    sections: [
      {
        h2: "Datos de Chile, no de otro mercado",
        p: [
          "Las herramientas SEO globales suelen mostrar volúmenes y resultados de Estados Unidos o España por defecto. En FSV Search cada proyecto tiene país e idioma: las investigaciones de keywords, los rankings y los análisis de contenido usan la ubicación de Chile y los resultados de google.cl.",
          "Eso importa porque en Chile se busca distinto: «zapatillas» y no «tenis», «polerón» y no «sudadera», «despacho» y no «envío a domicilio», «comuna» en vez de «barrio». Una keyword con volumen en México puede no tener ninguna búsqueda aquí.",
        ],
      },
      {
        h2: "Todo lo que necesitas en una sola cuenta",
        list: [
          "Auditoría técnica del sitio completo, con tareas ordenadas por impacto y agrupadas por plantilla.",
          "Google Search Console y Google Analytics 4 conectados: clics, impresiones, posiciones y conversiones reales.",
          "Investigación de keywords en español con volumen de Chile, intención de búsqueda y clusters.",
          "Seguimiento de rankings en google.cl y posición en Google Maps para búsquedas locales.",
          "Briefs de contenido con IA que comparan tu página con el top 10 de Google.",
          "Correcciones listas para publicar (títulos, descripciones, canonical, datos estructurados) e informes en PDF.",
        ],
      },
      {
        h2: "Precio claro, en pesos",
        p: [
          "Un solo plan por perfil (un perfil es un sitio o marca), cobrado mensualmente en pesos chilenos con Mercado Pago, usando tarjeta de crédito o débito. Sin contratos: cancelas desde la app y el plan sigue hasta el fin del periodo pagado.",
        ],
      },
    ],
    faq: [
      ["¿Sirve para cualquier sitio?", "Sí: WordPress, WooCommerce, Shopify, Jumpseller, VTEX, PrestaShop, Wix, Webflow, Next.js y otros. La auditoría detecta la plataforma y adapta las recomendaciones (por ejemplo, dónde se cambia el título en Shopify o en WordPress)."],
      ["¿Puedo usarla si mi sitio es de otro país?", "Sí. Cada proyecto elige su país e idioma. Chile viene por defecto, pero puedes medir Argentina, Perú, México, Colombia, España y más."],
      ["¿Necesito saber de SEO?", "No. Cada hallazgo viene explicado en simple, con los pasos para arreglarlo y cómo comprobarlo. Si trabajas con un programador, puedes descargar las instrucciones para entregárselas."],
      ["¿Puedo cancelar cuando quiera?", "Sí. Cancelas desde Ajustes → Plan, sin llamadas ni permanencia mínima. El plan sigue activo hasta el fin del periodo ya pagado y tus datos quedan guardados."],
    ],
    related: ["auditoria-seo", "investigacion-de-keywords", "seguimiento-de-rankings"],
    guides: ["como-aparecer-en-google", "como-busca-la-gente-en-chile"],
  },
  {
    slug: "posicionamiento-web-chile",
    name: "Posicionamiento web en Google",
    title: "Posicionamiento web en Google para empresas en Chile — FSV Search",
    description: "Mejora el posicionamiento de tu página web en Google: qué arreglar, qué contenido crear y cómo medir el avance con datos de Search Console. Herramienta en español, 7 días gratis.",
    h1: "Posicionamiento web en Google, con un plan claro y medible",
    lead: "Posicionar una web en Google no es un truco: es corregir lo que impide que Google te entienda, responder mejor que la competencia lo que la gente busca en Chile y medir el resultado. FSV Search te guía en esos tres frentes.",
    img: { src: "/brand/search-audit.png", alt: "Auditoría técnica en FSV Search: salud técnica, errores y páginas revisadas" },
    steps: [
      ["Diagnóstico", "Auditoría técnica del sitio y tus datos reales de Google: dónde estás hoy y qué te frena."],
      ["Plan de acción", "Tareas priorizadas por impacto: primero lo que afecta a páginas que Google ya muestra."],
      ["Medición", "Clics, posiciones y conversiones semana a semana, con el efecto de cada cambio anotado."],
    ],
    sections: [
      {
        h2: "Los tres pilares del posicionamiento",
        list: [
          "Técnico: que Google pueda rastrear e indexar tus páginas (sin errores, redirecciones en cadena, noindex por error ni contenido duplicado).",
          "Contenido: páginas que respondan a lo que la gente busca, con la palabra exacta que usa en Chile y mejor información que los resultados actuales.",
          "Autoridad: enlaces de otros sitios y menciones de tu marca, que le dicen a Google que eres una fuente confiable.",
        ],
      },
      {
        h2: "Empieza por las oportunidades cercanas",
        p: [
          "La forma más rápida de ganar tráfico rara vez es una página nueva: son las búsquedas donde ya apareces entre la posición 4 y la 20. Ahí una mejora del título, del contenido o de los enlaces internos puede subir la página a los primeros resultados.",
          "FSV Search las detecta con tus datos de Search Console y estima cuántos clics extra podrías ganar en cada una.",
        ],
      },
      {
        h2: "Mide lo que importa",
        p: [
          "Más visitas no siempre significan más ventas. Separa los clics de búsquedas con tu marca de los que llegan por búsquedas genéricas, y conecta Google Analytics para ver qué páginas orgánicas generan contactos o compras.",
        ],
      },
    ],
    faq: [
      ["¿Cuánto se demora en verse resultados?", "Las correcciones técnicas en páginas que Google ya conoce suelen notarse en semanas, cuando Google vuelve a rastrearlas. El contenido nuevo y los enlaces toman más: normalmente meses. Desconfía de quien garantice el primer lugar en un plazo fijo: nadie controla el algoritmo de Google."],
      ["¿Necesito pagar publicidad?", "No para el posicionamiento orgánico. Google Ads y SEO son complementarios: los anuncios traen tráfico mientras pagas; el SEO construye tráfico que se mantiene."],
      ["¿Lo hago yo o contrato una agencia?", "Con FSV Search puedes hacer gran parte tú mismo, porque cada tarea viene explicada. Si trabajas con una agencia o un programador, la herramienta te sirve para verificar qué se hizo y qué efecto tuvo."],
    ],
    related: ["auditoria-seo", "search-console", "briefs-de-contenido-ia"],
    guides: ["como-aparecer-en-google", "cuanto-cuesta-el-seo", "que-es-el-seo"],
  },
  {
    slug: "seo-para-pymes",
    name: "SEO para pymes",
    title: "SEO para pymes y emprendedores en Chile — FSV Search",
    description: "SEO simple para pymes: una herramienta que te dice qué hacer cada semana para aparecer en Google, sin tecnicismos ni contratos. En español y en pesos chilenos. 7 días gratis.",
    h1: "SEO para pymes: aparece en Google sin depender de una agencia",
    lead: "Si tienes una pyme o un emprendimiento, no necesitas un equipo de marketing para empezar a aparecer en Google. Necesitas saber qué hacer primero. FSV Search revisa tu sitio y te lo dice en simple, con un plan semanal.",
    img: { src: "/brand/fsv-search-dashboard.png", alt: "Panel de FSV Search con las próximas acciones del sitio" },
    steps: [
      ["Escribe tu dominio", "En minutos tienes la primera revisión completa de tu sitio."],
      ["Haz las tareas", "Cada tarea dice por qué importa, cómo se hace en tu plataforma y cómo comprobarla."],
      ["Mira el avance", "Resumen semanal de clics, posiciones y tareas resueltas."],
    ],
    sections: [
      {
        h2: "Pensado para quien no es experto",
        p: [
          "Cada hallazgo se explica sin jerga: qué está pasando, por qué te afecta y qué cambiar. Si alguien más administra tu web, descarga las instrucciones para enviárselas tal cual.",
          "La vista guiada muestra solo lo importante; la vista técnica muestra el detalle completo para quien lo necesite.",
        ],
      },
      {
        h2: "Lo esencial para una pyme",
        list: [
          "Que Google indexe tus páginas de productos o servicios, sin errores.",
          "Un título y una descripción en cada página con lo que vendes y dónde (por ejemplo, «Gasfíter en Ñuñoa | Urgencias 24 horas»).",
          "Tu Perfil de Empresa en Google (Maps) completo y coherente con tu sitio.",
          "Una página por servicio o categoría principal, con información real: precios referenciales, zonas de despacho o cobertura, preguntas frecuentes.",
          "Search Console conectado para saber con qué búsquedas te encuentran.",
        ],
      },
      {
        h2: "Sin sorpresas en el costo",
        p: [
          "Pagas un monto fijo mensual por sitio, en pesos, con Mercado Pago. Sin permanencia mínima. Las búsquedas y análisis que usan servicios pagados tienen un cupo mensual incluido, así que nunca te llega un cobro extra.",
        ],
      },
    ],
    faq: [
      ["Mi web la hizo otra persona, ¿igual puedo usarla?", "Sí. FSV Search revisa el sitio desde afuera, como Google; no necesita acceso a tu hosting ni a tu administrador de contenidos."],
      ["¿Y si todavía no tengo sitio web?", "El posicionamiento en Google necesita un sitio: la auditoría, los rankings y Search Console trabajan sobre tu dominio. Si lo estás creando, úsala apenas esté publicado para partir sin errores."],
      ["¿Qué pasa al terminar la prueba?", "Tus datos quedan guardados. Si activas el plan sigues donde quedaste; si no, no se te cobra nada."],
    ],
    related: ["auditoria-seo", "search-console", "informes-seo"],
    guides: ["como-aparecer-en-google", "seo-local-google-maps", "que-es-el-seo"],
  },
  {
    slug: "seo-local-chile",
    name: "SEO local y Google Maps",
    title: "SEO local: aparece en Google Maps en tu comuna — FSV Search",
    description: "Mide tu posición en Google Maps y en las búsquedas locales de tu ciudad o comuna en Chile, y mejora las páginas de tu sitio que Google asocia a tu ubicación. 7 días gratis.",
    h1: "SEO local: que te encuentren en tu comuna",
    lead: "Cuando alguien busca «dentista en Providencia» o «ferretería cerca de mí», Google muestra primero el mapa. FSV Search mide en qué posición apareces en Google Maps para tus búsquedas locales y te dice qué mejorar en tu sitio.",
    steps: [
      ["Define tu zona", "Elige la ciudad o comuna y las búsquedas locales que te importan."],
      ["Mide Maps y la web", "Posición en Google Maps y en los resultados normales de google.cl, semana a semana."],
      ["Mejora la ficha y el sitio", "Tareas para que tu sitio y tu Perfil de Empresa digan lo mismo y respondan mejor."],
    ],
    sections: [
      {
        h2: "Qué hace que aparezcas en el mapa",
        p: [
          "Google ordena los resultados locales según tres factores que explica en su propia ayuda para Perfil de Empresa: relevancia (qué tan bien tu ficha responde la búsqueda), distancia (qué tan cerca estás de quien busca o de la zona mencionada) y prominencia (qué tan conocido es tu negocio: reseñas, enlaces, menciones).",
          "La distancia no la controlas; la relevancia y la prominencia sí.",
        ],
      },
      {
        h2: "Lo que sí puedes mejorar",
        list: [
          "Categoría principal correcta y servicios completos en tu Perfil de Empresa en Google.",
          "Nombre, dirección y teléfono idénticos en tu ficha, tu sitio y los directorios donde apareces.",
          "Una página en tu sitio por cada servicio, y por cada sucursal si tienes más de una, con dirección, horario y cómo llegar.",
          "Reseñas reales, respondidas: pide la reseña al cerrar cada venta o servicio.",
          "Datos estructurados LocalBusiness en tu sitio con la misma información de la ficha.",
        ],
      },
      {
        h2: "Mide por zona, no en general",
        p: [
          "La posición local cambia según dónde está quien busca. Por eso FSV Search mide cada búsqueda local en la ubicación que elijas (por ejemplo, Santiago, Viña del Mar, Concepción o una comuna específica), en vez de un promedio que no le sirve a nadie.",
        ],
      },
    ],
    faq: [
      ["¿Necesito una dirección física?", "Para aparecer en Google Maps necesitas un Perfil de Empresa verificado. Si atiendes a domicilio sin local, puedes configurarlo como negocio de área de servicio y ocultar la dirección."],
      ["¿Sirve para varias sucursales?", "Sí: crea las búsquedas locales de cada sucursal con su ciudad o comuna, y una página por sucursal en tu sitio."],
      ["¿Pueden subir mi ficha en Maps de un día para otro?", "No. Nadie puede comprar ni garantizar posiciones en Google Maps. Se mejora con una ficha completa, reseñas reales y un sitio coherente."],
    ],
    related: ["seguimiento-de-rankings", "auditoria-seo", "search-console"],
    guides: ["seo-local-google-maps", "como-aparecer-en-google"],
  },
  {
    slug: "seo-ecommerce-chile",
    name: "SEO para tiendas online",
    title: "SEO para tiendas online en Chile: Shopify, WooCommerce y Jumpseller — FSV Search",
    description: "Auditoría SEO para e-commerce: categorías, fichas de producto, variantes, filtros y datos de producto. Detecta Shopify, WooCommerce, Jumpseller, VTEX y PrestaShop. 7 días gratis.",
    h1: "SEO para tiendas online, por plantilla y con datos de venta",
    lead: "En una tienda el problema rara vez está en una sola página: está en la plantilla de categoría, de producto o en los filtros. FSV Search agrupa los hallazgos por plantilla y detecta tu plataforma, para que arregles una vez y se corrijan cientos de URLs.",
    img: { src: "/brand/search-keywords.png", alt: "Investigación de keywords en FSV Search: intención, volumen y dificultad" },
    steps: [
      ["Audita la tienda", "Recorre categorías, productos y filtros, con o sin render de JavaScript."],
      ["Corrige por plantilla", "Títulos, canonical de variantes, filtros indexables y datos de producto."],
      ["Mide ventas orgánicas", "Con Google Analytics 4 conectado ves ingresos y conversiones del tráfico orgánico."],
    ],
    sections: [
      {
        h2: "Lo que revisa en un e-commerce",
        list: [
          "Fichas de producto sin texto propio, duplicadas entre variantes o con el canonical mal apuntado.",
          "Filtros y ordenamientos (?color=, ?orden=) que generan miles de URLs indexables sin valor.",
          "Categorías sin título ni texto útil, o enterradas a muchos clics de la portada.",
          "Datos estructurados de producto (Product) con precio y disponibilidad que no coinciden con lo visible.",
          "Productos agotados o eliminados que responden error y siguen enlazados o en el sitemap.",
        ],
      },
      {
        h2: "Conoce tu plataforma",
        p: [
          "La auditoría detecta si la tienda funciona con Shopify, WooCommerce, Jumpseller, VTEX, PrestaShop, Magento u otra, y ajusta las instrucciones. Las redirecciones se pueden descargar en el formato de cada plataforma (por ejemplo, el CSV de redirecciones de Shopify).",
        ],
      },
      {
        h2: "Busca como compran en Chile",
        p: [
          "Las búsquedas de compra en Chile tienen su vocabulario: «despacho gratis», «retiro en tienda», «en cuotas sin interés», «precio en Chile», «en oferta». La investigación de keywords usa el volumen de Chile para que tus categorías respondan a la búsqueda que de verdad se hace aquí.",
        ],
      },
    ],
    faq: [
      ["¿Cuántos productos puede revisar?", "Durante la prueba, hasta 100 páginas por auditoría; en el plan pagado, hasta 1.000 páginas por auditoría en cada perfil, priorizando las plantillas para no gastar el límite en filtros repetidos."],
      ["Mi tienda carga los productos con JavaScript, ¿los ve?", "La auditoría avisa cuando el contenido de una página depende de JavaScript para verse y, con el render de JavaScript activado, recorre la tienda viendo lo mismo que el navegador, para comparar ambas versiones."],
      ["¿Mide ventas?", "Si conectas Google Analytics 4 con el comercio electrónico configurado, ves ingresos y transacciones del tráfico orgánico por página."],
    ],
    related: ["auditoria-seo", "investigacion-de-keywords", "briefs-de-contenido-ia"],
    guides: ["seo-para-tiendas-online", "como-busca-la-gente-en-chile"],
  },
];

export const CHILE_GUIDES: Guide[] = [
  {
    slug: "que-es-el-seo",
    title: "Qué es el SEO y cómo funciona (explicado en simple)",
    description: "Qué es el SEO, cómo decide Google qué mostrar y qué puedes hacer tú para aparecer: rastreo, indexación, contenido y autoridad, sin tecnicismos.",
    h1: "Qué es el SEO y cómo funciona",
    date: "2026-12-16",
    minutes: 6,
    intro: "SEO (Search Engine Optimization) es el trabajo de mejorar un sitio para que aparezca en los resultados orgánicos de Google, los que no son anuncios. No se paga por clic: se gana entendiendo cómo funciona el buscador y respondiendo mejor que los demás.",
    sections: [
      {
        h2: "Cómo funciona Google, en tres pasos",
        list: [
          "Rastreo: Googlebot visita páginas siguiendo enlaces y sitemaps.",
          "Indexación: Google analiza cada página y decide si la guarda en su índice.",
          "Clasificación: cuando alguien busca, Google ordena las páginas indexadas según qué tan bien responden esa búsqueda.",
        ],
        p: ["Si una página falla en el primer o segundo paso, el tercero no importa: nunca va a aparecer. Por eso el SEO técnico va primero."],
      },
      {
        h2: "Los tres tipos de trabajo SEO",
        list: [
          "SEO técnico: que el sitio se pueda rastrear e indexar sin errores y cargue rápido.",
          "SEO de contenido: páginas que responden la búsqueda con la palabra que usa la gente y con información útil y original.",
          "SEO fuera del sitio: enlaces y menciones desde otros sitios que dan confianza y autoridad.",
        ],
      },
      {
        h2: "SEO vs. publicidad en Google",
        p: [
          "Google Ads muestra tu sitio arriba mientras pagas cada clic; cuando dejas de pagar, desaparece. El SEO tarda más en dar resultados, pero el tráfico que construye se mantiene sin pagar por cada visita. Muchas empresas usan ambos: anuncios para resultados inmediatos y SEO para crecer de forma estable.",
        ],
      },
      {
        h2: "Por dónde empezar",
        list: [
          "Verifica tu sitio en Google Search Console: es gratis y te muestra con qué búsquedas apareces.",
          "Haz una auditoría técnica para encontrar errores que impidan indexar tus páginas.",
          "Revisa que cada página importante tenga un título claro con lo que ofreces.",
          "Elige pocas keywords con intención de compra y crea o mejora una página para cada una.",
        ],
      },
    ],
    feature: "auditoria-seo",
  },
  {
    slug: "como-aparecer-en-google",
    title: "Cómo aparecer en Google con tu empresa en Chile (paso a paso)",
    description: "Paso a paso para que tu empresa aparezca en Google: Search Console, sitemap, Perfil de Empresa en Google Maps, títulos y contenido pensado en cómo se busca en Chile.",
    h1: "Cómo aparecer en Google con tu empresa",
    date: "2026-12-16",
    minutes: 7,
    intro: "Si buscas el nombre de tu empresa y no apareces, o apareces solo con tu marca, este es el orden para corregirlo. Ninguno de estos pasos requiere pagar publicidad.",
    sections: [
      {
        h2: "1. Comprueba si Google conoce tu sitio",
        p: ["Busca site:tudominio.cl en Google. Si no aparece ninguna página, Google todavía no indexa tu sitio. Si aparecen algunas, compara con las páginas que tienes: las que faltan son tu primera tarea."],
      },
      {
        h2: "2. Verifica tu sitio en Google Search Console",
        p: ["Search Console es la herramienta gratuita de Google para dueños de sitios. Verifica tu dominio (la opción «Dominio» cubre http, https, www y subdominios), envía tu sitemap y revisa el informe de páginas: ahí Google dice cuáles indexó y por qué no indexó las demás."],
      },
      {
        h2: "3. Corrige lo que impide indexar",
        list: [
          "Páginas con «noindex» que no deberían tenerlo (pasa mucho después de lanzar un sitio que estaba en pruebas).",
          "robots.txt que bloquea secciones importantes.",
          "Páginas que responden error o redirigen en cadena.",
          "Sitio sin HTTPS: además de afectar la confianza, el navegador lo marca como «No seguro».",
        ],
      },
      {
        h2: "4. Crea tu Perfil de Empresa en Google",
        p: ["Si atiendes clientes en una zona (local físico o a domicilio), crea y verifica tu Perfil de Empresa en Google. Es lo que aparece en Google Maps y en el recuadro del mapa en los resultados. Completa la categoría, horario, teléfono, sitio web y fotos reales."],
      },
      {
        h2: "5. Una página por lo que vendes",
        p: ["Google muestra páginas, no sitios. Si ofreces cinco servicios, ten cinco páginas, cada una con un título que diga el servicio y la zona («Instalación de termos en Maipú») y la información que un cliente necesita para decidir."],
      },
      {
        h2: "6. Usa las palabras que se usan en Chile",
        p: ["Busca tú mismo en google.cl las palabras que usaría tu cliente y mira qué aparece. Si los resultados dicen «gasfíter» y tu sitio dice «fontanero», estás usando la palabra equivocada para este mercado."],
      },
    ],
    feature: "search-console",
  },
  {
    slug: "seo-local-google-maps",
    title: "Cómo aparecer en Google Maps en Chile: guía de SEO local",
    description: "Cómo mejorar tu posición en Google Maps: Perfil de Empresa, categorías, reseñas, datos coherentes y páginas locales en tu sitio. Guía para negocios en Chile.",
    h1: "Cómo aparecer en Google Maps: guía de SEO local",
    date: "2026-12-16",
    minutes: 7,
    intro: "Para búsquedas como «veterinaria en La Florida» o «taller mecánico cerca de mí», Google muestra un mapa con tres negocios antes que cualquier sitio web. Estar en ese grupo depende de tu Perfil de Empresa y de tu sitio.",
    sections: [
      {
        h2: "Relevancia, distancia y prominencia",
        p: ["Según la ayuda oficial de Google, los resultados locales se ordenan por relevancia (qué tan bien tu perfil coincide con la búsqueda), distancia (qué tan lejos estás de quien busca o del lugar mencionado) y prominencia (qué tan conocido es tu negocio, con señales como reseñas y enlaces)."],
      },
      {
        h2: "Completa tu Perfil de Empresa",
        list: [
          "Categoría principal precisa (no «Tienda», sino «Tienda de bicicletas»), y categorías secundarias solo si aplican.",
          "Horario real, incluidos los feriados.",
          "Servicios o productos con descripción.",
          "Fotos propias del local, el equipo y el trabajo.",
          "Área de servicio con las comunas que cubres, si atiendes a domicilio.",
        ],
      },
      {
        h2: "Reseñas: pídelas siempre",
        p: ["Las reseñas influyen en la prominencia y, sobre todo, en si la persona te elige. Pide la reseña al cerrar cada venta (un link directo por WhatsApp funciona bien) y responde todas, también las negativas. No compres reseñas: va contra las políticas de Google y pueden eliminar tu ficha."],
      },
      {
        h2: "Tu sitio también cuenta",
        list: [
          "Nombre, dirección y teléfono iguales en el sitio y en la ficha.",
          "Una página por sucursal con dirección, horario, mapa y cómo llegar.",
          "Datos estructurados LocalBusiness con esa misma información.",
          "Títulos que mencionen la comuna o ciudad cuando el servicio es local.",
        ],
      },
      {
        h2: "Mide desde la zona correcta",
        p: ["Tu posición en Maps cambia según desde dónde se busca. Mide cada búsqueda en la comuna o ciudad donde están tus clientes, y compárate con los negocios que aparecen ahí, no con un promedio nacional."],
      },
    ],
    feature: "seguimiento-de-rankings",
  },
  {
    slug: "como-busca-la-gente-en-chile",
    title: "Keywords en Chile: cómo busca la gente aquí (y por qué importa)",
    description: "Las palabras que se usan en Chile cambian lo que tienes que posicionar: zapatillas, polerón, despacho, comuna, palta. Cómo encontrar las keywords correctas para el mercado chileno.",
    h1: "Keywords en Chile: cómo busca la gente aquí",
    date: "2026-12-16",
    minutes: 6,
    intro: "El español de Chile tiene su propio vocabulario y Google lo sabe. Si tu sitio usa palabras de otro país, compite por búsquedas que aquí casi nadie hace. Esta guía muestra cómo detectarlo y corregirlo.",
    sections: [
      {
        h2: "Mismo producto, otra palabra",
        list: [
          "zapatillas (no tenis ni deportivas)",
          "polerón (no sudadera ni buzo)",
          "polera (no camiseta ni remera)",
          "palta (no aguacate)",
          "gasfíter (no fontanero ni plomero)",
          "despacho y retiro en tienda (no envío a domicilio ni recogida)",
          "comuna (no barrio ni municipio)",
          "celular (no móvil)",
        ],
        p: ["No es un detalle: la página que usa la palabra de la búsqueda tiene ventaja para aparecer y para que la persona haga clic."],
      },
      {
        h2: "Cómo comprobar qué palabra usar",
        list: [
          "Busca en google.cl las dos versiones y mira qué palabra usan los resultados del top 10.",
          "Mira las sugerencias del buscador al escribir: reflejan lo que la gente busca.",
          "Revisa en Search Console con qué consultas ya te encuentran.",
          "Usa una herramienta con volumen de búsqueda de Chile (no global ni de otro país) para comparar.",
        ],
      },
      {
        h2: "Búsquedas con intención de compra en Chile",
        p: ["Las búsquedas que terminan en venta suelen incluir señales como «precio», «comprar», «oferta», «despacho gratis», «en cuotas», «Santiago» o el nombre de una comuna. Prioriza esas antes que las búsquedas solo informativas."],
      },
      {
        h2: "Si vendes en varios países",
        p: ["Si tu sitio atiende Chile y otros países, usa páginas o secciones por país con hreflang (es-CL, es-AR, es-MX…) y adapta el vocabulario y los precios en cada una. Una sola página para todos los países rara vez gana en ninguno."],
      },
    ],
    feature: "investigacion-de-keywords",
  },
  {
    slug: "cuanto-cuesta-el-seo",
    title: "¿Cuánto cuesta el SEO en Chile? Qué se paga y cómo elegir",
    description: "Cómo se cobra el SEO en Chile (agencia, freelance, herramienta o hacerlo tú), qué incluye cada opción y qué preguntar antes de contratar para no pagar por humo.",
    h1: "¿Cuánto cuesta el SEO? Qué se paga y cómo elegir",
    date: "2026-12-16",
    minutes: 6,
    intro: "El precio del SEO varía muchísimo porque se venden cosas distintas con el mismo nombre. Antes de comparar montos, compara qué incluye cada opción y cómo vas a medir el resultado.",
    sections: [
      {
        h2: "Las cuatro formas de hacer SEO",
        list: [
          "Hacerlo tú con una herramienta: el costo es la suscripción y tu tiempo. Sirve si puedes dedicar algunas horas al mes y editar tu sitio.",
          "Freelance: una persona especialista, por proyecto o mensualidad. Depende mucho de su experiencia y disponibilidad.",
          "Agencia: un equipo (técnico, contenido, enlaces) con una mensualidad. Útil para sitios grandes o cuando no tienes tiempo.",
          "Mixto: tu equipo ejecuta y un especialista revisa y prioriza. Suele ser lo más eficiente para pymes.",
        ],
      },
      {
        h2: "Qué hace subir el costo",
        list: [
          "Tamaño del sitio: una tienda con miles de productos requiere más trabajo técnico que un sitio de servicios.",
          "Competencia de las búsquedas: no cuesta lo mismo competir por «seguros de auto» que por un servicio en una comuna.",
          "Contenido: escribir páginas y artículos nuevos es lo que más horas consume.",
          "Desarrollo: si cada cambio requiere un programador, el costo real incluye sus horas.",
        ],
      },
      {
        h2: "Qué preguntar antes de contratar",
        list: [
          "¿Qué entregables recibo cada mes? (tareas hechas, páginas creadas, informes)",
          "¿Cómo vamos a medir el resultado? (clics de búsquedas sin marca, conversiones, no solo «posiciones»)",
          "¿Tendré acceso a mi Search Console y Analytics? (siempre deben ser tuyos)",
          "¿Garantizan el primer lugar? Si la respuesta es sí, desconfía: nadie controla los resultados de Google.",
        ],
      },
      {
        h2: "Cuánto cuesta FSV Search",
        p: ["FSV Search cobra un monto mensual fijo por sitio, en pesos chilenos y con Mercado Pago, con 7 días de prueba gratis sin tarjeta. El precio vigente está en la página del producto. Puedes usarlo para hacer el SEO tú mismo o para supervisar el trabajo de una agencia."],
      },
    ],
    feature: "informes-seo",
  },
];
