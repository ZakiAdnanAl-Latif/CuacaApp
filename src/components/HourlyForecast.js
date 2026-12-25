import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import {
  formatHourLabel,
  formatTemp,
  getWeatherInfo,
  isIsoDaytime,
} from '../utils/weather';

export default function HourlyForecast({
  hourly,
  startIndex = 0,
  unit = 'C',
  timezoneLabel = '',
  palette,
}) {
  if (!hourly || !Array.isArray(hourly.time) || hourly.time.length === 0) {
    return null;
  }

  const end = Math.min(startIndex + 24, hourly.time.length);
  const items = [];
  for (let i = startIndex; i < end; i++) {
    items.push({
      time: hourly.time[i],
      temp: hourly.temperature_2m?.[i],
      feelsLike: hourly.apparent_temperature?.[i],
      humidity: hourly.relative_humidity_2m?.[i],
      rainProb: hourly.precipitation_probability?.[i] ?? 0,
      precipitation: hourly.precipitation?.[i] ?? 0,
      weatherCode: hourly.weather_code?.[i] ?? 0,
      windSpeed: hourly.wind_speed_10m?.[i],
      isCurrent: i === startIndex,
    });
  }

  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>Prakiraan 24 Jam</Text>
        {timezoneLabel ? (
          <View style={[styles.tzBadge, { backgroundColor: palette.surfaceGlass, borderColor: palette.surfaceGlassBorder }]}>
            <Text style={styles.tzText}>Waktu lokal • {timezoneLabel}</Text>
          </View>
        ) : null}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {items.map((item) => {
          const info = getWeatherInfo(item.weatherCode, isIsoDaytime(item.time));
          const highlightRain = item.rainProb >= 50;

          return (
            <View
              key={item.time}
              style={[
                styles.item,
                {
                  backgroundColor: item.isCurrent ? palette.accentSoft : palette.surface,
                  borderColor: item.isCurrent
                    ? palette.cyan
                    : highlightRain
                      ? 'rgba(56, 189, 248, 0.45)'
                      : palette.cardBorder,
                },
                item.isCurrent && styles.itemCurrent,
              ]}
            >
              <Text
                style={[
                  styles.hourText,
                  { color: item.isCurrent ? '#FFFFFF' : palette.textSecondary },
                  item.isCurrent && styles.boldText,
                ]}
              >
                {item.isCurrent ? 'Skrg' : formatHourLabel(item.time)}
              </Text>

              <MaterialCommunityIcons
                name={info.icon}
                size={28}
                color={info.accent}
                style={styles.icon}
              />

              <Text style={[styles.tempText, { color: item.isCurrent ? '#FFFFFF' : palette.text }]}>
                {formatTemp(item.temp, unit)}
              </Text>

              <View style={styles.metaRow}>
                <MaterialCommunityIcons
                  name="water"
                  size={12}
                  color={item.rainProb > 0 ? '#38BDF8' : palette.textMuted}
                />
                <Text
                  style={[
                    styles.metaText,
                    { color: item.rainProb >= 40 ? '#38BDF8' : item.isCurrent ? '#E0F2FE' : palette.textMuted },
                  ]}
                >
                  {Math.round(item.rainProb)}%
                </Text>
              </View>

              <View style={styles.metaRow}>
                <MaterialCommunityIcons
                  name="weather-windy"
                  size={11}
                  color={item.isCurrent ? '#BAE6FD' : palette.textMuted}
                />
                <Text
                  style={[
                    styles.metaText,
                    { color: item.isCurrent ? '#E0F2FE' : palette.textMuted },
                  ]}
                >
                  {item.windSpeed !== undefined && item.windSpeed !== null
                    ? `${Math.round(item.windSpeed)}`
                    : '-'}
                </Text>
              </View>
            </View>
          );
        })}
      </ScrollView>
      <Text style={[styles.footnote, { color: palette.heroMuted }]}>
        Geser untuk melihat 24 jam ke depan • Angka bawah: kecepatan angin (km/j)
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 20,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  tzBadge: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tzText: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
  },
  scrollContent: {
    paddingRight: 4,
    gap: 10,
  },
  item: {
    width: 74,
    borderRadius: 18,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  itemCurrent: {
    borderWidth: 1.5,
  },
  hourText: {
    fontSize: 12,
    fontWeight: '600',
  },
  boldText: {
    fontWeight: '700',
  },
  icon: {
    marginVertical: 8,
  },
  tempText: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 2,
  },
  metaText: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  footnote: {
    fontSize: 11,
    marginTop: 8,
    paddingHorizontal: 2,
  },
});
