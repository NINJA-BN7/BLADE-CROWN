import React, { createContext, useContext, useState, useEffect } from "react";
import {
  DEFAULT_SETTINGS,
  DEFAULT_SERVICES,
  DEFAULT_BARBERS,
  DEFAULT_GALLERY,
  DEFAULT_PRODUCTS,
  DEFAULT_PROMOS,
  DEFAULT_REVIEWS,
  DEFAULT_BOOKINGS,
  T,
} from "../data/initialData";

const AppContext = createContext(null);

function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initialValue;
    } catch {
      return initialValue;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [key, value]);
  return [value, setValue];
}

export function AppProvider({ children }) {
  const [theme, setTheme] = useLocalStorage("bc_theme", "dark");
  const [lang, setLang] = useLocalStorage("bc_lang", "ru");
  const [settings, setSettings] = useLocalStorage("bc_settings", DEFAULT_SETTINGS);
  const [services, setServices] = useLocalStorage("bc_services", DEFAULT_SERVICES);
  const [barbers, setBarbers] = useLocalStorage("bc_barbers", DEFAULT_BARBERS);
  const [gallery, setGallery] = useLocalStorage("bc_gallery", DEFAULT_GALLERY);
  const [products, setProducts] = useLocalStorage("bc_products", DEFAULT_PRODUCTS);
  const [promos, setPromos] = useLocalStorage("bc_promos", DEFAULT_PROMOS);
  const [reviews, setReviews] = useLocalStorage("bc_reviews", DEFAULT_REVIEWS);
  const [bookings, setBookings] = useLocalStorage("bc_bookings", DEFAULT_BOOKINGS);
  const [isAdminAuth, setIsAdminAuth] = useLocalStorage("bc_admin_auth", false);

  const [toast, setToast] = useState(null);

  // Booking drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [preSelectedService, setPreSelectedService] = useState(null);
  const [preSelectedBarber, setPreSelectedBarber] = useState(null);

  const t = T[lang] || T.ru;

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const formatPrice = (num) => `${Number(num).toLocaleString("ru-RU")} ${t.currency}`;

  const sendTelegram = async (htmlMessage) => {
    if (!settings.telegramToken || !settings.telegramChatId) return false;
    try {
      const res = await fetch(
        `https://api.telegram.org/bot${settings.telegramToken}/sendMessage`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: settings.telegramChatId,
            text: htmlMessage,
            parse_mode: "HTML",
          }),
        }
      );
      return res.ok;
    } catch {
      return false;
    }
  };

  const openBooking = (serviceId = null, barberId = null) => {
    setPreSelectedService(serviceId);
    setPreSelectedBarber(barberId);
    setDrawerOpen(true);
  };

  return (
    <AppContext.Provider
      value={{
        theme, setTheme,
        lang, setLang, t,
        settings, setSettings,
        services, setServices,
        barbers, setBarbers,
        gallery, setGallery,
        products, setProducts,
        promos, setPromos,
        reviews, setReviews,
        bookings, setBookings,
        isAdminAuth, setIsAdminAuth,
        toast, showToast,
        formatPrice, sendTelegram,
        drawerOpen, setDrawerOpen,
        preSelectedService, preSelectedBarber,
        openBooking,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
