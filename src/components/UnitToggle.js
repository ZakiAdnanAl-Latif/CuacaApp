import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function UnitToggle({ unit, onChange, palette, compact = false }) {
  return (
    <View
      style={[
        styles.container,
        compact && styles.containerCompact,
        {
          backgroundColor: palette.surfaceGlass,
          borderColor: palette.surfaceGlassBorder,
        },
      ]}
      accessibilityRole="tablist"
    >
      {['C', 'F'].map((option) => {
        const active = unit === option;
        return (
          <TouchableOpacity
            key={option}
            activeOpacity={0.85}
            onPress={() => onChange(option)}
            style={[
              styles.option,
              compact && styles.optionCompact,
              active && {
                backgroundColor: '#FFFFFF',
                shadowColor: '#000',
                shadowOpacity: 0.14,
                shadowRadius: 4,
                shadowOffset: { width: 0, height: 1 },
                elevation: 2,
              },
            ]}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={option === 'C' ? 'Celsius' : 'Fahrenheit'}
          >
            <Text
              style={[
                styles.label,
                compact && styles.labelCompact,
                { color: active ? '#0B2545' : 'rgba(255,255,255,0.82)' },
              ]}
            >
              °{option}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: 14,
    borderWidth: 1,
    padding: 3,
    alignSelf: 'flex-start',
  },
  containerCompact: {
    borderRadius: 11,
    padding: 2,
  },
  option: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 10,
    minWidth: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionCompact: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 8,
    minWidth: 38,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  labelCompact: {
    fontSize: 12,
  },
});
