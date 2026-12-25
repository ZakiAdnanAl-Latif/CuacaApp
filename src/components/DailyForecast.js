import { StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import {
  formatDailyDay,
  formatShortDate,
  formatTemp,
  getWeatherInfo,
} from '../utils/weather';

export default function DailyForecast({ daily, unit = 'C', palette }) {
  if (!daily || !Array.isArray(daily.time) || daily.time.length === 0) {
    return null;
  }

  const mins = daily.temperature_2m_min.filter((v) => v !== null && v !== undefined);
  const maxs = daily.temperature_2m_max.filter((v) => v !== null && v !== undefined);
  const globalMin = Math.min(...mins);
  const globalMax = Math.max(...maxs);
  const totalRange = Math.max(globalMax - globalMin, 1);

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Prakiraan 7 Hari</Text>
      <View
        style={[
          styles.card,
          {
            backgroundColor: palette.surface,
            borderColor: palette.cardBorder,
          },
        ]}
      >
        {daily.time.map((tgl, i) => {
          const minC = daily.temperature_2m_min[i];
          const maxC = daily.temperature_2m_max[i];
          const rainProb = daily.precipitation_probability_max?.[i] ?? 0;
          const info = getWeatherInfo(daily.weather_code[i], 1);

          const leftPct = Math.max(0, Math.min(100, ((minC - globalMin) / totalRange) * 100));
          const widthPct = Math.max(10, Math.min(100 - leftPct, ((maxC - minC) / totalRange) * 100));
          const isLast = i === daily.time.length - 1;

          return (
            <View
              key={tgl}
              style={[
                styles.row,
                !isLast && {
                  borderBottomWidth: StyleSheet.hairlineWidth,
                  borderBottomColor: palette.cardBorder,
                },
              ]}
            >
              <View style={styles.dayCol}>
                <Text style={[styles.dayText, { color: palette.text }]} numberOfLines={1}>
                  {formatDailyDay(tgl, i)}
                </Text>
                <Text style={[styles.dateText, { color: palette.textMuted }]}>
                  {formatShortDate(tgl)}
                </Text>
              </View>

              <View style={styles.iconCol}>
                <MaterialCommunityIcons name={info.icon} size={24} color={info.accent} />
                {rainProb >= 20 ? (
                  <Text style={styles.rainText}>{Math.round(rainProb)}%</Text>
                ) : null}
              </View>

              <Text style={[styles.conditionText, { color: palette.textSecondary }]} numberOfLines={1}>
                {info.shortLabel}
              </Text>

              <View style={styles.tempCol}>
                <Text style={[styles.minText, { color: palette.textMuted }]}>
                  {formatTemp(minC, unit)}
                </Text>
                <View style={[styles.barTrack, { backgroundColor: palette.accentSoft }]}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        left: `${leftPct}%`,
                        width: `${widthPct}%`,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.maxText, { color: palette.text }]}>
                  {formatTemp(maxC, unit)}
                </Text>
              </View>
            </View>
          );
        })}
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
  card: {
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  dayCol: {
    width: 62,
  },
  dayText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  dateText: {
    fontSize: 11,
    marginTop: 1,
  },
  iconCol: {
    width: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rainText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#38BDF8',
    marginTop: 1,
  },
  conditionText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '500',
  },
  tempCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    width: 118,
    justifyContent: 'flex-end',
  },
  minText: {
    fontSize: 12.5,
    fontWeight: '600',
    width: 28,
    textAlign: 'right',
  },
  maxText: {
    fontSize: 13,
    fontWeight: '700',
    width: 28,
    textAlign: 'right',
  },
  barTrack: {
    flex: 1,
    height: 5,
    borderRadius: 999,
    overflow: 'hidden',
    position: 'relative',
  },
  barFill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    borderRadius: 999,
    backgroundColor: '#38BDF8',
  },
});
