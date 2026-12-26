"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Save, Utensils, DollarSign, Tag, ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import MultiImageUpload from "@/app/vendedor/[slug]/productos/MultiImageUpload";
import { createFoodProduct } from "./actions";

export default function NuevoPlatoForm({ slug }: { slug: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  // Bloquea dobles envíos sin depender del re-render de `loading`.
  const isSubmittingRef = useRef(false);

  const foodCategories = ["Entrantes", "Platos Fuertes", "Pizzas", "Pastas", "Postres", "Bebidas", "Cafés"];

  // onSubmit y no `action`: React vacía los campos al terminar una `action`,
  // y tras un error el usuario tendría que escribirlo todo otra vez.
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmittingRef.current || isUploading) return;
    const fields = new FormData(e.currentTarget);

    isSubmittingRef.current = true;
    setLoading(true);
    let errorMessage: string | undefined;
    try {
      const result = await createFoodProduct(slug, {
        title: String(fields.get("name") ?? ""),
        price: String(fields.get("price") ?? ""),
        category: String(fields.get("category") ?? ""),
        images,
      });
      errorMessage = result.error;
    } catch (error) {
      console.error("Error al enviar el plato:", error);
      errorMessage = "No se pudo conectar. Revisa tu conexión e inténtalo de nuevo.";
    }

    if (errorMessage) {
      toast.error(errorMessage);
      isSubmittingRef.current = false;
      setLoading(false);
      return;
    }

    toast.success("¡Plato añadido al menú!");
    router.push(`/vendedor/${slug}/productos`);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 pb-20">
      <div className="max-w-xl mx-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8 text-gray-900 font-black uppercase italic tracking-tighter">
          <Link href={`/vendedor/${slug}/productos`} className="p-2 bg-white rounded-full shadow-sm border border-gray-100 text-gray-400">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-xl">Nuevo Plato</h1>
          <div className="w-10" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-gray-100">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2 mb-4">Foto del Plato (opcional)</p>
            <MultiImageUpload images={images} onChange={setImages} onUploadingChange={setIsUploading} />
          </div>

          {/* DATOS BÁSICOS (Nombre, Precio, Categoría) */}
          <div className="bg-white p-5 rounded-[2.5rem] shadow-sm border border-gray-100">
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-2">Nombre</label>
            <div className="relative">
              <Utensils className="absolute left-4 top-3 text-red-500" size={18} />
              <input name="name" required placeholder="Ej: Pizza Serrana" className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-2xl font-bold outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-5 rounded-[2.5rem] shadow-sm border border-gray-100">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-2">Precio</label>
              {/* step="any": los centavos los explica createFoodProduct, no el navegador */}
              <div className="relative"><DollarSign className="absolute left-4 top-3 text-green-500" size={18} />
                <input name="price" type="number" step="any" inputMode="numeric" required className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-2xl font-bold outline-none" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-[2.5rem] shadow-sm border border-gray-100">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-2">Categoría</label>
              <div className="relative"><Tag className="absolute left-4 top-3 text-orange-500" size={18} />
                <select name="category" required className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-2xl font-bold appearance-none outline-none">
                  <option value="" disabled selected>Elegir...</option>
                  {foodCategories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
          </div>

          <button type="submit" disabled={loading || isUploading} className="w-full bg-[#D32F2F] text-white p-5 rounded-[2.5rem] font-black text-lg shadow-xl hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-70">
            {loading || isUploading ? <Loader2 className="animate-spin" /> : <Save size={24} />}
            {isUploading ? "SUBIENDO FOTO..." : loading ? "GUARDANDO..." : "AÑADIR AL MENÚ"}
          </button>
        </form>
      </div>
    </div>
  );
}
