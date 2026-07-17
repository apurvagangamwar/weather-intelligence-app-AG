import React from 'react';
import { 
  Thermometer, 
  Droplets, 
  Wind, 
  Sun, 
  Sunset, 
  Sunrise, 
  Compass, 
  CloudRain, 
  CloudSnow, 
  Gauge, 
  Cloudy 
} from 'lucide-react';
import { WeatherForecastResponse } from '../types';
import { getWeatherCodeDetails, getWindDirection } from '../utils/weatherUtils';

interface WeatherStatsProps {
  data: WeatherForecastResponse;
  unit: 'C' | 'F';
  onToggleUnit: () => void;
}

export default function WeatherStats({ data, unit, onToggleUnit }: WeatherStatsProps) {
  const current = data.current;
  const daily = data.daily;

  // Temperature Conversions
  const formatTemp = (celsius: number) => {
    if (unit === 'F') {
      const f = (celsius * 9) / 5 + 32;
      return `${Math.round(f)}°F`;
    }
    return `${Math.round(celsius)}°C`;
  };

  const weatherDetails = getWeatherCodeDetails(current.weather_code, current.is_day);
  const WeatherIcon = weatherDetails.icon;

  // UV Severity helper
  const getUvDescriptor = (uv: number) => {
    if (uv <= 2) return { text: 'Low', color: 'bg-green-500/15 text-green-400 border-green-500/20' };
    if (uv <= 5) return { text: 'Moderate', color: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/20' };
    if (uv <= 7) return { text: 'High', color: 'bg-orange-500/15 text-orange-400 border-orange-500/20' };
    if (uv <= 10) return { text: 'Very High', color: 'bg-red-500/15 text-red-400 border-red-500/20' };
    return { text: 'Extreme', color: 'bg-purple-500/15 text-purple-400 border-purple-500/20' };
  };

  const uvInfo = getUvDescriptor(current.uv_index);

  // Time format helper (ISO string "2026-07-17T06:12" -> "06:12 AM")
  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return isoString.split('T')[1] || isoString;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="weather-stats-root">
      {/* Primary Hero Temp Card */}
      <div 
        id="hero-weather-card"
        className={`lg:col-span-1 rounded-3xl bg-gradient-to-br ${weatherDetails.bgGradient} p-6 text-white shadow-xl relative overflow-hidden flex flex-col justify-between`}
      >
        {/* Subtle background glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-sm font-semibold tracking-wide text-white/85 uppercase">Current Conditions</h3>
            <span className="text-xs text-white/70 mt-1 block font-mono font-medium">
              {new Date(current.time).toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}
            </span>
          </div>
          
          {/* C/F Unit Toggle Button */}
          <button
            id="unit-toggle-btn"
            onClick={onToggleUnit}
            className="px-3 py-1.5 rounded-xl bg-white/20 backdrop-blur-md border border-white/20 text-xs font-bold hover:bg-white/30 transition-all cursor-pointer"
          >
            Switch to °{unit === 'C' ? 'F' : 'C'}
          </button>
        </div>

        {/* Temperature Detail */}
        <div className="my-8">
          <div className="flex items-center gap-4">
            <div className="p-3.5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 shadow-inner">
              <WeatherIcon className="w-12 h-12 text-white animate-pulse" />
            </div>
            <div>
              <div className="text-5xl font-black tracking-tight" id="hero-current-temp">
                {formatTemp(current.temperature_2m)}
              </div>
              <div className="text-sm font-medium text-white/90 mt-1">
                {weatherDetails.description}
              </div>
            </div>
          </div>
          
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-white/80 border-t border-white/10 pt-4 font-mono">
            <span>Feels like: <strong className="text-white">{formatTemp(current.apparent_temperature)}</strong></span>
            <span>•</span>
            <span>Range: <strong className="text-white">{formatTemp(daily.temperature_2m_min[0])} - {formatTemp(daily.temperature_2m_max[0])}</strong></span>
          </div>
        </div>

        {/* Sunrise/Sunset */}
        <div className="grid grid-cols-2 gap-3 bg-black/15 backdrop-blur-md rounded-2xl p-3 border border-white/10">
          <div className="flex items-center gap-2.5">
            <Sunrise className="w-4 h-4 text-amber-300" />
            <div className="min-w-0">
              <p className="text-[10px] text-white/60 font-semibold uppercase tracking-wider">Sunrise</p>
              <p className="text-xs font-bold text-slate-100">{formatTime(daily.sunrise[0])}</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 border-l border-white/10 pl-3">
            <Sunset className="w-4 h-4 text-orange-400" />
            <div className="min-w-0">
              <p className="text-[10px] text-white/60 font-semibold uppercase tracking-wider">Sunset</p>
              <p className="text-xs font-bold text-slate-100">{formatTime(daily.sunset[0])}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Micro Stats */}
      <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-4" id="stats-grid">
        {/* Humidity Card */}
        <div className="bg-slate-800/40 border border-slate-700/50 backdrop-blur-sm rounded-2xl p-4 flex flex-col justify-between hover:border-slate-600/80 transition-all group">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Humidity</span>
            <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 group-hover:scale-110 transition-transform">
              <Droplets className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-2xl font-bold text-slate-100">{current.relative_humidity_2m}%</p>
            <div className="w-full bg-slate-700/50 h-1.5 rounded-full mt-2 overflow-hidden">
              <div 
                className="bg-blue-500 h-1.5 rounded-full" 
                style={{ width: `${current.relative_humidity_2m}%` }}
              />
            </div>
          </div>
        </div>

        {/* Wind Speed Card */}
        <div className="bg-slate-800/40 border border-slate-700/50 backdrop-blur-sm rounded-2xl p-4 flex flex-col justify-between hover:border-slate-600/80 transition-all group">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Wind</span>
            <div className="p-1.5 rounded-lg bg-teal-500/10 text-teal-400 group-hover:scale-110 transition-transform">
              <Wind className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 min-w-0">
            <p className="text-2xl font-bold text-slate-100 truncate">{current.wind_speed_10m.toFixed(1)} <span className="text-xs text-slate-400 font-medium">km/h</span></p>
            <div className="flex items-center gap-1.5 mt-2 text-[11px] font-mono text-slate-400">
              <Compass className="w-3.5 h-3.5 text-slate-500" style={{ transform: `rotate(${current.wind_direction_10m}deg)` }} />
              <span className="truncate">{getWindDirection(current.wind_direction_10m)} ({current.wind_direction_10m}°)</span>
            </div>
          </div>
        </div>

        {/* UV Index Card */}
        <div className="bg-slate-800/40 border border-slate-700/50 backdrop-blur-sm rounded-2xl p-4 flex flex-col justify-between hover:border-slate-600/80 transition-all group">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">UV Index</span>
            <div className="p-1.5 rounded-lg bg-orange-500/10 text-orange-400 group-hover:scale-110 transition-transform">
              <Sun className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-2xl font-bold text-slate-100">{current.uv_index.toFixed(1)}</p>
            <span className={`inline-block text-[10px] px-2 py-0.5 rounded-full border font-bold mt-2 ${uvInfo.color}`}>
              {uvInfo.text}
            </span>
          </div>
        </div>

        {/* Cloud Cover Card */}
        <div className="bg-slate-800/40 border border-slate-700/50 backdrop-blur-sm rounded-2xl p-4 flex flex-col justify-between hover:border-slate-600/80 transition-all group">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Cloud Cover</span>
            <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 group-hover:scale-110 transition-transform">
              <Cloudy className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-2xl font-bold text-slate-100">{current.cloud_cover}%</p>
            <p className="text-[11px] text-slate-400 mt-2 font-medium">
              {current.cloud_cover < 10 ? 'Mainly Clear' : current.cloud_cover < 50 ? 'Scattered Clouds' : current.cloud_cover < 85 ? 'Partly Overcast' : 'Full Overcast'}
            </p>
          </div>
        </div>

        {/* Atmospheric Pressure Card */}
        <div className="bg-slate-800/40 border border-slate-700/50 backdrop-blur-sm rounded-2xl p-4 flex flex-col justify-between hover:border-slate-600/80 transition-all group">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Pressure</span>
            <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400 group-hover:scale-110 transition-transform">
              <Gauge className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-2xl font-bold text-slate-100">{Math.round(current.pressure_msl)} <span className="text-xs text-slate-400 font-medium">hPa</span></p>
            <p className="text-[11px] text-slate-400 mt-2 font-medium">
              {current.pressure_msl > 1013 ? 'High Pressure' : 'Low/Normal Pressure'}
            </p>
          </div>
        </div>

        {/* Precipitation Card */}
        <div className="bg-slate-800/40 border border-slate-700/50 backdrop-blur-sm rounded-2xl p-4 flex flex-col justify-between hover:border-slate-600/80 transition-all group">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Precipitation</span>
            <div className="p-1.5 rounded-lg bg-sky-500/10 text-sky-400 group-hover:scale-110 transition-transform">
              {current.snowfall > 0 ? <CloudSnow className="w-4 h-4" /> : <CloudRain className="w-4 h-4" />}
            </div>
          </div>
          <div className="mt-4">
            {current.snowfall > 0 ? (
              <>
                <p className="text-2xl font-bold text-slate-100">{current.snowfall.toFixed(1)} <span className="text-xs text-slate-400 font-medium">cm</span></p>
                <p className="text-[11px] text-slate-400 mt-2 font-medium truncate">Snow Accumulation</p>
              </>
            ) : (
              <>
                <p className="text-2xl font-bold text-slate-100">{current.precipitation.toFixed(1)} <span className="text-xs text-slate-400 font-medium">mm</span></p>
                <p className="text-[11px] text-slate-400 mt-2 font-medium truncate">Rainfall / Showers</p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
