"use client";

import { useState } from "react";
import { Check, Palette } from "lucide-react";
import { HEADER_STYLES, STORE_COLORS, getHeaderStyle, getStoreColor, type HeaderStyle } from "@/lib/store-theme";

interface Props {
  storeName: string;
  coverImage: string | null;
  themeColor?: string | null;
  headerStyle?: string | null;
}

// Color y cabecera de la página de la tienda, con una muestra que cambia al elegir.
export default function StoreDesignFields({ storeName, coverImage, themeColor, headerStyle }: Props) {
  const [color, setColor] = useState(STORE_COLORS.find((c) => c.id === themeColor)?.id ?? STORE_COLORS[0].id);
  const [style, setStyle] = useState<HeaderStyle>(getHeaderStyle(headerStyle));
  const hex = getStoreColor(color);
  const cover = coverImage && /^https?:\/\//.test(coverImage) ? coverImage : null;

  return (
    <section className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-5">
      <div className="flex items-center gap-2 text-red-600">
        <Palette size={18} />
        <h2 className="font-black uppercase text-xs tracking-widest">Diseño de tu tienda</h2>
      </div>

      <div
        aria-hidden="true"
        className={`relative grid h-36 overflow-hidden rounded-xl text-white transition-colors duration-300 ${
          style === "split" ? "grid-cols-[3fr_2fr]" : ""
        }`}
        style={{ backgroundColor: hex }}
      >
        {style === "photo" && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {cover && <img src={cover} alt="" className="absolute inset-0 h-full w-full object-cover" />}
            {cover && <div className="absolute inset-0 bg-black/55" />}
          </>
        )}
        <div className="relative flex flex-col justify-center gap-3 p-4">
          <p className="line-clamp-2 text-xl font-black leading-none tracking-tight">{storeName}</p>
          <span
            className="w-fit rounded-md px-3 py-1.5 text-xs font-bold transition-colors duration-300"
            style={style === "photo" ? { backgroundColor: hex } : { backgroundColor: "#fff", color: "#111827" }}
          >
            Tu botón
          </span>
        </div>
        {style === "split" &&
          (cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover} alt="" className="h-36 w-full object-cover" />
          ) : (
            <span className="flex items-center justify-center bg-gray-200 px-2 text-center text-xs font-semibold text-gray-600">
              Tu portada
            </span>
          ))}
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-bold text-gray-800">Color</legend>
        <div className="flex flex-wrap gap-2">
          {STORE_COLORS.map((option) => (
            <label key={option.id} title={option.label} className="relative cursor-pointer">
              <input
                type="radio"
                name="themeColor"
                value={option.id}
                checked={color === option.id}
                onChange={() => setColor(option.id)}
                className="peer sr-only"
              />
              <span
                className="flex h-11 w-11 items-center justify-center rounded-lg text-white ring-gray-900 ring-offset-2 peer-checked:ring-2 peer-focus-visible:ring-2"
                style={{ backgroundColor: option.hex }}
              >
                {color === option.id && <Check size={20} />}
              </span>
              <span className="sr-only">{option.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-bold text-gray-800">Cabecera</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {HEADER_STYLES.map((option) => (
            <label key={option.id} className="cursor-pointer">
              <input
                type="radio"
                name="headerStyle"
                value={option.id}
                checked={style === option.id}
                onChange={() => setStyle(option.id)}
                className="peer sr-only"
              />
              <span className="block h-full rounded-xl border border-gray-300 p-3 peer-checked:border-gray-900 peer-checked:ring-1 peer-checked:ring-gray-900 peer-focus-visible:ring-2">
                <span className="block text-sm font-bold text-gray-900">{option.label}</span>
                <span className="mt-0.5 block text-xs text-gray-600">{option.hint}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="text-xs text-gray-600">
        Para que un producto salga primero, márcalo con la estrella en «Mis productos».
      </p>
    </section>
  );
}
