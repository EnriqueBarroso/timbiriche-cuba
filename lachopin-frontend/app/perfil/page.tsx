import { auth, currentUser } from "@clerk/nextjs/server";
import { getBusinessByOwnerId } from "@/lib/api";
import { getLaChopinWhatsAppUrl } from "@/lib/contact";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Heart, MessageCircle, ShoppingCart } from "lucide-react";

const WHATSAPP_URL = getLaChopinWhatsAppUrl("Hola, quiero información sobre tener mi tienda en LaChopin");

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await currentUser();
  if (!user) return null;

  const business = await getBusinessByOwnerId(user.id, (await (await auth()).getToken()) ?? undefined).catch(() => null);

  // Las tiendas se dan de alta manualmente desde el panel de admin — este
  // usuario ya tiene una, así que lo mandamos directo a su editor real en
  // vez de duplicar el formulario aquí.
  if (business?.slug) {
    redirect(`/vendedor/${business.slug}/editar`);
  }

  const email = user.primaryEmailAddress?.emailAddress;

  return (
    <div className="flex min-h-screen flex-col items-center bg-gray-50 px-4 pb-12 pt-28">
      <div className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-black text-gray-900">
          {user.firstName ? `Hola, ${user.firstName}` : "Tu cuenta"}
        </h1>
        {email && <p className="mt-1 break-words text-sm text-gray-600">{email}</p>}

        <div className="mt-6 grid grid-cols-2 gap-3">
          <Link href="/favoritos" className="flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-gray-200 font-bold text-gray-900 hover:bg-gray-50">
            <Heart className="h-5 w-5 text-red-500" /> Favoritos
          </Link>
          <Link href="/carrito" className="flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-gray-200 font-bold text-gray-900 hover:bg-gray-50">
            <ShoppingCart className="h-5 w-5 text-blue-600" /> Carrito
          </Link>
        </div>

        <div className="mt-8 border-t border-gray-100 pt-6">
          <h2 className="font-bold text-gray-900">¿Tienes un negocio?</h2>
          <p className="mt-1 text-sm text-gray-600">
            Aún no tienes una tienda en LaChopin. Las creamos nosotros: escríbenos y dinos con qué correo te registraste.
          </p>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-green-700 hover:underline"
          >
            <MessageCircle className="h-5 w-5" /> Escribir por WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
