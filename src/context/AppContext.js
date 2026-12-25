import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchBatchCurrentWeather } from '../services/weatherApi';
import { getCityKey, isSameCity } from '../utils/weather';

const STORAGE_KEYS = {
  UNIT: '@cuaca_unit_v1',
  THEME: '@cuaca_theme_v1',
  FAVORITES: '@cuaca_favorites_v1',
  LAST_CITY: '@cuaca_last_city_v1',
  CACHE: '@cuaca_weather_cache_v1',
};

const MAX_CACHE_ENTRIES = 12;

const AppContext = createContext(null);

function normalizeCity(kota) {
  return {
    id: kota.id ?? `${Number(kota.latitude).toFixed(3)}_${Number(kota.longitude).toFixed(3)}`,
    name: kota.name || 'Lokasi Tanpa Nama',
    admin1: kota.admin1 || '',
    country: kota.country || '',
    country_code: kota.country_code || '',
    latitude: Number(kota.latitude),
    longitude: Number(kota.longitude),
  };
}

export function AppProvider({ children }) {
  const [hydrated, setHydrated] = useState(false);
  const [unit, setUnitState] = useState('C');
  const [themeMode, setThemeModeState] = useState('dark');
  const [favorites, setFavorites] = useState([]);
  const [lastCity, setLastCityState] = useState(null);
  const [weatherCache, setWeatherCache] = useState({});
  const [favoritesSummary, setFavoritesSummary] = useState({});
  const [loadingFavoritesWeather, setLoadingFavoritesWeather] = useState(false);

  const cacheRef = useRef(weatherCache);
  cacheRef.current = weatherCache;
  const favoritesRef = useRef(favorites);
  favoritesRef.current = favorites;

  // Muat seluruh preferensi & cache dari AsyncStorage saat aplikasi dibuka
  useEffect(() => {
    let active = true;
    async function loadStorage() {
      try {
        const entries = await AsyncStorage.multiGet([
          STORAGE_KEYS.UNIT,
          STORAGE_KEYS.THEME,
          STORAGE_KEYS.FAVORITES,
          STORAGE_KEYS.LAST_CITY,
          STORAGE_KEYS.CACHE,
        ]);
        if (!active) return;

        const map = Object.fromEntries(entries);
        if (map[STORAGE_KEYS.UNIT] === 'F' || map[STORAGE_KEYS.UNIT] === 'C') {
          setUnitState(map[STORAGE_KEYS.UNIT]);
        }
        if (map[STORAGE_KEYS.THEME] === 'light' || map[STORAGE_KEYS.THEME] === 'dark') {
          setThemeModeState(map[STORAGE_KEYS.THEME]);
        }
        if (map[STORAGE_KEYS.FAVORITES]) {
          const parsed = JSON.parse(map[STORAGE_KEYS.FAVORITES]);
          if (Array.isArray(parsed)) setFavorites(parsed);
        }
        if (map[STORAGE_KEYS.LAST_CITY]) {
          setLastCityState(JSON.parse(map[STORAGE_KEYS.LAST_CITY]));
        }
        if (map[STORAGE_KEYS.CACHE]) {
          const parsedCache = JSON.parse(map[STORAGE_KEYS.CACHE]);
          if (parsedCache && typeof parsedCache === 'object') {
            setWeatherCache(parsedCache);
            // Seed ringkasan favorit dari cache agar instan saat offline
            const initialSummary = {};
            Object.entries(parsedCache).forEach(([key, val]) => {
              if (val?.data?.current) {
                initialSummary[key] = {
                  current: val.data.current,
                  daily: val.data.daily,
                  fetchedAt: val.fetchedAt,
                  fromCache: true,
                };
              }
            });
            setFavoritesSummary(initialSummary);
          }
        }
      } catch (err) {
        console.warn('Gagal memuat penyimpanan lokal:', err);
      } finally {
        if (active) setHydrated(true);
      }
    }
    loadStorage();
    return () => {
      active = false;
    };
  }, []);

  const setUnit = useCallback(async (nextUnit) => {
    const valid = nextUnit === 'F' ? 'F' : 'C';
    setUnitState(valid);
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.UNIT, valid);
    } catch (err) {
      console.warn('Gagal menyimpan satuan suhu:', err);
    }
  }, []);

  const setThemeMode = useCallback(async (nextMode) => {
    const valid = nextMode === 'light' ? 'light' : 'dark';
    setThemeModeState(valid);
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.THEME, valid);
    } catch (err) {
      console.warn('Gagal menyimpan mode tema:', err);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeMode(themeMode === 'dark' ? 'light' : 'dark');
  }, [themeMode, setThemeMode]);

  const persistFavorites = useCallback(async (nextList) => {
    setFavorites(nextList);
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(nextList));
    } catch (err) {
      console.warn('Gagal menyimpan kota favorit:', err);
    }
  }, []);

  const isFavorite = useCallback(
    (kota) => favorites.some((item) => isSameCity(item, kota)),
    [favorites]
  );

  const addFavorite = useCallback(
    async (kota) => {
      if (!kota) return false;
      const clean = normalizeCity(kota);
      if (favoritesRef.current.some((item) => isSameCity(item, clean))) {
        return false; // Cegah duplikasi
      }
      const nextList = [clean, ...favoritesRef.current];
      await persistFavorites(nextList);
      return true;
    },
    [persistFavorites]
  );

  const removeFavorite = useCallback(
    async (kota) => {
      if (!kota) return;
      const nextList = favoritesRef.current.filter((item) => !isSameCity(item, kota));
      await persistFavorites(nextList);
    },
    [persistFavorites]
  );

  const toggleFavorite = useCallback(
    async (kota) => {
      if (!kota) return false;
      if (favoritesRef.current.some((item) => isSameCity(item, kota))) {
        await removeFavorite(kota);
        return false;
      }
      await addFavorite(kota);
      return true;
    },
    [addFavorite, removeFavorite]
  );

  const setLastCity = useCallback(async (kota) => {
    if (!kota) return;
    const clean = normalizeCity(kota);
    setLastCityState(clean);
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.LAST_CITY, JSON.stringify(clean));
    } catch (err) {
      console.warn('Gagal menyimpan kota terakhir:', err);
    }
  }, []);

  const getCachedWeather = useCallback((kota) => {
    const key = getCityKey(kota);
    return cacheRef.current[key] || null;
  }, []);

  const saveWeatherCache = useCallback(async (kota, data) => {
    const key = getCityKey(kota);
    if (!key || !data) return;
    const fetchedAt = Date.now();
    const nextCache = {
      ...cacheRef.current,
      [key]: { data, fetchedAt },
    };

    // Pangkas cache terlama agar ukuran AsyncStorage tetap efisien
    const keys = Object.keys(nextCache);
    if (keys.length > MAX_CACHE_ENTRIES) {
      keys
        .sort((a, b) => (nextCache[a]?.fetchedAt || 0) - (nextCache[b]?.fetchedAt || 0))
        .slice(0, keys.length - MAX_CACHE_ENTRIES)
        .forEach((oldKey) => {
          delete nextCache[oldKey];
        });
    }

    setWeatherCache(nextCache);
    setFavoritesSummary((prev) => ({
      ...prev,
      [key]: {
        current: data.current,
        daily: data.daily,
        fetchedAt,
        fromCache: false,
      },
    }));

    try {
      await AsyncStorage.setItem(STORAGE_KEYS.CACHE, JSON.stringify(nextCache));
    } catch (err) {
      console.warn('Gagal menyimpan cache cuaca:', err);
    }
  }, []);

  const clearWeatherCache = useCallback(async () => {
    setWeatherCache({});
    setFavoritesSummary({});
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.CACHE);
    } catch (err) {
      console.warn('Gagal menghapus cache cuaca:', err);
    }
  }, []);

  const refreshFavoritesWeather = useCallback(async (targetCities) => {
    const list = targetCities ?? favoritesRef.current;
    if (!Array.isArray(list) || list.length === 0) return { ok: true, fromCache: false };

    setLoadingFavoritesWeather(true);
    try {
      const results = await fetchBatchCurrentWeather(list);
      const now = Date.now();
      setFavoritesSummary((prev) => {
        const next = { ...prev };
        list.forEach((city, idx) => {
          const item = results[idx];
          if (item?.current) {
            next[getCityKey(city)] = {
              current: item.current,
              daily: item.daily,
              fetchedAt: now,
              fromCache: false,
            };
          }
        });
        return next;
      });
      return { ok: true, fromCache: false };
    } catch (err) {
      return { ok: false, error: err.message || 'Gagal memperbarui cuaca favorit.' };
    } finally {
      setLoadingFavoritesWeather(false);
    }
  }, []);

  const value = useMemo(
    () => ({
      hydrated,
      unit,
      setUnit,
      themeMode,
      setThemeMode,
      toggleTheme,
      favorites,
      addFavorite,
      removeFavorite,
      toggleFavorite,
      isFavorite,
      lastCity,
      setLastCity,
      getCachedWeather,
      saveWeatherCache,
      clearWeatherCache,
      favoritesSummary,
      loadingFavoritesWeather,
      refreshFavoritesWeather,
    }),
    [
      hydrated,
      unit,
      setUnit,
      themeMode,
      setThemeMode,
      toggleTheme,
      favorites,
      addFavorite,
      removeFavorite,
      toggleFavorite,
      isFavorite,
      lastCity,
      setLastCity,
      getCachedWeather,
      saveWeatherCache,
      clearWeatherCache,
      favoritesSummary,
      loadingFavoritesWeather,
      refreshFavoritesWeather,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp harus digunakan di dalam AppProvider');
  }
  return ctx;
}
