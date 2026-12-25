// Layanan API Open-Meteo (Geocoding & Forecast) dengan timeout & error handling rapi.

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const REQUEST_TIMEOUT_MS = 12000;

async function fetchJsonWithTimeout(url, timeoutMs = REQUEST_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`Server merespons dengan status ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Koneksi timeout. Periksa jaringan internet Anda.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Pencarian kota menggunakan Open-Meteo Geocoding API.
 */
export async function searchCities(query) {
  const q = query.trim();
  if (!q) return [];

  const url = `${GEOCODING_URL}?name=${encodeURIComponent(q)}&count=10&language=id&format=json`;
  const data = await fetchJsonWithTimeout(url);
  return data.results ?? [];
}

/**
 * Ambil data cuaca lengkap (current, hourly 24+ jam, daily 7 hari) dari Open-Meteo Forecast API.
 * Parameter sesuai dokumentasi resmi: https://open-meteo.com/en/docs
 */
export async function fetchCityWeather(latitude, longitude) {
  const lat = Number(latitude).toFixed(4);
  const lon = Number(longitude).toFixed(4);

  const params = [
    `latitude=${lat}`,
    `longitude=${lon}`,
    'current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m',
    'hourly=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,wind_speed_10m,visibility,uv_index',
    'daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max,sunrise,sunset',
    'timezone=auto',
    'forecast_days=7',
  ].join('&');

  return await fetchJsonWithTimeout(`${FORECAST_URL}?${params}`);
}

/**
 * Ambil ringkasan cuaca saat ini untuk banyak kota favorit dalam 1 request API.
 * Menghindari request berulang yang tidak diperlukan.
 */
export async function fetchBatchCurrentWeather(cities = []) {
  if (!Array.isArray(cities) || cities.length === 0) return {};

  const lats = cities.map((c) => Number(c.latitude).toFixed(4)).join(',');
  const lons = cities.map((c) => Number(c.longitude).toFixed(4)).join(',');

  const params = [
    `latitude=${lats}`,
    `longitude=${lons}`,
    'current=temperature_2m,apparent_temperature,relative_humidity_2m,is_day,weather_code,wind_speed_10m',
    'daily=temperature_2m_max,temperature_2m_min',
    'timezone=auto',
    'forecast_days=1',
  ].join('&');

  const raw = await fetchJsonWithTimeout(`${FORECAST_URL}?${params}`);
  const list = Array.isArray(raw) ? raw : [raw];
  return list;
}
