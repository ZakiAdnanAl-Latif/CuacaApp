import { StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { formatVisibility, getUvCategory, getWindDirection } from '../utils/weather';

function DetailCard({ icon, iconColor, label, value, hint, palette }) {
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: palette.surface,
          borderColor: palette.cardBorder,
        },
      ]}
    >
      <View style={styles.cardHeader}>
        <View style={[styles.iconWrap, { backgroundColor: palette.accentSoft }]}>
          <MaterialCommunityIcons name={icon} size={18} color={iconColor || palette.accent} />
        </View>
        <Text style={[styles.label, { color: palette.textMuted }]} numberOfLines={1}>
          {label}
        </Text>
      </View>
      <Text style={[styles.value, { color: palette.text }]} numberOfLines={1}>
        {value}
      </Text>
      {hint ? (
        <Text style={[styles.hint, { color: palette.textSecondary }]} numberOfLines={1}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

export default function WeatherDetailsGrid({ current, hourly, currentHourIndex, palette }) {
  const humidity = current?.relative_humidity_2m;
  const windSpeed = current?.wind_speed_10m;
  const windDir = getWindDirection(current?.wind_direction_10m);
  const pressure = current?.surface_pressure;
  const precipitationProb = hourly?.precipitation_probability?.[currentHourIndex];
  const precipitationNow = current?.precipitation;
  const visibility = hourly?.visibility?.[currentHourIndex];
  const uvIndex = hourly?.uv_index?.[currentHourIndex];

  const items = [
    {
      key: 'humidity',
      icon: 'water-percent',
      iconColor: '#38BDF8',
      label: 'Kelembapan',
      value: humidity !== undefined && humidity !== null ? `${Math.round(humidity)}%` : '--%',
      hint: humidity >= 80 ? 'Sangat lembap' : humidity >= 50 ? 'Nyaman' : 'Cukup kering',
    },
    {
      key: 'wind',
      icon: 'weather-windy',
      iconColor: '#22D3EE',
      label: 'Angin',
      value: windSpeed !== undefined && windSpeed !== null ? `${Math.round(windSpeed)} km/j` : '-- km/j',
      hint: `Arah ${windDir}`,
    },
    {
      key: 'pressure',
      icon: 'gauge',
      iconColor: '#818CF8',
      label: 'Tekanan Udara',
      value: pressure !== undefined && pressure !== null ? `${Math.round(pressure)} hPa` : '-- hPa',
      hint: pressure >= 1013 ? 'Normal tinggi' : 'Normal rendah',
    },
    {
      key: 'visibility',
      icon: 'eye-outline',
      iconColor: '#67E8F9',
      label: 'Jarak Pandang',
      value: formatVisibility(visibility),
      hint: visibility >= 10000 ? 'Sangat jelas' : visibility >= 5000 ? 'Baik' : 'Terbatas',
    },
    {
      key: 'uv',
      icon: 'white-balance-sunny',
      iconColor: '#FBBF24',
      label: 'Indeks UV',
      value: uvIndex !== undefined && uvIndex !== null ? `${uvIndex.toFixed(1)}` : '--',
      hint: getUvCategory(uvIndex),
    },
    {
      key: 'rain',
      icon: 'weather-rainy',
      iconColor: '#60A5FA',
      label: 'Peluang Hujan',
      value:
        precipitationProb !== undefined && precipitationProb !== null
          ? `${Math.round(precipitationProb)}%`
          : '--%',
      hint:
        precipitationNow !== undefined && precipitationNow !== null
          ? `Curah ${precipitationNow.toFixed(1)} mm`
          : 'Saat ini',
    },
  ];

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Detail Cuaca</Text>
      <View style={styles.grid}>
        {items.map((item) => (
          <DetailCard
            key={item.key}
            icon={item.icon}
            iconColor={item.iconColor}
            label={item.label}
            value={item.value}
            hint={item.hint}
            palette={palette}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 12,
    letterSpacing: 0.2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },
  card: {
    width: '48.6%',
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  iconWrap: {
    width: 30,
    height: 30,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  value: {
    fontSize: 21,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  hint: {
    fontSize: 11.5,
    marginTop: 3,
    fontWeight: '500',
  },
});
