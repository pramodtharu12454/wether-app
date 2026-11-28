'use client';
import { useEffect, useState } from 'react';
export function useLocalStorage<T>(key: string, initial: T) { const [value,setValue]=useState<T>(initial); const [ready,setReady]=useState(false); useEffect(()=>{try{const v=localStorage.getItem(key);if(v)setValue(JSON.parse(v));}catch{}setReady(true);},[key]);useEffect(()=>{if(ready)try{localStorage.setItem(key,JSON.stringify(value));}catch{}},[key,ready,value]);return [value,setValue,ready] as const; }
