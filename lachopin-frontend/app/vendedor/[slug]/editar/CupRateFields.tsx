"use client";

import { useState } from "react";

// Con la opción marcada el cambio es obligatorio: si no, se guardaba como
// desactivado sin avisar.
export default function CupRateFields({ rate }: { rate: number | null }) {
  const [isActive, setIsActive] = useState(!!rate);

  return (
    <div className="space-y-4">
      <label className="flex items-center gap-3 cursor-pointer">
        <input
          type="checkbox"
          name="showCup"
          checked={isActive}
          onChange={(event) => setIsActive(event.target.checked)}
          className="w-5 h-5 rounded accent-red-600"
        />
        <span className="font-bold text-sm text-gray-700">Mostrar mis precios también en CUP</span>
      </label>

      {isActive && (
        <div>
          <label htmlFor="cupExchangeRate" className="block text-sm font-bold text-gray-700 mb-1">
            ¿Cuántos CUP vale 1 USD hoy?
          </label>
          <input
            id="cupExchangeRate"
            name="cupExchangeRate"
            type="number"
            step="0.01"
            min="0.01"
            required
            inputMode="decimal"
            defaultValue={rate || ""}
            placeholder="Escribe el cambio de hoy"
            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-2xl font-bold focus:ring-2 focus:ring-red-500 outline-none"
          />
          <p className="text-sm text-gray-600 mt-2">
            Este cambio lo pones tú y no se actualiza solo. Puedes mirar el del día en{" "}
            <a href="https://eltoque.com" target="_blank" rel="noopener noreferrer" className="font-semibold underline">elTOQUE</a>.
          </p>
        </div>
      )}
    </div>
  );
}
