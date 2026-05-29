// hooks/useCart.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  productId: string;
  name:      string;
  price:     number;   // kobo
  quantity:  number;
  imageUrl:  string;
  sku:       string;
}

interface CartStore {
  items:       CartItem[];
  drawerOpen:  boolean;
  setDrawerOpen: (open: boolean) => void;
  addItem:     (item: CartItem) => void;
  removeItem:  (productId: string) => void;
  updateQuantity: (productId: string, qty: number) => void;
  clearCart:   () => void;
}

export const useCart = create<CartStore>()(
  persist(
    (set) => ({
      items:      [],
      drawerOpen: false,

      setDrawerOpen: (open) => set({ drawerOpen: open }),

      addItem: (item) =>
        set(state => {
          const existing = state.items.find(i => i.productId === item.productId);
          if (existing) {
            return {
              items: state.items.map(i =>
                i.productId === item.productId
                  ? { ...i, quantity: i.quantity + item.quantity }
                  : i
              ),
              drawerOpen: true,
            };
          }
          return { items: [...state.items, item], drawerOpen: true };
        }),

      removeItem: (productId) =>
        set(state => ({ items: state.items.filter(i => i.productId !== productId) })),

      updateQuantity: (productId, qty) =>
        set(state => ({
          items: qty <= 0
            ? state.items.filter(i => i.productId !== productId)
            : state.items.map(i => i.productId === productId ? { ...i, quantity: qty } : i),
        })),

      clearCart: () => set({ items: [] }),
    }),
    { name: 'shopforge-cart' }
  )
);
