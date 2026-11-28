'use client';
import { useEffect, useState } from 'react';
import { searchPlaces } from '@/lib/api';
import type { Place } from '@/types/weather';
export function useGeocoding(query:string,language='en'){const[results,setResults]=useState<Place[]>([]);const[loading,setLoading]=useState(false);useEffect(()=>{if(query.trim().length<2){setResults([]);return}let active=true;const id=setTimeout(async()=>{setLoading(true);try{const places=await searchPlaces(query.trim(),language);if(active)setResults(places)}catch{if(active)setResults([])}finally{if(active)setLoading(false)}},320);return()=>{active=false;clearTimeout(id)}},[query,language]);return{results,loading,setResults};}
