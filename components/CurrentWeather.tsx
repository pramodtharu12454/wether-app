'use client';
import { useRef } from 'react';
import { Activity,Cloud,Compass,Droplets,Gauge,Eye,RefreshCw,Sun,Wind } from 'lucide-react';
import WeatherIcon from './WeatherIcon';
import type { Place,Settings,WeatherData } from '@/types/weather';
import { temp,wind,precip,direction } from '@/lib/units';
import { weatherCondition } from '@/lib/weatherCodes';
import { localizedCondition,useLanguage } from '@/lib/i18n';

const metrics=[{key:'feels',label:'feelsLike',icon:Activity},{key:'humidity',label:'humidity',icon:Droplets},{key:'wind',label:'wind',icon:Wind},{key:'pressure',label:'pressure',icon:Gauge},{key:'visibility',label:'visibility',icon:Eye},{key:'uv',label:'uvIndex',icon:Sun},{key:'precip',label:'precipitation',icon:Droplets},{key:'cloud',label:'cloudCover',icon:Cloud}] as const;

export default function CurrentWeather({place,data,settings,updated,refresh,loading}:{place:Place;data:WeatherData|null;settings:Settings;updated:Date|null;refresh:()=>void;loading:boolean}){
  const {language,t}=useLanguage();
  const tiltFrame=useRef<number|null>(null);
  const tiltPosition=useRef<{x:number;y:number}|null>(null);
  if(!data)return <section className="panel hero hero-glass min-h-[330px] animate-pulse p-8" aria-label={language==='ne'?'हालको मौसम लोड हुँदैछ':'Loading current weather'}><div className="h-5 w-32 rounded bg-white/70"/><div className="mt-8 h-16 w-48 rounded bg-white/70"/><div className="mt-4 h-4 w-64 rounded bg-white/70"/></section>;
  const c=data.current,condition=weatherCondition(c.weather_code,Boolean(c.is_day)),condLabel=localizedCondition(c.weather_code,language,condition.label);
  const values:Record<string,string>={feels:temp(c.apparent_temperature,settings.temperature),humidity:`${c.relative_humidity_2m}%`,wind:`${wind(c.wind_speed_10m,settings.wind)} ${direction(c.wind_direction_10m)}`,pressure:`${Math.round(c.pressure_msl)} hPa`,visibility:`${(c.visibility/1000).toFixed(1)} km`,uv:`${c.uv_index.toFixed(1)} · ${t(c.uv_index<3?'low':c.uv_index<6?'moderate':c.uv_index<8?'high':'veryHigh')}`,precip:precip(c.precipitation,settings.precipitation),cloud:`${c.cloud_cover}%`};
  function tiltCard(e:React.MouseEvent<HTMLElement>){const card=e.currentTarget;const rect=card.getBoundingClientRect();tiltPosition.current={x:(e.clientX-rect.left)/rect.width-.5,y:(e.clientY-rect.top)/rect.height-.5};if(tiltFrame.current!==null)return;tiltFrame.current=requestAnimationFrame(()=>{const position=tiltPosition.current;if(position){card.style.setProperty('--tilt-x',`${position.x*4}deg`);card.style.setProperty('--tilt-y',`${position.y*-4}deg`);card.style.setProperty('--glow-x',`${(position.x+.5)*100}%`);card.style.setProperty('--glow-y',`${(position.y+.5)*100}%`)}tiltFrame.current=null})}
  function resetTilt(e:React.MouseEvent<HTMLElement>){tiltPosition.current=null;if(tiltFrame.current!==null){cancelAnimationFrame(tiltFrame.current);tiltFrame.current=null}e.currentTarget.style.setProperty('--tilt-x','0deg');e.currentTarget.style.setProperty('--tilt-y','0deg');e.currentTarget.style.setProperty('--glow-x','50%');e.currentTarget.style.setProperty('--glow-y','50%')}
  return <section onMouseMove={tiltCard} onMouseLeave={resetTilt} className="panel hero hero-glass hero-3d relative p-6 sm:p-8">
    <div className="absolute -right-6 -top-12 opacity-25"><WeatherIcon code={c.weather_code} isDay={Boolean(c.is_day)} size={220}/></div>
    <div className="relative"><div className="flex items-center gap-2"><span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70"/><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500"/></span><span className="text-[11px] font-bold tracking-[.17em] text-emerald-700">{t('liveConditions')}</span><span className="rounded-full bg-indigo-100/70 px-2 py-0.5 text-[9px] font-bold tracking-wider text-indigo-600">{c.is_day?t('daytime'):t('nighttime')}</span><span className="ml-auto text-xs text-slate-500">{updated?`${t('updated')} ${updated.toLocaleTimeString(language==='ne'?'ne-NP':'en-US',{hour:'numeric',minute:'2-digit'})}`:t('connecting')}</span><button onClick={refresh} aria-label={language==='ne'?'मौसम रिफ्रेस गर्नुहोस्':'Refresh weather'} disabled={loading} className="rounded-full p-2 text-slate-500 transition hover:bg-white/60"><RefreshCw size={15} className={loading?'animate-spin':''}/></button></div>
      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1"><div className="weather-temperature text-5xl font-bold tracking-[-.06em] sm:text-7xl">{temp(c.temperature_2m,settings.temperature)}</div><div className="ml-1"><div className="text-lg font-semibold">{condLabel}</div><div className="text-sm text-slate-500">{place.name}{place.admin1?`, ${place.admin1}`:''}</div></div><div className="ml-auto mr-4 hidden sm:block"><WeatherIcon code={c.weather_code} isDay={Boolean(c.is_day)} size={74}/></div></div>
      <div className="mt-2 flex items-center gap-1.5 text-sm text-slate-500"><Compass size={14}/><span>{t('windFrom')} {direction(c.wind_direction_10m)} · {Math.round(c.wind_speed_10m)} {t(settings.wind==='kmh'?'kmh':settings.wind==='mph'?'mph':'ms')}</span></div>
      <div className="mt-7 grid grid-cols-2 gap-x-5 gap-y-5 border-t border-white/40 pt-5 sm:grid-cols-4 lg:grid-cols-8">{metrics.map(m=>{const Icon=m.icon;return <div key={m.key} className="flex gap-2"><Icon size={15} className="mt-0.5 shrink-0 text-indigo-500"/><div><div className="text-[9px] font-bold tracking-[.11em] text-slate-500">{t(m.label)}</div><div className="mt-1 text-xs font-bold sm:text-sm">{values[m.key]}</div></div></div>})}</div>
    </div>
  </section>;
}
