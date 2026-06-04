// Open-Meteo API (Free, no API key required)
const BASE_URL = 'https://api.open-meteo.com/v1';
const GEO_URL = 'https://geocoding-api.open-meteo.com/v1';

export async function searchCity(name: string) {
  const res = await fetch(`${GEO_URL}/search?name=${encodeURIComponent(name)}&count=6&language=en&format=json`);
  const data = await res.json();
  return data.results || [];
}

export async function getWeather(lat: number, lon: number) {
  const params = new URLSearchParams({
    latitude: lat.toString(),
    longitude: lon.toString(),
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,surface_pressure,cloud_cover,uv_index,is_day',
    hourly: 'temperature_2m,weather_code,precipitation_probability,relative_humidity_2m,wind_speed_10m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,uv_index_max',
    timezone: 'auto',
    forecast_days: '8',
  });
  const res = await fetch(`${BASE_URL}/forecast?${params}`);
  if (!res.ok) throw new Error('Failed to fetch weather');
  return res.json();
}

const COUNTRY_NAMES: Record<string, string> = {
  US:'United States',GB:'United Kingdom',DE:'Germany',FR:'France',JP:'Japan',CN:'China',
  IN:'India',BR:'Brazil',CA:'Canada',AU:'Australia',IT:'Italy',ES:'Spain',MX:'Mexico',
  KR:'South Korea',RU:'Russia',ZA:'South Africa',NG:'Nigeria',EG:'Egypt',AR:'Argentina',
  SE:'Sweden',NO:'Norway',DK:'Denmark',NL:'Netherlands',BE:'Belgium',CH:'Switzerland',
  AT:'Austria',PL:'Poland',PT:'Portugal',GR:'Greece',TR:'Turkey',TH:'Thailand',
  VN:'Vietnam',ID:'Indonesia',PH:'Philippines',MY:'Malaysia',SG:'Singapore',
  NZ:'New Zealand',SA:'Saudi Arabia',AE:'UAE',IL:'Israel',CO:'Colombia',
  CL:'Chile',PE:'Peru',UA:'Ukraine',RO:'Romania',CZ:'Czech Republic',
  HU:'Hungary',FI:'Finland',IE:'Ireland',HR:'Croatia',BG:'Bulgaria',
};
export function getCountryName(code: string): string { return COUNTRY_NAMES[code] || code; }
