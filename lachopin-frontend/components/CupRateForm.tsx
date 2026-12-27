"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { updateCupRate } from "@/lib/store-actions";

// Cambio del día a mano en el panel del dueño: la tasa se mueve a menudo.
export default function CupRateForm({ slug, rate }: { slug: string; rate: number | null }) {
  const router = useRouter();
  const [value, setValue] = useState(rate ? String(rate) : "");
  const [isSaving, setIsSaving] = useState(false);

  const save = async (next: number) => {
    setIsSaving(true);
    const result = await updateCupRate(slug, next).catch(() => ({ error: "No se pudo guardar el cambio." }));
    setIsSaving(false);
    if (result.error) {
      toast.error(result.error);
      return;
    }
    if (next === 0) setValue("");
    toast.success(next === 0 ? "Precios en CUP desactivados" : `Cambio guardado: 1 USD = ${next} CUP`);
    router.refresh();
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save(Number(value));
      }}
      className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-gray-200 pt-4 text-sm text-gray-800"
    >
      <label htmlFor="cup-rate" className="font-bold">Cambio de hoy: 1 USD =</label>
      <span className="flex items-center gap-2">
        <input
          id="cup-rate"
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0.01"
          required
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className="h-11 w-24 rounded-lg border border-gray-300 px-3 text-base font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900/20"
        />
        CUP
      </span>
      <button
        type="submit"
        disabled={isSaving || !value}
        className="min-h-[44px] rounded-lg bg-gray-900 px-4 font-bold text-white hover:bg-black disabled:opacity-50"
      >
        {isSaving ? "Guardando…" : rate ? "Guardar" : "Activar precios en CUP"}
      </button>
      {!!rate && (
        <button
          type="button"
          onClick={() => save(0)}
          disabled={isSaving}
          className="min-h-[44px] px-2 font-semibold text-gray-600 underline underline-offset-4 hover:text-gray-900 disabled:opacity-50"
        >
          Desactivar
        </button>
      )}
      <a
        href="https://eltoque.com"
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold text-gray-600 underline underline-offset-4 hover:text-gray-900"
      >
        Consultar elTOQUE
      </a>
    </form>
  );
}
