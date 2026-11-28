'use client';
import { motion, useReducedMotion } from 'framer-motion';
import { weatherCondition } from '@/lib/weatherCodes';
import { localizedCondition,useLanguage } from '@/lib/i18n';
export default function WeatherIcon({code,isDay=true,size=42}:{code:number;isDay?:boolean;size?:number}){const reduce=useReducedMotion();const{language}=useLanguage();const condition=weatherCondition(code,isDay);return <motion.span aria-label={localizedCondition(code,language,condition.label)} role="img" className="inline-flex items-center justify-center select-none" style={{fontSize:size,lineHeight:1}} animate={reduce?undefined:condition.tone==='sun'?{rotate:[-5,5,-5],y:[0,-3,0]}:{y:[0,-2,0]}} transition={{duration:3,repeat:Infinity,ease:'easeInOut'}}>{condition.icon}</motion.span>}
