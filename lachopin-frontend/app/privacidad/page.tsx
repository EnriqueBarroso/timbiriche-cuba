import { Eye, Shield, Database, Cookie, UserCheck, Trash2, Mail, AlertCircle } from "lucide-react";
import Link from "next/link";
import { LACHOPIN_CONTACT_EMAIL, getLaChopinWhatsAppUrl } from "@/lib/contact";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Política de Privacidad",
  description:
    "Cómo LaChopin recopila, usa y protege tus datos personales.",
};

export default function PrivacidadPage() {
  return (
    <div className="min-h-screen bg-gray-50 pb-20">

      {/* Hero */}
      <div className="bg-gradient-to-br from-gray-900 to-gray-700 text-white py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 rounded-full mb-4">
            <Eye className="w-8 h-8" />
          </div>
          <h1 className="text-4xl font-bold mb-3">Política de Privacidad</h1>
          <p className="text-gray-300">
            Última actualización: 26 de diciembre de 2026
          </p>
        </div>
      </div>

      {/* Contenido */}
      <div className="max-w-4xl mx-auto px-4 py-12">

        {/* Intro */}
        <div className="bg-blue-50 rounded-xl p-6 mb-8 border border-blue-100">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-bold text-blue-900 mb-2">Tu privacidad importa</h3>
              <p className="text-blue-800 text-sm leading-relaxed">
                En LaChopin nos tomamos en serio la protección de tus datos personales.
                Esta política explica qué información recopilamos, cómo la usamos y cuáles son tus derechos.
              </p>
            </div>
          </div>
        </div>

        <div className="prose prose-gray max-w-none">

          {/* Sección 1 */}
          <section className="bg-white rounded-xl p-8 mb-6 border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <Database className="w-6 h-6 text-gray-700" />
              <h2 className="text-2xl font-bold text-gray-900 m-0">1. Datos que Recopilamos</h2>
            </div>
            <div className="space-y-4 text-gray-700">
              <p>Cuando usas LaChopin, podemos recopilar la siguiente información:</p>

              <div className="bg-gray-50 rounded-lg p-5 border border-gray-200">
                <p className="font-bold text-gray-900 mb-3">Datos de cuenta (al registrarte):</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Nombre y apellido</li>
                  <li>Dirección de correo electrónico</li>
                  <li>Foto de perfil (si la proporcionas)</li>
                </ul>
              </div>

              <div className="bg-gray-50 rounded-lg p-5 border border-gray-200">
                <p className="font-bold text-gray-900 mb-3">Datos de vendedor (al publicar productos):</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Nombre de tienda</li>
                  <li>Número de teléfono / WhatsApp</li>
                  <li>Logo y foto de portada</li>
                  <li>Dirección, horario y datos de Zelle, si los pones</li>
                </ul>
              </div>

              <div className="bg-gray-50 rounded-lg p-5 border border-gray-200">
                <p className="font-bold text-gray-900 mb-3">Datos generados por tu uso:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Productos publicados (título, descripción, imágenes, precio)</li>
                  <li>Tiendas que sigues</li>
                  <li>Número de visitas de cada producto, sin guardar quién lo vio</li>
                  <li>Lo que nos escribes en el formulario de contacto</li>
                  <li>Datos de uso de la web a través de Google Analytics, solo si lo aceptas</li>
                </ul>
                <p className="mt-3 text-sm">
                  Tu carrito y tus favoritos se guardan en tu navegador, no en nuestra base de datos.
                </p>
              </div>
            </div>
          </section>

          {/* Sección 2 */}
          <section className="bg-white rounded-xl p-8 mb-6 border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <Shield className="w-6 h-6 text-gray-700" />
              <h2 className="text-2xl font-bold text-gray-900 m-0">2. Cómo Usamos tus Datos</h2>
            </div>
            <div className="space-y-4 text-gray-700">
              <p>Utilizamos la información recopilada exclusivamente para:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Crear y mantener tu cuenta de usuario</li>
                <li>Mostrar tu perfil de vendedor a compradores interesados</li>
                <li>Facilitar la comunicación entre compradores y vendedores vía WhatsApp</li>
                <li>Mostrar y gestionar tus productos publicados</li>
                <li>Mejorar el funcionamiento y la experiencia de la plataforma</li>
                <li>Prevenir fraudes y contenido inapropiado</li>
              </ul>
              <p className="pt-3">
                <strong>No usamos tus datos para publicidad dirigida, ni los vendemos a terceros.</strong>
              </p>
            </div>
          </section>

          {/* Sección 3 */}
          <section className="bg-white rounded-xl p-8 mb-6 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">3. Servicios de Terceros</h2>
            <div className="space-y-4 text-gray-700">
              <p>
                Para ofrecerte el mejor servicio, utilizamos proveedores externos que pueden
                procesar parte de tus datos. Cada uno tiene su propia política de privacidad:
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <p className="font-bold text-gray-900">Clerk</p>
                  <p className="text-sm text-gray-600">Autenticación y gestión de cuentas de usuario</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <p className="font-bold text-gray-900">Supabase</p>
                  <p className="text-sm text-gray-600">Base de datos (cuentas, tiendas, productos y tiendas que sigues)</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <p className="font-bold text-gray-900">Cloudinary</p>
                  <p className="text-sm text-gray-600">Almacenamiento y optimización de imágenes</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <p className="font-bold text-gray-900">Vercel</p>
                  <p className="text-sm text-gray-600">Alojamiento de la web</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <p className="font-bold text-gray-900">Railway</p>
                  <p className="text-sm text-gray-600">Alojamiento del servidor que gestiona tiendas y productos</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <p className="font-bold text-gray-900">Resend</p>
                  <p className="text-sm text-gray-600">Envío de los mensajes del formulario de contacto</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <p className="font-bold text-gray-900">Upstash</p>
                  <p className="text-sm text-gray-600">Límite de solicitudes para evitar abusos (usa tu dirección IP)</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <p className="font-bold text-gray-900">UI Avatars y Unsplash</p>
                  <p className="text-sm text-gray-600">Algunas imágenes de la web, como los logos de tiendas que no tienen uno</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <p className="font-bold text-gray-900">Google Analytics</p>
                  <p className="text-sm text-gray-600">Estadísticas de uso de la web, solo si aceptas las cookies analíticas</p>
                </div>
              </div>

              <p className="text-sm text-gray-500 pt-2">
                Estos servicios están alojados en servidores fuera de Cuba. Al usar LaChopin,
                aceptas que tus datos puedan ser procesados en estos servidores internacionales.
              </p>
            </div>
          </section>

          {/* Sección 4 */}
          <section className="bg-white rounded-xl p-8 mb-6 border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <Cookie className="w-6 h-6 text-gray-700" />
              <h2 className="text-2xl font-bold text-gray-900 m-0">4. Cookies</h2>
            </div>
            <div className="space-y-4 text-gray-700">
              <p>LaChopin usa cookies y el almacenamiento de tu navegador para:</p>

              <div className="bg-gray-50 rounded-lg p-5 border border-gray-200">
                <p className="font-bold text-gray-900 mb-3">Necesarias:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li><strong>Sesión de usuario</strong> — Mantener tu sesión activa mientras navegas (gestionada por Clerk)</li>
                  <li><strong>Carrito y favoritos</strong> — Recordar los productos que eliges</li>
                  <li><strong>Avisos</strong> — Recordar lo que elegiste sobre las cookies y los avisos que cerraste</li>
                </ul>
              </div>

              <div className="bg-gray-50 rounded-lg p-5 border border-gray-200">
                <p className="font-bold text-gray-900 mb-3">Analíticas (opcionales):</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li><strong>Google Analytics</strong> — Saber cómo se usa la web. Solo se carga si lo aceptas</li>
                </ul>
              </div>

              <p className="text-sm text-gray-500">
                No usamos cookies para mostrarte anuncios. Puedes ver el detalle y cambiar tu elección en la{" "}
                <Link href="/cookies" className="text-blue-600 font-bold hover:underline">
                  Política de Cookies
                </Link>.
              </p>
            </div>
          </section>

          {/* Sección 5 */}
          <section className="bg-white rounded-xl p-8 mb-6 border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <UserCheck className="w-6 h-6 text-gray-700" />
              <h2 className="text-2xl font-bold text-gray-900 m-0">5. Tus Derechos</h2>
            </div>
            <div className="space-y-4 text-gray-700">
              <p>Como usuario de LaChopin, tienes derecho a:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li><strong>Acceso:</strong> Solicitar una copia de los datos que tenemos sobre ti</li>
                <li><strong>Rectificación:</strong> Corregir datos incorrectos desde tu perfil o contactándonos</li>
                <li><strong>Eliminación:</strong> Solicitar que eliminemos tu cuenta y datos asociados</li>
                <li><strong>Portabilidad:</strong> Recibir tus datos en un formato legible</li>
              </ul>
              <p className="pt-3">
                Para ejercer cualquiera de estos derechos, escríbenos a la dirección
                de contacto indicada al final de esta página.
              </p>
            </div>
          </section>

          {/* Sección 6 */}
          <section className="bg-white rounded-xl p-8 mb-6 border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <Trash2 className="w-6 h-6 text-gray-700" />
              <h2 className="text-2xl font-bold text-gray-900 m-0">6. Retención de Datos</h2>
            </div>
            <div className="space-y-4 text-gray-700">
              <p>
                Conservamos los datos de tu cuenta y de tu tienda mientras estén activas. El borrado no
                es automático: escríbenos a la dirección de contacto del final de esta página para pedir
                que eliminemos:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Tu tienda y sus productos</li>
                <li>Tu cuenta y tus datos personales</li>
                <li>Las imágenes que subiste</li>
              </ul>
            </div>
          </section>

          {/* Sección 7 */}
          <section className="bg-white rounded-xl p-8 mb-6 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Seguridad</h2>
            <div className="space-y-3 text-gray-700">
              <p>Tomamos medidas razonables para proteger tus datos, incluyendo:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Conexiones cifradas (HTTPS) en toda la plataforma</li>
                <li>Autenticación segura a través de Clerk</li>
                <li>Base de datos protegida con acceso restringido</li>
              </ul>
              <p className="pt-3 text-sm text-gray-500">
                Ningún sistema es 100% seguro. Si detectas alguna vulnerabilidad,
                te agradecemos que nos lo comuniques de forma responsable.
              </p>
            </div>
          </section>

          {/* Sección 8 */}
          <section className="bg-white rounded-xl p-8 mb-6 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">8. Menores de Edad</h2>
            <div className="space-y-3 text-gray-700">
              <p>
                LaChopin no está dirigido a menores de 16 años. No recopilamos
                intencionalmente datos de menores. Si descubrimos que un menor ha
                creado una cuenta, la eliminaremos junto con sus datos.
              </p>
            </div>
          </section>

          {/* Sección 9 */}
          <section className="bg-white rounded-xl p-8 mb-6 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">9. Cambios en esta Política</h2>
            <div className="space-y-3 text-gray-700">
              <p>
                Podemos actualizar esta política de privacidad ocasionalmente. Publicaremos
                cualquier cambio en esta página con la fecha de actualización correspondiente.
                Te recomendamos revisarla periódicamente.
              </p>
            </div>
          </section>

          {/* Sección 10 - Contacto */}
          <section className="bg-white rounded-xl p-8 mb-6 border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <Mail className="w-6 h-6 text-gray-700" />
              <h2 className="text-2xl font-bold text-gray-900 m-0">10. Contacto</h2>
            </div>
            <div className="space-y-3 text-gray-700">
              <p>
                Si tienes preguntas sobre esta política o quieres ejercer tus derechos
                sobre tus datos, contáctanos:
              </p>
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <p className="font-bold mb-2">Email:</p>
                <a href={`mailto:${LACHOPIN_CONTACT_EMAIL}`} className="text-blue-600 hover:underline">
                  {LACHOPIN_CONTACT_EMAIL}
                </a>
                <p className="font-bold mt-4 mb-2">WhatsApp:</p>
                <a href={getLaChopinWhatsAppUrl()} className="text-blue-600 hover:underline">
                  +34 666 95 31 74
                </a>
              </div>
            </div>
          </section>
        </div>

        {/* Footer de la página */}
        <div className="mt-12 pt-8 border-t border-gray-200 text-center">
          <p className="text-gray-600 text-sm mb-4">
            Esta política complementa nuestros{" "}
            <Link href="/terminos" className="text-blue-600 font-bold hover:underline">
              Términos y Condiciones
            </Link>.
          </p>
          <Link
            href="/ayuda"
            className="inline-flex items-center gap-2 text-blue-600 font-bold hover:underline"
          >
            ¿Tienes dudas? Visita nuestra página de ayuda →
          </Link>
        </div>
      </div>
    </div>
  );
}
