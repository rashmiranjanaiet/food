'use client';

import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  BarChart3,
  Download,
  IndianRupee,
  Loader2,
  QrCode,
  ShoppingBag,
  Utensils,
} from 'lucide-react';
import PageFrame from '@/components/PageFrame';
import { Button } from '@/components/ui/button';
import { dishApi, restaurantApi, uploadApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Dish, Restaurant } from '@/types';

interface DishListResponse {
  dishes: Dish[];
  total: number;
}

const emptyRestaurant = {
  name: '',
  address: '',
  city: '',
  state: '',
  pincode: '',
  phone: '',
  whatsapp: '',
  banner: '',
  welcomeTitle: '',
  welcomeMessage: '',
  description: '',
  cuisines: 'Indian, Cafe',
};

const emptyDish = {
  name: '',
  description: '',
  price: '',
  offerPrice: '',
  category: 'Main Course',
  preparationTime: '15',
  isVeg: 'true',
  spiceLevel: 'medium',
  tags: 'recommended',
  video: '',
  thumbnail: '',
};

export default function DashboardPage() {
  const { isAuthenticated, user } = useAuthStore();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedRestaurantId, setSelectedRestaurantId] = useState('');
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [restaurantForm, setRestaurantForm] = useState(emptyRestaurant);
  const [welcomeForm, setWelcomeForm] = useState({
    banner: '',
    welcomeTitle: '',
    welcomeMessage: '',
  });
  const [dishForm, setDishForm] = useState(emptyDish);
  const [restaurantBannerFile, setRestaurantBannerFile] = useState<File | null>(null);
  const [welcomeBannerFile, setWelcomeBannerFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const selectedRestaurant = useMemo(
    () => restaurants.find((restaurant) => restaurant._id === selectedRestaurantId) || restaurants[0],
    [restaurants, selectedRestaurantId]
  );

  const menuUrl =
    typeof window !== 'undefined' && selectedRestaurant
      ? `${window.location.origin}/menu/${selectedRestaurant._id}`
      : '';

  const stats = [
    { label: 'Total orders', value: String(selectedRestaurant?.totalOrders || 0), icon: ShoppingBag },
    { label: 'Total dishes', value: String(dishes.length), icon: Utensils },
    { label: 'Revenue', value: `Rs. ${selectedRestaurant?.totalRevenue || 0}`, icon: IndianRupee },
    { label: 'QR status', value: selectedRestaurant?.qrCode ? 'Ready' : 'Pending', icon: QrCode },
  ];

  const loadRestaurants = useCallback(async () => {
    if (!isAuthenticated) return;

    const response = await restaurantApi.getByOwner();
    if (response.success && Array.isArray(response.data)) {
      setRestaurants(response.data as Restaurant[]);
      const first = response.data[0] as Restaurant | undefined;
      setSelectedRestaurantId((current) => current || first?._id || '');
    } else if (!response.success) {
      setError(response.message);
    }
  }, [isAuthenticated]);

  const loadDishes = useCallback(async (restaurantId: string) => {
    if (!restaurantId) {
      setDishes([]);
      return;
    }

    const response = await dishApi.getByRestaurant(restaurantId);
    if (response.success && response.data) {
      const data = response.data as DishListResponse;
      setDishes(data.dishes || []);
    } else if (!response.success) {
      setError(response.message);
    }
  }, []);

  useEffect(() => {
    const pendingRestaurantName = localStorage.getItem('pendingRestaurantName');
    if (pendingRestaurantName) {
      setRestaurantForm((current) => ({ ...current, name: pendingRestaurantName }));
    }
  }, []);

  useEffect(() => {
    loadRestaurants();
  }, [loadRestaurants]);

  useEffect(() => {
    if (selectedRestaurant?._id) {
      loadDishes(selectedRestaurant._id);
      setWelcomeForm({
        banner: selectedRestaurant.banner || '',
        welcomeTitle: selectedRestaurant.welcomeTitle || `Welcome to ${selectedRestaurant.name}`,
        welcomeMessage: selectedRestaurant.welcomeMessage || selectedRestaurant.description || '',
      });
    }
  }, [
    loadDishes,
    selectedRestaurant?._id,
    selectedRestaurant?.banner,
    selectedRestaurant?.description,
    selectedRestaurant?.name,
    selectedRestaurant?.welcomeMessage,
    selectedRestaurant?.welcomeTitle,
  ]);

  const handleRestaurantSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    let bannerUrl = restaurantForm.banner;
    if (restaurantBannerFile) {
      const formData = new FormData();
      formData.append('thumbnail', restaurantBannerFile);
      const uploadResponse = await uploadApi.menuVideo(formData);
      if (!uploadResponse.success) {
        setLoading(false);
        setError(uploadResponse.message || 'Welcome image upload failed');
        return;
      }
      bannerUrl = uploadResponse.data?.thumbnailUrl || bannerUrl;
    }

    const response = await restaurantApi.create({
      ...restaurantForm,
      banner: bannerUrl,
      welcomeTitle: restaurantForm.welcomeTitle || `Welcome to ${restaurantForm.name}`,
      welcomeMessage: restaurantForm.welcomeMessage || restaurantForm.description,
      cuisines: restaurantForm.cuisines
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    });

    setLoading(false);

    if (!response.success || !response.data) {
      setError(response.message || 'Restaurant could not be created');
      return;
    }

    localStorage.removeItem('pendingRestaurantName');
    setMessage('Restaurant created and QR code generated.');
    setRestaurantForm(emptyRestaurant);
    setRestaurantBannerFile(null);
    await loadRestaurants();
  };

  const handleWelcomeSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedRestaurant) return;

    setLoading(true);
    setMessage('');
    setError('');

    let bannerUrl = welcomeForm.banner;
    if (welcomeBannerFile) {
      const formData = new FormData();
      formData.append('thumbnail', welcomeBannerFile);
      const uploadResponse = await uploadApi.menuVideo(formData);
      if (!uploadResponse.success) {
        setLoading(false);
        setError(uploadResponse.message || 'Welcome image upload failed');
        return;
      }
      bannerUrl = uploadResponse.data?.thumbnailUrl || bannerUrl;
    }

    const response = await restaurantApi.update(selectedRestaurant._id, {
      banner: bannerUrl,
      welcomeTitle: welcomeForm.welcomeTitle,
      welcomeMessage: welcomeForm.welcomeMessage,
    });

    setLoading(false);

    if (!response.success) {
      setError(response.message || 'Welcome screen could not be saved');
      return;
    }

    setWelcomeBannerFile(null);
    setMessage('QR welcome screen saved.');
    await loadRestaurants();
  };

  const handleDishSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedRestaurant) return;

    setLoading(true);
    setMessage('');
    setError('');

    let uploadedVideo = dishForm.video;
    let uploadedThumbnail = dishForm.thumbnail;

    if (videoFile || thumbnailFile) {
      const formData = new FormData();
      if (videoFile) formData.append('video', videoFile);
      if (thumbnailFile) formData.append('thumbnail', thumbnailFile);

      const uploadResponse = await uploadApi.menuVideo(formData);
      if (!uploadResponse.success) {
        setLoading(false);
        setError(uploadResponse.message || 'Video upload failed');
        return;
      }

      uploadedVideo = uploadResponse.data?.videoUrl || uploadedVideo;
      uploadedThumbnail = uploadResponse.data?.thumbnailUrl || uploadedThumbnail;
    }

    const response = await dishApi.create({
      restaurantId: selectedRestaurant._id,
      name: dishForm.name,
      description: dishForm.description,
      video: uploadedVideo,
      thumbnail: uploadedThumbnail,
      price: Number(dishForm.price),
      offerPrice: dishForm.offerPrice ? Number(dishForm.offerPrice) : undefined,
      category: dishForm.category,
      preparationTime: Number(dishForm.preparationTime),
      isVeg: dishForm.isVeg === 'true',
      spiceLevel: dishForm.spiceLevel,
      tags: dishForm.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
    });

    setLoading(false);

    if (!response.success) {
      setError(response.message || 'Dish could not be created');
      return;
    }

    setMessage('Dish added to your smart menu.');
    setDishForm(emptyDish);
    setVideoFile(null);
    setThumbnailFile(null);
    await loadDishes(selectedRestaurant._id);
  };

  const refreshQr = async () => {
    if (!selectedRestaurant) return;

    setLoading(true);
    setMessage('');
    setError('');
    const response = await restaurantApi.generateQR(selectedRestaurant._id);
    setLoading(false);

    if (!response.success) {
      setError(response.message || 'QR could not be generated');
      return;
    }

    setMessage('QR code generated successfully.');
    await loadRestaurants();
  };

  const downloadQr = () => {
    if (!selectedRestaurant?.qrCode) return;

    const link = document.createElement('a');
    link.href = selectedRestaurant.qrCode;
    link.download = `${selectedRestaurant.name}-menuqr.png`;
    link.click();
  };

  return (
    <PageFrame
      eyebrow="Owner dashboard"
      title="Restaurant command center"
      description="Create your restaurant, build a smart menu, generate a QR code, and open the public customer menu."
    >
      <section className="container py-14">
        {!isAuthenticated && (
          <div className="mb-6 rounded-lg border border-orange-200 bg-orange-50 p-4 text-sm text-orange-800">
            Login or create an owner account first, then come back to create restaurants, dishes, and QR codes.
          </div>
        )}

        {(message || error) && (
          <div className={`mb-6 rounded-lg p-4 text-sm ${error ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
            {error || message}
          </div>
        )}

        <div className="mb-6 flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-soft md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm text-gray-500">Signed in as</p>
            <p className="font-semibold">{user?.name || 'Guest owner'}</p>
          </div>
          {restaurants.length > 0 && (
            <select
              className="input-base md:w-80"
              value={selectedRestaurant?._id || ''}
              onChange={(event) => setSelectedRestaurantId(event.target.value)}
            >
              {restaurants.map((restaurant) => (
                <option key={restaurant._id} value={restaurant._id}>
                  {restaurant.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          {stats.map(({ label, value, icon: Icon }) => (
            <article key={label} className="rounded-lg border border-gray-200 bg-white p-5 shadow-soft">
              <Icon className="h-6 w-6 text-primary" />
              <div className="mt-4 text-3xl font-bold">{value}</div>
              <p className="mt-1 text-sm text-gray-600">{label}</p>
            </article>
          ))}
        </div>

        <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_1fr]">
          <form onSubmit={handleRestaurantSubmit} className="rounded-lg border border-gray-200 bg-white p-6 shadow-soft">
            <h2 className="text-xl font-bold">Create restaurant profile</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <input className="input-base" placeholder="Restaurant name" value={restaurantForm.name} onChange={(e) => setRestaurantForm({ ...restaurantForm, name: e.target.value })} required />
              <input className="input-base" placeholder="Phone" value={restaurantForm.phone} onChange={(e) => setRestaurantForm({ ...restaurantForm, phone: e.target.value })} required />
              <input className="input-base" placeholder="Address" value={restaurantForm.address} onChange={(e) => setRestaurantForm({ ...restaurantForm, address: e.target.value })} required />
              <input className="input-base" placeholder="City" value={restaurantForm.city} onChange={(e) => setRestaurantForm({ ...restaurantForm, city: e.target.value })} required />
              <input className="input-base" placeholder="State" value={restaurantForm.state} onChange={(e) => setRestaurantForm({ ...restaurantForm, state: e.target.value })} required />
              <input className="input-base" placeholder="Pincode" value={restaurantForm.pincode} onChange={(e) => setRestaurantForm({ ...restaurantForm, pincode: e.target.value })} required />
              <input className="input-base" placeholder="WhatsApp" value={restaurantForm.whatsapp} onChange={(e) => setRestaurantForm({ ...restaurantForm, whatsapp: e.target.value })} />
              <input className="input-base" placeholder="Cuisines comma separated" value={restaurantForm.cuisines} onChange={(e) => setRestaurantForm({ ...restaurantForm, cuisines: e.target.value })} />
              <input className="input-base" placeholder="Welcome title" value={restaurantForm.welcomeTitle} onChange={(e) => setRestaurantForm({ ...restaurantForm, welcomeTitle: e.target.value })} />
              <input className="input-base" placeholder="Welcome image URL" value={restaurantForm.banner} onChange={(e) => setRestaurantForm({ ...restaurantForm, banner: e.target.value })} />
            </div>
            <label className="mt-4 block text-sm font-semibold text-gray-700">
              Upload welcome image
              <input
                className="input-base mt-2 w-full"
                type="file"
                accept="image/*"
                onChange={(e) => setRestaurantBannerFile(e.target.files?.[0] || null)}
              />
            </label>
            <textarea className="input-base mt-4 min-h-20 w-full" placeholder="Welcome message shown after QR scan" value={restaurantForm.welcomeMessage} onChange={(e) => setRestaurantForm({ ...restaurantForm, welcomeMessage: e.target.value })} />
            <textarea className="input-base mt-4 min-h-24 w-full" placeholder="Description" value={restaurantForm.description} onChange={(e) => setRestaurantForm({ ...restaurantForm, description: e.target.value })} />
            <Button className="btn-primary mt-5 w-full" disabled={loading || !isAuthenticated}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <QrCode className="h-4 w-4" />}
              Create restaurant and QR
            </Button>
          </form>

          <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-soft">
            <h2 className="text-xl font-bold">QR code</h2>
            {selectedRestaurant?.qrCode ? (
              <div className="mt-5">
                <Image
                  src={selectedRestaurant.qrCode}
                  alt={`${selectedRestaurant.name} QR code`}
                  width={224}
                  height={224}
                  unoptimized
                  className="mx-auto h-56 w-56 rounded-lg border bg-white p-3"
                />
                <p className="mt-4 break-all text-sm text-gray-600">{menuUrl}</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  <Button type="button" className="btn-primary" onClick={refreshQr} disabled={loading}>
                    <QrCode className="h-4 w-4" />
                    Regenerate
                  </Button>
                  <Button type="button" variant="outline" onClick={downloadQr}>
                    <Download className="h-4 w-4" />
                    PNG
                  </Button>
                  <Link href={menuUrl || '/menu/demo-cafe'} target="_blank">
                    <Button type="button" variant="outline" className="w-full">
                      Open menu
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="mt-5 rounded-lg bg-gray-50 p-6 text-sm text-gray-600">
                Create a restaurant profile first. QR generation happens automatically and can also be regenerated here.
              </div>
            )}
          </section>
        </div>

        <form onSubmit={handleWelcomeSubmit} className="mt-6 rounded-lg border border-gray-200 bg-white p-6 shadow-soft">
          <h2 className="text-xl font-bold">QR welcome screen</h2>
          <p className="mt-2 text-sm text-gray-600">
            Customers see this animated welcome first when they scan your QR code.
          </p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <input
              className="input-base"
              placeholder="Welcome title"
              value={welcomeForm.welcomeTitle}
              onChange={(e) => setWelcomeForm({ ...welcomeForm, welcomeTitle: e.target.value })}
              disabled={!selectedRestaurant}
            />
            <input
              className="input-base"
              placeholder="Welcome image URL"
              value={welcomeForm.banner}
              onChange={(e) => setWelcomeForm({ ...welcomeForm, banner: e.target.value })}
              disabled={!selectedRestaurant}
            />
          </div>
          <label className="mt-4 block text-sm font-semibold text-gray-700">
            Upload welcome image
            <input
              className="input-base mt-2 w-full"
              type="file"
              accept="image/*"
              disabled={!selectedRestaurant}
              onChange={(e) => setWelcomeBannerFile(e.target.files?.[0] || null)}
            />
          </label>
          <textarea
            className="input-base mt-4 min-h-24 w-full"
            placeholder="Welcome message"
            value={welcomeForm.welcomeMessage}
            onChange={(e) => setWelcomeForm({ ...welcomeForm, welcomeMessage: e.target.value })}
            disabled={!selectedRestaurant}
          />
          <Button className="btn-primary mt-5 w-full" disabled={loading || !selectedRestaurant}>
            Save welcome screen
          </Button>
        </form>

        <div className="mt-6 grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <form onSubmit={handleDishSubmit} className="rounded-lg border border-gray-200 bg-white p-6 shadow-soft">
            <h2 className="text-xl font-bold">Add smart menu dish</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <input className="input-base" placeholder="Dish name" value={dishForm.name} onChange={(e) => setDishForm({ ...dishForm, name: e.target.value })} required />
              <input className="input-base" placeholder="Category" value={dishForm.category} onChange={(e) => setDishForm({ ...dishForm, category: e.target.value })} required />
              <input className="input-base" placeholder="Price" type="number" value={dishForm.price} onChange={(e) => setDishForm({ ...dishForm, price: e.target.value })} required />
              <input className="input-base" placeholder="Offer price" type="number" value={dishForm.offerPrice} onChange={(e) => setDishForm({ ...dishForm, offerPrice: e.target.value })} />
              <input className="input-base" placeholder="Preparation time" type="number" value={dishForm.preparationTime} onChange={(e) => setDishForm({ ...dishForm, preparationTime: e.target.value })} required />
              <select className="input-base" value={dishForm.isVeg} onChange={(e) => setDishForm({ ...dishForm, isVeg: e.target.value })}>
                <option value="true">Veg</option>
                <option value="false">Non-veg</option>
              </select>
              <select className="input-base" value={dishForm.spiceLevel} onChange={(e) => setDishForm({ ...dishForm, spiceLevel: e.target.value })}>
                <option value="mild">Mild</option>
                <option value="medium">Medium</option>
                <option value="spicy">Spicy</option>
              </select>
              <input className="input-base" placeholder="Tags comma separated" value={dishForm.tags} onChange={(e) => setDishForm({ ...dishForm, tags: e.target.value })} />
            </div>
            <label className="mt-4 block text-sm font-semibold text-gray-700">
              Upload dish video
              <input
                className="input-base mt-2 w-full"
                type="file"
                accept="video/*"
                onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
              />
            </label>
            <label className="mt-4 block text-sm font-semibold text-gray-700">
              Upload thumbnail image
              <input
                className="input-base mt-2 w-full"
                type="file"
                accept="image/*"
                onChange={(e) => setThumbnailFile(e.target.files?.[0] || null)}
              />
            </label>
            <input className="input-base mt-4 w-full" placeholder="Optional video URL" value={dishForm.video} onChange={(e) => setDishForm({ ...dishForm, video: e.target.value })} />
            <input className="input-base mt-4 w-full" placeholder="Optional thumbnail URL" value={dishForm.thumbnail} onChange={(e) => setDishForm({ ...dishForm, thumbnail: e.target.value })} />
            <textarea className="input-base mt-4 min-h-24 w-full" placeholder="Description" value={dishForm.description} onChange={(e) => setDishForm({ ...dishForm, description: e.target.value })} />
            <Button className="btn-primary mt-5 w-full" disabled={loading || !selectedRestaurant}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Utensils className="h-4 w-4" />}
              Add dish
            </Button>
          </form>

          <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-soft">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Live menu dishes</h2>
              <BarChart3 className="h-5 w-5 text-primary" />
            </div>
            <div className="mt-5 grid gap-3">
              {dishes.length === 0 ? (
                <div className="rounded-lg bg-gray-50 p-6 text-sm text-gray-600">
                  No dishes yet. Add one dish and open the QR menu to verify it.
                </div>
              ) : (
                dishes.map((dish) => (
                  <article key={dish._id} className="flex flex-col gap-3 rounded-lg bg-gray-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="font-bold">{dish.name}</h3>
                      <p className="text-sm text-gray-600">
                        {dish.category} • {dish.isVeg ? 'Veg' : 'Non-veg'} • {dish.preparationTime} min
                      </p>
                    </div>
                    <div className="font-bold">Rs. {dish.offerPrice || dish.price}</div>
                  </article>
                ))
              )}
            </div>
          </section>
        </div>
      </section>
    </PageFrame>
  );
}
