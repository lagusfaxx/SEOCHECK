import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL } from "@/components/site/Footer";
import { LegalPage } from "@/components/site/Legal";

export const metadata: Metadata = {
  title: "Política de privacidad",
  description: "Cómo FSV trata los datos personales en FSV Search, incluida la integración con Instagram.",
};

const UPDATED = "16 de diciembre de 2026";

const SECTIONS: { title: string; body: React.ReactNode }[] = [
  {
    title: "Quiénes somos",
    body: (
      <p>
        FSV Search es una plataforma de SEO y contenido operada por FSV (razón social Full Stack Ventures SpA), Santiago de Chile (&quot;nosotros&quot;). Esta política explica qué datos tratamos, para qué y cómo puedes
        ejercer tus derechos. Contacto: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    ),
  },
  {
    title: "Datos que tratamos",
    body: (
      <ul>
        <li><b>Cuenta:</b> nombre, correo y contraseña (guardada como hash) de quienes usan la plataforma. Si entras con Google, recibimos tu nombre, correo y un identificador de tu cuenta de Google; nunca tu contraseña.</li>
        <li><b>Proyectos:</b> dominios, keywords, auditorías, rankings y contenidos que cargas o generas.</li>
        <li><b>Google Search Console</b> (si lo conectas): métricas de búsqueda de tus propiedades (consultas, páginas, clics, impresiones, CTR y posición) y el estado de indexación de URLs, con acceso de solo lectura que autorizas por OAuth.</li>
        <li><b>Google Analytics</b> (si lo conectas): la lista de propiedades a las que tu cuenta tiene acceso y, de la propiedad que eliges, datos agregados del tráfico orgánico por página de entrada y día (sesiones, eventos clave e ingresos). Acceso de solo lectura; no leemos datos de visitantes individuales.</li>
        <li>
          <b>Instagram</b> (si conectas una cuenta profesional mediante Instagram Login): ID y nombre de usuario de la cuenta, el token de acceso (cifrado), la lista de tus publicaciones (texto,
          tipo, enlace y fecha) y sus estadísticas (alcance, me gusta, comentarios, guardados, compartidos e interacciones). No leemos mensajes directos ni datos de otras personas.
        </li>
        <li><b>Contenido para redes:</b> textos, prompts e imágenes que generas o subes para tus publicaciones.</li>
        <li><b>Pagos:</b> los procesa Mercado Pago; no recibimos ni almacenamos datos de tarjetas. Guardamos el registro de cada cobro de tu suscripción (monto, comisión, estado, medio de pago y correo del pagador) para la contabilidad y el soporte.</li>
        <li><b>Estadísticas de uso del sitio y la app:</b> páginas visitadas, sitio de referencia, parámetros de campaña (utm), país aproximado, tipo de dispositivo y navegador, asociados a un identificador aleatorio que genera tu navegador (no es una cookie de terceros y no guardamos tu dirección IP). Con «No rastrear» o «Global Privacy Control» activo, el identificador dura solo la pestaña. Se borran a los 13 meses.</li>
      </ul>
    ),
  },
  {
    title: "Para qué los usamos",
    body: (
      <ul>
        <li>Prestar el servicio: análisis SEO, reportes y recomendaciones para tus proyectos.</li>
        <li>Con los datos de Search Console y Google Analytics: mostrarte resultados, oportunidades, avisos y reportes de tu propio sitio dentro de FSV Search.</li>
        <li>Publicar en tu cuenta de Instagram las publicaciones que tú creas, inmediatamente o en la fecha que programes. Nunca publicamos sin una acción tuya.</li>
        <li>Mostrarte el rendimiento de tus publicaciones y sugerirte textos, hashtags y horarios a partir de lo que mejor funcionó en tu propia cuenta.</li>
        <li>Con las estadísticas de uso: saber qué páginas y canales funcionan y mejorar el producto. Solo las ve el equipo de FSV, de forma agregada.</li>
        <li>Seguridad, soporte y cumplimiento legal.</li>
      </ul>
    ),
  },
  {
    title: "Datos de Google (uso limitado)",
    body: (
      <>
        <p>
          El uso que FSV Search hace de la información recibida de las API de Google, y su transferencia a cualquier otra app, se ajusta a la{" "}
          <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noopener noreferrer">Política de datos de usuario de los servicios de API de Google</a>, incluidos
          los requisitos de Uso limitado.
        </p>
        <ul>
          <li>Solo usamos los datos de Google para mostrarte y analizar el rendimiento de tus propios proyectos.</li>
          <li>No los vendemos, no los usamos para publicidad y no los usamos para entrenar modelos de inteligencia artificial.</li>
          <li>No los transferimos a terceros, salvo lo necesario para prestar las funciones que usas, por seguridad o por obligación legal.</li>
          <li>Ninguna persona lee esos datos, salvo con tu permiso para soporte, por seguridad o por obligación legal.</li>
          <li>Puedes quitar el acceso cuando quieras desde FSV Search (Desconectar) o en tu cuenta de Google (Seguridad → Apps de terceros). Al desconectar, borramos el token.</li>
        </ul>
      </>
    ),
  },
  {
    title: "Con quién los compartimos",
    body: (
      <>
        <p>No vendemos ni arrendamos datos personales. Solo los compartimos con proveedores que necesitamos para operar, bajo sus propias políticas:</p>
        <ul>
          <li>Proveedores de inteligencia artificial (OpenAI o Anthropic) para generar textos e imágenes: reciben el contexto, las keywords, la foto de referencia que subas y, para sugerir textos, los textos de tus publicaciones con mejor rendimiento.</li>
          <li>Meta (Instagram) para publicar y leer estadísticas de tu cuenta.</li>
          <li>Infraestructura y servicios de correo (Resend) y pagos (Mercado Pago).</li>
        </ul>
      </>
    ),
  },
  {
    title: "Cuánto tiempo los guardamos",
    body: (
      <p>
        Los datos de Instagram se guardan mientras la cuenta esté conectada. Al desconectarla en FSV Search, al quitar la app desde la configuración de Instagram o al pedir su eliminación, borramos el
        token y las estadísticas de inmediato. Los datos de tu cuenta y proyectos se conservan mientras uses el servicio y se eliminan cuando lo solicitas, salvo lo que la ley obligue a conservar.
      </p>
    ),
  },
  {
    title: "Seguridad",
    body: <p>Los tokens de acceso de Google e Instagram se guardan cifrados (AES-256-GCM). El acceso a cada proyecto está restringido a los usuarios de su espacio de trabajo.</p>,
  },
  {
    title: "Tus derechos y eliminación de datos",
    body: (
      <p>
        Puedes pedir acceso, rectificación, eliminación u oposición al tratamiento de tus datos escribiendo a <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Para borrar los datos obtenidos de
        Instagram sigue las <Link href="/privacidad/eliminacion">instrucciones de eliminación de datos</Link>.
      </p>
    ),
  },
  {
    title: "Cambios",
    body: <p>Si cambiamos esta política publicaremos la nueva versión en esta página con su fecha de actualización.</p>,
  },
];

export default function PrivacidadPage() {
  return <LegalPage title="Política de privacidad" updated={UPDATED} sections={SECTIONS} />;
}
