"use client";

import { createContext, useContext, useEffect, useState } from "react";
// ❌ BORRAMOS EL IMPORT DE TOAST AQUÍ, YA NO HACE FALTA
// import { toast } from "sonner"; 
import { toast } from "sonner"; // Puedes dejarlo para removeItem si quieres, pero para addItem NO.

// ... (El resto de tus types siguen igual) ...
export type CartItem = {
  id: string;
  title: string;
  price: number;
  image: string;
  quantity: number;
  currency: string;
  /** Null identifies legacy or unassignable cart entries; never infer a seller from its name. */
  businessId: string | null;
  businessName?: string;
};

export type CartProduct = {
  id: string | number;
  title: string;
  price: number;
  image?: string;
  images?: Array<{ url?: string | null }>;
  currency?: string;
  business?: { id: string; storeName?: string | null } | null;
};

interface CartContextType {
  items: CartItem[];
  addItem: (product: CartProduct) => boolean;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
  isLoaded: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function normalizeCartItems(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((entry): CartItem[] => {
    if (!entry || typeof entry !== "object") return [];

    const item = entry as Partial<CartItem>;
    if (
      (typeof item.id !== "string" && typeof item.id !== "number") ||
      typeof item.title !== "string"
    ) {
      return [];
    }

    const businessId =
      typeof item.businessId === "string" && item.businessId.trim()
        ? item.businessId
        : null;

    return [{
      id: String(item.id),
      title: item.title,
      // Persisted prices are kept for display compatibility only; checkout must revalidate them.
      price: typeof item.price === "number" && Number.isFinite(item.price) ? item.price : 0,
      image: typeof item.image === "string" && item.image ? item.image : "/placeholder.jpg",
      quantity:
        typeof item.quantity === "number" && Number.isInteger(item.quantity) && item.quantity > 0
          ? item.quantity
          : 1,
      currency: typeof item.currency === "string" && item.currency ? item.currency : "USD",
      businessId,
      ...(typeof item.businessName === "string" && { businessName: item.businessName }),
    }];
  });
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // 1. Cargar del LocalStorage
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("timbiriche-cart");
      if (savedCart) {
        // localStorage solo existe en el navegador: se lee tras montar para no
        // romper la hidratación.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setItems(normalizeCartItems(JSON.parse(savedCart)));
      }
    } catch (error) {
      console.error("Error cargando el carrito:", error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // 2. Guardar en LocalStorage
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("timbiriche-cart", JSON.stringify(items));
    }
  }, [items, isLoaded]);

  // --- FUNCIONES ---

  const addItem = (product: CartProduct) => {
    const businessId = product.business?.id?.trim();
    if (!businessId) {
      toast.error("Este producto no tiene un vendedor válido y no se puede añadir al carrito.");
      return false;
    }

    setItems((currentItems) => {
      const productId = String(product.id);
      const existingItem = currentItems.find((item) => item.id === productId);
      
      if (existingItem) {
        // ❌ AQUÍ BORRAMOS EL TOAST.SUCCESS (Ya lo hace la UI)
        return currentItems.map((item) =>
          item.id === productId
            ? {
                ...item,
                quantity: item.quantity + 1,
                businessId,
                businessName: product.business?.storeName || "Vendedor",
              }
            : item
        );
      }

      const mainImage = product.images?.[0]?.url || product.image || "https://placehold.co/600x400";
      
      const newItem: CartItem = {
        id: productId,
        title: product.title,
        price: product.price,
        image: mainImage,
        quantity: 1,
        currency: product.currency || "USD",
        businessId,
        businessName: product.business?.storeName || "Vendedor",
      };
      
      // ❌ AQUÍ TAMBIÉN BORRAMOS EL TOAST.SUCCESS
      return [...currentItems, newItem];
    });
    return true;
  };

  const removeItem = (productId: string) => {
    setItems((currentItems) => currentItems.filter((item) => item.id !== productId));
    toast.error("Eliminado del carrito"); // Este lo puedes dejar si quieres, o quitarlo también.
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity < 1) {
      removeItem(productId);
      return;
    }
    setItems((currentItems) =>
      currentItems.map((item) =>
        item.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
    toast.success("Carrito vaciado");
  };

  const cartCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        cartCount,
        cartTotal,
        isLoaded
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
