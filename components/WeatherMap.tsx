'use client';
import dynamic from 'next/dynamic';
import { Map as MapIcon } from 'lucide-react';
import type { Place,WeatherData,Settings } from '@/types/weather';
import { useLanguage } from '@/lib/i18n';

function LoadingMap(){const{t}=useLanguage();return <div className="flex h-[340px] items-center justify-center rounded-2xl bg-slate-100 text-sm text-slate-400">{t('loadingMap')}</div>}
const MapCanvas=dynamic(()=>import('./WeatherMapCanvas'),{ssr:false,loading:()=> <LoadingMap/>});

export default function WeatherMap({place,data,settings,onSelect}:{place:Place;data:WeatherData|null;settings:Settings;onSelect:(p:Place)=>void}){
  const {t,language}=useLanguage();
  return <section className="panel overflow-hidden p-4 sm:p-5"><div className="mb-4 flex items-center gap-2"><MapIcon size={17} className="text-indigo-500"/><div><h2 className="text-base font-semibold">{t('weatherMap')}</h2><p className="text-[11px] text-slate-500">{t('exploreConditions')}</p></div></div><MapCanvas place={place} data={data} settings={settings} onSelect={onSelect}/></section>;
}
