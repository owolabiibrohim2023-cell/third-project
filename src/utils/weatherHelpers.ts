export function getWeatherInfo(code: number, isDay = true) {
  const map: Record<number, { label: string; icon: string; gradient: string }> = {
    0:  { label:'Clear Sky', icon:isDay?'☀️':'🌙', gradient: isDay?'from-amber-400 via-orange-300 to-yellow-200':'from-slate-950 via-indigo-950 to-gray-900' },
    1:  { label:'Mostly Clear', icon:isDay?'🌤️':'🌙', gradient: isDay?'from-sky-300 via-blue-200 to-amber-100':'from-slate-950 via-blue-950 to-gray-900' },
    2:  { label:'Partly Cloudy', icon:'⛅', gradient:'from-sky-200 via-blue-100 to-gray-200' },
    3:  { label:'Overcast', icon:'☁️', gradient:'from-gray-400 via-gray-500 to-slate-600' },
    45: { label:'Foggy', icon:'🌫️', gradient:'from-gray-300 via-gray-200 to-gray-100' },
    48: { label:'Rime Fog', icon:'🌫️', gradient:'from-gray-300 via-gray-200 to-gray-100' },
    51: { label:'Light Drizzle', icon:'🌦️', gradient:'from-slate-400 via-slate-300 to-gray-200' },
    53: { label:'Drizzle', icon:'🌦️', gradient:'from-slate-400 via-slate-300 to-gray-200' },
    55: { label:'Dense Drizzle', icon:'🌧️', gradient:'from-gray-500 via-gray-400 to-slate-300' },
    56: { label:'Freezing Drizzle', icon:'🌧️', gradient:'from-gray-500 via-gray-400 to-slate-300' },
    57: { label:'Heavy Freezing Drizzle', icon:'🌧️', gradient:'from-gray-500 via-gray-400 to-slate-300' },
    61: { label:'Light Rain', icon:'🌦️', gradient:'from-slate-500 via-blue-400 to-gray-300' },
    63: { label:'Moderate Rain', icon:'🌧️', gradient:'from-slate-600 via-blue-500 to-gray-400' },
    65: { label:'Heavy Rain', icon:'🌧️', gradient:'from-gray-700 via-slate-600 to-blue-600' },
    66: { label:'Freezing Rain', icon:'🌧️', gradient:'from-gray-700 via-blue-600 to-slate-500' },
    67: { label:'Heavy Freezing Rain', icon:'🌧️', gradient:'from-gray-700 via-blue-600 to-slate-500' },
    71: { label:'Light Snow', icon:'🌨️', gradient:'from-blue-50 via-white to-gray-100' },
    73: { label:'Moderate Snow', icon:'❄️', gradient:'from-gray-100 via-white to-gray-200' },
    75: { label:'Heavy Snow', icon:'❄️', gradient:'from-gray-200 via-white to-gray-100' },
    77: { label:'Snow Grains', icon:'❄️', gradient:'from-gray-100 via-white to-gray-200' },
    80: { label:'Light Showers', icon:'🌦️', gradient:'from-slate-400 via-blue-300 to-gray-200' },
    81: { label:'Moderate Showers', icon:'🌧️', gradient:'from-slate-500 via-blue-400 to-gray-300' },
    82: { label:'Violent Showers', icon:'⛈️', gradient:'from-gray-800 via-gray-700 to-blue-600' },
    85: { label:'Snow Showers', icon:'🌨️', gradient:'from-blue-50 via-white to-gray-100' },
    86: { label:'Heavy Snow Showers', icon:'❄️', gradient:'from-gray-200 via-white to-gray-100' },
    95: { label:'Thunderstorm', icon:'⛈️', gradient:'from-gray-900 via-gray-800 to-indigo-900' },
    96: { label:'Thunderstorm + Hail', icon:'⛈️', gradient:'from-gray-900 via-gray-800 to-indigo-900' },
    99: { label:'Severe Thunderstorm', icon:'⛈️', gradient:'from-gray-950 via-gray-900 to-indigo-950' },
  };
  return map[code] || { label:'Unknown', icon:'🌡️', gradient:'from-indigo-500 via-purple-500 to-pink-500' };
}

export function getWindDirection(d: number): string {
  const dirs = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
  return dirs[Math.round(d / 22.5) % 16];
}

export function formatHour(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-US',{ hour:'numeric', hour12:true });
}

export function formatDay(iso: string): string {
  const d = new Date(iso + 'T00:00:00');
  const today = new Date(); today.setHours(0,0,0,0);
  const tmrw = new Date(today); tmrw.setDate(tmrw.getDate()+1);
  if (d.getTime()===today.getTime()) return 'Today';
  if (d.getTime()===tmrw.getTime()) return 'Tmrw';
  return d.toLocaleDateString('en-US',{ weekday:'short' });
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-US',{ hour:'numeric', minute:'2-digit', hour12:true });
}
