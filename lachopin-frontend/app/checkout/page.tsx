import CheckoutForm from "@/components/CheckoutForm";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export default function CheckoutPage() {
  return (
    <main className="min-h-screen bg-gray-50 pb-16">
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-16 max-w-4xl items-center gap-4 px-4">
          <Link href="/carrito" aria-label="Volver al carrito" className="rounded-full p-2 transition-colors hover:bg-gray-100">
            <ChevronLeft className="h-6 w-6 text-gray-600" />
          </Link>
          <h1 className="text-lg font-bold text-gray-900">Preparar pedidos</h1>
        </div>
      </header>
      <div className="mx-auto max-w-3xl px-4 py-8">
        <CheckoutForm />
      </div>
    </main>
  );
}
