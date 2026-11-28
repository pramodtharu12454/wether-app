'use client';
import { Moon,Sun } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

export default function DayNightSwitch({isDark,onToggle}:{isDark:boolean;onToggle:()=>void}){
  const {language}=useLanguage();
  return <button type="button" role="switch" aria-checked={isDark} aria-label={language==='ne'?(isDark?'दिन मोडमा बदल्नुहोस्':'रात मोडमा बदल्नुहोस्'):`Switch to ${isDark?'day':'night'} mode`} onClick={onToggle} className={`day-night-switch relative h-10 w-[76px] shrink-0 rounded-full border p-1 shadow-inner transition-colors ${isDark?'is-night border-slate-700 bg-slate-800':'is-day border-amber-200 bg-amber-100'}`}>
    <Sun size={14} className={`absolute left-2.5 top-1/2 -translate-y-1/2 ${isDark?'text-slate-500':'text-amber-500'}`}/><Moon size={14} className={`absolute right-2.5 top-1/2 -translate-y-1/2 ${isDark?'text-indigo-200':'text-slate-400'}`}/>
    <span className={`switch-knob relative z-10 flex h-8 w-8 items-center justify-center rounded-full shadow-md transition-transform duration-300 ${isDark?'translate-x-[34px] bg-indigo-500 text-white':'translate-x-0 bg-white text-amber-500'}`}>{isDark?<Moon size={15}/>:<Sun size={15}/>}</span>
  </button>;
}
