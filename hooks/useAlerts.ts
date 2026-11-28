'use client';
import { useMemo } from 'react';
import { checkAlerts } from '@/lib/alerts';
import type { AlertRule,WeatherData } from '@/types/weather';
export function useAlerts(data:WeatherData|null,rules:AlertRule){return useMemo(()=>data?checkAlerts(data,rules):[],[data,rules]);}
