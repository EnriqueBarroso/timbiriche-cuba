import { MessageCircle } from "lucide-react";
import { getLaChopinWhatsAppUrl } from "@/lib/contact";

interface Props {
  /** true si todo lo que se ve en la página es de ejemplo. */
  allDemo: boolean;
  className?: string;
}

// Aviso para los listados donde aparecen tiendas de ejemplo (ver lib/demo.ts).
export default function DemoNotice({ allDemo, className = "" }: Props) {
  return (
    <aside
      aria-label="Aviso sobre las tiendas de ejemplo"
      className={`flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 md:flex-row md:items-center md:justify-between ${className}`}
    >
      <div>
        <p className="font-black text-amber-950">
          {allDemo ? "Lo que ves aquí es de ejemplo" : "Algunas tiendas son de ejemplo"}
        </p>
        <p className="mt-1 text-sm text-amber-900">
          {allDemo
            ? "Son tiendas de muestra para que veas cómo quedaría tu negocio. Sus productos no están a la venta."
            : "Las que llevan la etiqueta «Ejemplo» son de muestra y sus productos no están a la venta."}{" "}
          ¿Quieres una así? Escríbenos y te la preparamos.
        </p>
      </div>
      <a
        href={getLaChopinWhatsAppUrl("Hola, he visto las tiendas de ejemplo y quiero una para mi negocio en LaChopin.")}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-sm font-black text-white transition-all hover:brightness-105 active:scale-[0.98]"
      >
        <MessageCircle size={18} /> Quiero una tienda así
      </a>
    </aside>
  );
}
