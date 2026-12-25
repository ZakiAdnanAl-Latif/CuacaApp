import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '../src/context/AppContext';
import { searchCities } from '../src/services/weatherApi';
import { getThemePalette } from '../src/theme/colors';
import {
  KOTA_POPULER,
  formatCityDateTime,
  formatLastUpdated,
  formatTemp,
  getCityKey,
  getWeatherInfo,
  isSameCity,
} from '../src/utils/weather';
import AppHeader from '../src/components/AppHeader';
import UnitToggle from '../src/components/UnitToggle';
import FavoriteCityCard from '../src/components/FavoriteCityCard';
import SettingsModal from '../src/components/SettingsModal';

export default function CariKota({ navigation }) {
  const {
    hydrated,
    unit,
    setUnit,
    themeMode,
    setThemeMode,
    favorites,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    isFavorite,
    lastCity,
    favoritesSummary,
    refreshFavoritesWeather,
    clearWeatherCache,
  } = useApp();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  const [refreshing, setRefreshing] = useState(false);
  const [locating, setLocating] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [bannerMsg, setBannerMsg] = useState('');
  const [nowTick, setNowTick] = useState(Date.now());

  const inputRef = useRef(null);
  const lastRefreshRef = useRef(0);
  const hasAutoFetchedFavRef = useRef(false);

  // Perbarui jam lokal setiap 30 detik
  useEffect(() => {
    const id = setInterval(() => setNowTick(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  const primaryCity = useMemo(() => {
    if (lastCity) return lastCity;
    if (favorites.length > 0) return favorites[0];
    return null;
  }, [lastCity, favorites]);

  const primarySummary = primaryCity ? favoritesSummary[getCityKey(primaryCity)] : null;
  const primaryWeatherInfo = primarySummary?.current
    ? getWeatherInfo(primarySummary.current.weather_code, primarySummary.current.is_day)
    : null;

  const palette = useMemo(
    () => getThemePalette(themeMode, primaryWeatherInfo?.category || 'default'),
    [themeMode, primaryWeatherInfo?.category]
  );

  const localTimeLabel = useMemo(() => {
    void nowTick;
    return formatCityDateTime(7 * 3600);
  }, [nowTick]);

  // Ambil cuaca ringkas untuk semua kota favorit sekali saat hydrated
  useEffect(() => {
    if (!hydrated || hasAutoFetchedFavRef.current) return;
    const targets = [...favorites];
    if (lastCity && !targets.some((c) => isSameCity(c, lastCity))) {
      targets.push(lastCity);
    }
    if (targets.length === 0) return;

    hasAutoFetchedFavRef.current = true;
    refreshFavoritesWeather(targets).then((res) => {
      if (!res.ok) {
        setBannerMsg('Tidak dapat memperbarui cuaca terbaru. Menampilkan data tersimpan.');
      }
    });
  }, [hydrated, favorites, lastCity, refreshFavoritesWeather]);

  // Jika user menambahkan kota favorit baru yang belum punya ringkasan, fetch ringkasannya
  const prevFavCountRef = useRef(0);
  useEffect(() => {
    if (!hydrated) return;
    if (favorites.length > prevFavCountRef.current) {
      const missing = favorites.filter((c) => !favoritesSummary[getCityKey(c)]);
      if (missing.length > 0) {
        refreshFavoritesWeather(missing);
      }
    }
    prevFavCountRef.current = favorites.length;
  }, [hydrated, favorites, favoritesSummary, refreshFavoritesWeather]);

  const onRefresh = useCallback(async () => {
    const targets = [...favorites];
    if (lastCity && !targets.some((c) => isSameCity(c, lastCity))) {
      targets.push(lastCity);
    }
    if (targets.length === 0) return;

    setRefreshing(true);
    setBannerMsg('');
    const result = await refreshFavoritesWeather(targets);
    lastRefreshRef.current = Date.now();
    if (!result.ok) {
      setBannerMsg(result.error || 'Gagal memperbarui data cuaca. Periksa koneksi internet.');
    }
    setRefreshing(false);
  }, [favorites, lastCity, refreshFavoritesWeather]);

  async function handleSearch() {
    const q = query.trim();
    if (!q) return;

    Keyboard.dismiss();
    setSearching(true);
    setSearchError('');
    setHasSearched(true);

    try {
      const data = await searchCities(q);
      setResults(data);
      if (data.length === 0) {
        setSearchError(`Kota "${q}" tidak ditemukan. Coba kata kunci lain.`);
      }
    } catch (err) {
      setResults([]);
      setSearchError(err.message || 'Gagal mencari kota. Periksa koneksi internet.');
    } finally {
      setSearching(false);
    }
  }

  function clearSearch() {
    setQuery('');
    setResults([]);
    setSearchError('');
    setHasSearched(false);
  }

  function openCity(kota) {
    Keyboard.dismiss();
    navigation.navigate('Cuaca', { kota });
  }

  async function handleAutoLocation() {
    if (locating) return;
    setLocating(true);
    setBannerMsg('');

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Izin Lokasi Diperlukan',
          'Aktifkan izin lokasi agar aplikasi dapat mendeteksi cuaca di posisi Anda saat ini.'
        );
        return;
      }

      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const { latitude, longitude } = pos.coords;

      let name = 'Lokasi Saat Ini';
      let admin1 = '';
      let country = 'Indonesia';

      try {
        const placemarks = await Location.reverseGeocodeAsync({ latitude, longitude });
        if (placemarks && placemarks.length > 0) {
          const p = placemarks[0];
          name = p.city || p.subregion || p.district || p.name || name;
          admin1 = p.region || '';
          country = p.country || '';
        }
      } catch {
        // Fallback ke nama generik jika reverse geocoding tidak tersedia
      }

      openCity({
        id: `gps_${latitude.toFixed(3)}_${longitude.toFixed(3)}`,
        name,
        admin1,
        country,
        latitude,
        longitude,
      });
    } catch (err) {
      Alert.alert(
        'Gagal Mendeteksi Lokasi',
        'Pastikan GPS aktif dan coba kembali beberapa saat lagi.'
      );
    } finally {
      setLocating(false);
    }
  }

  async function handleToggleFavorite(kota) {
    const added = await toggleFavorite(kota);
    if (added && !favoritesSummary[getCityKey(kota)]) {
      refreshFavoritesWeather([kota]);
    }
  }

  function handleConfirmRemoveFavorite(kota) {
    Alert.alert(
      'Hapus Favorit',
      `Hapus ${kota.name} dari daftar kota favorit?`,
      [
        { text: 'Batal', style: 'cancel' },
        { text: 'Hapus', style: 'destructive', onPress: () => removeFavorite(kota) },
      ]
    );
  }

  const suggestedCities = useMemo(
    () => KOTA_POPULER.filter((c) => !favorites.some((f) => isSameCity(f, c))),
    [favorites]
  );

  return (
    <LinearGradient colors={palette.gradient} style={styles.flex}>
      <SafeAreaView style={styles.flex} edges={['top', 'left', 'right']}>
        <AppHeader
          title="CuacaKu"
          subtitle={localTimeLabel}
          onSearchPress={() => inputRef.current?.focus()}
          onSettingsPress={() => setSettingsOpen(true)}
          palette={palette}
        />

        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#FFFFFF"
              colors={['#0B2545', '#0284C7']}
            />
          }
        >
          {/* Bar Kontrol: Segmented Control °C / °F & Lokasi Otomatis */}
          <View style={styles.controlsBar}>
            <UnitToggle unit={unit} onChange={setUnit} palette={palette} />

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleAutoLocation}
              disabled={locating}
              style={[
                styles.gpsButton,
                {
                  backgroundColor: palette.surfaceGlass,
                  borderColor: palette.surfaceGlassBorder,
                },
              ]}
            >
              {locating ? (
                <ActivityIndicator size="small" color={palette.cyan} />
              ) : (
                <Ionicons name="locate" size={16} color={palette.cyan} />
              )}
              <Text style={styles.gpsText}>
                {locating ? 'Mencari...' : 'Lokasi Saya'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Kolom Pencarian Kota (Open-Meteo Geocoding API) */}
          <View
            style={[
              styles.searchWrap,
              {
                backgroundColor: palette.surfaceStrong,
                borderColor: palette.cardBorder,
              },
            ]}
          >
            <Ionicons name="search" size={19} color={palette.textMuted} />
            <TextInput
              ref={inputRef}
              style={[styles.searchInput, { color: palette.text }]}
              value={query}
              onChangeText={(txt) => {
                setQuery(txt);
                if (txt.trim() === '') {
                  setResults([]);
                  setSearchError('');
                  setHasSearched(false);
                }
              }}
              placeholder="Cari kota (mis. Kuningan, Bandung)..."
              placeholderTextColor={palette.textMuted}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
              autoCorrect={false}
            />
            {query.length > 0 ? (
              <TouchableOpacity onPress={clearSearch} hitSlop={8}>
                <Ionicons name="close-circle" size={19} color={palette.textMuted} />
              </TouchableOpacity>
            ) : null}
            <TouchableOpacity
              onPress={handleSearch}
              style={[styles.searchBtn, { backgroundColor: palette.accent }]}
            >
              <Text style={styles.searchBtnText}>Cari</Text>
            </TouchableOpacity>
          </View>

          {/* Banner Peringatan Jaringan */}
          {bannerMsg ? (
            <View
              style={[
                styles.banner,
                {
                  backgroundColor: palette.warningSoft,
                  borderColor: 'rgba(251, 191, 36, 0.35)',
                },
              ]}
            >
              <Ionicons name="cloud-offline-outline" size={16} color={palette.warning} />
              <Text style={[styles.bannerText, { color: '#FEF3C7' }]}>{bannerMsg}</Text>
            </View>
          ) : null}

          {/* Hasil Pencarian */}
          {searching ? (
            <View style={styles.searchingBox}>
              <ActivityIndicator size="small" color={palette.cyan} />
              <Text style={styles.searchingText}>Mencari kota di Open-Meteo...</Text>
            </View>
          ) : null}

          {searchError ? (
            <View
              style={[
                styles.errorBox,
                {
                  backgroundColor: palette.dangerSoft,
                  borderColor: 'rgba(248, 113, 113, 0.3)',
                },
              ]}
            >
              <Ionicons name="alert-circle-outline" size={18} color={palette.danger} />
              <Text style={[styles.errorText, { color: '#FEE2E2' }]}>{searchError}</Text>
            </View>
          ) : null}

          {results.length > 0 ? (
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>Hasil Pencarian ({results.length})</Text>
                <TouchableOpacity onPress={clearSearch}>
                  <Text style={[styles.linkText, { color: palette.cyan }]}>Tutup</Text>
                </TouchableOpacity>
              </View>

              {results.map((item) => {
                const fav = isFavorite(item);
                const region = [item.admin1, item.country].filter(Boolean).join(', ');
                return (
                  <TouchableOpacity
                    key={String(item.id)}
                    activeOpacity={0.82}
                    onPress={() => openCity(item)}
                    style={[
                      styles.resultCard,
                      {
                        backgroundColor: palette.surface,
                        borderColor: palette.cardBorder,
                      },
                    ]}
                  >
                    <View style={[styles.resultIcon, { backgroundColor: palette.accentSoft }]}>
                      <Ionicons name="location-outline" size={20} color={palette.accent} />
                    </View>
                    <View style={styles.resultInfo}>
                      <Text style={[styles.resultName, { color: palette.text }]} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text style={[styles.resultRegion, { color: palette.textMuted }]} numberOfLines={1}>
                        {region}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={(e) => {
                        e?.stopPropagation?.();
                        handleToggleFavorite(item);
                      }}
                      hitSlop={10}
                      style={[
                        styles.favToggleBtn,
                        {
                          backgroundColor: fav ? palette.dangerSoft : palette.accentSoft,
                        },
                      ]}
                    >
                      <Ionicons
                        name={fav ? 'heart' : 'heart-outline'}
                        size={18}
                        color={fav ? palette.danger : palette.accent}
                      />
                    </TouchableOpacity>
                  </TouchableOpacity>
                );
              })}
            </View>
          ) : null}

          {/* Kartu Ringkasan Cuaca Terakhir Dilihat / Favorit Utama */}
          {!hasSearched && primaryCity ? (
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => openCity(primaryCity)}
              style={[
                styles.heroPreview,
                {
                  backgroundColor: palette.surfaceGlass,
                  borderColor: palette.surfaceGlassBorder,
                },
              ]}
            >
              <View style={styles.heroTopRow}>
                <View style={styles.heroCityWrap}>
                  <View style={styles.heroBadgeRow}>
                    <Ionicons name="radio-button-on" size={12} color={palette.cyan} />
                    <Text style={styles.heroBadgeText}>
                      {lastCity && isSameCity(primaryCity, lastCity)
                        ? 'Terakhir Dilihat'
                        : 'Favorit Utama'}
                    </Text>
                  </View>
                  <Text style={styles.heroCity} numberOfLines={1}>
                    {primaryCity.name}
                  </Text>
                  {primaryCity.admin1 ? (
                    <Text style={[styles.heroSub, { color: palette.heroMuted }]} numberOfLines={1}>
                      {primaryCity.admin1}
                    </Text>
                  ) : null}
                </View>

                <MaterialCommunityIcons
                  name={primaryWeatherInfo ? primaryWeatherInfo.icon : 'weather-partly-cloudy'}
                  size={56}
                  color={primaryWeatherInfo ? primaryWeatherInfo.accent : '#BAE6FD'}
                />
              </View>

              <View style={styles.heroBottomRow}>
                <View>
                  <Text style={styles.heroTemp}>
                    {primarySummary?.current
                      ? formatTemp(primarySummary.current.temperature_2m, unit, true)
                      : '--°'}
                  </Text>
                  <Text style={[styles.heroCondition, { color: palette.heroMuted }]}>
                    {primaryWeatherInfo ? primaryWeatherInfo.label : 'Ketuk untuk memuat cuaca'}
                  </Text>
                </View>

                <View style={styles.heroMetaRight}>
                  {primarySummary?.daily?.temperature_2m_max?.[0] !== undefined ? (
                    <Text style={styles.heroRange}>
                      ↑ {formatTemp(primarySummary.daily.temperature_2m_max[0], unit)}  ↓{' '}
                      {formatTemp(primarySummary.daily.temperature_2m_min[0], unit)}
                    </Text>
                  ) : null}
                  {primarySummary?.fetchedAt ? (
                    <Text style={[styles.heroUpdated, { color: palette.heroMuted }]}>
                      Diperbarui {formatLastUpdated(primarySummary.fetchedAt)}
                    </Text>
                  ) : null}
                  <View style={[styles.ctaPill, { backgroundColor: palette.accentSoft }]}>
                    <Text style={[styles.ctaText, { color: palette.cyan }]}>Detail Prakiraan</Text>
                    <Ionicons name="arrow-forward" size={13} color={palette.cyan} />
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ) : null}

          {/* Daftar Kota Favorit */}
          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.sectionTitleWrap}>
                <Ionicons name="heart" size={17} color="#FB7185" />
                <Text style={styles.sectionTitle}>Kota Favorit</Text>
                {favorites.length > 0 ? (
                  <View style={[styles.countBadge, { backgroundColor: palette.surfaceGlass }]}>
                    <Text style={styles.countText}>{favorites.length}</Text>
                  </View>
                ) : null}
              </View>

              {favorites.length > 0 ? (
                <Text style={[styles.hintText, { color: palette.heroMuted }]}>
                  Tarik untuk refresh
                </Text>
              ) : null}
            </View>

            {favorites.length === 0 ? (
              <View
                style={[
                  styles.emptyCard,
                  {
                    backgroundColor: palette.surface,
                    borderColor: palette.cardBorder,
                  },
                ]}
              >
                <View style={[styles.emptyIconCircle, { backgroundColor: palette.accentSoft }]}>
                  <MaterialCommunityIcons
                    name="heart-plus-outline"
                    size={32}
                    color={palette.accent}
                  />
                </View>
                <Text style={[styles.emptyTitle, { color: palette.text }]}>
                  Belum Ada Kota Favorit
                </Text>
                <Text style={[styles.emptySubtitle, { color: palette.textSecondary }]}>
                  Simpan kota yang sering Anda pantau agar suhu dan kondisi cuacanya langsung tampil di halaman utama.
                </Text>

                <View style={styles.quickAddRow}>
                  {KOTA_POPULER.map((kota) => (
                    <TouchableOpacity
                      key={String(kota.id)}
                      activeOpacity={0.8}
                      onPress={() => {
                        addFavorite(kota);
                        refreshFavoritesWeather([kota]);
                      }}
                      style={[
                        styles.quickChip,
                        {
                          backgroundColor: palette.accentSoft,
                          borderColor: palette.cardBorder,
                        },
                      ]}
                    >
                      <Ionicons name="add" size={14} color={palette.accent} />
                      <Text style={[styles.quickChipText, { color: palette.text }]}>
                        {kota.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ) : (
              favorites.map((city) => (
                <FavoriteCityCard
                  key={getCityKey(city)}
                  city={city}
                  summary={favoritesSummary[getCityKey(city)]}
                  unit={unit}
                  palette={palette}
                  onPress={() => openCity(city)}
                  onRemove={() => handleConfirmRemoveFavorite(city)}
                />
              ))
            )}
          </View>

          {/* Rekomendasi Kota Populer Indonesia */}
          {suggestedCities.length > 0 && favorites.length > 0 ? (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { marginBottom: 10 }]}>Kota Populer</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.popularScroll}
              >
                {suggestedCities.map((kota) => (
                  <TouchableOpacity
                    key={String(kota.id)}
                    activeOpacity={0.82}
                    onPress={() => openCity(kota)}
                    style={[
                      styles.popularCard,
                      {
                        backgroundColor: palette.surface,
                        borderColor: palette.cardBorder,
                      },
                    ]}
                  >
                    <View style={styles.popularTop}>
                      <Ionicons name="location" size={14} color={palette.accent} />
                      <TouchableOpacity
                        onPress={(e) => {
                          e?.stopPropagation?.();
                          handleToggleFavorite(kota);
                        }}
                        hitSlop={8}
                      >
                        <Ionicons name="heart-outline" size={16} color={palette.textMuted} />
                      </TouchableOpacity>
                    </View>
                    <Text style={[styles.popularName, { color: palette.text }]} numberOfLines={1}>
                      {kota.name}
                    </Text>
                    <Text style={[styles.popularAdmin, { color: palette.textMuted }]} numberOfLines={1}>
                      {kota.admin1}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          ) : null}

          <Text style={[styles.attribution, { color: palette.heroMuted }]}>
            Data cuaca real-time oleh Open-Meteo API
          </Text>
        </ScrollView>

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
    paddingBottom: 32,
  },
  controlsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    gap: 10,
  },
  gpsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  gpsText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    paddingLeft: 14,
    paddingRight: 6,
    paddingVertical: 6,
    gap: 8,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 8,
  },
  searchBtn: {
    borderRadius: 11,
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  searchBtnText: {
    color: '#07162B',
    fontSize: 13.5,
    fontWeight: '700',
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginBottom: 14,
  },
  bannerText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '500',
  },
  searchingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 18,
  },
  searchingText: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13.5,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    marginBottom: 14,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
  section: {
    marginBottom: 22,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 11,
  },
  sectionTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  countBadge: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  countText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  hintText: {
    fontSize: 11.5,
    fontWeight: '500',
  },
  linkText: {
    fontSize: 13,
    fontWeight: '700',
  },
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    marginBottom: 8,
    gap: 11,
  },
  resultIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resultInfo: {
    flex: 1,
  },
  resultName: {
    fontSize: 15.5,
    fontWeight: '700',
  },
  resultRegion: {
    fontSize: 12,
    marginTop: 2,
  },
  favToggleBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroPreview: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 18,
    marginBottom: 22,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  heroCityWrap: {
    flex: 1,
  },
  heroBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 4,
  },
  heroBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#BAE6FD',
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  heroCity: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  heroSub: {
    fontSize: 13,
    marginTop: 2,
  },
  heroBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 14,
  },
  heroTemp: {
    fontSize: 42,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -1,
    lineHeight: 46,
  },
  heroCondition: {
    fontSize: 13.5,
    fontWeight: '600',
    marginTop: 2,
  },
  heroMetaRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  heroRange: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  heroUpdated: {
    fontSize: 11,
  },
  ctaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginTop: 4,
  },
  ctaText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  emptyCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 22,
    alignItems: 'center',
  },
  emptyIconCircle: {
    width: 62,
    height: 62,
    borderRadius: 31,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 16,
  },
  quickAddRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  quickChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  quickChipText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  popularScroll: {
    gap: 10,
    paddingRight: 4,
  },
  popularCard: {
    width: 122,
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
  },
  popularTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  popularName: {
    fontSize: 14,
    fontWeight: '700',
  },
  popularAdmin: {
    fontSize: 11,
    marginTop: 2,
  },
  attribution: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 4,
  },
});
