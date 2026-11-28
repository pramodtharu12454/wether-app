'use client';
import { AnimatePresence,motion } from 'framer-motion';
import { BellRing,CheckCircle2,TriangleAlert } from 'lucide-react';
import type { WeatherAlert } from '@/lib/alerts';
import type { WeatherData } from '@/types/weather';
import type { AlertRule } from '@/types/weather';
import { useLanguage } from '@/lib/i18n';

type RiskTone='green'|'yellow'|'red';
const toneClass:Record<RiskTone,string>={green:'border-emerald-200 bg-emerald-50 text-emerald-800',yellow:'border-amber-200 bg-amber-50 text-amber-800',red:'border-rose-200 bg-rose-50 text-rose-800'};
const dotClass:Record<RiskTone,string>={green:'bg-emerald-500',yellow:'bg-amber-500',red:'bg-rose-500'};
function toneFor(alert?:WeatherAlert):RiskTone{return alert?.severity==='danger'?'red':alert?'yellow':'green';}

export default function AlertsPanel({alerts,enabled,onEnable,data,rules}:{alerts:WeatherAlert[];enabled:boolean;onEnable:()=>void;data:WeatherData|null;rules:AlertRule}){
  const {language,t}=useLanguage();
  const highest=alerts.some(a=>a.severity==='danger')?'red':alerts.length?'yellow':'green';
  const status=highest==='red'?'High risk':highest==='yellow'?'Caution':'Low risk';
  const rainChance=data?Math.max(0,...data.hourly.precipitation_probability.slice(0,24)):0;
  const risks=data?[
    {label:t('temperature'),value:`${Math.round(data.current.temperature_2m)}°C`,alert:alerts.find(a=>a.id==='heat'||a.id==='cold')},
    {label:t('windRisk'),value:`${Math.round(data.current.wind_speed_10m)} km/h`,alert:alerts.find(a=>a.id==='wind')},
    {label:t('rainChance'),value:`${Math.round(rainChance)}% · ${language==='ne'?'आगामी २४ घण्टा':'next 24h'}`,alert:alerts.find(a=>a.id==='rain')},
    {label:t('uvIndex'),value:`${data.current.uv_index.toFixed(1)} · ${Math.max(data.current.uv_index,...data.daily.uv_index_max).toFixed(1)} max`,alert:alerts.find(a=>a.id==='uv')},
    {label:t('hazards'),value:alerts.find(a=>a.id==='storm')?t('thunderstorm'):alerts.find(a=>a.id==='wintry')?t('wintry'):alerts.find(a=>a.id==='fog')?t('fog'):t('noneForecast'),alert:alerts.find(a=>['storm','wintry','fog'].includes(a.id))},
  ]:[];

  return <section className="panel p-5 sm:p-6">
    <div className="flex items-start justify-between gap-3"><div className="flex items-center gap-2"><BellRing size={17} className="text-indigo-500"/><div><h2 className="text-base font-semibold">{t('weatherRiskAlerts')}</h2><p className="text-[11px] text-slate-500">{t('riskThresholds')}</p></div></div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-500">{alerts.length} {t('active')}</span></div>
    <div className={`mt-4 flex items-center gap-3 rounded-xl border p-3 ${toneClass[highest]}`}><span className={`h-2.5 w-2.5 shrink-0 rounded-full ${dotClass[highest]}`}/><div><div className="text-xs font-bold">{data?t(highest==='red'?'highRisk':highest==='yellow'?'caution':'lowRisk'):t('riskUnavailable')}</div><div className="mt-0.5 text-[10px] opacity-80">{data?alerts.length?`${alerts.length} ${t('conditionsCrossed')}`:t('noThresholds'):t('waitingWeather')}</div></div></div>
    {data&&<div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">{risks.map(r=>{const tone=toneFor(r.alert);return <div key={r.label} className={`rounded-xl border p-3 ${toneClass[tone]}`}><div className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wider"><span className={`h-1.5 w-1.5 rounded-full ${dotClass[tone]}`}/>{r.label}</div><div className="mt-1.5 text-xs font-semibold">{r.value}</div><div className="mt-1 text-[9px] opacity-75">{tone==='red'?'High risk':tone==='yellow'?'Caution':'Low risk'}</div></div>})}</div>}
    {!enabled&&<button onClick={onEnable} className="mt-4 w-full rounded-xl border border-indigo-100 bg-indigo-50 px-3 py-2.5 text-xs font-semibold text-indigo-600">{t('turnNotifications')}</button>}
    <div className="mt-4 space-y-2"><AnimatePresence initial={false}>{alerts.length?alerts.map(a=>{const number=(n:number)=>new Intl.NumberFormat(language==='ne'?'ne-NP':'en-US').format(Math.round(n));const titleKey=a.id==='heat'?'highTemperature':a.id==='cold'?'lowTemperature':a.id==='wind'?'strongWinds':a.id==='rain'?'rainForecast':a.id==='uv'?'highUv':a.id==='storm'?'stormForecast':a.id==='wintry'?'wintryForecast':'fogForecast';let detail=a.detail;if(language==='ne'&&data){if(a.id==='heat')detail=`तापक्रम ${number(data.current.temperature_2m)}°C छ, तपाईंको ${number(rules.highTemp)}°C सीमाभन्दा माथि।`;else if(a.id==='cold')detail=`तापक्रम ${number(data.current.temperature_2m)}°C छ, तपाईंको ${number(rules.lowTemp)}°C सीमाभन्दा तल।`;else if(a.id==='wind')detail=`हाल हावाको गति ${number(data.current.wind_speed_10m)} km/h छ।`;else if(a.id==='rain')detail=`आगामी २४ घण्टामा वर्षाको सम्भावना ${number(rainChance)}% पुग्छ।`;else if(a.id==='uv')detail=`पूर्वानुमानमा यूभी सूचक ${number(Math.max(data.current.uv_index,...data.daily.uv_index_max))} पुग्छ।`;else if(a.id==='storm')detail='आगामी २४ घण्टाको पूर्वानुमानमा मेघगर्जनसहितको आँधी छ।';else if(a.id==='wintry')detail='आगामी २४ घण्टाको पूर्वानुमानमा जम्ने वर्षा वा भारी हिमपात छ।';else if(a.id==='fog')detail='आगामी २४ घण्टाको पूर्वानुमानमा हुस्सु छ, दृश्यता घट्न सक्छ।'}return <motion.div layout key={a.id} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,x:20}} className={`flex gap-3 rounded-xl border p-3 ${a.severity==='danger'?'border-rose-100 bg-rose-50':a.severity==='warning'?'border-amber-100 bg-amber-50':'border-blue-100 bg-blue-50'}`}><TriangleAlert size={17} className={a.severity==='danger'?'text-rose-500':a.severity==='warning'?'text-amber-500':'text-blue-500'}/><div><div className="text-xs font-bold">{t(titleKey)}</div><div className="mt-0.5 text-[11px] leading-relaxed text-slate-600">{detail}</div></div></motion.div>}):<div className="flex items-center gap-3 rounded-xl bg-emerald-50 p-4"><CheckCircle2 size={18} className="text-emerald-600"/><div><div className="text-xs font-semibold text-emerald-800">{t('allClear')}</div><div className="mt-0.5 text-[11px] text-emerald-700">{t('noActiveAlerts')}</div></div></div>}</AnimatePresence></div>
    <p className="mt-3 text-[10px] leading-relaxed text-slate-400">{t('officialAlerts')}</p>
  </section>;
}
