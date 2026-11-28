import type { AlertRule, WeatherData } from '@/types/weather';

export type WeatherAlert = { id: string; severity: 'info' | 'warning' | 'danger'; title: string; detail: string };

export function checkAlerts(data: WeatherData, rules: AlertRule): WeatherAlert[] {
  const { current: c, hourly: h } = data;
  const out: WeatherAlert[] = [];
  const maxRain = Math.max(0, ...h.precipitation_probability.slice(0, 24));
  const maxUv = Math.max(c.uv_index, ...data.daily.uv_index_max);
  const nextDayCodes = h.weather_code.slice(0, 24);

  if (c.temperature_2m >= rules.highTemp) out.push({ id: 'heat', severity: c.temperature_2m >= rules.highTemp + 5 ? 'danger' : 'warning', title: 'High temperature', detail: `It's ${Math.round(c.temperature_2m)}°C, above your ${rules.highTemp}°C threshold.` });
  if (c.temperature_2m <= rules.lowTemp) out.push({ id: 'cold', severity: 'warning', title: 'Low temperature', detail: `It's ${Math.round(c.temperature_2m)}°C, below your ${rules.lowTemp}°C threshold.` });
  if (c.wind_speed_10m >= rules.wind) out.push({ id: 'wind', severity: c.wind_speed_10m >= rules.wind * 1.5 ? 'danger' : 'warning', title: 'Strong winds', detail: `Wind is ${Math.round(c.wind_speed_10m)} km/h right now.` });
  if (maxRain >= rules.rain) out.push({ id: 'rain', severity: maxRain >= 90 ? 'danger' : 'warning', title: 'Rain in the forecast', detail: `Precipitation chance reaches ${Math.round(maxRain)}% in the next 24 hours.` });
  if (maxUv >= rules.uv) out.push({ id: 'uv', severity: maxUv >= rules.uv + 3 ? 'danger' : 'warning', title: 'High UV index', detail: `UV reaches ${Math.round(maxUv)} in the forecast. Your alert threshold is ${rules.uv}.` });

  if (nextDayCodes.some(code => code >= 95)) out.push({ id: 'storm', severity: 'danger', title: 'Thunderstorm in the forecast', detail: 'Thunderstorm conditions are expected within the next 24 hours.' });
  else if (nextDayCodes.some(code => [56,57,66,67,75,86].includes(code))) out.push({ id: 'wintry', severity: 'warning', title: 'Wintry precipitation expected', detail: 'Freezing rain or heavy snow is included in the next 24-hour forecast.' });
  if (nextDayCodes.some(code => code === 45 || code === 48)) out.push({ id: 'fog', severity: 'warning', title: 'Fog in the forecast', detail: 'Fog is included in the next 24-hour forecast and may reduce visibility.' });

  return out;
}
