import { useState, useEffect, useCallback, useRef } from 'react';
import { getWeather, searchCity } from './api/weather';
import { getWeatherInfo, getWindDirection, formatHour, formatDay, formatTime } from './utils/weatherHelpers';

export default function App() {
  const [query, setQuery] = useState('');
  const [weather, setWeather] = useState<any>(null);
  const [location, setLocation] = useState({ name:'New York', country:'United States', lat:40.71, lon:-74.01 });
  const [error, setError] = useState('');
  const [unit, setUnit] = useState<'C'|'F'>('C');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [focused, setFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const fetchWeather = useCallback(async (lat: number, lon: number, name?: string) => {
    setLoading(true); setError('');
    try {
      const data = await getWeather(lat, lon);
      setWeather(data);
      if (name) setLocation(p => ({...p, name}));
    } catch { setError('Failed to fetch weather.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => { fetchWeather(40.71, -74.01); }, [fetchWeather]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    try { const r = await searchCity(query.trim()); setSearchResults(r); } catch { /* */ }
  };

  const selectCity = async (r: any) => {
    setQuery(''); setSearchResults([]); setFocused(false);
    setLocation({ name:r.name, country:r.country||'', lat:r.latitude, lon:r.longitude });
    await fetchWeather(r.latitude, r.longitude, r.name);
  };

  const useMyLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (p) => {
          setLocation(prev => ({...prev, name:'My Location'}));
          await fetchWeather(p.coords.latitude, p.coords.longitude, 'My Location');
        },
        () => setError('Location access denied.')
      );
    }
  };

  const convertTemp = (t: number) => unit === 'F' ? Math.round(t * 9/5 + 32) : Math.round(t);
  const tempUnit = unit === 'F' ? '°F' : '°C';

  const popularCities = [
    { name:'New York', lat:40.71, lon:-74.01 },
    { name:'London', lat:51.51, lon:-0.13 },
    { name:'Tokyo', lat:35.68, lon:139.69 },
    { name:'Paris', lat:48.86, lon:2.35 },
    { name:'Dubai', lat:25.20, lon:55.27 },
    { name:'Sydney', lat:-33.87, lon:151.21 },
    { name:'São Paulo', lat:-23.55, lon:-46.63 },
    { name:'Mumbai', lat:19.08, lon:72.88 },
  ];

  if (!weather && loading) return <LoadingScreen error={error} />;

  const isDay = weather?.current?.is_day === 1;
  const info = getWeatherInfo(weather?.current?.weather_code ?? 0, isDay);

  return (
    <div className={`min-h-screen bg-gradient-to-br ${info.gradient} transition-all duration-[2000ms]`}>
      <style>{`
        @keyframes float { 0%,100%{transform:translateY(0) rotate(0deg)} 50%{transform:translateY(-14px) rotate(2deg)} }
        @keyframes pulse-slow { 0%,100%{opacity:.15} 50%{opacity:.45} }
        @keyframes slideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes slideDown { from{opacity:0;transform:translateY(-10px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        @keyframes spin-slow { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes rain { 0%{transform:translateY(-100vh);opacity:0} 10%{opacity:1} 100%{transform:translateY(100vh);opacity:0} }
        @keyframes snow { 0%{transform:translateY(-5vh) translateX(0) rotate(0deg);opacity:0} 10%{opacity:1} 100%{transform:translateY(105vh) translateX(40px) rotate(360deg);opacity:.2} }
        @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
        @keyframes blob { 0%,100%{border-radius:60% 40% 30% 70%/60% 30% 70% 40%} 50%{border-radius:30% 60% 70% 40%/50% 60% 30% 60%} }
        .animate-float { animation: float 6s ease-in-out infinite }
        .animate-pulse-slow { animation: pulse-slow 4s ease-in-out infinite }
        .animate-slideUp { animation: slideUp .6s ease-out both }
        .animate-slideDown { animation: slideDown .3s ease-out both }
        .animate-fadeIn { animation: fadeIn .5s ease-out both }
        .animate-spin-slow { animation: spin-slow 20s linear infinite }
        .animate-blob { animation: blob 8s ease-in-out infinite }
        .animate-shimmer { background:linear-gradient(90deg,transparent 0%,rgba(255,255,255,.06) 50%,transparent 100%); background-size:200% 100%; animation:shimmer 3s infinite }
        .glass { background:rgba(255,255,255,.1); backdrop-filter:blur(24px) saturate(180%); border:1px solid rgba(255,255,255,.15) }
        .glass-hover:hover { background:rgba(255,255,255,.18); border-color:rgba(255,255,255,.25) }
        .glass-strong { background:rgba(255,255,255,.15); backdrop-filter:blur(32px) saturate(200%); border:1px solid rgba(255,255,255,.22) }
        .glass-dark { background:rgba(0,0,0,.15); backdrop-filter:blur(24px); border:1px solid rgba(255,255,255,.08) }
        .no-scrollbar::-webkit-scrollbar { display:none }
        .no-scrollbar { -ms-overflow-style:none; scrollbar-width:none }
      `}</style>

      <BackgroundEffects isDay={isDay} code={weather?.current?.weather_code} />

      <div className="relative z-10 mx-auto max-w-7xl px-3 py-3 sm:px-6 sm:py-5 lg:px-8">
        {/* Search & Controls */}
        <div ref={searchRef} className="relative">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
            <form onSubmit={handleSearch} className="relative flex-1">
              <div className={`flex items-center rounded-2xl transition-all duration-300 ${focused?'glass-strong shadow-2xl shadow-black/10':'glass'}`}>
                <svg className="ml-3.5 h-4.5 w-4.5 shrink-0 text-white/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                <input type="text" value={query} onChange={e=>setQuery(e.target.value)} onFocus={()=>setFocused(true)} placeholder="Search any city worldwide..." className="w-full bg-transparent py-3 px-2.5 text-sm text-white placeholder-white/40 outline-none" />
                {query && <button type="button" onClick={()=>setQuery('')} className="mr-1 rounded-lg p-1 text-white/40 hover:text-white/80 hover:bg-white/10 transition-colors"><svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M6 18 18 6M6 6l12 12"/></svg></button>}
                <button type="submit" className="mr-1.5 rounded-xl bg-white/20 px-3.5 py-2 text-xs font-semibold text-white transition-all hover:bg-white/30 active:scale-95">Search</button>
              </div>
              {searchResults.length > 0 && focused && (
                <div className="absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-2xl glass shadow-2xl animate-slideDown">
                  {searchResults.map((r:any, i:number) => (
                    <button key={i} type="button" onMouseDown={()=>selectCity(r)} className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-white transition-colors hover:bg-white/10 border-b border-white/5 last:border-0">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10"><span className="text-base">📍</span></div>
                      <div className="min-w-0"><p className="font-medium truncate">{r.name}</p><p className="text-xs text-white/50 truncate">{r.admin1?r.admin1+', ':''}{r.country||''}</p></div>
                    </button>
                  ))}
                </div>
              )}
            </form>
            <div className="flex items-center gap-2">
              <button onClick={useMyLocation} className="glass glass-hover rounded-xl px-3 py-2.5 text-sm text-white transition-all active:scale-95 flex items-center gap-1.5">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="3"/><path d="M12 2v4m0 12v4m10-10h-4M6 12H2"/></svg>
                <span className="hidden sm:inline">Locate</span>
              </button>
              <button onClick={()=>setUnit(u=>u==='C'?'F':'C')} className="glass glass-hover rounded-xl px-4 py-2.5 text-sm font-bold text-white transition-all active:scale-95 min-w-[3.5rem]">
                °{unit==='C'?'F':'C'}
              </button>
            </div>
          </div>
        </div>

        {weather && !loading && (
          <div className="animate-slideUp mt-4 space-y-4">
            <HeroCard weather={weather} location={location} info={info} convertTemp={convertTemp} tempUnit={tempUnit} />
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-4">
                <HourlySection hourly={weather.hourly} convertTemp={convertTemp} />
                <SevenDaySection daily={weather.daily} convertTemp={convertTemp} />
              </div>
              <div className="space-y-4">
                <DetailsPanel weather={weather} />
                <SunPanel daily={weather.daily} />
              </div>
            </div>
            <PopularCitiesPanel cities={popularCities} fetchWeather={fetchWeather} convertTemp={convertTemp} />
          </div>
        )}

        <footer className="mt-8 pb-4 text-center">
          <p className="text-xs text-white/30">Powered by Open-Meteo • Data updates every 15 min</p>
        </footer>
      </div>
    </div>
  );
}

function BackgroundEffects({ isDay, code }: { isDay: boolean; code?: number }) {
  const isRainy = [51,53,55,61,63,65,66,67,80,81,82].includes(code ?? 0);
  const isSnowy = [71,73,75,77,85,86].includes(code ?? 0);
  const isStormy = [95,96,99].includes(code ?? 0);
  const rainDrops = Array.from({length:60}, ()=>({ l:Math.random()*100, h:15+Math.random()*25, d:Math.random()*2, dur:.4+Math.random()*.4 }));
  const snowFlakes = Array.from({length:35}, ()=>({ l:Math.random()*100, s:2+Math.random()*4, d:Math.random()*5, dur:3+Math.random()*4 }));
  const stars = Array.from({length:50}, ()=>({ l:Math.random()*100, t:Math.random()*70, s:.5+Math.random()*1.5, d:Math.random()*3 }));

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      {/* Orbs */}
      <div className={`absolute -right-32 -top-32 h-[24rem] w-[24rem] rounded-full ${isDay?'bg-yellow-200/20':'bg-indigo-400/10'} blur-3xl animate-pulse-slow`} />
      <div className={`absolute -bottom-48 -left-32 h-[28rem] w-[28rem] rounded-full ${isDay?'bg-sky-300/15':'bg-purple-500/10'} blur-3xl animate-pulse-slow`} style={{animationDelay:'1.5s'}} />
      <div className={`absolute left-1/2 top-1/3 h-48 w-48 rounded-full ${isDay?'bg-orange-300/10':'bg-blue-500/5'} blur-3xl animate-pulse-slow`} style={{animationDelay:'3s'}} />

      {/* Rain */}
      {isRainy && rainDrops.map((d,i)=>(
        <div key={i} className="absolute w-px bg-gradient-to-b from-transparent via-blue-300/50 to-blue-300/50" style={{ left:`${d.l}%`, top:`-${d.h}px`, height:`${d.h}px`, animation:`rain ${d.dur}s linear infinite`, animationDelay:`${d.d}s` }} />
      ))}

      {/* Snow */}
      {isSnowy && snowFlakes.map((f,i)=>(
        <div key={i} className="absolute rounded-full bg-white/70 blur-[.5px]" style={{ left:`${f.l}%`, width:`${f.s}px`, height:`${f.s}px`, animation:`snow ${f.dur}s linear infinite`, animationDelay:`${f.d}s` }} />
      ))}

      {/* Storm flash */}
      {isStormy && <div className="absolute inset-0 animate-pulse bg-white/[.04]" style={{animationDuration:'3s'}} />}

      {/* Stars */}
      {!isDay && !isRainy && !isSnowy && stars.map((s,i)=>(
        <div key={i} className="absolute rounded-full bg-white" style={{ left:`${s.l}%`, top:`${s.t}%`, width:`${s.s}px`, height:`${s.s}px`, opacity:.3+Math.random()*.5, animation:`pulse-slow ${2+Math.random()*3}s ease-in-out infinite`, animationDelay:`${s.d}s` }} />
      ))}

      {/* Decorative blobs */}
      <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-white/[.03] animate-blob" style={{animationDelay:'0s'}} />
      <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-white/[.02] animate-blob" style={{animationDelay:'2s'}} />
    </div>
  );
}

function HeroCard({ weather, location, info, convertTemp, tempUnit }: any) {
  const feelsLike = convertTemp(weather.current.apparent_temperature);
  const hi = convertTemp(weather.daily.temperature_2m_max[0]);
  const lo = convertTemp(weather.daily.temperature_2m_min[0]);
  const precip = weather.daily.precipitation_sum[0];
  const wind = Math.round(weather.current.wind_speed_10m);
  const uv = weather.current.uv_index.toFixed(1);

  return (
    <div className="glass rounded-3xl p-5 sm:p-7 lg:p-8">
      <div className="flex flex-col items-center gap-6 md:flex-row md:justify-between">
        <div className="text-center md:text-left">
          <div className="flex items-center justify-center gap-2 md:justify-start">
            <svg className="h-5 w-5 text-white/70" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
            <h2 className="text-xl font-bold text-white sm:text-2xl">{location.name}</h2>
          </div>
          {location.country && <p className="mt-0.5 text-sm text-white/50">{location.country}</p>}
          <p className="mt-1 text-xs text-white/35">{new Date().toLocaleDateString('en-US',{ weekday:'long', month:'long', day:'numeric', year:'numeric' })}</p>

          <div className="mt-5 flex items-center justify-center md:justify-start">
            <span className="text-[5rem] leading-none font-extralight text-white sm:text-[6rem] lg:text-[8rem]">{convertTemp(weather.current.temperature_2m)}</span>
            <div className="ml-1 self-start text-xl text-white/50 sm:text-2xl">{tempUnit}</div>
          </div>

          <p className="mt-2 text-lg font-medium text-white/85">{info.label}</p>
          <p className="text-sm text-white/50">Feels like {feelsLike}{tempUnit}</p>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-white/50 md:justify-start">
            <span className="flex items-center gap-1.5"><span className="text-orange-400">↑</span> {hi}°</span>
            <span className="flex items-center gap-1.5"><span className="text-blue-400">↓</span> {lo}°</span>
            <span className="flex items-center gap-1.5">💧 {precip}mm</span>
            <span className="flex items-center gap-1.5">💨 {wind} km/h</span>
            <span className="flex items-center gap-1.5">☀️ UV {uv}</span>
          </div>
        </div>

        <div className="animate-float flex flex-col items-center gap-2">
          <span className="text-[5rem] sm:text-[6rem] lg:text-[7rem] leading-none">{info.icon}</span>
        </div>
      </div>
    </div>
  );
}

function HourlySection({ hourly, convertTemp }: any) {
  const now = new Date();
  const idx = hourly.time.findIndex((t:string)=>new Date(t)>=now);
  const start = idx>=0?idx:0;
  const hours = hourly.time.slice(start, start+24);

  return (
    <div className="glass rounded-3xl p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10">
          <svg className="h-3.5 w-3.5 text-white/70" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        </div>
        <h3 className="text-sm font-semibold text-white">24-Hour Forecast</h3>
      </div>
      <div className="flex gap-2 sm:gap-3 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
        {hours.map((_:string,i:number)=>{
          const j = start+i;
          const wi = getWeatherInfo(hourly.weather_code[j], true);
          const rain = hourly.precipitation_probability[j];
          return (
            <div key={i} className={`flex min-w-[4.2rem] flex-col items-center gap-1.5 rounded-2xl px-2 py-2.5 transition-colors ${i===0?'bg-white/15':''}`}>
              <span className="text-[.65rem] text-white/50">{i===0?'Now':formatHour(hourly.time[j])}</span>
              <span className="text-xl sm:text-2xl">{wi.icon}</span>
              <span className="text-sm font-bold text-white">{convertTemp(hourly.temperature_2m[j])}°</span>
              {rain>15 && <span className="text-[.6rem] text-blue-300/70">{rain}%</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SevenDaySection({ daily, convertTemp }: any) {
  const temps = daily.temperature_2m_max.slice(0,7).concat(daily.temperature_2m_min.slice(0,7));
  const lo = Math.min(...temps);
  const hi = Math.max(...temps);
  const range = hi - lo || 1;

  return (
    <div className="glass rounded-3xl p-4 sm:p-5">
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10">
          <svg className="h-3.5 w-3.5 text-white/70" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
        </div>
        <h3 className="text-sm font-semibold text-white">7-Day Forecast</h3>
      </div>
      <div className="space-y-1">
        {daily.time.slice(0,7).map((t:string,i:number)=>{
          const wi = getWeatherInfo(daily.weather_code[i]);
          const lo_i = daily.temperature_2m_min[i];
          const hi_i = daily.temperature_2m_max[i];
          const barLeft = ((lo_i - lo) / range) * 100;
          const barW = ((hi_i - lo_i) / range) * 100;
          const rain = daily.precipitation_probability_max[i];
          return (
            <div key={i} className="flex items-center gap-2 sm:gap-3 rounded-xl px-1.5 py-2 transition-colors hover:bg-white/5">
              <span className="w-11 text-sm font-medium text-white/70 sm:w-14">{formatDay(t)}</span>
              <span className="text-lg sm:text-xl">{wi.icon}</span>
              {rain > 15 && <span className="flex items-center gap-0.5 text-[.65rem] text-blue-300/60 w-8"><svg className="h-2.5 w-2.5" fill="currentColor" viewBox="0 0 20 20"><path d="M5.5 16a3.5 3.5 0 0 1-.369-6.98 4 4 0 1 1 7.753-1.977A4.5 4.5 0 1 1 13.5 16h-8z"/></svg>{rain}%</span>}
              <span className="w-8 text-right text-xs text-white/40">{convertTemp(lo_i)}°</span>
              <div className="relative flex-1 h-1.5 rounded-full bg-white/10">
                <div className="absolute h-full rounded-full bg-gradient-to-r from-blue-400/80 via-amber-400/80 to-orange-400/80" style={{ left:`${barLeft}%`, width:`${Math.max(barW,6)}%` }} />
              </div>
              <span className="w-8 text-sm font-semibold text-white/90">{convertTemp(hi_i)}°</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DetailsPanel({ weather }: any) {
  const c = weather.current;
  const wd = getWindDirection(c.wind_direction_10m);
  const details = [
    { icon:'💨', label:'Wind', value:`${Math.round(c.wind_speed_10m)} km/h`, sub:`${wd} · Gusts ${Math.round(c.wind_gusts_10m)}` },
    { icon:'💧', label:'Humidity', value:`${c.relative_humidity_2m}%`, sub:c.relative_humidity_2m>70?'High':c.relative_humidity_2m>40?'Normal':'Low' },
    { icon:'☀️', label:'UV Index', value:c.uv_index.toFixed(1), sub:c.uv_index<=2?'Low':c.uv_index<=5?'Moderate':c.uv_index<=7?'High':'Very High' },
    { icon:'🌡️', label:'Pressure', value:`${Math.round(c.surface_pressure)}`, sub:'hPa' },
    { icon:'☁️', label:'Cloud Cover', value:`${c.cloud_cover}%`, sub:c.cloud_cover>70?'Mostly cloudy':c.cloud_cover>30?'Partly cloudy':'Clear' },
    { icon:'🌧️', label:'Precipitation', value:`${c.precipitation} mm`, sub:`Rain: ${c.rain} mm` },
    { icon:'🧭', label:'Wind Dir', value:wd, sub:`${c.wind_direction_10m}°` },
    { icon:'🌊', label:'Dew Point', value:`${Math.round(c.temperature_2m - (100-c.relative_humidity_2m)/5)}°`, sub:'Approximate' },
  ];

  return (
    <div className="glass rounded-3xl p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10">
          <svg className="h-3.5 w-3.5 text-white/70" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M12 20V10M18 20V4M6 20v-4"/></svg>
        </div>
        <h3 className="text-sm font-semibold text-white">Details</h3>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {details.map((d,i)=>(
          <div key={i} className="rounded-2xl bg-white/5 p-2.5 sm:p-3 transition-colors hover:bg-white/10">
            <div className="flex items-center gap-1.5">
              <span className="text-sm">{d.icon}</span>
              <span className="text-[.6rem] text-white/40 uppercase tracking-wider">{d.label}</span>
            </div>
            <p className="mt-1 text-sm font-bold text-white sm:text-base">{d.value}</p>
            <p className="text-[.6rem] text-white/35">{d.sub}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function SunPanel({ daily }: any) {
  const sunrise = new Date(daily.sunrise[0]);
  const sunset = new Date(daily.sunset[0]);
  const now = new Date();
  const dayLength = (sunset.getTime()-sunrise.getTime());
  const elapsed = Math.max(0, Math.min(now.getTime()-sunrise.getTime(), dayLength));
  const progress = dayLength > 0 ? (elapsed / dayLength) * 100 : 0;

  return (
    <div className="glass rounded-3xl p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10">
          <span className="text-sm">🌅</span>
        </div>
        <h3 className="text-sm font-semibold text-white">Sun & Daylight</h3>
      </div>
      <div className="relative mt-2 mb-4">
        {/* Sun arc */}
        <div className="relative h-20 sm:h-24">
          <svg viewBox="0 0 200 80" className="absolute inset-0 w-full h-full">
            <path d="M 10 70 Q 100 -20 190 70" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2" strokeDasharray="4 4"/>
            <path d="M 10 70 Q 100 -20 190 70" fill="none" stroke="url(#sunGrad)" strokeWidth="3" strokeDasharray={`${progress * 2.5} 250`}/>
            <defs><linearGradient id="sunGrad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#f6d365"/><stop offset="100%" stopColor="#fda085"/></linearGradient></defs>
          </svg>
          {/* Sun position */}
          <div className="absolute" style={{ left:`${progress}%`, top:'0%', transform:'translate(-50%,-50%)' }}>
            <div className="h-4 w-4 sm:h-5 sm:w-5 rounded-full bg-yellow-300 shadow-lg shadow-yellow-300/50 animate-pulse" />
          </div>
        </div>
        <div className="flex justify-between text-xs text-white/50 mt-1">
          <span>{formatTime(daily.sunrise[0])}</span>
          <span>{formatTime(daily.sunset[0])}</span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-white/5 p-3 text-center">
          <p className="text-[.6rem] text-white/40 uppercase tracking-wider">Daylight</p>
          <p className="text-sm font-bold text-white mt-0.5">{Math.floor(dayLength/3600000)}h {Math.round((dayLength%3600000)/60000)}m</p>
        </div>
        <div className="rounded-2xl bg-white/5 p-3 text-center">
          <p className="text-[.6rem] text-white/40 uppercase tracking-wider">UV Max</p>
          <p className="text-sm font-bold text-white mt-0.5">{daily.uv_index_max[0]?.toFixed(1) ?? '—'}</p>
        </div>
      </div>
    </div>
  );
}

function PopularCitiesPanel({ cities, fetchWeather, convertTemp }: any) {
  const [cw, setCw] = useState<Record<string,any>>({});

  useEffect(()=>{
    cities.forEach(async(c:any)=>{
      try {
        const d = await getWeather(c.lat, c.lon);
        setCw(p=>({...p,[c.name]:d}));
      } catch {/* */}
    });
  },[]);

  return (
    <div className="glass rounded-3xl p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10"><span className="text-sm">🌍</span></div>
        <h3 className="text-sm font-semibold text-white">Popular Cities</h3>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8">
        {cities.map((c:any)=>{
          const d = cw[c.name];
          const wi = d ? getWeatherInfo(d.current.weather_code, d.current.is_day===1) : null;
          return (
            <button key={c.name} onClick={()=>fetchWeather(c.lat, c.lon, c.name)} className="rounded-2xl bg-white/5 p-3 text-left transition-all hover:bg-white/15 active:scale-95 group">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-white/60 truncate group-hover:text-white/80 transition-colors">{c.name}</p>
                {wi && <span className="text-base">{wi.icon}</span>}
              </div>
              {d ? (
                <p className="mt-1 text-lg font-bold text-white">{convertTemp(d.current.temperature_2m)}°</p>
              ) : (
                <div className="mt-1.5 h-5 w-10 rounded-lg bg-white/5 animate-shimmer" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function LoadingScreen({ error }: { error?: string }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500">
      <style>{`@keyframes pulse-slow{0%,100%{opacity:.2}50%{opacity:.45}} @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}} .animate-pulse-slow{animation:pulse-slow 4s ease-in-out infinite} .animate-float{animation:float 6s ease-in-out infinite} @keyframes blob{0%,100%{border-radius:60% 40% 30% 70%/60% 30% 70% 40%}50%{border-radius:30% 60% 70% 40%/50% 60% 30% 60%}} .animate-blob{animation:blob 8s ease-in-out infinite}`}</style>
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-yellow-200/20 blur-3xl animate-pulse-slow" />
        <div className="absolute -bottom-48 -left-32 h-[28rem] w-[28rem] rounded-full bg-blue-400/15 blur-3xl animate-pulse-slow" style={{animationDelay:'1.5s'}} />
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-white/[.03] animate-blob" />
        <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-white/[.02] animate-blob" style={{animationDelay:'2s'}} />
      </div>
      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4">
        <div className="animate-float">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl glass">
            <span className="text-4xl">{error?'⚠️':'🌤️'}</span>
          </div>
        </div>
        <div className="mt-8 text-center">
          {error ? (
            <>
              <p className="text-lg font-medium text-red-200">Connection Error</p>
              <p className="mt-1 text-sm text-white/60">{error}</p>
              <p className="mt-3 text-xs text-white/40">Check your internet and try again</p>
            </>
          ) : (
            <>
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-white/80" />
              <p className="mt-5 text-lg font-medium text-white/90">Fetching Weather</p>
              <p className="mt-1 text-sm text-white/50">Loading real-time data from Open-Meteo...</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
