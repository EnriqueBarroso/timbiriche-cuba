import { currentUser } from "@clerk/nextjs/server";
import { getManageableBusiness } from "@/lib/business-access";
import { redirect } from "next/navigation";
import NuevoPlatoForm from "./NuevoPlatoForm";

export const dynamic = "force-dynamic";

interface Props {
  // Slug del negocio cuyo panel abrió el formulario; sin él, el propio.
  searchParams: Promise<{ negocio?: string }>;
}

export default async function NuevoPlatoPage({ searchParams }: Props) {
  const { negocio } = await searchParams;
  const user = await currentUser();
  if (!user) return redirect("/");

  const business = await getManageableBusiness(negocio).catch(() => null);
  if (!business?.slug) redirect("/perfil");

  return <NuevoPlatoForm slug={business.slug} />;
}
