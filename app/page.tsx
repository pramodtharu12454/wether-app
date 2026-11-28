'use client';
import { useEffect,useMemo,useRef,useState } from 'react';
import { AnimatePresence,motion } from 'framer-motion';
import { AlertCircle,CloudSun,Crosshair,MapPin,Settings2 } from 'lucide-react';
import SearchBar from '@/components/SearchBar';
import CurrentWeather from '@/components/CurrentWeather';
import Forecast from '@/components/Forecast';
import WeatherMap from '@/components/WeatherMap';
import AlertsPanel from '@/components/AlertsPanel';
import LocationSidebar from '@/components/LocationSidebar';
import LocationCompare from '@/components/LocationCompare';
import SettingsDrawer,{defaultSettings} from '@/components/SettingsDrawer';
import LiveClock from '@/components/LiveClock';
import InstallAppNotice from '@/components/InstallAppNotice';
import DayNightSwitch from '@/components/DayNightSwitch';
import LanguageToggle from '@/components/LanguageToggle';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useWeather } from '@/hooks/useWeather';
import { useAlerts } from '@/hooks/useAlerts';
import { reversePlace } from '@/lib/api';
import { browserTimeZone } from '@/lib/time';
import { weatherCondition } from '@/lib/weatherCodes';
import { useLanguage } from '@/lib/i18n';
import type { Place,Settings } from '@/types/weather';

const home:Place={id:'287286',name:'Kathmandu',admin1:'Bagmati Province',country:'Nepal',country_code:'NP',latitude:27.7172,longitude:85.324,timezone:'Asia/Kathmandu'};

export default function Home(){
  const {language,t}=useLanguage();
  const[place,setPlace,placeReady]=useLocalStorage<Place>('atmos-location',home);
  const[favorites,setFavorites]=useLocalStorage<Place[]>('atmos-favorites',[]);
  const[recents,setRecents]=useLocalStorage<Place[]>('atmos-recents',[]);
  const[settings,setSettings]=useLocalStorage<Settings>('atmos-settings',defaultSettings);
  const[drawer,setDrawer]=useState(false);const[toast,setToast]=useState('');const[systemDark,setSystemDark]=useState(false);
  const cursorFrame=useRef<number|null>(null);
  const cursorPosition=useRef<{x:number;y:number}|null>(null);
  const{data,loading,error,updated,refresh}=useWeather(place,settings.refreshMinutes);const alerts=useAlerts(data,settings.rules);
  const weatherTone=data?weatherCondition(data.current.weather_code,Boolean(data.current.is_day)).tone:'calm';
  const isDay=data?Boolean(data.current.is_day):!systemDark;
  const isDark=settings.mode==='dark'||(settings.mode==='system'&&systemDark)||(settings.mode==='auto'&&data?!isDay:settings.mode==='auto'&&systemDark);
  const themeClass=`classic ${isDark?'dark':''}`;
  useEffect(()=>{const m=matchMedia('(prefers-color-scheme: dark)');setSystemDark(m.matches);const f=()=>setSystemDark(m.matches);m.addEventListener('change',f);return()=>m.removeEventListener('change',f)},[]);
  useEffect(()=>{if(!placeReady)return;setRecents(prev=>[place,...prev.filter(p=>p.id!==place.id)].slice(0,8))},[place.id,placeReady,setRecents]);
  useEffect(()=>{if(settings.notifications&&'Notification'in window&&Notification.permission==='default')Notification.requestPermission().then(p=>{if(p!=='granted')setSettings({...settings,notifications:false})})},[settings.notifications]);
  useEffect(()=>{if(settings.notifications&&alerts.length&&'Notification'in window&&Notification.permission==='granted'){const key=`${place.id}-${alerts.map(a=>a.id).join(',')}`;if(sessionStorage.getItem('atmos-notified')!==key){new Notification(`Weather alert · ${place.name}`,{body:alerts.map(a=>a.title).join(' · ')});sessionStorage.setItem('atmos-notified',key)}}},[alerts,settings.notifications,place.id,place.name]);
  useEffect(()=>{if(!toast)return;const id=setTimeout(()=>setToast(''),3500);return()=>clearTimeout(id)},[toast]);
  const toggleFavorite=(p:Place)=>setFavorites(prev=>prev.some(x=>x.id===p.id)?prev.filter(x=>x.id!==p.id):[p,...prev]);
  const select=(p:Place)=>{setPlace(p);setToast(`${t('showingWeather')} ${p.name}`)};
  const locate=()=>{if(!navigator.geolocation){setToast(t('locationUnsupported'));return}setToast(t('gettingLocation'));navigator.geolocation.getCurrentPosition(async pos=>{try{const p=await reversePlace(pos.coords.latitude,pos.coords.longitude);select(p)}catch{select({id:'my-location',name:'My location',country:'Nearby',country_code:'',latitude:pos.coords.latitude,longitude:pos.coords.longitude,timezone:browserTimeZone()})}},e=>setToast(e.code===1?t('allowLocation'):t('locationFailed')),{enableHighAccuracy:true,timeout:12000,maximumAge:300000})};
  const addLocation=()=>{document.getElementById('location-search')?.focus();setToast(t('searchPrompt'))};
  const notificationsEnabled=typeof Notification!=='undefined'&&settings.notifications&&Notification.permission==='granted';
  const saved=favorites.some(p=>p.id===place.id);
  function trackPointer(e:React.MouseEvent<HTMLElement>){const target=e.currentTarget;cursorPosition.current={x:e.clientX,y:e.clientY};if(cursorFrame.current!==null)return;cursorFrame.current=requestAnimationFrame(()=>{const position=cursorPosition.current;if(position){target.style.setProperty('--cursor-x',`${position.x}px`);target.style.setProperty('--cursor-y',`${position.y}px`)}cursorFrame.current=null})}
  function resetPointer(e:React.MouseEvent<HTMLElement>){cursorPosition.current=null;if(cursorFrame.current!==null){cancelAnimationFrame(cursorFrame.current);cursorFrame.current=null}e.currentTarget.style.setProperty('--cursor-x','-1000px');e.currentTarget.style.setProperty('--cursor-y','-1000px')}
  useEffect(()=>()=>{if(cursorFrame.current!==null)cancelAnimationFrame(cursorFrame.current)},[]);
  return <main onMouseMove={trackPointer} onMouseLeave={resetPointer} className={`${themeClass} weather-scene weather-${weatherTone} ${isDay?'day':'night'}`}><div className="cursor-light" aria-hidden="true"/><InstallAppNotice/><button type="button" onClick={locate} aria-label={t('currentLocationMap')} title={t('currentLocationMap')} className="global-location-button fixed bottom-5 right-5 z-[90] flex h-12 w-12 items-center justify-center rounded-2xl border border-white/80 bg-white/90 text-indigo-700 shadow-xl backdrop-blur-lg transition hover:-translate-y-0.5 hover:bg-white"><Crosshair size={21}/></button><div className="dashboard">
    <motion.header initial={{opacity:0,y:-10}} animate={{opacity:1,y:0}} className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div className="order-2 flex items-center gap-3 lg:order-1"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-200"><CloudSun size={24}/></div><div><div className="text-base font-bold tracking-tight sm:text-lg">Pramod Weather Monitoring</div><div className="text-[11px] text-slate-500">{t('designedBy')}</div></div></div>
      <div className="order-3 flex w-full items-center gap-2 lg:order-2 lg:w-auto"><SearchBar onSelect={select} favorites={favorites} onFavorite={toggleFavorite} isFavorite={p=>favorites.some(x=>x.id===p.id)}/><LanguageToggle/></div>
      <div className="order-1 flex w-full items-center justify-between rounded-2xl border border-indigo-100 bg-white/75 px-4 py-3 shadow-sm lg:order-3 lg:w-auto lg:justify-start lg:gap-3 lg:border-0 lg:bg-transparent lg:px-0 lg:py-0 lg:shadow-none"><div><div className="mb-0.5 text-[9px] font-bold tracking-[.16em] text-indigo-500 lg:hidden">{t('localTime')}</div><LiveClock timezone={data?.timezone??place.timezone} offset={data?.utc_offset_seconds??20700} format={settings.clock} language={language}/></div><div className="flex items-center gap-2"><DayNightSwitch isDark={isDark} onToggle={()=>setSettings({...settings,mode:isDark?'light':'dark'})}/><button aria-label={t('settings')} onClick={()=>setDrawer(true)} className="rounded-xl border border-slate-200 bg-white/80 p-2.5 text-slate-600 shadow-sm transition hover:text-indigo-600"><Settings2 size={19}/></button></div></div>
    </motion.header>
    <div className="grid items-start gap-5 lg:grid-cols-[235px_minmax(0,1fr)]">
      <LocationSidebar current={place} favorites={favorites} recents={recents} onSelect={select} onLocate={locate} onAdd={addLocation} onFavorite={toggleFavorite}/>
      <div className="min-w-0">
        <AnimatePresence>{error&&<motion.div initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}} exit={{opacity:0}} role="alert" className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700"><AlertCircle size={17}/>{language==='ne'?'मौसम विवरण लोड हुन सकेन।':error}<button onClick={refresh} className="ml-auto font-semibold underline">{t('tryAgain')}</button></motion.div>}</AnimatePresence>
        <div className="grid gap-5"><CurrentWeather place={place} data={data} settings={settings} updated={updated} refresh={refresh} loading={loading}/><Forecast data={data} settings={settings}/><div className="grid items-start gap-5 xl:grid-cols-[1.45fr_1fr]"><WeatherMap place={place} data={data} settings={settings} onSelect={select}/><AlertsPanel data={data} rules={settings.rules} alerts={alerts} enabled={notificationsEnabled} onEnable={()=>{if('Notification'in window)Notification.requestPermission().then(p=>{if(p==='granted')setSettings({...settings,notifications:true});else setToast(t('notifyPermissionBlocked'))})}}/></div>
        <LocationCompare current={place} currentData={data} favorites={favorites} settings={settings}/>
        <section className="hidden flex-wrap items-center justify-between gap-4 px-5 py-4 lg:flex"><div><h2 className="text-sm font-semibold">{t('watchingLocation')}</h2><p className="mt-1 text-xs text-slate-500">{saved?t('savedToPlaces'):t('saveThisPlace')}</p></div><button onClick={()=>toggleFavorite(place)} className={`rounded-xl px-4 py-2 text-xs font-semibold ${saved?'bg-rose-50 text-rose-600':'bg-indigo-600 text-white hover:bg-indigo-700'}`}>{saved?t('removeSavedPlace'):t('savePlaceButton')}</button></section>
        </div>
      </div>
    </div>
    <footer className="mt-7 flex flex-wrap items-center justify-between gap-2 px-1 text-[10px] text-slate-400"><span>{t('designedBy')}</span><span className="flex items-center gap-1"><MapPin size={11}/>{place.country}</span></footer>
  </div><SettingsDrawer open={drawer} onClose={()=>setDrawer(false)} settings={settings} setSettings={setSettings} onReset={()=>setSettings(defaultSettings)}/><AnimatePresence>{toast&&<motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} exit={{opacity:0,y:16}} className="fixed bottom-5 left-1/2 z-[100] -translate-x-1/2 -translate-y-0 rounded-full bg-slate-900 px-4 py-2.5 text-center text-xs font-medium text-white shadow-xl">{toast}</motion.div>}</AnimatePresence></main>
}
