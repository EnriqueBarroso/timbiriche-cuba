import Link from "next/link";
import { Pencil } from "lucide-react";

// Sustituye a los botones de compra cuando el producto es del propio usuario.
export default function EditOwnProductLink({ slug, productId }: { slug: string | null; productId: string }) {
  if (!slug) return null;
  return (
    <Link
      href={`/vendedor/${slug}/productos/${productId}/editar`}
      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm font-semibold text-gray-800 transition-colors hover:bg-gray-100 active:scale-[0.98]"
    >
      <Pencil className="h-4 w-4" /> Editar producto
    </Link>
  );
}
