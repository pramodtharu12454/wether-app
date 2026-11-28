'use client';
import { useEffect, useState } from 'react';

// Keep the server render and the first browser render identical. The live time
// starts only after hydration, avoiding a different-second hydration mismatch.
export function useNow(){
  const[now,setNow]=useState<Date|null>(null);
  useEffect(()=>{
    setNow(new Date());
    const id=setInterval(()=>setNow(new Date()),1000);
    return()=>clearInterval(id);
  },[]);
  return now;
}
