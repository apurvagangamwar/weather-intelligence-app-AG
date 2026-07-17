import React, { useState, useEffect, useCallback } from 'react';
import { 
  CloudSun, 
  RefreshCw, 
  AlertTriangle, 
  Cpu, 
  MapPin, 
  Loader2, 
  ChevronRight, 
  Compass,
  Clock
} from 'lucide-react';
import { WeatherForecastResponse } from './types';
import CitySearch from './components/CitySearch';
import WeatherStats from './components/WeatherStats';
import WeatherForecast from './components/WeatherForecast';
import WeatherCharts from './components/WeatherCharts';
import AIPlanner from './components/AIPlanner';

// Set a default high-fidelity starting location
const DEFAULT_CITY = {
  name: 'Tokyo',
  lat: 35.6895,
  lon: 139.69171,
  country: 'Japan',
  admin1: 'Tokyo'
};

export default function App() {
  const [selectedCity, setSelectedCity] = useState(DEFAULT_CITY);
  const [weatherData, setWeatherData] = useState<WeatherForecastResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tempUnit, setTempUnit] = useState<'C' | 'F'>('C');
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);

  // Fetch forecast data from Open-Meteo API
  const fetchWeather = useCallback(async (lat: number, lon: number) => {
    setLoading(true);
    setError(null);
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m,uv_index&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max&timezone=auto`;
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to retrieve atmospheric telemetry coordinates.');
      }
      
      const data: WeatherForecastResponse = await response.json();
      setWeatherData(data);
      setLastRefreshed(new Date());
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An unexpected telemetry interruption occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch whenever selected city changes
  useEffect(() => {
    fetchWeather(selectedCity.lat, selectedCity.lon);
  }, [selectedCity, fetchWeather]);

  const handleRefresh = () => {
    fetchWeather(selectedCity.lat, selectedCity.lon);
  };

  const handleSelectCity = (city: { name: string; lat: number; lon: number; country: string; admin1?: string }) => {
    setSelectedCity(city);
  };

  const handleToggleUnit = () => {
    setTempUnit(prev => (prev === 'C' ? 'F' : 'C'));
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 font-sans selection:bg-amber-500/30 selection:text-amber-200" id="app-root">
      {/* Background ambient lighting effects */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-gradient-to-br from-indigo-500/5 to-purple-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 w-[400px] h-[400px] bg-gradient-to-br from-amber-500/5 to-orange-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 relative z-10 flex flex-col gap-6">
        {/* Navigation & Branding Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-6" id="app-header">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-tr from-amber-500 to-orange-500 rounded-2xl shadow-lg shadow-amber-500/10">
              <CloudSun className="w-7 h-7 text-slate-900" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-white flex items-center gap-2">
                Weather Intelligence
                <span className="inline-flex items-center gap-1 text-[10px] bg-amber-500/10 text-amber-400 font-mono font-bold px-2 py-0.5 rounded-full border border-amber-500/20 uppercase tracking-widest">
                  <Cpu className="w-3 h-3 animate-spin" /> Auto advisory
                </span>
              </h1>
              <p className="text-xs text-slate-400 font-medium mt-0.5">High-fidelity geocoding, 7-day projection trends & safety planners</p>
            </div>
          </div>

          {/* User Account / Context Indicators */}
          <div className="flex items-center gap-3 text-xs bg-slate-800/40 border border-slate-700/50 px-4 py-2 rounded-2xl backdrop-blur-md self-start sm:self-auto font-mono">
            <Clock className="w-4 h-4 text-slate-400" />
            <span className="text-slate-300">
              UTC: {new Date().toISOString().substring(11, 16)}
            </span>
          </div>
        </header>

        {/* Dynamic Location Target Bar */}
        <section className="bg-slate-850/50 border border-slate-800/80 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4" id="target-location-banner">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700/50 shrink-0 text-amber-500">
              <MapPin className="w-5 h-5 animate-bounce" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-extrabold text-slate-200 truncate">
                  {selectedCity.name}
                </h2>
                {selectedCity.admin1 && (
                  <span className="text-xs text-slate-400 truncate">({selectedCity.admin1})</span>
                )}
                <span className="px-1.5 py-0.5 text-[9px] font-bold font-mono bg-slate-800 text-slate-400 rounded border border-slate-700 uppercase">
                  {selectedCity.country}
                </span>
              </div>
              <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                Latitude: <strong className="text-slate-400">{selectedCity.lat.toFixed(4)}°</strong> &nbsp;•&nbsp; 
                Longitude: <strong className="text-slate-400">{selectedCity.lon.toFixed(4)}°</strong>
              </p>
            </div>
          </div>

          {/* Sync Button & Last Update Indicator */}
          <div className="flex items-center gap-3 self-end md:self-auto font-mono">
            {lastRefreshed && (
              <span className="text-[10px] text-slate-400">
                Synced at: {lastRefreshed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            )}
            <button
              id="refresh-button"
              onClick={handleRefresh}
              disabled={loading}
              className="p-2.5 rounded-xl bg-slate-800 border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white transition-all cursor-pointer disabled:opacity-50"
              title="Recalibrate forecast model"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-500' : ''}`} />
            </button>
          </div>
        </section>

        {/* Global Autocomplete City Search */}
        <section id="search-section">
          <CitySearch onSelectCity={handleSelectCity} selectedCityName={selectedCity.name} />
        </section>

        {/* Error State View */}
        {error && (
          <section id="error-screen" className="bg-rose-500/10 border border-rose-500/20 rounded-3xl p-8 text-center flex flex-col items-center max-w-2xl mx-auto my-8">
            <div className="p-3.5 bg-rose-500/15 text-rose-400 rounded-full mb-4">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-200">Atmospheric Data Ingestion Broken</h3>
            <p className="text-xs text-slate-400 mt-2 max-w-md leading-relaxed">{error}</p>
            
            <div className="mt-6 flex gap-3">
              <button
                id="error-retry-btn"
                onClick={handleRefresh}
                className="px-5 py-2.5 bg-rose-500 text-white font-semibold rounded-xl text-xs hover:bg-rose-600 transition-colors cursor-pointer"
              >
                Re-establish Connection
              </button>
              <button
                id="error-reset-btn"
                onClick={() => setSelectedCity(DEFAULT_CITY)}
                className="px-5 py-2.5 bg-slate-800 border border-slate-700 text-slate-300 font-semibold rounded-xl text-xs hover:border-slate-500 hover:bg-slate-700 transition-all cursor-pointer"
              >
                Reset to Tokyo Hub
              </button>
            </div>
          </section>
        )}

        {/* Loading Skeleton Indicators */}
        {loading && !weatherData && (
          <section id="loading-screen" className="space-y-6">
            {/* Hero & Stats Grid Skeleton */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1 h-64 bg-slate-850/50 animate-pulse rounded-3xl border border-slate-800" />
              <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-28 bg-slate-850/50 animate-pulse rounded-2xl border border-slate-800" />
                ))}
              </div>
            </div>
            {/* Forecast Cards Skeleton */}
            <div className="h-44 bg-slate-850/50 animate-pulse rounded-3xl border border-slate-800" />
            {/* Charts Skeleton */}
            <div className="h-72 bg-slate-850/50 animate-pulse rounded-3xl border border-slate-800" />
          </section>
        )}

        {/* Main Forecast Modules Dashboard */}
        {weatherData && (
          <main className={`space-y-6 transition-all duration-300 ${loading ? 'opacity-50 pointer-events-none' : 'opacity-100'}`} id="dashboard-main">
            {/* Card Row 1: Key Current Stats */}
            <section id="current-stats-section">
              <WeatherStats 
                data={weatherData} 
                unit={tempUnit} 
                onToggleUnit={handleToggleUnit} 
              />
            </section>

            {/* Card Row 2: 7-Day Forecasting Cards */}
            <section id="forecast-section">
              <WeatherForecast 
                data={weatherData} 
                unit={tempUnit} 
              />
            </section>

            {/* Card Row 3: Hourly Visualization Graphs */}
            <section id="charts-section">
              <WeatherCharts 
                data={weatherData} 
                unit={tempUnit} 
              />
            </section>

            {/* Card Row 4: Intelligent Automated Advisors and Activity Checker */}
            <section id="planner-section">
              <AIPlanner data={weatherData} />
            </section>
          </main>
        )}

        {/* Dynamic footer containing applet notes */}
        <footer className="mt-12 border-t border-slate-800/80 pt-6 text-center text-xs text-slate-500 font-mono" id="app-footer">
          <p>© 2026 Weather Intelligence Station • Connected to Open-Meteo free telemetry APIs</p>
          <p className="mt-1">Designed with clean, responsive, offline-resilient micro-heuristics</p>
        </footer>
      </div>
    </div>
  );
}
