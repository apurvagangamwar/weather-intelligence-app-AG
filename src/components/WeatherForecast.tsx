import React from 'react';
import { CloudRain, Compass } from 'lucide-react';
import { WeatherForecastResponse } from '../types';
import { getWeatherCodeDetails } from '../utils/weatherUtils';

interface WeatherForecastProps {
  data: WeatherForecastResponse;
  unit: 'C' | 'F';
}

export default function WeatherForecast({ data, unit }: WeatherForecastProps) {
  const daily = data.daily;

  // Temperature conversions
  const formatTemp = (celsius: number) => {
    if (unit === 'F') {
      const f = (celsius * 9) / 5 + 32;
      return `${Math.round(f)}°`;
    }
    return `${Math.round(celsius)}°`;
  };

  const getDayName = (dateString: string, isToday: boolean) => {
    if (isToday) return 'Today';
    const date = new Date(dateString);
    return date.toLocaleDateString([], { weekday: 'short' });
  };

  const getFormattedDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  // Find overall max/min temp of 7 days to calculate visual temperature ranges!
  const overallMax = Math.max(...daily.temperature_2m_max);
  const overallMin = Math.min(...daily.temperature_2m_min);
  const rangeSpan = overallMax - overallMin || 1;

  return (
    <div id="weather-forecast-container" className="bg-slate-800/20 border border-slate-700/40 rounded-3xl p-6 shadow-lg">
      <h3 className="text-base font-bold text-slate-100 flex items-center gap-2 mb-5">
        <span className="w-1.5 h-4 bg-amber-500 rounded-full" />
        7-Day Weather Forecast
      </h3>

      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3" id="forecast-cards-grid">
        {daily.time.map((time, index) => {
          const isToday = index === 0;
          const code = daily.weather_code[index];
          const weatherDetails = getWeatherCodeDetails(code);
          const WeatherIcon = weatherDetails.icon;

          const tMin = daily.temperature_2m_min[index];
          const tMax = daily.temperature_2m_max[index];
          const pop = daily.precipitation_probability_max[index] ?? 0;

          // Calculate temperature range offsets for a beautiful horizontal visual bar
          const barLeft = ((tMin - overallMin) / rangeSpan) * 100;
          const barWidth = ((tMax - tMin) / rangeSpan) * 100;

          return (
            <div
              key={time}
              id={`forecast-card-day-${index}`}
              className={`rounded-2xl p-4 flex flex-col justify-between items-center text-center transition-all border relative overflow-hidden group ${
                isToday 
                  ? 'bg-slate-800/80 border-amber-500/30 ring-1 ring-amber-500/20 shadow-md shadow-amber-500/5' 
                  : 'bg-slate-800/35 border-slate-700/60 hover:bg-slate-800/60 hover:border-slate-500/60'
              }`}
            >
              {/* Highlight background tag for "Today" */}
              {isToday && (
                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-400 to-orange-500" />
              )}

              {/* Day & Date */}
              <div className="mb-2">
                <p className={`text-xs font-bold truncate ${isToday ? 'text-amber-400' : 'text-slate-200'}`}>
                  {getDayName(time, isToday)}
                </p>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                  {getFormattedDate(time)}
                </p>
              </div>

              {/* Weather Icon and Text */}
              <div className="my-3 flex flex-col items-center">
                <div className={`p-2.5 rounded-xl mb-1.5 transition-colors ${
                  isToday ? 'bg-amber-500/10 text-amber-500' : 'bg-slate-700/40 text-slate-300 group-hover:bg-slate-700/75 group-hover:text-amber-500'
                }`}>
                  <WeatherIcon className="w-6 h-6 animate-pulse" />
                </div>
                <p className="text-[11px] font-semibold text-slate-300 line-clamp-1 h-4 max-w-full truncate px-0.5">
                  {weatherDetails.description}
                </p>
              </div>

              {/* Temperatures */}
              <div className="w-full mt-2">
                <div className="flex items-baseline justify-center gap-1.5">
                  <span className="text-sm font-black text-slate-100">{formatTemp(tMax)}</span>
                  <span className="text-xs text-slate-400 font-medium">{formatTemp(tMin)}</span>
                </div>

                {/* Rain probability probability badge if > 0% */}
                <div className="mt-2.5 flex items-center justify-center gap-1">
                  {pop > 10 ? (
                    <span className="inline-flex items-center gap-0.5 text-[9px] font-mono font-bold bg-blue-500/10 border border-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded-full">
                      <CloudRain className="w-2.5 h-2.5" />
                      {pop}%
                    </span>
                  ) : (
                    <span className="text-[9px] text-slate-500 font-mono font-semibold">Dry</span>
                  )}
                </div>
              </div>

              {/* Mini visual range gauge representing proportion of global range */}
              <div className="w-full bg-slate-700/30 h-1.5 rounded-full mt-3 relative overflow-hidden hidden sm:block">
                <div 
                  className="absolute h-1.5 rounded-full bg-gradient-to-r from-teal-400 to-amber-400"
                  style={{ left: `${barLeft}%`, width: `${Math.max(10, barWidth)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
