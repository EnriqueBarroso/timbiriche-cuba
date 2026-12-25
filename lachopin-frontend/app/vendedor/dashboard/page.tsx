import { getBusinessByOwnerId } from "@/lib/api";
import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function VendedorDashboardBridge() {
  const user = await currentUser();

  if (!user) redirect("/");

  const business = await getBusinessByOwnerId(user.id, (await (await auth()).getToken()) ?? undefined).catch(() => null);

  if (!business?.slug) redirect("/perfil");

  redirect(`/vendedor/${business.slug}/editar`);
}