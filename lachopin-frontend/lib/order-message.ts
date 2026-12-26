import { formatPrice } from "@/lib/utils";

export interface OrderMessageLine {
  title: string;
  quantity: number;
  price: number;
  currency: string;
}

/** Suma por moneda: nunca se mezclan importes de monedas distintas. */
export function getTotalsByCurrency(lines: readonly OrderMessageLine[]): [currency: string, total: number][] {
  const totals = new Map<string, number>();
  for (const { price, quantity, currency } of lines) {
    totals.set(currency, (totals.get(currency) ?? 0) + price * quantity);
  }
  return [...totals];
}

// Un nombre con saltos de línea o con *, _, ~ o ` alrededor de una palabra
// descolocaría el mensaje: WhatsApp los lee como formato y no permite escaparlos.
// Dentro de una palabra (USB_C, 10*20) no dan formato y se conservan.
// (Sin lookbehind en la expresión: rompería la web en iPhone antiguos.)
function toPlainText(text: string): string {
  const isWordChar = (char: string | undefined) => !!char && /[\p{L}\p{N}]/u.test(char);
  return text
    .replace(/[\s\p{Cc}]+/gu, " ")
    .replace(/[*_~`]+/g, (marks, start: number, whole: string) => {
      const before = whole[start - 1];
      const after = whole[start + marks.length];
      const isInsideWord = isWordChar(before) && isWordChar(after);
      const isLoose = before === " " && after === " ";
      return isInsideWord || isLoose ? marks : "";
    })
    .trim();
}

/** Borrador del pedido que el cliente envía al negocio por WhatsApp. */
export function buildOrderMessage(storeName: string, lines: readonly OrderMessageLine[]): string {
  const totals = getTotalsByCurrency(lines);

  return [
    `Hola, ${toPlainText(storeName)}. Vi su tienda en LaChopin (lachopin.com) y quisiera pedir:`,
    "",
    ...lines.map(({ title, quantity, price, currency }) => {
      const unitPrice = quantity > 1 ? ` (${formatPrice(price, currency)} c/u)` : "";
      return `• ${quantity} × ${toPlainText(title)}: ${formatPrice(price * quantity, currency)}${unitPrice}`;
    }),
    "",
    ...totals.map(([currency, total]) =>
      `${totals.length > 1 ? `Total en ${currency}` : "Total"}: ${formatPrice(total, currency)}`),
    "Es un total orientativo, sin incluir la entrega.",
    "",
    "¿Me confirma si está disponible y las condiciones de entrega? Gracias.",
  ].join("\n");
}
