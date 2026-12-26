import { MessageCircle, Mail, HelpCircle, FileQuestion } from "lucide-react";
import Link from "next/link";
import { LACHOPIN_CONTACT_EMAIL, LACHOPIN_WHATSAPP_DISPLAY, getLaChopinWhatsAppUrl } from "@/lib/contact";

const WHATSAPP_SUPPORT = getLaChopinWhatsAppUrl();

const faqs = [
  {
    question: "¿Cómo pido a un negocio?",
    answer: (
      <>
        Entra a la tienda del negocio que te interesa y contáctalo directo por WhatsApp
        desde ahí — no necesitas registrarte ni crear una cuenta.
      </>
    ),
  },
  {
    question: "¿Cómo consigo mi propia tienda?",
    answer: (
      <>
        Primero{" "}
        <Link href="/sign-up" className="text-blue-600 font-bold hover:underline">
          crea tu cuenta
        </Link>{" "}
        en LaChopin. Después{" "}
        <a
          href={WHATSAPP_SUPPORT}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 font-bold hover:underline"
        >
          escríbenos por WhatsApp
        </a>{" "}
        y dinos con qué correo te registraste. Con ese correo creamos tu tienda, y tú la gestionas desde tu panel.
      </>
    ),
  },
  {
    question: "¿Cómo se paga?",
    answer: (
      <>
        El pago y la entrega se coordinan directamente entre el comprador y el negocio. LaChopin no cobra los pedidos ni hace envíos.
      </>
    ),
  },
  {
    question: "¿Cuánto cuesta tener una tienda?",
    answer: (
      <>
        El precio se acuerda con cada negocio, según lo que necesite.{" "}
        <a
          href={WHATSAPP_SUPPORT}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 font-bold hover:underline"
        >
          Escríbenos
        </a>{" "}
        y lo hablamos.
      </>
    ),
  },
  {
    question: "Tengo un problema con mi pedido",
    answer: (
      <>
        Contacta directamente al negocio por WhatsApp para resolverlo. Si necesitas ayuda
        adicional,{" "}
        <a
          href={WHATSAPP_SUPPORT}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 font-bold hover:underline"
        >
          contáctanos
        </a>
        .
      </>
    ),
  },
  {
    question: "¿Cómo edito mi catálogo?",
    answer: (
      <>
        Sigue la{" "}
        <Link href="/como-funciona#guia" className="text-blue-600 font-bold hover:underline">
          guía para dueños de negocio
        </Link>{" "}
        con los pasos para agregar productos, editarlos y mantener tu tienda al día.
      </>
    ),
  },
];

const contactMethods = [
  {
    icon: <MessageCircle className="w-6 h-6" />,
    title: "WhatsApp",
    description: LACHOPIN_WHATSAPP_DISPLAY,
    action: "Chatear ahora",
    href: WHATSAPP_SUPPORT,
    color: "green",
  },
  {
    icon: <Mail className="w-6 h-6" />,
    title: "Email",
    description: LACHOPIN_CONTACT_EMAIL,
    action: "Enviar email",
    href: `mailto:${LACHOPIN_CONTACT_EMAIL}`,
    color: "blue",
  },
];

export default function AyudaPage() {
  return (
    <div className="min-h-screen bg-gray-50 pb-20">

      {/* Hero */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-800 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-full mb-4">
            <HelpCircle className="w-8 h-8" />
          </div>
          <h1 className="text-4xl font-bold mb-4">¿Cómo podemos ayudarte?</h1>
          <p className="text-blue-100 text-lg max-w-2xl mx-auto">
            Encuentra respuestas rápidas a tus dudas o contáctanos directamente
          </p>
        </div>
      </div>

      {/* FAQs */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Preguntas Frecuentes</h2>
          <p className="text-gray-600">Las dudas más comunes</p>
        </div>

        <div className="space-y-4 mb-16">
          {faqs.map((faq, index) => (
            <details key={index} className="bg-white rounded-xl p-6 border border-gray-100 group">
              <summary className="font-bold text-gray-900 cursor-pointer list-none flex items-center justify-between">
                <span className="flex items-center gap-3">
                  <FileQuestion className="w-5 h-5 text-blue-600 flex-shrink-0" />
                  {faq.question}
                </span>
                <svg
                  className="w-5 h-5 text-gray-400 transition-transform group-open:rotate-180"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </summary>
              <p className="mt-4 text-gray-600 leading-relaxed pl-8">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>

        {/* Métodos de Contacto */}
        <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-8 border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-900 mb-2 text-center">¿Aún necesitas ayuda?</h2>
          <p className="text-gray-600 text-center mb-8">Escríbenos y te ayudamos</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
            {contactMethods.map((method, i) => (
              <a
                key={i}
                href={method.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`bg-white rounded-xl p-6 border-2 border-${method.color}-100 hover:border-${method.color}-300 hover:shadow-lg transition-all group`}
              >
                <div className={`inline-flex items-center justify-center w-12 h-12 bg-${method.color}-50 rounded-full mb-4 text-${method.color}-600`}>
                  {method.icon}
                </div>
                <h3 className="font-bold text-gray-900 mb-1">{method.title}</h3>
                <p className="text-sm text-gray-600 mb-4">{method.description}</p>
                <span className={`text-${method.color}-600 font-bold text-sm group-hover:underline`}>
                  {method.action} →
                </span>
              </a>
            ))}
          </div>
        </div>

        {/* Link a Términos */}
        <div className="mt-8 text-center">
          <p className="text-gray-600 text-sm">
            ¿Buscas información legal?{" "}
            <Link href="/terminos" className="text-blue-600 font-bold hover:underline">
              Lee nuestros Términos y Condiciones
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
