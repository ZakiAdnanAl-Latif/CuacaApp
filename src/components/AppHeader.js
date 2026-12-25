import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

export default function AppHeader({
  title = 'CuacaKu',
  subtitle = '',
  showBack = false,
  onBack,
  onSearchPress,
  onSettingsPress,
  isFav = false,
  onToggleFavorite,
  palette,
}) {
  return (
    <View style={styles.header}>
      <View style={styles.left}>
        {showBack ? (
          <TouchableOpacity
            onPress={onBack}
            style={[
              styles.iconBtn,
              {
                backgroundColor: palette.surfaceGlass,
                borderColor: palette.surfaceGlassBorder,
              },
            ]}
            accessibilityLabel="Kembali"
            hitSlop={8}
          >
            <Ionicons name="chevron-back" size={22} color="#FFFFFF" />
          </TouchableOpacity>
        ) : (
          <View style={[styles.logoBadge, { backgroundColor: palette.accentSoft, borderColor: palette.surfaceGlassBorder }]}>
            <MaterialCommunityIcons name="weather-partly-rainy" size={22} color={palette.cyan} />
          </View>
        )}

        <View style={styles.titleWrap}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={[styles.subtitle, { color: palette.heroMuted }]} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>

      <View style={styles.actions}>
        {onToggleFavorite ? (
          <TouchableOpacity
            onPress={onToggleFavorite}
            style={[
              styles.iconBtn,
              {
                backgroundColor: isFav ? 'rgba(244, 63, 94, 0.22)' : palette.surfaceGlass,
                borderColor: isFav ? 'rgba(244, 63, 94, 0.45)' : palette.surfaceGlassBorder,
              },
            ]}
            accessibilityLabel={isFav ? 'Hapus dari favorit' : 'Tambah ke favorit'}
            hitSlop={8}
          >
            <Ionicons
              name={isFav ? 'heart' : 'heart-outline'}
              size={20}
              color={isFav ? '#FB7185' : '#FFFFFF'}
            />
          </TouchableOpacity>
        ) : null}

        {onSearchPress ? (
          <TouchableOpacity
            onPress={onSearchPress}
            style={[
              styles.iconBtn,
              {
                backgroundColor: palette.surfaceGlass,
                borderColor: palette.surfaceGlassBorder,
              },
            ]}
            accessibilityLabel="Cari kota"
            hitSlop={8}
          >
            <Ionicons name="search" size={19} color="#FFFFFF" />
          </TouchableOpacity>
        ) : null}

        {onSettingsPress ? (
          <TouchableOpacity
            onPress={onSettingsPress}
            style={[
              styles.iconBtn,
              {
                backgroundColor: palette.surfaceGlass,
                borderColor: palette.surfaceGlassBorder,
              },
            ]}
            accessibilityLabel="Pengaturan"
            hitSlop={8}
          >
            <Ionicons name="options-outline" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 12,
    gap: 10,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  logoBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleWrap: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  subtitle: {
    fontSize: 12,
    marginTop: 1,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
