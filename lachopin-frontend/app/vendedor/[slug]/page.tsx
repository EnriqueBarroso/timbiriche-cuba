import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import { getBusinessBySlug } from "@/lib/api";
import RestaurantStorefront from "@/components/RestaurantStorefront";
import StoreStorefront from "@/components/StoreStorefront";
import { isDemoBusiness } from "@/lib/demo";

interface VendedorPageProps {
  params: Promise<{ slug: string }>;
}

// Una sola consulta para los metadatos y la página.
const loadBusiness = cache((slug: string) => getBusinessBySlug(slug).catch(() => null));

export async function generateMetadata({ params }: VendedorPageProps): Promise<Metadata> {
  const business = await loadBusiness((await params).slug);
  if (!business) return { title: "Tienda no encontrada" };

  return {
    title: business.storeName,
    description: business.description || `${business.storeName} en LaChopin.`,
    ...(isDemoBusiness(business) && { robots: { index: false } }),
  };
}

export default async function VendedorProfilePage({ params }: VendedorPageProps) {
  const { slug } = await params;

  const business = await loadBusiness(slug);
  if (!business) notFound();

  return business.isRestaurant ? (
    <RestaurantStorefront business={business} />
  ) : (
    <StoreStorefront business={business} />
  );
}
