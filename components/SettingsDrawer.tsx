'use client';
import { AnimatePresence,motion } from 'framer-motion';
import { Bell,RotateCcw,X } from 'lucide-react';
import type { Settings } from '@/types/weather';
import { useLanguage } from '@/lib/i18n';

const defaults:Settings={theme:'classic',mode:'auto',temperature:'C',wind:'kmh',precipitation:'mm',clock:'12h',refreshMinutes:5,notifications:false,rules:{highTemp:35,lowTemp:0,wind:50,rain:70,uv:8}};
export {defaults as defaultSettings};

export default function SettingsDrawer({open,onClose,settings,setSettings,onReset}:{open:boolean;onClose:()=>void;settings:Settings;setSettings:(s:Settings)=>void;onReset:()=>void}){
  const {t}=useLanguage();
  function set<K extends keyof Settings>(key:K,value:Settings[K]){setSettings({...settings,[key]:value})}
  function rule(key:keyof Settings['rules'],value:number){set('rules',{...settings.rules,[key]:value})}
  const field='w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm';
  const groups=[
    ['colorMode','mode',[['auto','automaticDayNight'],['system','followDevice'],['light','light'],['dark','dark']]],
    ['temperatureUnit','temperature',[['C','celsius'],['F','fahrenheit']]],
    ['windSpeed','wind',[['kmh','kmh'],['mph','mph'],['ms','ms']]],
    ['precipUnit','precipitation',[['mm','millimeters'],['inch','inches']]],
    ['clockFormat','clock',[['12h','twelveHour'],['24h','twentyFourHour']]],
    ['autoRefresh','refreshMinutes',[[1,'everyMinute'],[5,'everyFive'],[15,'everyFifteen'],[30,'everyThirty']]],
  ] as const;
  const rules=[['highTemp','highTemp'],['lowTemp','lowTemp'],['wind','windThreshold'],['rain','rainChanceThreshold'],['uv','uvIndex']] as const;
  return <AnimatePresence>{open&&<>
    <motion.button aria-label={t('closeSettings')} className="fixed inset-0 z-40 bg-slate-950/25 backdrop-blur-[2px]" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={onClose}/>
    <motion.aside role="dialog" aria-modal="true" aria-label={t('settings')} initial={{x:'100%'}} animate={{x:0}} exit={{x:'100%'}} transition={{type:'spring',damping:28,stiffness:260}} className="fixed right-0 top-0 z-50 h-full w-full max-w-[420px] overflow-y-auto bg-white p-6 shadow-2xl">
      <div className="flex items-center justify-between"><div><h2 className="text-xl font-semibold">{t('settings')}</h2><p className="mt-1 text-sm text-slate-500">{t('settingsDescription')}</p></div><button onClick={onClose} aria-label={t('closeSettings')} className="rounded-xl bg-slate-100 p-2"><X size={18}/></button></div>
      <div className="mt-7 space-y-6">{groups.map(([label,key,options])=><label key={key} className="block"><span className="mb-2 block text-xs font-semibold text-slate-500">{t(label)}</span><select className={field} value={settings[key] as string|number} onChange={e=>set(key as keyof Settings,(key==='refreshMinutes'?Number(e.target.value):e.target.value) as never)}>{options.map(([value,labelKey])=><option key={String(value)} value={value}>{t(labelKey)}</option>)}</select></label>)}
        <div className="border-t border-slate-100 pt-5"><div className="flex items-center gap-2 font-semibold"><Bell size={15} className="text-indigo-500"/>{t('alertThresholds')}</div><div className="mt-4 grid grid-cols-2 gap-3">{rules.map(([key,label])=><label key={key}><span className="mb-1.5 block text-[11px] text-slate-500">{t(label)}</span><input type="number" className={field} value={settings.rules[key]} onChange={e=>rule(key,Number(e.target.value))}/></label>)}</div></div>
        <label className="flex items-center justify-between rounded-xl bg-slate-50 p-3"><span className="text-sm font-medium">{t('browserNotifications')}</span><input type="checkbox" checked={settings.notifications} onChange={e=>set('notifications',e.target.checked)} className="h-4 w-4 accent-indigo-600"/></label>
        <button onClick={onReset} className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600"><RotateCcw size={15}/>{t('resetDefaults')}</button>
      </div>
    </motion.aside>
  </>}</AnimatePresence>;
}
