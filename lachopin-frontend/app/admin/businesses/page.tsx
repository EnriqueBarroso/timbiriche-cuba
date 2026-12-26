import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import { updateBusiness, type ApiBusiness } from "@/lib/api";
import { getAdminBusinesses } from "@/app/admin/getAdminBusinesses";
import { Check, X, Star, Search } from "lucide-react";
import DeleteBusinessButton from "@/app/admin/components/DeleteBusinessButton";
import CreateBusinessForm from "@/app/admin/components/CreateBusinessForm";

function BusinessTypeBadge({ business }: { business: ApiBusiness }) {
  if (business.isRestaurant) {
    return <span className="text-xs font-bold bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">🍽️ Restaurante</span>;
  }
  if (business.isWholesale) {
    return <span className="text-xs font-bold bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">🏢 Mayorista</span>;
  }
  return <span className="text-xs font-bold bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">🏪 Tienda</span>;
}

export const dynamic = "force-dynamic";

interface Props {
  searchParams: Promise<{ q?: string }>;
}

export default async function AdminBusinessesPage({ searchParams }: Props) {
  const { q } = await searchParams;

  const allBusinesses = await getAdminBusinesses();

  const businesses = q
    ? allBusinesses.filter((s) => s.storeName.toLowerCase().includes(q.toLowerCase()))
    : allBusinesses;

  return (
    <div>
      <CreateBusinessForm />

      <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 mt-8">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-gray-800">
          <Star className="w-5 h-5 text-amber-500" /> Vendedores ({businesses.length})
        </h2>

        <form action="/admin/businesses" method="get" className="mb-4 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Buscar por nombre de tienda..."
            className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </form>

        {businesses.length === 0 ? (
          <p className="text-sm text-gray-400 py-4">No se encontraron vendedores.</p>
        ) : (
          <div className="space-y-3">
            {businesses.map((business) => (
              <div key={business.id} className="border border-gray-200 rounded-xl p-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={business.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(business.storeName)}&background=random&color=fff`}
                      alt={business.storeName}
                      className="w-10 h-10 rounded-full border border-gray-200 object-cover"
                    />
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-bold text-sm line-clamp-1">{business.storeName}</p>
                        <BusinessTypeBadge business={business} />
                      </div>
                      <p className="text-xs text-gray-500">{business.email}</p>
                      <p className="text-xs text-gray-400">{business._count.products} productos • {business._count.followers} seguidores</p>
                      {business.slug && (
                        <p className="mt-1 flex gap-3 text-xs font-medium text-blue-600">
                          <Link href={`/vendedor/${business.slug}`} className="hover:underline">Ver tienda</Link>
                          <Link href={`/vendedor/${business.slug}/editar`} className="hover:underline">Editar tienda</Link>
                          <Link href={`/vendedor/${business.slug}/productos`} className="hover:underline">Productos</Link>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <form action={async () => {
                      "use server";
                      const { getToken } = await auth();
                      const token = await getToken();
                      await updateBusiness(business.id, { isVerified: !business.isVerified }, token ?? undefined);
                      revalidatePath("/admin/businesses");
                    }}>
                      <button
                        className={`px-3 py-2 rounded-lg flex items-center gap-1.5 text-xs font-bold transition-colors ${
                          business.isVerified
                            ? "bg-green-100 text-green-700 hover:bg-green-200"
                            : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                        }`}
                        title={business.isVerified ? "Quitar verificación" : "Verificar vendedor"}
                      >
                        {business.isVerified ? <Check size={14} /> : <X size={14} />}
                        {business.isVerified ? "Verificado" : "No verificado"}
                      </button>
                    </form>

                    <form action={async () => {
                      "use server";
                      const { getToken } = await auth();
                      const token = await getToken();
                      await updateBusiness(business.id, { isFeatured: !business.isFeatured }, token ?? undefined);
                      revalidatePath("/admin/businesses");
                      revalidatePath("/");
                    }}>
                      <button
                        className={`p-2 rounded-lg flex items-center justify-center transition-colors ${
                          business.isFeatured
                            ? "bg-amber-100 text-amber-700 hover:bg-amber-200"
                            : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                        }`}
                        title={business.isFeatured ? "Quitar de la portada" : "Destacar en la portada"}
                      >
                        <Star size={16} className={business.isFeatured ? "fill-amber-500 text-amber-500" : ""} />
                      </button>
                    </form>
                  </div>
                </div>

                <details className="mt-3">
                  <summary className="text-xs text-blue-600 cursor-pointer font-medium select-none">
                    Editar email (transferencia de perfil)
                  </summary>
                  <form
                    action={async (formData: FormData) => {
                      "use server";
                      const email = formData.get("email") as string;
                      if (!email) return;
                      const { getToken } = await auth();
                      const token = await getToken();
                      await updateBusiness(business.id, { email }, token ?? undefined);
                      revalidatePath("/admin/businesses");
                    }}
                    className="flex items-center gap-2 mt-2"
                  >
                    <input
                      type="email"
                      name="email"
                      defaultValue={business.email}
                      className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                    <button
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg"
                    >
                      Guardar
                    </button>
                  </form>
                </details>
                <DeleteBusinessButton businessId={business.id} storeName={business.storeName} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
