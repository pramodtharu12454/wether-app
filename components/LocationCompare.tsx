'use client';
import { useEffect,useState } from 'react';
import type { ReactNode } from 'react';
import { ArrowLeftRight,Wind,Droplets,Thermometer } from 'lucide-react';
import type { Place,WeatherData,Settings } from '@/types/weather';
import { fetchWeather } from '@/lib/api';
import { temp,wind } from '@/lib/units';
import WeatherIcon from './WeatherIcon';
import { useLanguage } from '@/lib/i18n';

export default function LocationCompare({current,currentData,favorites,settings}:{current:Place;currentData:WeatherData|null;favorites:Place[];settings:Settings}){
  const {t}=useLanguage();
  const choices=favorites.filter(p=>p.id!==current.id);const[otherId,setOtherId]=useState('');const[otherData,setOtherData]=useState<WeatherData|null>(null);const[loading,setLoading]=useState(false);
  useEffect(()=>{if(!choices.length){setOtherId('');setOtherData(null);return}if(!choices.some(p=>p.id===otherId))setOtherId(choices[0].id)},[current.id,favorites.map(p=>p.id).join(','),otherId]);
  useEffect(()=>{const other=choices.find(p=>p.id===otherId);if(!other){setOtherData(null);return}let active=true;setLoading(true);fetchWeather(other).then(d=>{if(active)setOtherData(d)}).catch(()=>{if(active)setOtherData(null)}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[otherId,current.id]);
  const first=(label:string,icon:ReactNode,a:string,b:string)=><div className="grid grid-cols-[1fr_auto_auto] items-center gap-3 border-t border-slate-100 py-3"><span className="flex items-center gap-2 text-xs text-slate-500">{icon}{label}</span><span className="text-xs font-semibold">{a}</span><span className="text-xs font-semibold">{b}</span></div>;
  return <section className="panel p-5 sm:p-6"><div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2"><ArrowLeftRight size={17} className="text-indigo-500"/><div><h2 className="text-base font-semibold">{t('compareLocations')}</h2><p className="text-[11px] text-slate-500">{t('compareDescription')}</p></div></div>{choices.length>0&&<select aria-label={t('chooseLocation')} value={otherId} onChange={e=>setOtherId(e.target.value)} className="max-w-[180px] rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs">{choices.map(p=><option value={p.id} key={p.id}>{p.name}, {p.country}</option>)}</select>}</div>
  {!choices.length?<div className="mt-4 rounded-xl bg-indigo-50/70 p-4 text-xs leading-relaxed text-slate-600">{t('saveAnother')} {current.name}.</div>:loading||!otherData||!currentData?<div className="mt-4 h-24 animate-pulse rounded-xl bg-slate-50"/>:<><div className="mt-5 grid grid-cols-[1fr_auto_auto] items-center gap-3 pb-3"><span className="text-[10px] font-bold tracking-wider text-slate-400">{t('condition').toUpperCase()}</span><div className="flex min-w-0 flex-col items-center gap-1 text-center"><WeatherIcon code={currentData.current.weather_code} isDay={Boolean(currentData.current.is_day)} size={25}/><span className="max-w-[95px] truncate text-[10px] font-semibold">{current.name}</span></div><div className="flex min-w-0 flex-col items-center gap-1 text-center"><WeatherIcon code={otherData.current.weather_code} isDay={Boolean(otherData.current.is_day)} size={25}/><span className="max-w-[95px] truncate text-[10px] font-semibold">{choices.find(p=>p.id===otherId)?.name}</span></div></div>{first(t('temperature'),<Thermometer size={14}/>,temp(currentData.current.temperature_2m,settings.temperature),temp(otherData.current.temperature_2m,settings.temperature))}{first(t('feels'),<Thermometer size={14}/>,temp(currentData.current.apparent_temperature,settings.temperature),temp(otherData.current.apparent_temperature,settings.temperature))}{first(t('windRisk'),<Wind size={14}/>,wind(currentData.current.wind_speed_10m,settings.wind),wind(otherData.current.wind_speed_10m,settings.wind))}{first(t('humidity'),<Droplets size={14}/>,`${currentData.current.relative_humidity_2m}%`,`${otherData.current.relative_humidity_2m}%`)}</>}
  </section>
}
