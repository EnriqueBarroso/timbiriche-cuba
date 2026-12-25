import { auth } from "@clerk/nextjs/server";
import { getBusinessesAdmin, type ApiBusinessPrivate } from "@/lib/api";

// Listado completo para las páginas del panel. Si la API falla (p. ej. 403 por
// ADMIN_EMAIL mal configurado) el panel sigue cargando y el motivo queda en logs.
export async function getAdminBusinesses(): Promise<ApiBusinessPrivate[]> {
  const { getToken } = await auth();
  const token = await getToken();
  try {
    return await getBusinessesAdmin(token ?? undefined);
  } catch (error) {
    console.error("Error al obtener los negocios para el panel de admin:", error);
    return [];
  }
}
