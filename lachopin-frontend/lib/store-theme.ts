// Aspecto que cada negocio elige para su página. Los identificadores deben
// coincidir con los que admite UpdateBusinessDto en la API. Todos los colores
// dan contraste suficiente con texto blanco (4.5:1 o más).
export const STORE_COLORS = [
  { id: "blue", label: "Azul", hex: "#1D4ED8" },
  { id: "green", label: "Verde", hex: "#0F6B4A" },
  { id: "teal", label: "Turquesa", hex: "#0F766E" },
  { id: "purple", label: "Morado", hex: "#6D28D9" },
  { id: "pink", label: "Rosa", hex: "#BE185D" },
  { id: "red", label: "Rojo", hex: "#B42318" },
  { id: "orange", label: "Naranja", hex: "#B45309" },
  { id: "black", label: "Negro", hex: "#18181B" },
] as const;

export const HEADER_STYLES = [
  { id: "split", label: "Rótulo y foto", hint: "Tu nombre sobre el color, con la portada al lado" },
  { id: "photo", label: "Foto grande", hint: "Tu nombre encima de la portada" },
  { id: "color", label: "Solo color", hint: "Sin foto de portada" },
] as const;

export type HeaderStyle = (typeof HEADER_STYLES)[number]["id"];

export function getStoreColor(id?: string | null): string {
  return (STORE_COLORS.find((color) => color.id === id) ?? STORE_COLORS[0]).hex;
}

export function getHeaderStyle(id?: string | null): HeaderStyle {
  return HEADER_STYLES.find((style) => style.id === id)?.id ?? "split";
}
