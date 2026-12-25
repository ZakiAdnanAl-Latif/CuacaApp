import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { formatTemp, getWeatherInfo } from '../utils/weather';

export default function FavoriteCityCard({
  city,
  summary,
  unit = 'C',
  palette,
  onPress,
  onRemove,
}) {
  const current = summary?.current;
  const info = current ? getWeatherInfo(current.weather_code, current.is_day) : null;
  const region = [city.admin1, city.country].filter(Boolean).join(', ');

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={onPress}
      style={[
        styles.card,
        {
          backgroundColor: palette.surface,
          borderColor: palette.cardBorder,
        },
      ]}
    >
      <View style={styles.left}>
        <View style={[styles.iconBox, { backgroundColor: palette.accentSoft }]}>
          <MaterialCommunityIcons
            name={info ? info.icon : 'map-marker-outline'}
            size={28}
            color={info ? info.accent : palette.accent}
          />
        </View>

        <View style={styles.infoCol}>
          <Text style={[styles.cityName, { color: palette.text }]} numberOfLines={1}>
            {city.name}
          </Text>
          <Text style={[styles.region, { color: palette.textMuted }]} numberOfLines={1}>
            {region || `${city.latitude.toFixed(2)}, ${city.longitude.toFixed(2)}`}
          </Text>
          <Text style={[styles.condition, { color: palette.accent }]} numberOfLines={1}>
            {info ? info.label : 'Ketuk untuk melihat cuaca'}
          </Text>
        </View>
      </View>

      <View style={styles.right}>
        <Text style={[styles.temp, { color: palette.text }]}>
          {current ? formatTemp(current.temperature_2m, unit, true) : '--°'}
        </Text>

        <TouchableOpacity
          onPress={(e) => {
            e?.stopPropagation?.();
            onRemove();
          }}
          hitSlop={10}
          style={[styles.deleteBtn, { backgroundColor: palette.dangerSoft }]}
          accessibilityLabel={`Hapus ${city.name} dari favorit`}
        >
          <Ionicons name="heart" size={16} color={palette.danger} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 18,
    borderWidth: 1,
    paddingVertical: 13,
    paddingHorizontal: 14,
    marginBottom: 10,
    gap: 10,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoCol: {
    flex: 1,
  },
  cityName: {
    fontSize: 16,
    fontWeight: '700',
  },
  region: {
    fontSize: 11.5,
    marginTop: 1,
  },
  condition: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 3,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  temp: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  deleteBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
