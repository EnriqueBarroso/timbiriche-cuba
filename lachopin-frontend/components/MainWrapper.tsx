"use client";

import { usePathname } from "next/navigation";

export default function MainWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  // Página pública de un negocio: ocupa todo el ancho, justo bajo la barra.
  const isStorefront = /^\/vendedor\/[^/]+$/.test(pathname ?? "");

  return (
    <main
      className={
        isHome
          ? "flex-grow w-full"
          : isStorefront
          ? "flex-grow w-full pt-[68px] md:pt-[72px]"
          : "flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 md:pt-24 pb-6"
      }
    >
      {children}
    </main>
  );
}
