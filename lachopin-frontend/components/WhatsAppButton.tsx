import { MessageCircle } from "lucide-react";
import { getSellerWhatsAppUrl } from "@/lib/contact";

interface Props {
  phoneNumber: string | null;
  productTitle: string;
}

export default function WhatsAppButton({ phoneNumber, productTitle }: Props) {
  const message = `Hola, vi *${productTitle}* en LaChopin. ¿Podrías confirmarme si sigue disponible?`;
  const whatsappUrl = getSellerWhatsAppUrl(phoneNumber, message);

  if (!whatsappUrl) {
    return (
      <button disabled className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-gray-200 py-3 font-bold text-gray-400">
        <MessageCircle className="h-5 w-5" />
        WhatsApp no disponible
      </button>
    );
  }

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 py-3 font-bold text-white shadow-sm transition-colors hover:bg-green-700 hover:shadow-md"
    >
      <MessageCircle className="h-6 w-6" />
      Consultar por WhatsApp
    </a>
  );
}
