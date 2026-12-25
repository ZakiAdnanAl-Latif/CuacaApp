import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

export default function SettingsModal({
  visible,
  onClose,
  unit,
  onChangeUnit,
  themeMode,
  onChangeTheme,
  onClearCache,
  palette,
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable
          style={[
            styles.sheet,
            {
              backgroundColor: palette.sheetBg,
              borderColor: palette.cardBorder,
            },
          ]}
          onPress={() => {}}
        >
          <View style={styles.handle} />

          <View style={styles.titleRow}>
            <Text style={[styles.title, { color: palette.text }]}>Pengaturan</Text>
            <TouchableOpacity onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={24} color={palette.textSecondary} />
            </TouchableOpacity>
          </View>

          <Text style={[styles.label, { color: palette.textMuted }]}>SATUAN SUHU</Text>
          <View style={[styles.segmentWrap, { backgroundColor: palette.surfaceAlt, borderColor: palette.cardBorder }]}>
            {[
              { value: 'C', label: 'Celsius (°C)' },
              { value: 'F', label: 'Fahrenheit (°F)' },
            ].map((item) => {
              const active = unit === item.value;
              return (
                <TouchableOpacity
                  key={item.value}
                  style={[styles.segmentBtn, active && { backgroundColor: palette.accent }]}
                  onPress={() => onChangeUnit(item.value)}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      { color: active ? '#07162B' : palette.textSecondary },
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.label, { color: palette.textMuted, marginTop: 18 }]}>TAMPILAN</Text>
          <View style={[styles.segmentWrap, { backgroundColor: palette.surfaceAlt, borderColor: palette.cardBorder }]}>
            {[
              { value: 'dark', label: 'Gelap', icon: 'moon-outline' },
              { value: 'light', label: 'Terang', icon: 'sunny-outline' },
            ].map((item) => {
              const active = themeMode === item.value;
              return (
                <TouchableOpacity
                  key={item.value}
                  style={[styles.segmentBtn, active && { backgroundColor: palette.accent }]}
                  onPress={() => onChangeTheme(item.value)}
                >
                  <Ionicons
                    name={item.icon}
                    size={16}
                    color={active ? '#07162B' : palette.textSecondary}
                  />
                  <Text
                    style={[
                      styles.segmentText,
                      { color: active ? '#07162B' : palette.textSecondary },
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            style={[
              styles.cacheBtn,
              {
                backgroundColor: palette.dangerSoft,
                borderColor: 'rgba(248, 113, 113, 0.28)',
              },
            ]}
            onPress={() => {
              onClearCache?.();
              onClose();
            }}
          >
            <MaterialCommunityIcons name="delete-sweep-outline" size={20} color={palette.danger} />
            <Text style={[styles.cacheText, { color: palette.danger }]}>Hapus Cache Offline</Text>
          </TouchableOpacity>

          <Text style={[styles.footerNote, { color: palette.textMuted }]}>
            Sumber data meteorologi real-time: Open-Meteo API
          </Text>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(4, 11, 22, 0.62)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    borderWidth: 1,
    borderBottomWidth: 0,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 32,
  },
  handle: {
    width: 42,
    height: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(148, 163, 184, 0.45)',
    alignSelf: 'center',
    marginBottom: 14,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
    marginBottom: 8,
  },
  segmentWrap: {
    flexDirection: 'row',
    borderRadius: 14,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 10,
  },
  segmentText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  cacheBtn: {
    marginTop: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
  },
  cacheText: {
    fontSize: 14,
    fontWeight: '700',
  },
  footerNote: {
    fontSize: 11.5,
    textAlign: 'center',
    marginTop: 16,
  },
});
