'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import {
  Clock,
  Minus,
  Plus,
  Search,
  ShoppingCart,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { dishApi, restaurantApi } from '@/lib/api';
import { Dish, Restaurant } from '@/types';

interface DishListResponse {
  dishes: Dish[];
  total: number;
}

interface CartLine {
  dish: Dish;
  quantity: number;
}

export default function MenuPage() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const restaurantId = params.id;
  const tableNumber = searchParams.get('table') || '';

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [cart, setCart] = useState<CartLine[]>([]);
  const [notes, setNotes] = useState('');
  const [table, setTable] = useState(tableNumber);
  const [error, setError] = useState('');
  const [orderMessage, setOrderMessage] = useState('');
  const [showWelcome, setShowWelcome] = useState(true);

  useEffect(() => {
    const loadMenu = async () => {
      setError('');

      const [restaurantResponse, dishesResponse] = await Promise.all([
        restaurantApi.getById(restaurantId),
        dishApi.getByRestaurant(restaurantId),
      ]);

      if (restaurantResponse.success && restaurantResponse.data) {
        setRestaurant(restaurantResponse.data as Restaurant);
      } else {
        setError('Menu is not available right now.');
      }

      if (dishesResponse.success && dishesResponse.data) {
        const data = dishesResponse.data as DishListResponse;
        setDishes(data.dishes || []);
      }
    };

    if (restaurantId) {
      loadMenu();
    }
  }, [restaurantId]);

  useEffect(() => {
    if (!restaurant) return;

    const timer = window.setTimeout(() => {
      setShowWelcome(false);
    }, 3600);

    return () => window.clearTimeout(timer);
  }, [restaurant]);

  const categories = useMemo(() => {
    return ['All', ...Array.from(new Set(dishes.map((dish) => dish.category)))];
  }, [dishes]);

  const visibleDishes = useMemo(() => {
    return dishes.filter((dish) => {
      const matchesQuery = dish.name.toLowerCase().includes(query.toLowerCase());
      const matchesCategory = category === 'All' || dish.category === category;
      return matchesQuery && matchesCategory;
    });
  }, [dishes, query, category]);

  const addToCart = (dish: Dish) => {
    setOrderMessage('');
    setCart((current) => {
      const existing = current.find((line) => line.dish._id === dish._id);
      if (existing) {
        return current.map((line) =>
          line.dish._id === dish._id ? { ...line, quantity: line.quantity + 1 } : line
        );
      }

      return [...current, { dish, quantity: 1 }];
    });
  };

  const updateQuantity = (dishId: string, delta: number) => {
    setCart((current) =>
      current
        .map((line) =>
          line.dish._id === dishId
            ? { ...line, quantity: Math.max(0, line.quantity + delta) }
            : line
        )
        .filter((line) => line.quantity > 0)
    );
  };

  const total = cart.reduce(
    (sum, line) => sum + (line.dish.offerPrice || line.dish.price) * line.quantity,
    0
  );

  const placeOrder = () => {
    if (cart.length === 0 || !table) return;
    setOrderMessage(`Order placed for table ${table}.`);
    setCart([]);
    setNotes('');
  };

  return (
    <main className="min-h-screen bg-[#fff8f2] text-gray-950">
      {showWelcome && restaurant && (
        <section className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-gray-950 text-white">
          {restaurant.banner ? (
            <div
              className="absolute inset-0 scale-105 bg-cover bg-center opacity-55 blur-[1px]"
              style={{ backgroundImage: `url(${restaurant.banner})` }}
            />
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#fb923c,transparent_35%),linear-gradient(145deg,#111827,#421a05)]" />
          )}
          <div className="absolute inset-0 bg-black/35" />
          <div className="relative mx-auto max-w-2xl px-6 text-center animate-in">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-white/15 backdrop-blur">
              <Utensils className="h-8 w-8 text-orange-100" />
            </div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-orange-100">
              {restaurant.name}
            </p>
            <h1 className="mt-5 text-4xl font-bold leading-tight md:text-6xl">
              {restaurant.welcomeTitle || `Welcome to ${restaurant.name}`}
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-lg text-orange-50">
              {restaurant.welcomeMessage || restaurant.description || 'Please enjoy our digital menu.'}
            </p>
            <button
              className="mt-8 rounded-full bg-white px-6 py-3 text-sm font-bold text-gray-950 shadow-elevated"
              onClick={() => setShowWelcome(false)}
            >
              View menu
            </button>
          </div>
        </section>
      )}

      <section className="relative overflow-hidden bg-gray-950 text-white">
        {restaurant?.banner ? (
          <div
            className="absolute inset-0 bg-cover bg-center opacity-45"
            style={{ backgroundImage: `url(${restaurant.banner})` }}
          />
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,#fb923c,transparent_32%),linear-gradient(135deg,#111827,#3f1d0b)]" />
        )}
        <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-12 md:px-6 md:pb-16 md:pt-20">
          <div className="flex flex-wrap items-center gap-2 text-sm text-orange-100">
            <Utensils className="h-4 w-4" />
            <span>Digital Menu</span>
            {table && <span className="rounded-full bg-white/15 px-3 py-1">Table {table}</span>}
          </div>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight md:text-6xl">
            {restaurant?.name || 'Restaurant Menu'}
          </h1>
          {restaurant?.description && (
            <p className="mt-4 max-w-2xl text-lg text-orange-50">
              {restaurant.description}
            </p>
          )}
        </div>
      </section>

      <section className="sticky top-0 z-20 border-b border-orange-100 bg-[#fff8f2]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 md:flex-row md:items-center md:px-6">
          <div className="flex flex-1 items-center gap-3 rounded-full border border-orange-100 bg-white px-4 py-3 shadow-soft">
            <Search className="h-5 w-5 text-gray-400" />
            <input
              className="w-full bg-transparent text-base outline-none"
              placeholder="Search food..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 md:max-w-xl md:pb-0">
            {categories.map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${
                  item === category
                    ? 'bg-primary text-white shadow-soft'
                    : 'bg-white text-gray-700 ring-1 ring-orange-100'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-6 md:px-6 lg:grid-cols-[1fr_360px]">
        <div>
          {error && (
            <div className="mb-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visibleDishes.length === 0 ? (
              <div className="rounded-lg bg-white p-6 text-sm text-gray-600 shadow-soft sm:col-span-2 xl:col-span-3">
                No dishes are available right now.
              </div>
            ) : (
              visibleDishes.map((dish) => (
                <article
                  key={dish._id}
                  className="overflow-hidden rounded-lg bg-white shadow-soft ring-1 ring-orange-100"
                >
                  {dish.video ? (
                    <video
                      className="aspect-video w-full object-cover"
                      src={dish.video}
                      poster={dish.thumbnail}
                      autoPlay
                      muted
                      loop
                      playsInline
                    />
                  ) : (
                    <div className="flex aspect-video items-center justify-center bg-gradient-primary text-sm font-semibold text-white">
                      Food video
                    </div>
                  )}
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="text-lg font-bold">{dish.name}</h2>
                        <p className="mt-1 flex items-center gap-2 text-sm text-gray-500">
                          <Clock className="h-4 w-4" />
                          {dish.preparationTime} min
                        </p>
                      </div>
                      <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-primary">
                        {dish.isVeg ? 'Veg' : 'Non-veg'}
                      </span>
                    </div>
                    {dish.description && (
                      <p className="mt-3 line-clamp-2 text-sm text-gray-600">{dish.description}</p>
                    )}
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <div>
                        <div className="text-xl font-bold">Rs. {dish.offerPrice || dish.price}</div>
                        {dish.offerPrice && (
                          <div className="text-sm text-gray-400 line-through">Rs. {dish.price}</div>
                        )}
                      </div>
                      <Button size="sm" className="btn-primary" onClick={() => addToCart(dish)}>
                        <Plus className="h-4 w-4" />
                        Add
                      </Button>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>

        <aside className="h-fit rounded-lg bg-white p-5 shadow-soft ring-1 ring-orange-100 lg:sticky lg:top-28">
          <div className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-bold">Cart</h2>
          </div>

          {orderMessage && (
            <div className="mt-4 rounded-lg bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
              {orderMessage}
            </div>
          )}

          <div className="mt-5 space-y-3">
            {cart.length === 0 ? (
              <div className="rounded-lg bg-orange-50 p-4 text-sm text-gray-600">
                Add dishes to place your order.
              </div>
            ) : (
              cart.map((line) => (
                <div key={line.dish._id} className="rounded-lg bg-orange-50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold">{line.dish.name}</div>
                      <div className="text-sm text-gray-500">
                        Rs. {(line.dish.offerPrice || line.dish.price) * line.quantity}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 rounded-full bg-white px-2 py-1">
                      <button onClick={() => updateQuantity(line.dish._id, -1)} aria-label="Decrease quantity">
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="min-w-5 text-center text-sm font-bold">{line.quantity}</span>
                      <button onClick={() => updateQuantity(line.dish._id, 1)} aria-label="Increase quantity">
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <input
            className="input-base mt-4 w-full"
            placeholder="Table number"
            value={table}
            onChange={(event) => setTable(event.target.value)}
          />
          <textarea
            className="input-base mt-4 min-h-24 w-full"
            placeholder="Notes for kitchen"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />
          <div className="mt-4 flex items-center justify-between text-base font-bold">
            <span>Total</span>
            <span>Rs. {total}</span>
          </div>
          <Button
            className="btn-primary mt-5 w-full"
            disabled={cart.length === 0 || !table}
            onClick={placeOrder}
          >
            <Sparkles className="h-4 w-4" />
            Place Order
          </Button>
        </aside>
      </section>
    </main>
  );
}
