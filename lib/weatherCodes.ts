import type { WeatherCondition } from '@/types/weather';
export function weatherCondition(code: number, isDay = true): WeatherCondition {
  if (code === 0) return { label: isDay ? 'Clear sky' : 'Clear night', icon: isDay ? '☀️' : '🌙', tone: 'sun' };
  if (code <= 2) return { label: 'Partly cloudy', icon: isDay ? '🌤️' : '☁️', tone: 'cloud' };
  if (code === 3) return { label: 'Overcast', icon: '☁️', tone: 'cloud' };
  if ([45,48].includes(code)) return { label: 'Foggy', icon: '🌫️', tone: 'cloud' };
  if ([51,53,55,56,57].includes(code)) return { label: 'Drizzle', icon: '🌦️', tone: 'rain' };
  if ([61,63,65,66,67,80,81,82].includes(code)) return { label: 'Rain showers', icon: '🌧️', tone: 'rain' };
  if ([71,73,75,77,85,86].includes(code)) return { label: 'Snowfall', icon: '❄️', tone: 'snow' };
  if ([95,96,99].includes(code)) return { label: 'Thunderstorm', icon: '⛈️', tone: 'storm' };
  return { label: 'Variable conditions', icon: '🌥️', tone: 'cloud' };
}
