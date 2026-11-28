'use client';
import { useCallback,useEffect,useState } from 'react';
import { fetchWeather } from '@/lib/api';
import type { Place,WeatherData } from '@/types/weather';
export function useWeather(place:Place,minutes:number){const[data,setData]=useState<WeatherData|null>(null);const[loading,setLoading]=useState(true);const[error,setError]=useState('');const[updated,setUpdated]=useState<Date|null>(null);const[version,setVersion]=useState(0);const refresh=useCallback(()=>setVersion(v=>v+1),[]);useEffect(()=>{let active=true;setLoading(true);setError('');fetchWeather(place).then(d=>{if(active){setData(d);setUpdated(new Date());setLoading(false)}}).catch(e=>{if(active){setError(e.message||'Weather could not be loaded.');setLoading(false)}});return()=>{active=false}},[place.id,place.latitude,place.longitude,version]);useEffect(()=>{const id=setInterval(refresh,minutes*60_000);return()=>clearInterval(id)},[minutes,refresh]);return{data,loading,error,updated,refresh};}
