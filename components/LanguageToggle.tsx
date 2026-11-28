'use client';
import { Languages } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

export default function LanguageToggle(){
  const {language,setLanguage,t}=useLanguage();
  const next=language==='en'?'ne':'en';
  return <button type="button" onClick={()=>setLanguage(next)} aria-label={`${t('language')}: ${language==='en'?'English':'नेपाली'}`} title={t('language')} className="language-toggle flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white/75 px-2.5 text-xs font-bold text-slate-600 shadow-sm transition hover:border-indigo-300 hover:text-indigo-600">
    <Languages size={15}/><span>{language==='en'?'EN':'ने'}</span>
  </button>;
}
