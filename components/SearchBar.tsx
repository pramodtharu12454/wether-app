'use client';
import { useEffect,useRef,useState } from 'react';
import { AnimatePresence,motion } from 'framer-motion';
import { MapPin,Search,Star } from 'lucide-react';
import { useGeocoding } from '@/hooks/useGeocoding';
import { useLanguage } from '@/lib/i18n';
import type { Place } from '@/types/weather';

export default function SearchBar({onSelect,favorites,onFavorite,isFavorite}:{onSelect:(p:Place)=>void;favorites:Place[];onFavorite:(p:Place)=>void;isFavorite:(p:Place)=>boolean}){
  const {language,t}=useLanguage();
  const [value,setValue]=useState('');const [open,setOpen]=useState(false);
  const {results,loading}=useGeocoding(value,language);
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{function outside(e:MouseEvent){if(!ref.current?.contains(e.target as Node))setOpen(false)}document.addEventListener('mousedown',outside);return()=>document.removeEventListener('mousedown',outside)},[]);
  function choose(place:Place){onSelect(place);setValue('');setOpen(false)}
  return <div ref={ref} className="relative z-30 w-full max-w-[440px]">
    <label className="sr-only" htmlFor="location-search">{t('searchLabel')}</label>
    <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/85 px-4 py-3 shadow-sm transition focus-within:border-indigo-300 focus-within:ring-4 focus-within:ring-indigo-100"><Search size={19} className="shrink-0 text-slate-400"/><input id="location-search" value={value} onChange={e=>{setValue(e.target.value);setOpen(true)}} onFocus={()=>setOpen(true)} onKeyDown={e=>{if(e.key==='Escape')setOpen(false);if(e.key==='Enter'&&results[0])choose(results[0])}} placeholder={t('searchPlaceholder')} className="w-full bg-transparent text-base text-slate-800 outline-none placeholder:text-slate-400" autoComplete="off"/>{loading&&<span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent"/>}</div>
    <AnimatePresence>{open&&(results.length>0||favorites.length>0||value.trim().length>=2)&&<motion.div initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:8}} className="absolute left-0 right-0 top-[56px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
      {results.map(p=><div key={p.id} className="flex items-center border-b border-slate-100 px-3 py-2 hover:bg-slate-50"><button onClick={()=>choose(p)} className="flex min-w-0 flex-1 items-center gap-3 py-1 text-left"><span className="text-lg">{p.country_code?String.fromCodePoint(...p.country_code.toUpperCase().split('').map(c=>127397+c.charCodeAt(0))):'📍'}</span><span className="min-w-0"><span className="block truncate text-sm font-semibold text-slate-800">{p.name}</span><span className="block truncate text-xs text-slate-500">{[p.admin1,p.country].filter(Boolean).join(', ')}</span></span></button><button aria-label={`${language==='ne'?'सङ्ग्रह गर्नुहोस्':'Save'} ${p.name}`} onClick={()=>onFavorite(p)} className="rounded-lg p-2 text-slate-400 hover:text-amber-500"><Star size={16} fill={isFavorite(p)?'currentColor':'none'}/></button></div>)}
      {!loading&&value.trim().length>=2&&results.length===0&&<div className="px-4 py-3 text-xs text-slate-500">{t('noPlaces')}</div>}
      {results.length===0&&favorites.length>0&&<div className="px-4 py-3 text-xs text-slate-400">{t('savedPlaces')}</div>}
      {favorites.map(p=><button key={p.id} onClick={()=>choose(p)} className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm hover:bg-slate-50"><MapPin size={14} className="text-indigo-500"/>{p.name}<span className="ml-auto text-xs text-slate-400">{p.country}</span></button>)}
    </motion.div>}</AnimatePresence>
  </div>;
}
