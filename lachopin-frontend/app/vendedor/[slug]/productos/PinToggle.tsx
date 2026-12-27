"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { setProductPinned } from "@/lib/store-actions";

export default function PinToggle({ productId, title, initialIsPinned }: { productId: string; title: string; initialIsPinned: boolean }) {
  const [isPinned, setIsPinned] = useState(initialIsPinned);

  const handleToggle = async () => {
    const next = !isPinned;
    setIsPinned(next);
    const result = await setProductPinned(productId, next).catch(() => ({ error: "No se pudo cambiar el destacado." }));
    if (result.error) {
      setIsPinned(!next);
      toast.error(result.error);
      return;
    }
    toast.success(next ? "Destacado: sale primero en tu tienda" : "Ya no está destacado");
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={isPinned}
      aria-label={`Destacar ${title} en tu tienda`}
      title={isPinned ? "Destacado — clic para quitarlo" : "Destacar en tu tienda"}
      className={`flex h-9 w-9 shrink-0 items-center justify-center self-center rounded-full border transition-colors ${
        isPinned ? "border-amber-300 bg-amber-50 text-amber-600" : "border-black/10 text-gray-500 hover:bg-gray-50"
      }`}
    >
      <Star size={16} fill={isPinned ? "currentColor" : "none"} />
    </button>
  );
}
