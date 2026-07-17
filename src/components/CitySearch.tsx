import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Globe, Loader2, X, Star } from 'lucide-react';
import { GeocodingCity, GeocodingResponse } from '../types';

interface CitySearchProps {
  onSelectCity: (city: { name: string; lat: number; lon: number; country: string; admin1?: string }) => void;
  selectedCityName: string;
}

const POPULAR_CITIES = [
  { name: 'Tokyo', country: 'Japan', lat: 35.6895, lon: 139.69171 },
  { name: 'New York', country: 'United States', lat: 40.7128, lon: -74.0060, admin1: 'New York' },
  { name: 'London', country: 'United Kingdom', lat: 51.5085, lon: -0.1257 },
  { name: 'Paris', country: 'France', lat: 48.8534, lon: 2.3488 },
  { name: 'Sydney', country: 'Australia', lat: -33.8678, lon: 151.2073 }
];

export default function CitySearch({ onSelectCity, selectedCityName }: CitySearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeocodingCity[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const containerRef = useRef<HTMLDivElement>(null);

  // Click outside to close the suggestion list
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounce and search geocoding API
  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      setError(null);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=6&language=en&format=json`
        );
        
        if (!response.ok) {
          throw new Error('Geocoding API network issue');
        }

        const data: GeocodingResponse = await response.json();
        if (data.results && data.results.length > 0) {
          setResults(data.results);
        } else {
          setResults([]);
          setError(`No locations found for "${query}"`);
        }
      } catch (err) {
        console.error(err);
        setError('Failed to query cities. Please check your internet connection.');
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const handleSelect = (city: GeocodingCity) => {
    onSelectCity({
      name: city.name,
      lat: city.latitude,
      lon: city.longitude,
      country: city.country || city.country_code || '',
      admin1: city.admin1
    });
    setQuery('');
    setIsOpen(false);
    setResults([]);
  };

  const clearSearch = () => {
    setQuery('');
    setResults([]);
    setError(null);
  };

  return (
    <div className="w-full" id="city-search-container" ref={containerRef}>
      {/* Popular Cities Row */}
      <div className="flex flex-wrap items-center gap-2 mb-4 text-xs">
        <span className="text-slate-400 font-medium flex items-center gap-1">
          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /> Key Hubs:
        </span>
        {POPULAR_CITIES.map((city) => (
          <button
            key={city.name}
            id={`popular-city-${city.name.toLowerCase()}`}
            onClick={() => onSelectCity({
              name: city.name,
              lat: city.lat,
              lon: city.lon,
              country: city.country,
              admin1: city.admin1
            })}
            className={`px-3 py-1 rounded-full border transition-all cursor-pointer ${
              selectedCityName === city.name
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-500 font-semibold'
                : 'bg-slate-800/40 border-slate-700/50 text-slate-300 hover:border-slate-500 hover:bg-slate-800'
            }`}
          >
            {city.name}
          </button>
        ))}
      </div>

      {/* Main Search Input */}
      <div className="relative">
        <div className="relative flex items-center">
          <Search className="absolute left-4 w-5 h-5 text-slate-400" />
          <input
            id="city-search-input"
            type="text"
            className="w-full py-3.5 pl-12 pr-12 bg-slate-800/60 backdrop-blur-md border border-slate-700/80 rounded-2xl text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500/60 transition-all text-sm"
            placeholder="Type to search any city globally (e.g. San Francisco, Zurich, Mumbai)..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
          />
          
          {loading && (
            <Loader2 className="absolute right-4 w-5 h-5 text-amber-500 animate-spin" />
          )}

          {!loading && query && (
            <button
              id="clear-search-button"
              onClick={clearSearch}
              className="absolute right-4 p-1 hover:bg-slate-700/50 rounded-full text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Suggestion Dropdown */}
        {isOpen && (query.trim().length >= 2 || results.length > 0 || error) && (
          <div 
            id="search-results-dropdown"
            className="absolute z-50 w-full mt-2 bg-slate-900/95 backdrop-blur-xl border border-slate-700/90 rounded-2xl shadow-2xl overflow-hidden divide-y divide-slate-800 max-h-80 overflow-y-auto"
          >
            {error && !loading && (
              <div className="p-4 text-xs text-slate-400 text-center flex flex-col items-center gap-1">
                <span>{error}</span>
                <span className="text-[10px] text-slate-500">Check spelling or search for a larger nearby city.</span>
              </div>
            )}

            {results.map((city) => (
              <button
                key={city.id}
                id={`city-result-${city.id}`}
                onClick={() => handleSelect(city)}
                className="w-full px-4 py-3.5 flex items-center text-left hover:bg-slate-800/80 transition-colors cursor-pointer group"
              >
                <div className="mr-3 p-2 rounded-lg bg-slate-800 border border-slate-700 group-hover:bg-amber-500/10 group-hover:border-amber-500/20 transition-colors">
                  <MapPin className="w-4 h-4 text-slate-400 group-hover:text-amber-500 transition-colors" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-200 group-hover:text-amber-400 transition-colors truncate">
                      {city.name}
                    </span>
                    {city.country_code && (
                      <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] font-mono font-bold text-slate-400 uppercase">
                        {city.country_code}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 truncate mt-0.5">
                    {city.admin1 ? `${city.admin1}, ` : ''}
                    {city.country || 'Unknown Country'}
                  </p>
                </div>
                <div className="text-right text-[10px] font-mono text-slate-500 group-hover:text-slate-400 transition-colors">
                  {city.latitude > 0 ? `${city.latitude.toFixed(2)}°N` : `${Math.abs(city.latitude).toFixed(2)}°S`},&nbsp;
                  {city.longitude > 0 ? `${city.longitude.toFixed(2)}°E` : `${Math.abs(city.longitude).toFixed(2)}°W`}
                </div>
              </button>
            ))}

            {loading && results.length === 0 && (
              <div className="p-8 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 text-amber-500 animate-spin" />
                <span>Locating matching territories...</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
