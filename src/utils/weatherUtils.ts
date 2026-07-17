import { 
  Sun, 
  CloudSun, 
  Cloud, 
  CloudDrizzle, 
  CloudRain, 
  CloudSnow, 
  CloudLightning, 
  Wind, 
  Compass, 
  Droplets, 
  Thermometer, 
  HelpCircle,
  LucideIcon
} from 'lucide-react';
import { CurrentWeather, DailyWeather, HourlyWeather, ActivityReport, PlanningActivity } from '../types';

export interface WeatherCodeDetails {
  description: string;
  icon: LucideIcon;
  bgGradient: string; // Tailwind class string for cards or backdrops
  textColor: string;
}

export function getWeatherCodeDetails(code: number, isDay: number = 1): WeatherCodeDetails {
  // WMO Weather interpretation codes (WW)
  switch (code) {
    case 0: // Clear sky
      return {
        description: isDay ? 'Sunny' : 'Clear Night',
        icon: Sun,
        bgGradient: isDay 
          ? 'from-amber-400 to-orange-500' 
          : 'from-slate-800 to-indigo-950',
        textColor: isDay ? 'text-amber-500' : 'text-indigo-400',
      };
    case 1: // Mainly clear
    case 2: // Partly cloudy
      return {
        description: isDay ? 'Partly Cloudy' : 'Partly Cloudy Night',
        icon: CloudSun,
        bgGradient: isDay 
          ? 'from-sky-400 via-amber-200 to-sky-500' 
          : 'from-slate-800 to-slate-900',
        textColor: isDay ? 'text-sky-500' : 'text-slate-400',
      };
    case 3: // Overcast
      return {
        description: 'Overcast',
        icon: Cloud,
        bgGradient: 'from-slate-400 to-slate-600',
        textColor: 'text-slate-500',
      };
    case 45: // Fog
    case 48: // Depositing rime fog
      return {
        description: 'Foggy',
        icon: Cloud,
        bgGradient: 'from-zinc-300 via-zinc-400 to-slate-500',
        textColor: 'text-zinc-600',
      };
    case 51: // Light drizzle
    case 53: // Moderate drizzle
    case 55: // Dense drizzle
    case 56: // Freezing drizzle light
    case 57: // Freezing drizzle dense
      return {
        description: 'Drizzling',
        icon: CloudDrizzle,
        bgGradient: 'from-sky-300 to-sky-600',
        textColor: 'text-sky-400',
      };
    case 61: // Slight rain
    case 63: // Moderate rain
    case 65: // Heavy rain
    case 66: // Light freezing rain
    case 67: // Heavy freezing rain
      return {
        description: 'Raining',
        icon: CloudRain,
        bgGradient: 'from-blue-400 via-indigo-500 to-slate-600',
        textColor: 'text-blue-500',
      };
    case 71: // Slight snow
    case 73: // Moderate snow
    case 75: // Heavy snow
    case 77: // Snow grains
      return {
        description: 'Snowing',
        icon: CloudSnow,
        bgGradient: 'from-sky-100 via-indigo-300 to-slate-500',
        textColor: 'text-sky-300',
      };
    case 80: // Slight rain showers
    case 81: // Moderate rain showers
    case 82: // Violent rain showers
      return {
        description: 'Rain Showers',
        icon: CloudRain,
        bgGradient: 'from-blue-300 to-indigo-700',
        textColor: 'text-blue-400',
      };
    case 85: // Slight snow showers
    case 86: // Heavy snow showers
      return {
        description: 'Snow Showers',
        icon: CloudSnow,
        bgGradient: 'from-indigo-200 via-indigo-400 to-sky-600',
        textColor: 'text-indigo-300',
      };
    case 95: // Thunderstorm
    case 96: // Thunderstorm with slight hail
    case 99: // Thunderstorm with heavy hail
      return {
        description: 'Thunderstorm',
        icon: CloudLightning,
        bgGradient: 'from-purple-800 via-violet-900 to-slate-900',
        textColor: 'text-purple-500',
      };
    default:
      return {
        description: 'Cloudy',
        icon: Cloud,
        bgGradient: 'from-slate-400 to-slate-600',
        textColor: 'text-slate-500',
      };
  }
}

export function getWindDirection(degrees: number): string {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(((degrees %= 360) < 0 ? degrees + 360 : degrees) / 22.5) % 16;
  return directions[index];
}

export interface WeatherAdvisory {
  category: 'outfit' | 'activities' | 'commute' | 'health';
  title: string;
  recommendation: string;
  severity: 'low' | 'medium' | 'high';
}

/**
 * AI/Automated dynamic weather intelligence recommendations
 */
export function generateWeatherAdvisories(current: CurrentWeather): WeatherAdvisory[] {
  const advisories: WeatherAdvisory[] = [];
  const temp = current.temperature_2m;
  const precip = current.precipitation;
  const wind = current.wind_speed_10m;
  const uv = current.uv_index;
  const hum = current.relative_humidity_2m;

  // 1. Outfit recommendations
  if (temp < 5) {
    advisories.push({
      category: 'outfit',
      title: 'Heavy Winter Layers',
      recommendation: 'Freezing temps. Wear a heavy thermal coat, insulated gloves, a warm beanie, and a scarf to prevent heat loss.',
      severity: 'high'
    });
  } else if (temp < 15) {
    advisories.push({
      category: 'outfit',
      title: 'Light Layering Needed',
      recommendation: 'Cool weather. A windbreaker, light sweater, or fleece jacket is recommended to stay comfortable.',
      severity: 'low'
    });
  } else if (temp > 28) {
    advisories.push({
      category: 'outfit',
      title: 'Breathable Activewear',
      recommendation: 'Warm weather. Opt for lightweight, breathable cotton or linen fabrics, sunglasses, and loose-fitting clothing.',
      severity: 'medium'
    });
  } else {
    advisories.push({
      category: 'outfit',
      title: 'Casual Mild Wear',
      recommendation: 'Mild and pleasant conditions. A simple t-shirt or shirt with jeans or shorts is perfect for today.',
      severity: 'low'
    });
  }

  // Outfit & Rain overlap
  if (precip > 0.1) {
    advisories.push({
      category: 'outfit',
      title: 'Waterproof Outerwear',
      recommendation: 'Precipitation detected. Keep an umbrella or a waterproof raincoat handy, and wear water-resistant shoes.',
      severity: 'high'
    });
  }

  // 2. Activity advisories
  if (current.weather_code >= 95) {
    advisories.push({
      category: 'activities',
      title: 'Lightning Danger - Stay Indoors',
      recommendation: 'Thunderstorm activity poses immediate safety risks. Avoid open fields, metal fences, and water. Reschedule outdoor tasks.',
      severity: 'high'
    });
  } else if (precip > 2) {
    advisories.push({
      category: 'activities',
      title: 'Wet Conditions',
      recommendation: 'Moderate to heavy rain makes outdoor activities uncomfortable. Great day for indoor workouts, museum visits, or reading.',
      severity: 'medium'
    });
  } else if (wind > 35) {
    advisories.push({
      category: 'activities',
      title: 'High Wind Warning',
      recommendation: 'Gusty winds exceed comfortable limits. Avoid high altitude trekking, kite flying, or outdoor painting.',
      severity: 'medium'
    });
  } else if (temp > 32) {
    advisories.push({
      category: 'activities',
      title: 'Heat Safety Protocol',
      recommendation: 'Extremely hot. Limit strenuous workouts during peak sun hours (11 AM - 4 PM). Stay hydrated and seek air conditioning.',
      severity: 'high'
    });
  } else {
    advisories.push({
      category: 'activities',
      title: 'Outdoor Activities Favored',
      recommendation: 'Favorable atmospheric conditions. Highly recommended for a walk, jogging, cycling, or spending time in the park.',
      severity: 'low'
    });
  }

  // 3. Commute/Travel recommendations
  if (current.weather_code >= 45 && current.weather_code <= 48) {
    advisories.push({
      category: 'commute',
      title: 'Fog Alert: Low Visibility',
      recommendation: 'Drive with low beams, reduce speed, and double your following distance. Watch for sudden traffic backups.',
      severity: 'high'
    });
  } else if (precip > 0 && temp <= 1) {
    advisories.push({
      category: 'commute',
      title: 'Black Ice Risk',
      recommendation: 'Wet surfaces under freezing temperatures can result in highly slippery black ice. Exercise extreme caution on overpasses.',
      severity: 'high'
    });
  } else if (precip > 1) {
    advisories.push({
      category: 'commute',
      title: 'Wet Road Hazards',
      recommendation: 'Hydroplaning is possible. Drive slower, turn off cruise control, and increase stopping distance.',
      severity: 'medium'
    });
  } else if (wind > 25) {
    advisories.push({
      category: 'commute',
      title: 'Gusty Crosswinds',
      recommendation: 'High-profile vehicles (SUVs, trucks) may experience strong crosswinds. Keep two hands firmly on the wheel.',
      severity: 'low'
    });
  } else {
    advisories.push({
      category: 'commute',
      title: 'Smooth Travel Conditions',
      recommendation: 'Excellent driving, flying, and biking visibility. Standard speeds and transit times apply.',
      severity: 'low'
    });
  }

  // 4. Health and comfort advisories
  if (uv >= 6) {
    const uvLevel = uv >= 8 ? 'Very High' : 'High';
    advisories.push({
      category: 'health',
      title: `${uvLevel} UV Exposure`,
      recommendation: `UV Index is ${uv.toFixed(1)}. Sunburn can occur in 15-20 minutes. Apply SPF 30+ sunscreen, wear a wide-brimmed hat and UV sunglasses.`,
      severity: uv >= 8 ? 'high' : 'medium'
    });
  }
  if (hum > 80 && temp > 25) {
    advisories.push({
      category: 'health',
      title: 'High Heat Index Humidity',
      recommendation: 'Humidity is very high, which restricts the body\'s natural cooling sweat evaporation. Drink plenty of electrolytes.',
      severity: 'medium'
    });
  }
  if (current.weather_code >= 71 && current.weather_code <= 77) {
    advisories.push({
      category: 'health',
      title: 'Sub-freezing Air Comfort',
      recommendation: 'Exposure to dry, cold air may trigger skin dryness and breathing issues for asthma sufferers. Cover your face.',
      severity: 'medium'
    });
  }

  return advisories;
}

/**
 * Intelligent activity analyser based on future hourly and daily metrics
 */
export function evaluateActivityReadiness(
  activity: PlanningActivity,
  timeframe: 'now' | 'tonight' | 'tomorrow_morning' | 'tomorrow_afternoon',
  hourly: HourlyWeather,
  daily: DailyWeather
): ActivityReport {
  // Let's find index in hourly data
  // timeframe represents approximate offsets:
  // now: index 0
  // tonight: let's look at 18:00 to 22:00 of today (indices 18 to 22)
  // tomorrow_morning: tomorrow morning at 08:00 (index 24 + 8 = 32)
  // tomorrow_afternoon: tomorrow afternoon at 14:00 (index 24 + 14 = 38)
  let idx = 0;
  if (timeframe === 'tonight') idx = 19; // approx 7 PM tonight
  else if (timeframe === 'tomorrow_morning') idx = 32; // 8 AM tomorrow
  else if (timeframe === 'tomorrow_afternoon') idx = 38; // 2 PM tomorrow

  // Bound index just in case
  if (idx >= hourly.time.length) idx = 0;

  const temp = hourly.temperature_2m[idx] ?? 20;
  const pop = hourly.precipitation_probability[idx] ?? 0;
  const precip = hourly.precipitation[idx] ?? 0;
  const wind = hourly.wind_speed_10m[idx] ?? 5;
  const uv = hourly.uv_index[idx] ?? 0;
  const code = hourly.weather_code[idx] ?? 0;

  const weatherDetails = getWeatherCodeDetails(code);

  const reasons: string[] = [];
  const tips: string[] = [];
  let scorePercent = 100;

  switch (activity) {
    case 'jogging': {
      // Jogging likes: mild temp (10-22°C), low precipitation, low wind
      if (temp < 5) {
        scorePercent -= 35;
        reasons.push(`Temperature is very cold (${temp.toFixed(1)}°C), which can make breathing strenuous.`);
        tips.push('Wear insulated active leggings, thermal top, and a windproof shell.');
      } else if (temp < 12) {
        scorePercent -= 10;
        reasons.push(`Cool air (${temp.toFixed(1)}°C) is great for performance, but requires light warmups.`);
        tips.push('A light long-sleeve layer is perfect once your heart rate climbs.');
      } else if (temp > 27) {
        scorePercent -= 30;
        reasons.push(`Hot weather (${temp.toFixed(1)}°C) increases dehydration and cardiac load.`);
        tips.push('Reduce speed, carry water, and jog in shaded pathways.');
      } else if (temp > 33) {
        scorePercent -= 60;
        reasons.push(`Dangerous extreme heat (${temp.toFixed(1)}°C). High risk of heatstroke.`);
        tips.push('Highly recommend shifting to an indoor treadmill or air-conditioned room.');
      } else {
        reasons.push(`Excellent mild temperature of ${temp.toFixed(1)}°C.`);
        tips.push('Perfect weather for breaking a personal record.');
      }

      if (pop > 30) {
        scorePercent -= Math.min(pop, 50);
        reasons.push(`Rain chance is ${pop}%. Slipperiness and wet clothes are likely.`);
        tips.push('Opt for trail running shoes with good grip and water-repellent socks.');
      }
      if (wind > 25) {
        scorePercent -= 20;
        reasons.push(`Strong wind (${wind.toFixed(1)} km/h) creates significant resistance.`);
        tips.push('Try to plan a loop route so you aren\'t running directly into the headwind the entire time.');
      }
      break;
    }

    case 'picnic': {
      // Picnic likes: dry, warm/comfortable (18-26°C), light winds, sunny/cloud-sun
      if (temp < 15) {
        scorePercent -= 40;
        reasons.push(`A bit cold (${temp.toFixed(1)}°C) to sit stationary on the ground.`);
        tips.push('Bring thick fleece blankets and a thermos of hot cocoa or tea.');
      } else if (temp > 30) {
        scorePercent -= 35;
        reasons.push(`Quite hot (${temp.toFixed(1)}°C) to sit in direct sunlight.`);
        tips.push('Find a large tree canopy or bring a UV-proof pop-up canopy.');
      } else {
        reasons.push(`Perfect balmy temperature (${temp.toFixed(1)}°C) for outdoor dining.`);
      }

      if (pop > 20) {
        scorePercent -= (pop * 1.2);
        reasons.push(`High probability of rain (${pop}%). May saturate the turf or park lawns.`);
        tips.push('Bring waterproof-backed picnic tarps, or have an indoor/patio backup plan.');
      }
      if (wind > 20) {
        scorePercent -= 25;
        reasons.push(`Breezy wind (${wind.toFixed(1)} km/h) might blow away paper plates, napkins, and light items.`);
        tips.push('Use heavy serving platters and secure corners of your blanket with weights.');
      }
      if (uv > 6) {
        reasons.push(`UV index is high (${uv.toFixed(1)}), causing rapid skin damage.`);
        tips.push('Pack high-factor sunscreen and seek shaded locations.');
      }
      break;
    }

    case 'stargazing': {
      // Stargazing likes: clear sky (code 0 or 1), low light, low clouds
      // Usually done at night, so if timeframe is afternoon, warn the user.
      if (timeframe === 'tomorrow_afternoon' || timeframe === 'tomorrow_morning') {
        scorePercent -= 70;
        reasons.push('Daylight conditions will obscure all stars and planets completely.');
        tips.push('Switch the scheduler timeframe to "Tonight" for an accurate cosmic outlook.');
      }

      if (code > 2) {
        scorePercent -= 50;
        reasons.push(`Cloud cover (${weatherDetails.description}) will block the celestial view.`);
        tips.push('Look for clear gaps in the sky, or utilize deep-sky radio telemetry apps.');
      } else if (code === 0) {
        reasons.push('Crystal clear skies present a perfect, unhindered stellar viewport.');
      } else {
        reasons.push('Mainly clear conditions. Some faint passing clouds might occur.');
      }

      if (temp < 8) {
        reasons.push(`Chilly nighttime atmosphere (${temp.toFixed(1)}°C). Cold sinks to the ground.`);
        tips.push('Wear thermal underwear, double socks, and lie on an insulated camp cot.');
      }
      if (pop > 15) {
        scorePercent -= 30;
        reasons.push('Passing showers might threaten delicate telescope optics.');
        tips.push('Keep a dry canvas tarpaulin ready to shield your equipment.');
      }
      break;
    }

    case 'roadtrip': {
      // Road trips like: good visibility (no fog/heavy rain), safe roads (no ice/heavy snow)
      if (code >= 45 && code <= 48) {
        scorePercent -= 50;
        reasons.push('Dense fog layer reduces highway visibility drastically.');
        tips.push('Activate fog lights, avoid using high beams, and delay the start if possible.');
      } else if (code >= 95) {
        scorePercent -= 60;
        reasons.push('Severe thunderstorm cells can trigger road flooding, hail, and wind shears.');
        tips.push('Pull over safely to a gas station or service plaza if driving becomes hazardous.');
      } else if (precip > 3) {
        scorePercent -= 30;
        reasons.push('Heavy downpour limits high-speed visibility and increases hydroplaning.');
        tips.push('Ensure your windshield wipers are fresh and double your space cushion.');
      } else {
        reasons.push('Splendid atmospheric clarity. Perfect for scenic highways.');
      }

      if (temp <= 0 && precip > 0) {
        scorePercent -= 50;
        reasons.push('Freezing precipitation can create sudden, highly dangerous black ice.');
        tips.push('Slow down significantly, steer gently, and pack an emergency traction kit.');
      }
      break;
    }

    case 'cycling': {
      // Cycling likes: moderate temperatures, low wind (<15km/h is ideal, >30km/h is hard), dry roads
      if (wind > 30) {
        scorePercent -= 40;
        reasons.push(`Strong winds (${wind.toFixed(1)} km/h) can cause stability issues and intense drag.`);
        tips.push('Ride in a compact tucked position, avoid deep-section aero wheels, and plan tailwind return segments.');
      } else if (wind > 15) {
        scorePercent -= 15;
        reasons.push(`Moderate breeze (${wind.toFixed(1)} km/h) present.`);
      }

      if (temp < 6) {
        scorePercent -= 30;
        reasons.push(`Very cold windchill (${temp.toFixed(1)}°C). Hands and feet will freeze quickly.`);
        tips.push('Wear windproof cycling gloves, toe covers, and a skullcap under your helmet.');
      } else if (temp > 30) {
        scorePercent -= 25;
        reasons.push(`Hot headwind (${temp.toFixed(1)}°C) accelerates sweat rates.`);
        tips.push('Fill both bottle cages with electrolyte drinks and sip every 10 minutes.');
      }

      if (pop > 35) {
        scorePercent -= Math.min(pop, 45);
        reasons.push(`Rain probability (${pop}%) reduces brake pad friction and tire cornering grip.`);
        tips.push('Slightly deflate tires by 5-10 PSI to increase surface contact patch, and brake early.');
      }
      break;
    }

    case 'gardening': {
      // Gardening likes: pleasant temps (15-25°C), soft sun/overcast, moist soil but not waterlogged
      if (temp < 5) {
        scorePercent -= 40;
        reasons.push(`Frost risk or freezing soil (${temp.toFixed(1)}°C) can damage tender root nodes.`);
        tips.push('Focus on greenhouse sowing, or cover vulnerable outdoor beds with fleece cloches.');
      } else if (temp > 32) {
        scorePercent -= 35;
        reasons.push(`High evaporation stress (${temp.toFixed(1)}°C) for both gardener and plants.`);
        tips.push('Water early in the morning, mulching heavily to conserve soil moisture.');
      } else {
        reasons.push(`Amiable soil-working temperature of ${temp.toFixed(1)}°C.`);
      }

      if (precip > 5) {
        scorePercent -= 50;
        reasons.push('Heavy downpours turn soil into sticky clay and wash away loose fertilizer.');
        tips.push('Stay off the beds to prevent soil compaction. Best to clean tools or plan layouts indoors.');
      } else if (precip > 0.1) {
        reasons.push('Gentle natural irrigation is happening now, saving you watering chores!');
        tips.push('Excellent time to plant new seedlings as the moist soil is highly receptive.');
      }
      break;
    }
  }

  // Bind score
  scorePercent = Math.max(10, Math.min(100, scorePercent));

  let score: 'excellent' | 'good' | 'fair' | 'poor' = 'excellent';
  let title = 'Excellent Conditions';
  let verdict = 'The weather is absolutely perfect for this activity. Grab your gear and enjoy!';

  if (scorePercent < 40) {
    score = 'poor';
    title = 'High Risk / Poor Conditions';
    verdict = 'Highly unfavourable meteorological factors detected. We suggest postponing or moving indoors.';
  } else if (scorePercent < 70) {
    score = 'fair';
    title = 'Sub-optimal / Fair Conditions';
    verdict = 'A few weather parameters are less than ideal. Proceed with caution and prepare with proper gear.';
  } else if (scorePercent < 90) {
    score = 'good';
    title = 'Good Conditions';
    verdict = 'Overall very supportive weather conditions. Only minor precautions are required.';
  }

  return {
    score,
    scorePercent,
    title,
    verdict,
    reasons,
    tips
  };
}
