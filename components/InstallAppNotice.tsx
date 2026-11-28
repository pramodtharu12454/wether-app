'use client';
import { useEffect,useState } from 'react';
import { AnimatePresence,motion } from 'framer-motion';
import { Download,X } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

type InstallPromptEvent=Event&{prompt:()=>Promise<void>;userChoice:Promise<{outcome:'accepted'|'dismissed';platform:string}>};
const noticeKey='atmos-install-notice-seen';

export default function InstallAppNotice(){
  const {t}=useLanguage();
  const [installEvent,setInstallEvent]=useState<InstallPromptEvent|null>(null);
  const [visible,setVisible]=useState(false);
  const [help,setHelp]=useState(false);
  useEffect(()=>{
    const standalone=window.matchMedia('(display-mode: standalone)');
    const installed=()=>standalone.matches||('standalone' in navigator&&Boolean((navigator as Navigator&{standalone?:boolean}).standalone));
    let alreadySeen=false;
    try{alreadySeen=Boolean(localStorage.getItem(noticeKey))}catch{}
    if(installed()||alreadySeen)return;
    const timer=window.setTimeout(()=>setVisible(true),650);
    const onBeforeInstall=(event:Event)=>{event.preventDefault();setInstallEvent(event as InstallPromptEvent)};
    const onInstalled=()=>{try{localStorage.setItem(noticeKey,'1')}catch{}setVisible(false)};
    window.addEventListener('beforeinstallprompt',onBeforeInstall);
    window.addEventListener('appinstalled',onInstalled);
    return()=>{window.clearTimeout(timer);window.removeEventListener('beforeinstallprompt',onBeforeInstall);window.removeEventListener('appinstalled',onInstalled)};
  },[]);
  function dismiss(){try{localStorage.setItem(noticeKey,'1')}catch{}setVisible(false)}
  async function install(){
    if(!installEvent){setHelp(true);return}
    await installEvent.prompt();
    const result=await installEvent.userChoice;
    if(result.outcome==='accepted')dismiss();
    setInstallEvent(null);
  }
  return <AnimatePresence>{visible&&<motion.aside role="status" initial={{opacity:0,y:-14,scale:.98}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:-10,scale:.98}} className="install-notice fixed right-4 top-4 z-[110] w-[min(360px,calc(100vw-2rem))] rounded-2xl border border-indigo-100 bg-white/95 p-4 shadow-2xl backdrop-blur-xl">
    <div className="flex items-start gap-3"><span className="rounded-xl bg-indigo-600 p-2.5 text-white"><Download size={18}/></span><div className="min-w-0 flex-1"><div className="text-sm font-bold text-slate-800">{t('installWeather')}</div><p className="mt-1 text-xs leading-relaxed text-slate-500">{t('installDescription')}</p></div><button onClick={dismiss} aria-label={t('notNow')} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"><X size={16}/></button></div>
    {help&&<p className="mt-3 rounded-lg bg-indigo-50 p-2.5 text-xs leading-relaxed text-indigo-800">{t('installHelp')}</p>}
    <div className="mt-3 flex justify-end gap-2"><button onClick={dismiss} className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100">{t('notNow')}</button><button onClick={install} className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700">{t('installApp')}</button></div>
  </motion.aside>}</AnimatePresence>;
}
