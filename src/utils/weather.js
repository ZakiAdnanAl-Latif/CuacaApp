// Konversi suhu, kode WMO cuaca (Bahasa Indonesia), waktu lokal kota, dan helper meteorologi.

export const HARI_PENDEK = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
export const HARI_PANJANG = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
export const BULAN_PENDEK = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

export const KOTA_POPULER = [
  {
    id: 1639113,
    name: 'Kuningan',
    admin1: 'Jawa Barat',
    country: 'Indonesia',
    country_code: 'ID',
    latitude: -6.9765,
    longitude: 108.4841,
  },
  {
    id: 1650357,
    name: 'Bandung',
    admin1: 'Jawa Barat',
    country: 'Indonesia',
    country_code: 'ID',
    latitude: -6.9039,
    longitude: 107.6186,
  },
  {
    id: 1642911,
    name: 'Jakarta',
    admin1: 'Jakarta',
    country: 'Indonesia',
    country_code: 'ID',
    latitude: -6.2146,
    longitude: 106.8451,
  },
  {
    id: 1621177,
    name: 'Yogyakarta',
    admin1: 'Yogyakarta',
    country: 'Indonesia',
    country_code: 'ID',
    latitude: -7.7956,
    longitude: 110.3695,
  },
  {
    id: 1625822,
    name: 'Surabaya',
    admin1: 'Jawa Timur',
    country: 'Indonesia',
    country_code: 'ID',
    latitude: -7.2492,
    longitude: 112.7508,
  },
];

/**
 * Kunci unik stabil untuk kota agar tidak terjadi duplikasi favorit atau cache.
 */
export function getCityKey(kota) {
  if (!kota) return '';
  if (kota.id !== undefined && kota.id !== null) {
    return `id_${kota.id}`;
  }
  const lat = Number(kota.latitude).toFixed(3);
  const lon = Number(kota.longitude).toFixed(3);
  return `coord_${lat}_${lon}`;
}

/**
 * Cek apakah dua objek kota merujuk ke lokasi yang sama.
 */
export function isSameCity(a, b) {
  if (!a || !b) return false;
  if (a.id !== undefined && b.id !== undefined && String(a.id) === String(b.id)) {
    return true;
  }
  const latDiff = Math.abs(Number(a.latitude) - Number(b.latitude));
  const lonDiff = Math.abs(Number(a.longitude) - Number(b.longitude));
  return latDiff < 0.02 && lonDiff < 0.02;
}

/**
 * Konversi suhu Celsius ke Fahrenheit atau tetap Celsius.
 * Rumus resmi: °F = (°C × 9/5) + 32
 */
export function convertTemp(celsius, unit = 'C') {
  if (celsius === null || celsius === undefined || Number.isNaN(Number(celsius))) {
    return null;
  }
  const c = Number(celsius);
  return unit === 'F' ? (c * 9) / 5 + 32 : c;
}

/**
 * Format suhu dengan satuan (°C / °F) atau simbol derajat saja.
 */
export function formatTemp(celsius, unit = 'C', showUnit = false) {
  const value = convertTemp(celsius, unit);
  if (value === null) return '--°';
  const rounded = Math.round(value);
  return showUnit ? `${rounded}°${unit}` : `${rounded}°`;
}

/**
 * Pemetaan kode cuaca WMO ke deskripsi Bahasa Indonesia, ikon MaterialCommunityIcons, dan kategori latar.
 */
export function getWeatherInfo(code, isDay = 1) {
  const daytime = isDay !== 0;

  if (code === 0) {
    return {
      label: daytime ? 'Cerah' : 'Cerah Berbintang',
      shortLabel: 'Cerah',
      icon: daytime ? 'weather-sunny' : 'weather-night',
      accent: daytime ? '#FCD34D' : '#93C5FD',
      category: daytime ? 'sunny' : 'night',
    };
  }
  if (code === 1) {
    return {
      label: daytime ? 'Umumnya Cerah' : 'Cerah Berawan',
      shortLabel: 'Cerah Berawan',
      icon: daytime ? 'weather-partly-cloudy' : 'weather-night-partly-cloudy',
      accent: daytime ? '#FDE68A' : '#A5B4FC',
      category: daytime ? 'sunny' : 'night',
    };
  }
  if (code === 2) {
    return {
      label: 'Berawan Sebagian',
      shortLabel: 'Berawan',
      icon: daytime ? 'weather-partly-cloudy' : 'weather-night-partly-cloudy',
      accent: '#BAE6FD',
      category: daytime ? 'cloudy' : 'night',
    };
  }
  if (code === 3) {
    return {
      label: 'Berawan Tebal',
      shortLabel: 'Mendung',
      icon: 'weather-cloudy',
      accent: '#CBD5E1',
      category: daytime ? 'cloudy' : 'night',
    };
  }
  if (code === 45 || code === 48) {
    return {
      label: 'Berkabut',
      shortLabel: 'Kabut',
      icon: 'weather-fog',
      accent: '#CBD5E1',
      category: 'fog',
    };
  }
  if (code >= 51 && code <= 55) {
    return {
      label: 'Gerimis',
      shortLabel: 'Gerimis',
      icon: 'weather-rainy',
      accent: '#7DD3FC',
      category: 'rain',
    };
  }
  if (code === 56 || code === 57) {
    return {
      label: 'Gerimis Dingin',
      shortLabel: 'Gerimis',
      icon: 'weather-snowy-rainy',
      accent: '#BAE6FD',
      category: 'rain',
    };
  }
  if (code === 61) {
    return {
      label: 'Hujan Ringan',
      shortLabel: 'Hujan Ringan',
      icon: 'weather-rainy',
      accent: '#38BDF8',
      category: 'rain',
    };
  }
  if (code === 63) {
    return {
      label: 'Hujan Sedang',
      shortLabel: 'Hujan',
      icon: 'weather-pouring',
      accent: '#38BDF8',
      category: 'rain',
    };
  }
  if (code === 65) {
    return {
      label: 'Hujan Lebat',
      shortLabel: 'Hujan Lebat',
      icon: 'weather-pouring',
      accent: '#0EA5E9',
      category: 'storm',
    };
  }
  if (code === 66 || code === 67) {
    return {
      label: 'Hujan Beku',
      shortLabel: 'Hujan Beku',
      icon: 'weather-snowy-rainy',
      accent: '#7DD3FC',
      category: 'rain',
    };
  }
  if (code >= 71 && code <= 77) {
    return {
      label: 'Salju',
      shortLabel: 'Salju',
      icon: 'weather-snowy',
      accent: '#E0F2FE',
      category: 'fog',
    };
  }
  if (code >= 80 && code <= 82) {
    return {
      label: code === 82 ? 'Hujan Sangat Lebat' : 'Hujan Lokal',
      shortLabel: 'Hujan Deras',
      icon: 'weather-pouring',
      accent: '#38BDF8',
      category: code === 82 ? 'storm' : 'rain',
    };
  }
  if (code === 85 || code === 86) {
    return {
      label: 'Hujan Salju',
      shortLabel: 'Salju',
      icon: 'weather-snowy-heavy',
      accent: '#E0F2FE',
      category: 'fog',
    };
  }
  if (code === 95) {
    return {
      label: 'Badai Petir',
      shortLabel: 'Badai Petir',
      icon: 'weather-lightning-rainy',
      accent: '#FBBF24',
      category: 'storm',
    };
  }
  if (code >= 96) {
    return {
      label: 'Badai Petir & Hujan Es',
      shortLabel: 'Badai Hebat',
      icon: 'weather-lightning-rainy',
      accent: '#F59E0B',
      category: 'storm',
    };
  }

  return {
    label: 'Tidak Diketahui',
    shortLabel: 'Berawan',
    icon: 'weather-cloudy',
    accent: '#94A3B8',
    category: 'cloudy',
  };
}

/**
 * Mengubah derajat arah angin (0-360) menjadi mata angin Indonesia.
 */
export function getWindDirection(degrees) {
  if (degrees === null || degrees === undefined || Number.isNaN(Number(degrees))) {
    return '-';
  }
  const arah = ['U', 'TL', 'T', 'TG', 'S', 'BD', 'B', 'BL'];
  const idx = Math.round((((Number(degrees) % 360) + 360) % 360) / 45) % 8;
  return arah[idx];
}

/**
 * Klasifikasi indeks UV sesuai standar BMKG/WHO.
 */
export function getUvCategory(uv) {
  if (uv === null || uv === undefined || Number.isNaN(Number(uv))) return '-';
  const val = Number(uv);
  if (val < 3) return 'Rendah';
  if (val < 6) return 'Sedang';
  if (val < 8) return 'Tinggi';
  if (val < 11) return 'Sangat Tinggi';
  return 'Ekstrem';
}

/**
 * Format jarak pandang dari meter ke kilometer.
 */
export function formatVisibility(meters) {
  if (meters === null || meters === undefined || Number.isNaN(Number(meters))) {
    return '-- km';
  }
  const km = Number(meters) / 1000;
  return km >= 10 ? `${Math.round(km)} km` : `${km.toFixed(1)} km`;
}

/**
 * Waktu lokal kota berdasarkan utc_offset_seconds (bebas bug ICU/Intl Android).
 */
export function getCityLocalDate(utcOffsetSeconds = 7 * 3600) {
  const nowUtcMs = Date.now();
  return new Date(nowUtcMs + Number(utcOffsetSeconds) * 1000);
}

export function formatCityDateTime(utcOffsetSeconds = 7 * 3600) {
  const d = getCityLocalDate(utcOffsetSeconds);
  const hari = HARI_PENDEK[d.getUTCDay()];
  const tgl = d.getUTCDate();
  const bulan = BULAN_PENDEK[d.getUTCMonth()];
  const jam = String(d.getUTCHours()).padStart(2, '0');
  const menit = String(d.getUTCMinutes()).padStart(2, '0');
  return `${hari}, ${tgl} ${bulan} • ${jam}:${menit}`;
}

export function formatLastUpdated(timestampMs) {
  if (!timestampMs) return 'Baru saja';
  const d = new Date(timestampMs);
  const jam = String(d.getHours()).padStart(2, '0');
  const menit = String(d.getMinutes()).padStart(2, '0');
  return `${jam}:${menit}`;
}

/**
 * Cari index jam saat ini di array hourly.time menggunakan current.time dari Open-Meteo
 * (keduanya memakai timezone lokal kota ketika timezone=auto).
 */
export function findCurrentHourIndex(hourlyTimes = [], currentTimeStr = '') {
  if (!Array.isArray(hourlyTimes) || hourlyTimes.length === 0) return 0;
  if (currentTimeStr) {
    const hourPrefix = currentTimeStr.slice(0, 13); // "YYYY-MM-DDTHH"
    const exactIdx = hourlyTimes.findIndex((t) => t.startsWith(hourPrefix));
    if (exactIdx >= 0) return exactIdx;
  }
  return 0;
}

/**
 * Format label jam dari ISO string Open-Meteo ("2026-12-22T14:00") -> "14:00".
 */
export function formatHourLabel(isoTime = '') {
  if (!isoTime || isoTime.length < 16) return '--:--';
  return isoTime.slice(11, 16);
}

/**
 * Cek apakah jam ISO adalah siang hari (06:00 - 17:59) jika is_day per jam tidak tersedia.
 */
export function isIsoDaytime(isoTime = '') {
  const hour = Number(isoTime.slice(11, 13));
  if (Number.isNaN(hour)) return 1;
  return hour >= 6 && hour < 18 ? 1 : 0;
}

/**
 * Format nama hari untuk prakiraan harian dari string tanggal "YYYY-MM-DD".
 */
export function formatDailyDay(dateStr, index) {
  if (index === 0) return 'Hari Ini';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3) return dateStr;
  const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return HARI_PENDEK[d.getUTCDay()];
}

export function formatShortDate(dateStr) {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3) return '';
  return `${parts[2]} ${BULAN_PENDEK[parts[1] - 1]}`;
}

/**
 * Label zona waktu singkat untuk kota Indonesia & umum.
 */
export function formatTimezoneLabel(timezone = '', utcOffsetSeconds = 0) {
  if (timezone === 'Asia/Jakarta' || timezone === 'Asia/Pontianak') return 'WIB';
  if (timezone === 'Asia/Makassar') return 'WITA';
  if (timezone === 'Asia/Jayapura') return 'WIT';
  const offsetHours = Math.round(Number(utcOffsetSeconds) / 3600);
  const sign = offsetHours >= 0 ? '+' : '';
  return `UTC${sign}${offsetHours}`;
}
