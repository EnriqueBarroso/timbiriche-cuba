"use client";

import { useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface Props {
  amount: number;
  currency: string;
  /** CUP por 1 USD que ha puesto el negocio. Sin él, el precio no gira. */
  cupExchangeRate?: number | null;
  /** Moneda que se enseña de entrada. */
  shown?: "USD" | "CUP";
  className?: string;
}

// Precio que gira a pesos cubanos al pasar el ratón, tocarlo o activarlo con
// el teclado. El cambio lo pone cada negocio, no LaChopin.
export default function PriceFlip({ amount, currency, cupExchangeRate, shown = "USD", className = "" }: Props) {
  const [hovered, setHovered] = useState(false);
  const [toggled, setToggled] = useState(false);
  const base = formatPrice(amount, currency);

  if (!cupExchangeRate || currency !== "USD") return <span className={className}>{base}</span>;

  const inCup = formatPrice(Math.round(amount * cupExchangeRate), "CUP");
  const showCup = (shown === "CUP") !== (hovered || toggled);
  const face =
    "col-start-1 row-start-1 inline-flex w-fit items-center gap-1.5 whitespace-nowrap transition-[transform,opacity] duration-300 ease-out [backface-visibility:hidden] motion-reduce:transition-none";
  const icon = "shrink-0 opacity-50 group-hover/price:opacity-100";

  return (
    <button
      type="button"
      onClick={() => setToggled((value) => !value)}
      onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      aria-label={`${showCup ? inCup : base}. Ver en ${showCup ? "USD" : "CUP"}`}
      title={`1 USD = ${formatPrice(cupExchangeRate, "CUP")}, según este negocio`}
      className={`group/price inline-flex max-w-full rounded text-left [perspective:600px] focus-visible:outline-2 focus-visible:outline-offset-4 ${className}`}
    >
      <span aria-hidden="true" className="grid">
        <span className={`${face} ${showCup ? "opacity-0 [transform:rotateX(90deg)]" : ""}`}>
          {base}
          <ArrowLeftRight size={14} className={icon} />
        </span>
        <span className={`${face} ${showCup ? "" : "opacity-0 [transform:rotateX(-90deg)]"}`}>
          {inCup}
          <ArrowLeftRight size={14} className={icon} />
        </span>
      </span>
    </button>
  );
}
