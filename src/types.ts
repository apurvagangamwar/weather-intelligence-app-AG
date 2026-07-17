export interface GeocodingCity {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  country_code?: string;
  timezone: string;
  population?: number;
  country?: string;
  admin1?: string;
}

export interface GeocodingResponse {
  results?: GeocodingCity[];
  generationtime_ms?: number;
}

export interface CurrentWeather {
  time: string;
  interval: number;
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  is_day: number;
  precipitation: number;
  rain: number;
  showers: number;
  snowfall: number;
  weather_code: number;
  cloud_cover: number;
  pressure_msl: number;
  wind_speed_10m: number;
  wind_direction_10m: number;
  wind_gusts_10m: number;
  uv_index: number;
}

export interface HourlyWeather {
  time: string[];
  temperature_2m: number[];
  relative_humidity_2m: number[];
  precipitation_probability: number[];
  precipitation: number[];
  weather_code: number[];
  wind_speed_10m: number[];
  uv_index: number[];
}

export interface DailyWeather {
  time: string[];
  weather_code: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  apparent_temperature_max: number[];
  apparent_temperature_min: number[];
  sunrise: string[];
  sunset: string[];
  uv_index_max: number[];
  precipitation_sum: number[];
  precipitation_probability_max: number[];
  wind_speed_10m_max: number[];
}

export interface WeatherForecastResponse {
  latitude: number;
  longitude: number;
  generationtime_ms: number;
  utc_offset_seconds: number;
  timezone: string;
  timezone_abbreviation: string;
  elevation: number;
  current_units: {
    [key: string]: string;
  };
  current: CurrentWeather;
  hourly_units: {
    [key: string]: string;
  };
  hourly: HourlyWeather;
  daily_units: {
    [key: string]: string;
  };
  daily: DailyWeather;
}

export type PlanningActivity = 'jogging' | 'picnic' | 'stargazing' | 'roadtrip' | 'cycling' | 'gardening';

export interface ActivityReport {
  score: 'excellent' | 'good' | 'fair' | 'poor';
  scorePercent: number; // 0 to 100
  title: string;
  verdict: string;
  reasons: string[];
  tips: string[];
}
