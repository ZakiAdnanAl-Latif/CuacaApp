import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '../src/context/AppContext';
import { fetchCityWeather } from '../src/services/weatherApi';
import { getThemePalette } from '../src/theme/colors';
import {
  findCurrentHourIndex,
  formatCityDateTime,
  formatLastUpdated,
  formatTemp,
  formatTimezoneLabel,
  getWeatherInfo,
} from '../src/utils/weather';
import AppHeader from '../src/components/AppHeader';
import UnitToggle from '../src/components/UnitToggle';
import HourlyForecast from '../src/components/HourlyForecast';
import WeatherDetailsGrid from '../src/components/WeatherDetailsGrid';
import DailyForecast from '../src/components/DailyForecast';
import LoadingSkeleton from '../src/components/LoadingSkeleton';
import SettingsModal from '../src/components/SettingsModal';

export default function Cuaca({ route, navigation }) {
  const { kota } = route.params;
  const {
    unit,
    setUnit,
    themeMode,
    setThemeMode,
    isFavorite,
    toggleFavorite,
    setLastCity,
    getCachedWeather,
    saveWeatherCache,
    clearWeatherCache,
  } = useApp();

  const [data, setData] = useState(null);
  const [fetchedAt, setFetchedAt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [isOffline, setIsOffline] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [nowTick, setNowTick] = useState(Date.now());

  const isFetchingRef = useRef(false);
  const dataRef = useRef(data);
  dataRef.current = data;

  // Simpan kota sebagai terakhir dilihat agar tampil di beranda
  useEffect(() => {
    setLastCity(kota);
  }, [kota, setLastCity]);

  // Update waktu lokal kota tiap 30 detik
  useEffect(() => {
    const id = setInterval(() => setNowTick(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  const loadWeather = useCallback(
    async ({ isManualRefresh = false } = {}) => {
      if (isFetchingRef.current) return;
      isFetchingRef.current = true;

      if (isManualRefresh) {
        setRefreshing(true);
      } else if (!dataRef.current) {
        const cached = getCachedWeather(kota);
        if (cached?.data) {
          setData(cached.data);
          setFetchedAt(cached.fetchedAt);
          setLoading(false);
        } else {
          setLoading(true);
        }
      }

      setError('');

      try {
        const result = await fetchCityWeather(kota.latitude, kota.longitude);
        setData(result);
        setFetchedAt(Date.now());
        setIsOffline(false);
        await saveWeatherCache(kota, result);
      } catch (err) {
        const hasExisting = Boolean(dataRef.current || getCachedWeather(kota)?.data);
        if (hasExisting) {
          setIsOffline(true);
          setError(err.message || 'Gagal memperbarui cuaca. Menampilkan data tersimpan.');
        } else {
          setError(err.message || 'Gagal mengambil data cuaca. Periksa koneksi internet.');
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
        isFetchingRef.current = false;
      }
    },
    [kota, getCachedWeather, saveWeatherCache]
  );

  useEffect(() => {
    loadWeather({ isManualRefresh: false });
  }, [kota.latitude, kota.longitude, loadWeather]);

  const current = data?.current;
  const hourly = data?.hourly;
  const daily = data?.daily;

  const weatherInfo = useMemo(
    () => (current ? getWeatherInfo(current.weather_code, current.is_day) : null),
    [current]
  );

  const palette = useMemo(
    () => getThemePalette(themeMode, weatherInfo?.category || 'default'),
    [themeMode, weatherInfo?.category]
  );

  const currentHourIndex = useMemo(
    () => findCurrentHourIndex(hourly?.time, current?.time),
    [hourly?.time, current?.time]
  );

  const timezoneLabel = useMemo(
    () => (data ? formatTimezoneLabel(data.timezone, data.utc_offset_seconds) : ''),
    [data]
  );

  const localSubtitle = useMemo(() => {
    void nowTick;
    if (!data) return [kota.admin1, kota.country].filter(Boolean).join(', ');
    return `${formatCityDateTime(data.utc_offset_seconds)} ${timezoneLabel}`;
  }, [nowTick, data, kota.admin1, kota.country, timezoneLabel]);

  const fav = isFavorite(kota);
  const locationMeta = [kota.admin1, kota.country].filter(Boolean).join(', ');

  return (
    <LinearGradient colors={palette.gradient} style={styles.flex}>
      <SafeAreaView style={styles.flex} edges={['top', 'left', 'right']}>
        <AppHeader
          title={kota.name}
          subtitle={localSubtitle}
          showBack
          onBack={() => navigation.goBack()}
          isFav={fav}
          onToggleFavorite={() => toggleFavorite(kota)}
          onSearchPress={() => navigation.navigate('CariKota')}
          onSettingsPress={() => setSettingsOpen(true)}
          palette={palette}
        />

        {loading && !data ? (
          <ScrollView showsVerticalScrollIndicator={false}>
            <LoadingSkeleton palette={palette} />
          </ScrollView>
        ) : !data && error ? (
          <View style={styles.errorState}>
            <View style={[styles.errorIconWrap, { backgroundColor: palette.dangerSoft }]}>
              <Ionicons name="cloud-offline-outline" size={44} color={palette.danger} />
            </View>
            <Text style={styles.errorTitle}>Tidak Dapat Memuat Cuaca</Text>
            <Text style={[styles.errorMessage, { color: palette.heroMuted }]}>{error}</Text>
            <TouchableOpacity
              style={[styles.retryBtn, { backgroundColor: palette.accent }]}
              onPress={() => loadWeather({ isManualRefresh: false })}
            >
              <Ionicons name="refresh" size={18} color="#07162B" />
              <Text style={styles.retryText}>Coba Lagi</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => loadWeather({ isManualRefresh: true })}
                tintColor="#FFFFFF"
                colors={['#0B2545', '#0284C7']}
              />
            }
          >
            {/* Banner Offline / Gagal Refresh */}
            {error ? (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => loadWeather({ isManualRefresh: true })}
                style={[
                  styles.offlineBanner,
                  {
                    backgroundColor: palette.warningSoft,
                    borderColor: 'rgba(251, 191, 36, 0.35)',
                  },
                ]}
              >
                <Ionicons name="cloud-offline-outline" size={16} color={palette.warning} />
                <Text style={styles.offlineText} numberOfLines={2}>
                  {isOffline
                    ? `Mode offline • Menampilkan data terakhir (${formatLastUpdated(fetchedAt)}). Ketuk untuk coba lagi.`
                    : error}
                </Text>
              </TouchableOpacity>
            ) : null}

            {/* B. Current Weather Hero Card */}
            <View
              style={[
                styles.heroCard,
                {
                  backgroundColor: palette.surfaceGlass,
                  borderColor: palette.surfaceGlassBorder,
                },
              ]}
            >
              <View style={styles.heroHeaderRow}>
                <View style={styles.locationWrap}>
                  <Ionicons name="location" size={14} color={palette.cyan} />
                  <Text style={styles.locationText} numberOfLines={1}>
                    {locationMeta || `${Number(kota.latitude).toFixed(2)}, ${Number(kota.longitude).toFixed(2)}`}
                  </Text>
                </View>
                <UnitToggle unit={unit} onChange={setUnit} palette={palette} compact />
              </View>

              <View style={styles.heroMainRow}>
                <View style={styles.heroTempCol}>
                  <Text style={styles.heroTemp}>
                    {formatTemp(current?.temperature_2m, unit, true)}
                  </Text>
                  <Text style={styles.heroCondition}>{weatherInfo?.label || '-'}</Text>
                </View>

                <MaterialCommunityIcons
                  name={weatherInfo?.icon || 'weather-cloudy'}
                  size={84}
                  color={weatherInfo?.accent || '#BAE6FD'}
                />
              </View>

              <View style={[styles.heroDivider, { backgroundColor: palette.surfaceGlassBorder }]} />

              <View style={styles.heroStatsRow}>
                <View style={styles.heroStatItem}>
                  <Text style={[styles.heroStatLabel, { color: palette.heroMuted }]}>
                    Terasa seperti
                  </Text>
                  <Text style={styles.heroStatValue}>
                    {formatTemp(current?.apparent_temperature, unit, true)}
                  </Text>
                </View>

                <View style={styles.heroStatItem}>
                  <Text style={[styles.heroStatLabel, { color: palette.heroMuted }]}>
                    Maks / Min
                  </Text>
                  <Text style={styles.heroStatValue}>
                    ↑ {formatTemp(daily?.temperature_2m_max?.[0], unit)}  ↓{' '}
                    {formatTemp(daily?.temperature_2m_min?.[0], unit)}
                  </Text>
                </View>

                <View style={styles.heroStatItemRight}>
                  <Text style={[styles.heroStatLabel, { color: palette.heroMuted }]}>
                    Diperbarui
                  </Text>
                  <Text style={styles.heroStatValue}>{formatLastUpdated(fetchedAt)}</Text>
                </View>
              </View>
            </View>

            {/* D. Hourly Forecast (24 Jam, Horizontal Scroll) */}
            <HourlyForecast
              hourly={hourly}
              startIndex={currentHourIndex}
              unit={unit}
              timezoneLabel={timezoneLabel}
              palette={palette}
            />

            {/* C. Weather Details (6 Kartu Informasi) */}
            <WeatherDetailsGrid
              current={current}
              hourly={hourly}
              currentHourIndex={currentHourIndex}
              palette={palette}
            />

            {/* E. Daily Forecast (7 Hari) */}
            <DailyForecast daily={daily} unit={unit} palette={palette} />

            {/* Sumber & Petunjuk */}
            <View style={styles.footerBox}>
              <Text style={[styles.footerText, { color: palette.heroMuted }]}>
                Tarik ke bawah untuk memperbarui • Sumber: Open-Meteo API
              </Text>
              <Text style={[styles.footerSub, { color: palette.heroMuted }]}>
                Zona waktu kota: {data?.timezone || 'auto'} ({timezoneLabel})
              </Text>
            </View>
          </ScrollView>
        )}

        <SettingsModal
          visible={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          unit={unit}
          onChangeUnit={setUnit}
          themeMode={themeMode}
          onChangeTheme={setThemeMode}
          onClearCache={clearWeatherCache}
          palette={palette}
        />
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 4,
    paddingBottom: 34,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
  },
  offlineText: {
    flex: 1,
    color: '#FEF3C7',
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 17,
  },
  heroCard: {
    borderRadius: 26,
    borderWidth: 1,
    padding: 20,
    marginBottom: 20,
  },
  heroHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 10,
  },
  locationWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flex: 1,
  },
  locationText: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  heroMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 6,
  },
  heroTempCol: {
    flex: 1,
  },
  heroTemp: {
    fontSize: 66,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -2,
    lineHeight: 72,
  },
  heroCondition: {
    fontSize: 19,
    fontWeight: '600',
    color: '#E0F2FE',
    marginTop: 2,
  },
  heroDivider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 16,
  },
  heroStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroStatItem: {
    flex: 1,
  },
  heroStatItemRight: {
    alignItems: 'flex-end',
  },
  heroStatLabel: {
    fontSize: 11,
    fontWeight: '500',
    marginBottom: 3,
  },
  heroStatValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  errorState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  errorIconWrap: {
    width: 82,
    height: 82,
    borderRadius: 41,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 22,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 14,
  },
  retryText: {
    color: '#07162B',
    fontSize: 14.5,
    fontWeight: '700',
  },
  footerBox: {
    alignItems: 'center',
    paddingTop: 4,
    gap: 3,
  },
  footerText: {
    fontSize: 11.5,
    fontWeight: '500',
  },
  footerSub: {
    fontSize: 11,
    opacity: 0.85,
  },
});
