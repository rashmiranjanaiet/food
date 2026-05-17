import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem, Dish } from '@/types';

interface CartStore {
  items: CartItem[];
  restaurantId: string | null;
  addItem: (dish: Dish, quantity: number, specialInstructions?: string) => void;
  removeItem: (dishId: string) => void;
  updateQuantity: (dishId: string, quantity: number) => void;
  clearCart: () => void;
  setRestaurant: (restaurantId: string) => void;
  getTotalPrice: () => number;
  getItemCount: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      restaurantId: null,

      addItem: (dish, quantity, specialInstructions) => {
        const { items } = get();
        const existingItem = items.find((item) => item.dishId === dish._id);

        if (existingItem) {
          set({
            items: items.map((item) =>
              item.dishId === dish._id
                ? { ...item, quantity: item.quantity + quantity }
                : item
            ),
          });
        } else {
          set({
            items: [
              ...items,
              {
                dishId: dish._id,
                quantity,
                specialInstructions,
              },
            ],
          });
        }
      },

      removeItem: (dishId) => {
        const { items } = get();
        set({
          items: items.filter((item) => item.dishId !== dishId),
        });
      },

      updateQuantity: (dishId, quantity) => {
        const { items } = get();
        if (quantity <= 0) {
          set({
            items: items.filter((item) => item.dishId !== dishId),
          });
        } else {
          set({
            items: items.map((item) =>
              item.dishId === dishId
                ? { ...item, quantity }
                : item
            ),
          });
        }
      },

      clearCart: () => {
        set({
          items: [],
          restaurantId: null,
        });
      },

      setRestaurant: (restaurantId) => {
        set({ restaurantId });
      },

      getTotalPrice: () => {
        // This would need actual dish prices, so it's a placeholder
        return 0;
      },

      getItemCount: () => {
        const { items } = get();
        return items.reduce((total, item) => total + item.quantity, 0);
      },
    }),
    {
      name: 'cart-storage',
    }
  )
);
