"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { deleteBusinessAdmin } from "@/lib/actions";

interface Props {
  businessId: string;
  storeName: string;
}

// Hay que escribir el nombre: borra también todos sus productos.
export default function DeleteBusinessButton({ businessId, storeName }: Props) {
  const router = useRouter();
  const [typedName, setTypedName] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const matches = typedName.trim() === storeName.trim();

  const handleDelete = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!matches) return;

    setIsDeleting(true);
    try {
      const { error } = await deleteBusinessAdmin(businessId);
      if (error) {
        toast.error(error);
      } else {
        toast.success(`Tienda «${storeName}» eliminada`);
        router.refresh();
      }
    } catch {
      toast.error("No se pudo eliminar la tienda. Inténtalo de nuevo.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <details className="mt-2">
      <summary className="text-xs text-red-600 cursor-pointer font-medium select-none">Eliminar tienda</summary>
      <form onSubmit={handleDelete} className="mt-2 rounded-lg border border-red-200 bg-red-50 p-3">
        <label className="block text-xs text-red-900">
          Se borrarán la tienda y todos sus productos, y no se puede deshacer. La cuenta de su dueño no se borra.
          Para confirmar, escribe <strong>{storeName}</strong>:
          <input
            type="text"
            value={typedName}
            onChange={(event) => setTypedName(event.target.value)}
            autoComplete="off"
            className="mt-2 w-full border border-red-300 bg-white rounded-lg px-3 py-1.5 text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-red-500"
          />
        </label>
        <button
          type="submit"
          disabled={!matches || isDeleting}
          className="mt-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isDeleting ? "Eliminando…" : "Eliminar definitivamente"}
        </button>
      </form>
    </details>
  );
}
