// Today's weather from Open-Meteo: free, no key, no account. Only rounded
// coordinates leave the phone (about 1 km precision), never anything else.
import { WEATHER_BANDS } from './style';

export interface Place { lat: number; lon: number; label: string }

export const CITIES: Place[] = [
  { label: 'תל אביב', lat: 32.08, lon: 34.78 },
  { label: 'ירושלים', lat: 31.77, lon: 35.21 },
  { label: 'חיפה', lat: 32.79, lon: 34.99 },
  { label: 'באר שבע', lat: 31.25, lon: 34.79 },
  { label: 'אילת', lat: 29.56, lon: 34.95 },
  { label: 'טבריה', lat: 32.79, lon: 35.53 }
];

export interface Weather {
  feels: number;        // feels-like now, °C
  min: number;          // feels-like low today
  max: number;          // feels-like high today
  rain: number;         // max chance of rain today, %
  humidity?: number;    // relative humidity now, %
  he: string;           // sky description
  estimated: boolean;   // true when we could not reach the service
  place: string;
}

const sky = (code: number) =>
  code === 0 ? 'בהיר' : code <= 3 ? 'מעונן חלקית' : code <= 48 ? 'ערפל' : code <= 67 ? 'גשם' : code <= 77 ? 'שלג' : code <= 82 ? 'ממטרים' : 'סופות רעמים';

const round = (v: number) => Math.round(v * 100) / 100;

/** A season-based guess for Israel, used offline or before a place is chosen. */
export function estimateWeather(place = 'הערכה לפי העונה'): Weather {
  const m = new Date().getMonth() + 1;
  const t = [14, 15, 17, 21, 25, 28, 30, 31, 29, 25, 20, 16][m - 1];
  return { feels: t, min: t - 5, max: t + 3, rain: m <= 3 || m >= 11 ? 40 : 0, he: 'הערכה', estimated: true, place };
}

export async function getWeather(p: Place): Promise<Weather> {
  const key = `vc-wx-${round(p.lat)},${round(p.lon)}`;
  const cached = JSON.parse(localStorage.getItem(key) ?? 'null') as { at: number; w: Weather } | null;
  if (cached && Date.now() - cached.at < 60 * 60 * 1000) return { ...cached.w, place: p.label };
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${round(p.lat)}&longitude=${round(p.lon)}` +
      '&current=apparent_temperature,weather_code,relative_humidity_2m&daily=apparent_temperature_max,apparent_temperature_min,precipitation_probability_max&timezone=auto&forecast_days=1';
    const r = await fetch(url);
    if (!r.ok) throw new Error(String(r.status));
    const d = await r.json();
    const w: Weather = {
      feels: Math.round(d.current.apparent_temperature),
      min: Math.round(d.daily.apparent_temperature_min[0]),
      max: Math.round(d.daily.apparent_temperature_max[0]),
      rain: d.daily.precipitation_probability_max?.[0] ?? 0,
      humidity: d.current.relative_humidity_2m,
      he: sky(d.current.weather_code),
      estimated: false,
      place: p.label
    };
    localStorage.setItem(key, JSON.stringify({ at: Date.now(), w }));
    return w;
  } catch {
    return estimateWeather(p.label);
  }
}

export function myPlace(): Promise<Place> {
  return new Promise((res, rej) => {
    if (!navigator.geolocation) return rej(new Error('no geolocation'));
    navigator.geolocation.getCurrentPosition(
      pos => res({ lat: round(pos.coords.latitude), lon: round(pos.coords.longitude), label: 'המיקום שלי' }),
      rej,
      { maximumAge: 3 * 60 * 60 * 1000, timeout: 10000 }
    );
  });
}

export const bandOf = (feels: number) => WEATHER_BANDS.find(b => feels <= b.max) ?? WEATHER_BANDS[WEATHER_BANDS.length - 1];

// ---------- trips ----------
export interface Destination extends Place { country?: string; abroad: boolean }
export interface DayWx { date: string; min: number; max: number; rain: number }
export interface TripWx { days: DayWx[]; source: 'forecast' | 'last-year' | 'estimate' }

/** Place search in Hebrew or English through Open-Meteo's free geocoder. */
export async function searchPlaces(q: string): Promise<Destination[]> {
  if (q.trim().length < 2) return [];
  const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q.trim())}&count=6&language=he&format=json`);
  if (!r.ok) return [];
  const d = await r.json();
  return (d.results ?? []).map((x: { name: string; country?: string; country_code?: string; admin1?: string; latitude: number; longitude: number }) => ({
    label: x.name, country: [x.admin1, x.country].filter(Boolean).join(', '),
    lat: round(x.latitude), lon: round(x.longitude), abroad: x.country_code !== 'IL'
  }));
}

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (s: string, n: number) => { const d = new Date(s + 'T12:00'); d.setDate(d.getDate() + n); return iso(d); };

/** Daily feels-like range for a trip: the forecast when it is close enough, otherwise the same dates last year. */
export async function tripWeather(p: Place, start: string, days: number): Promise<TripWx> {
  const end = addDays(start, days - 1);
  const ahead = Math.round((new Date(end + 'T12:00').getTime() - Date.now()) / 864e5);
  const loc = `latitude=${round(p.lat)}&longitude=${round(p.lon)}`;
  try {
    if (ahead <= 15) {
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?${loc}&daily=apparent_temperature_max,apparent_temperature_min,precipitation_probability_max&timezone=auto&start_date=${start}&end_date=${end}`);
      if (!r.ok) throw new Error(String(r.status));
      const d = (await r.json()).daily;
      return { source: 'forecast', days: d.time.map((t: string, i: number) => ({ date: t, min: Math.round(d.apparent_temperature_min[i]), max: Math.round(d.apparent_temperature_max[i]), rain: d.precipitation_probability_max[i] ?? 0 })) };
    }
    const ly = (s: string) => { const d = new Date(s + 'T12:00'); d.setFullYear(d.getFullYear() - 1); return iso(d); };
    const r = await fetch(`https://archive-api.open-meteo.com/v1/archive?${loc}&daily=apparent_temperature_max,apparent_temperature_min,precipitation_sum&timezone=auto&start_date=${ly(start)}&end_date=${ly(end)}`);
    if (!r.ok) throw new Error(String(r.status));
    const d = (await r.json()).daily;
    return { source: 'last-year', days: d.time.map((_: string, i: number) => ({ date: addDays(start, i), min: Math.round(d.apparent_temperature_min[i]), max: Math.round(d.apparent_temperature_max[i]), rain: (d.precipitation_sum[i] ?? 0) > 1 ? 80 : 0 })) };
  } catch {
    const e = estimateWeather();
    return { source: 'estimate', days: Array.from({ length: days }, (_, i) => ({ date: addDays(start, i), min: e.min, max: e.max, rain: e.rain })) };
  }
}
