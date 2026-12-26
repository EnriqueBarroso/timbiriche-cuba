import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBusinessBySlug } from "@/lib/api";
import MenuInteractive from "@/components/MenuInteractive";
import { isDemoBusiness } from "@/lib/demo";

interface MenuPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: MenuPageProps): Promise<Metadata> {
  return isDemoBusiness(await params) ? { robots: { index: false } } : {};
}

export default async function EatsMenuPage({ params }: MenuPageProps) {
  const { slug } = await params;

  const business = await getBusinessBySlug(slug).catch(() => null);
  if (!business) notFound();

  // 2. Agrupamos los platos por categoría desde el servidor
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const groupedProducts = business.products.reduce((acc: any, product: any) => {
    const category = product.category || "Otros"; 
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(product);
    return acc;
  }, {});

  const categories = Object.keys(groupedProducts);

  // 3. Renderizamos el componente cliente con todo el diseño
  return (
    <MenuInteractive 
      business={business} 
      groupedProducts={groupedProducts} 
      categories={categories} 
    />
  );
}
