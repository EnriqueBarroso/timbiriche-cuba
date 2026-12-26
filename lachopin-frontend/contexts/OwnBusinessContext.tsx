"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { getBusinessByOwnerId } from "@/lib/api";

interface OwnBusiness {
  id: string;
  slug: string | null;
  isRestaurant: boolean;
}

const OwnBusinessContext = createContext<OwnBusiness | null>(null);

// Negocio del usuario conectado, resuelto una sola vez para toda la web. Solo
// decide qué botones se enseñan: los permisos los comprueba siempre la API.
export function OwnBusinessProvider({ children }: { children: React.ReactNode }) {
  const { userId, getToken } = useAuth();
  const [resolved, setResolved] = useState<{ userId: string; business: OwnBusiness | null } | null>(null);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    async function load(id: string) {
      const business = await getBusinessByOwnerId(id, (await getToken()) ?? undefined).catch(() => null);
      if (cancelled) return;
      setResolved({
        userId: id,
        business: business
          ? { id: business.id, slug: business.slug ?? null, isRestaurant: business.isRestaurant }
          : null,
      });
    }

    load(userId);
    return () => {
      cancelled = true;
    };
  }, [userId, getToken]);

  // Al cerrar sesión o cambiar de cuenta no debe quedar el negocio anterior.
  const business = useMemo(
    () => (userId && resolved?.userId === userId ? resolved.business : null),
    [userId, resolved],
  );

  return <OwnBusinessContext.Provider value={business}>{children}</OwnBusinessContext.Provider>;
}

/** Negocio del usuario conectado, o null si no tiene (o aún no se sabe). */
export function useOwnBusiness() {
  return useContext(OwnBusinessContext);
}
