import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

export default function LoadingSkeleton({ palette }) {
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.9,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.45,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  const blockStyle = { backgroundColor: palette.skeletonBase };

  return (
    <Animated.View style={[styles.container, { opacity }]}>
      <View style={[styles.hero, blockStyle]} />
      <View style={[styles.strip, blockStyle]} />
      <View style={styles.grid}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <View key={i} style={[styles.detailCard, blockStyle]} />
        ))}
      </View>
      <View style={[styles.dailyBlock, blockStyle]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 18,
    paddingTop: 8,
    gap: 16,
  },
  hero: {
    height: 220,
    borderRadius: 24,
  },
  strip: {
    height: 112,
    borderRadius: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },
  detailCard: {
    width: '48.6%',
    height: 92,
    borderRadius: 18,
  },
  dailyBlock: {
    height: 260,
    borderRadius: 20,
  },
});
