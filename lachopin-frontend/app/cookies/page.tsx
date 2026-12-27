import Link from "next/link";
import { Cookie } from "lucide-react";
import type { Metadata } from "next";
import AnalyticsPreference from "@/components/AnalyticsPreference";

export const metadata: Metadata = {
  title: "Política de Cookies",
  description:
    "Qué cookies usa LaChopin, para qué sirven y cómo cambiar tu elección.",
};

export default function CookiesPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="flex items-center gap-3 mb-6">
        <Cookie className="w-8 h-8 text-blue-600" />
        <h1 className="text-3xl font-bold text-gray-900">Política de Cookies</h1>
      </div>
      
      <div className="prose prose-blue max-w-none text-gray-600">
        <p className="lead text-lg mb-6">
          Aquí te contamos qué guarda <strong>LaChopin</strong> en tu navegador, para qué sirve y cómo cambiar tu elección.
        </p>

        <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">¿Qué son las cookies?</h2>
        <p className="mb-4">
          Una cookie es un pequeño archivo de texto que una web guarda en tu navegador para recordar algo, por ejemplo que ya iniciaste sesión. También usamos el almacenamiento del navegador, que sirve para lo mismo.
        </p>

        <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">Necesarias</h2>
        <p className="mb-4">Hacen que la web funcione. Se usan siempre, sin pedirte permiso.</p>
        <ul className="list-disc pl-5 space-y-2 mb-6">
          <li><strong>Sesión:</strong> cookies de Clerk, el servicio con el que creas tu cuenta y entras. Sus nombres suelen empezar por <code>__session</code>, <code>__client</code> o <code>__clerk</code>.</li>
          <li><strong>Carrito y pedido de comida:</strong> los productos que vas eligiendo. Se guardan en tu navegador (<code>timbiriche-cart</code> y <code>lachopin-eats-cart</code>).</li>
          <li><strong>Favoritos:</strong> los productos que marcas. Se guardan en tu navegador (<code>timbiriche-favorites</code>).</li>
          <li><strong>Avisos:</strong> tu elección sobre las cookies (<code>lachopin-analytics-consent</code>) y, hasta que cierras la pestaña, si cerraste el botón «Únete a LaChopin» (<code>join-lachopin-cta-dismissed</code>).</li>
          <li><strong>Edad:</strong> si confirmas que eres mayor de 18 años en la página de verificación, lo recordamos durante un año (<code>age_ok</code>).</li>
        </ul>

        <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">Analíticas (opcionales)</h2>
        <p className="mb-4">
          Son de Google Analytics (<code>_ga</code> y otras que empiezan por <code>_ga_</code>). Nos ayudan a saber cuántas visitas hay, qué páginas se ven y desde qué zona aproximada. Para eso, Google recibe datos de tu visita y de tu dispositivo.
        </p>
        <p className="mb-4">
          Solo se activan si las aceptas. Si las rechazas o no eliges nada, Google Analytics no se carga. No las usamos para mostrarte anuncios.
        </p>

        <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">Cambia tu elección</h2>
        <p className="mb-4">
          Puedes cambiar de opinión cuando quieras. Si rechazas las analíticas después de haberlas aceptado, dejamos de medir y borramos sus cookies de este navegador.
        </p>
        <AnalyticsPreference />

        <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">Bórralas desde tu navegador</h2>
        <p className="mb-4">
          También puedes bloquear o borrar todo esto en los ajustes de tu navegador. Si borras lo necesario, se cerrará tu sesión y se vaciarán tu carrito y tus favoritos.
        </p>

        <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 mt-8">
          <p className="text-sm text-gray-500 mb-4">
            Si tienes dudas sobre nuestra política de cookies, puedes contactarnos en cualquier momento.
          </p>
          <Link href="/contacto" className="text-blue-600 font-bold hover:underline">
            Ir a Contacto &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}