// Tema visual modern terinspirasi meteorologi BMKG:
// Deep Navy Blue, Sky Blue, Cyan, dan Putih dengan dukungan Dark/Light Mode & Weather Adaptive Gradient.

export const WEATHER_GRADIENTS = {
  dark: {
    default: ['#07162B', '#0B2545', '#134074'],
    sunny: ['#0B2545', '#0D477A', '#0284C7'],
    cloudy: ['#0F172A', '#1E3A5F', '#335C81'],
    fog: ['#111827', '#1F2937', '#3B4C63'],
    rain: ['#061326', '#0E2A47', '#1B4965'],
    storm: ['#050C1A', '#112240', '#1E3A5F'],
    night: ['#040B16', '#0A192F', '#112240'],
  },
  light: {
    default: ['#0B2545', '#134B8A', '#2B7BBB'],
    sunny: ['#0B3B70', '#0284C7', '#38BDF8'],
    cloudy: ['#1E3A5F', '#3B6E9C', '#6BA3CE'],
    fog: ['#334155', '#4E6580', '#7B93AC'],
    rain: ['#0C2D48', '#145DA0', '#2E8BC0'],
    storm: ['#0F172A', '#1E3A5F', '#334E68'],
    night: ['#07162B', '#0F294A', '#1B4370'],
  },
};

export function getThemePalette(mode = 'dark', weatherCategory = 'default') {
  const isLight = mode === 'light';
  const gradientSet = isLight ? WEATHER_GRADIENTS.light : WEATHER_GRADIENTS.dark;
  const gradient = gradientSet[weatherCategory] || gradientSet.default;

  if (isLight) {
    return {
      isLight: true,
      statusBar: 'light',
      gradient,
      surface: 'rgba(255, 255, 255, 0.92)',
      surfaceStrong: '#FFFFFF',
      surfaceAlt: 'rgba(241, 245, 249, 0.95)',
      surfaceGlass: 'rgba(255, 255, 255, 0.16)',
      surfaceGlassBorder: 'rgba(255, 255, 255, 0.30)',
      cardBorder: 'rgba(11, 37, 69, 0.08)',
      heroText: '#FFFFFF',
      heroMuted: 'rgba(226, 232, 240, 0.92)',
      text: '#0B2545',
      textSecondary: '#475569',
      textMuted: '#64748B',
      accent: '#0284C7',
      accentSoft: 'rgba(2, 132, 199, 0.12)',
      cyan: '#06B6D4',
      navy: '#0B2545',
      danger: '#DC2626',
      dangerSoft: 'rgba(220, 38, 38, 0.10)',
      warning: '#D97706',
      warningSoft: 'rgba(217, 119, 6, 0.12)',
      skeletonBase: 'rgba(255, 255, 255, 0.18)',
      skeletonHighlight: 'rgba(255, 255, 255, 0.32)',
      sheetBg: '#F8FAFC',
    };
  }

  return {
    isLight: false,
    statusBar: 'light',
    gradient,
    surface: 'rgba(15, 34, 62, 0.72)',
    surfaceStrong: '#0F2544',
    surfaceAlt: 'rgba(22, 50, 88, 0.72)',
    surfaceGlass: 'rgba(255, 255, 255, 0.10)',
    surfaceGlassBorder: 'rgba(255, 255, 255, 0.16)',
    cardBorder: 'rgba(148, 197, 255, 0.16)',
    heroText: '#FFFFFF',
    heroMuted: 'rgba(203, 213, 225, 0.88)',
    text: '#F8FAFC',
    textSecondary: '#CBD5E1',
    textMuted: '#94A3B8',
    accent: '#38BDF8',
    accentSoft: 'rgba(56, 189, 248, 0.18)',
    cyan: '#22D3EE',
    navy: '#07162B',
    danger: '#F87171',
    dangerSoft: 'rgba(248, 113, 113, 0.16)',
    warning: '#FBBF24',
    warningSoft: 'rgba(251, 191, 36, 0.16)',
    skeletonBase: 'rgba(255, 255, 255, 0.10)',
    skeletonHighlight: 'rgba(255, 255, 255, 0.22)',
    sheetBg: '#0B1D36',
  };
}
