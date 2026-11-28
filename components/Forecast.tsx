'use client';
import { useMemo,useState } from 'react';
import { AnimatePresence,motion } from 'framer-motion';
import { Area,Bar,CartesianGrid,ComposedChart,Line,ReferenceLine,ResponsiveContainer,Tooltip,XAxis,YAxis } from 'recharts';
import WeatherIcon from './WeatherIcon';
import type { Settings,WeatherData } from '@/types/weather';
import { temp } from '@/lib/units';
import { formatLocal } from '@/lib/time';
import { useLanguage } from '@/lib/i18n';

type HourPoint={time:string;temperature:number;rain:number;humidity:number;code:number;day:number};
type DayPoint={time:string;min:number;max:number;rain:number;code:number;sunrise:string;sunset:string;uv:number};
const tooltipStyle={borderRadius:12,border:'1px solid #e8edf4',fontSize:12};

export default function Forecast({data,settings}:{data:WeatherData|null;settings:Settings}){
  const {language,t}=useLanguage();
  const locale=language==='ne'?'ne-NP':'en-US';
  const fmt=(value:string,timezone:string,clock:'12h'|'24h',options:Intl.DateTimeFormatOptions={})=>formatLocal(value,timezone,clock,options,locale);
  const [tab,setTab]=useState<'hourly'|'daily'>('hourly');
  const hourly=useMemo<HourPoint[]>(()=>{
    if(!data)return[];
    const now=Date.now();
    const found=data.hourly.time.findIndex(time=>new Date(time).getTime()>=now-60*60*1000);
    const start=Math.max(0,found);
    return data.hourly.time.slice(start,start+24).map((time,j)=>{
      const i=start+j;
      return {time,temperature:data.hourly.temperature_2m[i],rain:data.hourly.precipitation_probability[i],humidity:data.hourly.relative_humidity_2m[i],code:data.hourly.weather_code[i],day:data.hourly.is_day[i]};
    });
  },[data]);
  const daily=useMemo<DayPoint[]>(()=>data?.daily.time.map((time,i)=>({time,min:data.daily.temperature_2m_min[i],max:data.daily.temperature_2m_max[i],rain:data.daily.precipitation_probability_max[i],code:data.daily.weather_code[i],sunrise:data.daily.sunrise[i],sunset:data.daily.sunset[i],uv:data.daily.uv_index_max[i]}))??[],[data]);

  return <section className="panel overflow-hidden p-5 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="text-lg font-semibold">{t('forecast')}</h2><p className="mt-0.5 text-xs text-slate-500">{t('forecastDescription')}</p></div>
      <div className="flex rounded-xl bg-slate-100 p-1" role="tablist" aria-label="Forecast range">
        <button role="tab" aria-selected={tab==='hourly'} onClick={()=>setTab('hourly')} className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${tab==='hourly'?'bg-white text-indigo-600 shadow-sm':'text-slate-500'}`}>{t('next24')}</button>
        <button role="tab" aria-selected={tab==='daily'} onClick={()=>setTab('daily')} className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${tab==='daily'?'bg-white text-indigo-600 shadow-sm':'text-slate-500'}`}>{t('sevenDays')}</button>
      </div>
    </div>
    <AnimatePresence mode="wait"><motion.div key={tab} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-5}} transition={{duration:.2}} className="forecast-enter">
      {tab==='hourly'?<>
        <div className="mt-5 h-[250px] w-full" aria-label="Hourly temperature, precipitation probability, and humidity chart">
          {hourly.length>0&&<ResponsiveContainer width="100%" height="100%"><ComposedChart data={hourly} margin={{top:12,right:4,left:-14,bottom:4}}>
            <defs><linearGradient id="hourTempFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6684f3" stopOpacity={.25}/><stop offset="95%" stopColor="#6684f3" stopOpacity={0}/></linearGradient></defs>
            <CartesianGrid vertical={false} stroke="#e9edf5" strokeDasharray="4 5"/>
            <XAxis dataKey="time" tickFormatter={v=>fmt(v,data!.timezone,settings.clock,{hour:'numeric'})} interval={3} tick={{fontSize:10,fill:'#8994a8'}} axisLine={false} tickLine={false} minTickGap={16}/>
            <YAxis yAxisId="temperature" tickFormatter={v=>`${Math.round(settings.temperature==='F'?v*9/5+32:v)}°`} tick={{fontSize:10,fill:'#8994a8'}} axisLine={false} tickLine={false} width={42}/>
            <YAxis yAxisId="percent" orientation="right" domain={[0,100]} ticks={[0,25,50,75,100]} tickFormatter={v=>`${v}%`} tick={{fontSize:10,fill:'#8994a8'}} axisLine={false} tickLine={false} width={42}/>
            <Tooltip labelFormatter={v=>fmt(String(v),data!.timezone,settings.clock,{weekday:'short',month:'short',day:'numeric',hour:'numeric'})} formatter={(value:any,name:any)=>name==='temperature'?[temp(Number(value),settings.temperature),t('temperature')]:name==='rain'?[`${Math.round(Number(value))}%`,t('rainChance')]:[`${Math.round(Number(value))}%`,t('humidity')]} contentStyle={tooltipStyle}/>
            <ReferenceLine yAxisId="percent" y={50} stroke="#cbd5e1" strokeDasharray="3 5"/>
            <Bar yAxisId="percent" dataKey="rain" name="rain" fill="#93c5fd" fillOpacity={.72} radius={[4,4,0,0]} maxBarSize={14}/>
            <Area yAxisId="temperature" type="monotone" dataKey="temperature" name="temperature" stroke="#5f79eb" strokeWidth={2.5} fill="url(#hourTempFill)" activeDot={{r:5}}/>
            <Line yAxisId="percent" type="monotone" dataKey="humidity" name="humidity" stroke="#10b981" strokeWidth={1.8} dot={false} activeDot={{r:4}}/>
          </ComposedChart></ResponsiveContainer>}
        </div>
        <div className="mt-1 flex flex-wrap gap-x-5 gap-y-2 text-[10px] font-medium text-slate-500"><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-indigo-500"/>{t('temperature')}</span><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-sm bg-blue-300"/>{t('rainChance')}</span><span className="flex items-center gap-1.5"><i className="h-0.5 w-3 bg-emerald-500"/>{t('humidity')}</span><span>{t('leftScale')} · {t('rightScale')}</span></div>
        <div className="weather-scroll mt-4 flex gap-2 overflow-x-auto pb-2">{hourly.map((h,i)=><div key={h.time} className={`min-w-[78px] rounded-xl px-2 py-3 text-center ${i===0?'bg-indigo-50':'bg-slate-50/80'}`}><div className="text-[10px] font-medium text-slate-500">{i===0?t('now'):fmt(h.time,data!.timezone,settings.clock,{hour:'numeric'})}</div><div className="my-2"><WeatherIcon code={h.code} isDay={Boolean(h.day)} size={23}/></div><div className="text-sm font-semibold">{temp(h.temperature,settings.temperature)}</div><div className="mt-1 text-[10px] text-blue-600">{h.rain}% {t('rain')}</div><div className="mt-0.5 text-[10px] text-emerald-700">{h.humidity}% {t('humidity')}</div></div>)}</div>
      </>:<>
        <div className="mt-5 h-[260px] w-full" aria-label="Seven day temperature range and precipitation probability chart"><ResponsiveContainer width="100%" height="100%"><ComposedChart data={daily} margin={{top:12,right:4,left:-14,bottom:4}}>
          <CartesianGrid vertical={false} stroke="#e9edf5" strokeDasharray="4 5"/>
          <XAxis dataKey="time" tickFormatter={v=>fmt(v,data!.timezone,'24h',{weekday:'short'})} tick={{fontSize:10,fill:'#8994a8'}} axisLine={false} tickLine={false}/>
          <YAxis yAxisId="temperature" tickFormatter={v=>`${Math.round(settings.temperature==='F'?v*9/5+32:v)}°`} tick={{fontSize:10,fill:'#8994a8'}} axisLine={false} tickLine={false} width={42}/>
          <YAxis yAxisId="rain" orientation="right" domain={[0,100]} ticks={[0,25,50,75,100]} tickFormatter={v=>`${v}%`} tick={{fontSize:10,fill:'#8994a8'}} axisLine={false} tickLine={false} width={42}/>
          <Tooltip labelFormatter={v=>fmt(String(v),data!.timezone,'24h',{weekday:'long',month:'short',day:'numeric'})} formatter={(v:any,name:any)=>name==='rain'?[`${Math.round(Number(v))}%`,t('rainChance')]:name==='max'?[temp(Number(v),settings.temperature),t('dailyHigh')]:name==='min'?[temp(Number(v),settings.temperature),t('dailyLow')]:[`${v}`,t('uvIndex')]} contentStyle={tooltipStyle}/>
          <Bar yAxisId="rain" dataKey="rain" name="rain" fill="#93c5fd" fillOpacity={.72} radius={[5,5,0,0]} maxBarSize={24}/>
          <Line yAxisId="temperature" type="monotone" dataKey="max" name="max" stroke="#f28b65" strokeWidth={2.5} dot={{r:3,fill:'#f28b65'}} activeDot={{r:5}}/>
          <Line yAxisId="temperature" type="monotone" dataKey="min" name="min" stroke="#788cf3" strokeWidth={2.5} dot={{r:3,fill:'#788cf3'}} activeDot={{r:5}}/>
        </ComposedChart></ResponsiveContainer></div>
        <div className="mt-1 flex flex-wrap gap-x-5 gap-y-2 text-[10px] font-medium text-slate-500"><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-orange-400"/>{t('dailyHigh')}</span><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-indigo-400"/>{t('dailyLow')}</span><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-sm bg-blue-300"/>{t('rainChance')}</span><span>{t('leftScale')} · {t('rightScale')}</span></div>
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">{daily.map((d,i)=><div key={d.time} className="rounded-xl bg-slate-50/80 px-3 py-3"><div className="flex items-center gap-2"><WeatherIcon code={d.code} size={24}/><div className="min-w-0 flex-1"><div className="text-xs font-semibold">{i===0?t('today'):fmt(d.time,data!.timezone,'24h',{weekday:'long'})}</div><div className="text-[10px] text-slate-500">{d.rain}% {t('rain')} · {t('uvIndex')} {d.uv}</div></div><div className="text-right text-xs"><span className="font-bold">{temp(d.max,settings.temperature)}</span><span className="ml-2 text-slate-400">{temp(d.min,settings.temperature)}</span></div></div><div className="mt-2 flex justify-between border-t border-slate-200/70 pt-2 text-[10px] text-slate-500"><span>{t('sunrise')} {fmt(d.sunrise,data!.timezone,settings.clock,{hour:'numeric',minute:'2-digit'})}</span><span>{t('sunset')} {fmt(d.sunset,data!.timezone,settings.clock,{hour:'numeric',minute:'2-digit'})}</span></div></div>)}</div>
      </>}
    </motion.div></AnimatePresence>
  </section>;
}
