'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Crosshair,MapPin,Plus,Star,Clock3,ChevronDown } from 'lucide-react';
import type { Place } from '@/types/weather';
import { useLanguage } from '@/lib/i18n';

export default function LocationSidebar({current,favorites,recents,onSelect,onLocate,onAdd,onFavorite}:{current:Place;favorites:Place[];recents:Place[];onSelect:(p:Place)=>void;onLocate:()=>void;onAdd:()=>void;onFavorite:(p:Place)=>void}){
  const [mobileOpen,setMobileOpen]=useState(false);
  const {language,t}=useLanguage();
  return <>
    <button type="button" aria-expanded={mobileOpen} onClick={()=>setMobileOpen(open=>!open)} className="mb-3 flex w-full items-center justify-between rounded-2xl border border-indigo-100 bg-white/80 px-4 py-3 text-left shadow-sm lg:hidden">
      <span className="flex items-center gap-3"><span className="rounded-xl bg-indigo-50 p-2 text-indigo-600"><MapPin size={17}/></span><span><span className="block text-sm font-semibold text-slate-800">{t('locationsSaved')}</span><span className="mt-0.5 block text-[11px] text-slate-500">{favorites.length} {t('saved')} · {recents.length} {t('recent')}</span></span></span><ChevronDown size={17} className={`text-slate-500 transition-transform ${mobileOpen?'rotate-180':''}`}/>
    </button>
    <aside className={`${mobileOpen?'block':'hidden'} space-y-4 lg:sticky lg:top-5 lg:block lg:self-start`}>
    <section className="panel p-4">
      <button onClick={()=>{setMobileOpen(false);onLocate()}} className="flex w-full items-center gap-3 rounded-xl bg-indigo-600 px-3 py-3 text-left text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700"><span className="rounded-lg bg-white/15 p-2"><Crosshair size={17}/></span><span><span className="block text-sm font-semibold">{t('useMyLocation')}</span><span className="mt-0.5 block text-[10px] text-indigo-100">{t('localWeather')}</span></span></button>
      <button onClick={()=>{setMobileOpen(false);onAdd()}} className="mt-2.5 flex w-full items-center gap-3 rounded-xl border border-dashed border-slate-300 px-3 py-3 text-left text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50"><span className="rounded-lg bg-slate-100 p-2 text-indigo-600"><Plus size={17}/></span><span><span className="block text-sm font-semibold">{t('addLocation')}</span><span className="mt-0.5 block text-[10px] text-slate-500">{t('searchAnother')}</span></span></button>
      <button onClick={()=>onFavorite(current)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl py-2 text-xs font-semibold text-slate-500 hover:bg-rose-50 hover:text-rose-500"><Star size={14} fill={favorites.some(p=>p.id===current.id)?'currentColor':'none'}/>{favorites.some(p=>p.id===current.id)?t('removeFavorite'):t('saveCurrent')}</button>
    </section>
    <section className="panel p-4"><div className="mb-3 flex items-center gap-2 text-[10px] font-bold tracking-[.14em] text-slate-400"><Star size={13} className="text-amber-500"/> {t('savedPlaces').toUpperCase()} <span className="ml-auto">{favorites.length}</span></div>{favorites.length?favorites.map(p=><LocationRow key={p.id} place={p} active={p.id===current.id} onClick={()=>{onSelect(p);setMobileOpen(false)}}/>):<p className="rounded-lg bg-slate-50 px-3 py-3 text-xs leading-relaxed text-slate-500">{t('savePlacesHint')}</p>}</section>
    <section className="panel p-4"><div className="mb-3 flex items-center gap-2 text-[10px] font-bold tracking-[.14em] text-slate-400"><Clock3 size={13} className="text-indigo-500"/> {language==='ne'?'हालै हेरिएका':'RECENTLY VIEWED'}</div>{recents.length?recents.map(p=><LocationRow key={p.id} place={p} active={p.id===current.id} onClick={()=>{onSelect(p);setMobileOpen(false)}}/>):<p className="text-xs text-slate-400">{t('noRecents')}</p>}</section>
    </aside>
  </>
}
function LocationRow({place,active,onClick}:{place:Place;active:boolean;onClick:()=>void}){return <motion.button layout onClick={onClick} className={`mb-1 flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition ${active?'bg-indigo-50 text-indigo-700':'text-slate-600 hover:bg-slate-50'}`}><MapPin size={14} className={active?'text-indigo-500':'text-slate-400'}/><span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold">{place.name}</span><span className="block truncate text-[10px] text-slate-400">{place.admin1?`${place.admin1}, `:''}{place.country}</span></span>{active&&<span className="h-1.5 w-1.5 rounded-full bg-indigo-500"/>}</motion.button>}
