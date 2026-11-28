'use client';
import { useEffect,useState } from 'react';
import { MapContainer,Marker,Popup,TileLayer,useMap,useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Maximize2,Minimize2 } from 'lucide-react';
import type { Place,Settings,WeatherData } from '@/types/weather';
import { reversePlace } from '@/lib/api';
import { temp } from '@/lib/units';
import { weatherCondition } from '@/lib/weatherCodes';
import { localizedCondition,useLanguage } from '@/lib/i18n';

const markerIcon=L.divIcon({className:'custom-marker',html:'<div style="width:22px;height:22px;background:#4f6fee;border:4px solid white;border-radius:50%;box-shadow:0 2px 12px #334a9a66"></div>',iconSize:[22,22],iconAnchor:[11,11]});
function Fly({latitude,longitude}:{latitude:number;longitude:number}){const map=useMap();useEffect(()=>{map.flyTo([latitude,longitude],Math.max(map.getZoom(),6),{duration:1.2})},[latitude,longitude,map]);return null}
function ClickHandler({onClick}:{onClick:(lat:number,lon:number)=>void}){useMapEvents({click(e){onClick(e.latlng.lat,e.latlng.lng)}});return null}
function ResizeMap({expanded}:{expanded:boolean}){const map=useMap();useEffect(()=>{const frame=requestAnimationFrame(()=>map.invalidateSize({pan:false}));return()=>cancelAnimationFrame(frame)},[expanded,map]);return null}

export default function WeatherMapCanvas({place,data,settings,onSelect}:{place:Place;data:WeatherData|null;settings:Settings;onSelect:(p:Place)=>void}){
  const [layer,setLayer]=useState<'street'|'dark'|'satellite'>('street');
  const [expanded,setExpanded]=useState(false);
  const {t,language}=useLanguage();
  const center:[number,number]=[place.latitude,place.longitude];
  const condition=data?localizedCondition(data.current.weather_code,language,weatherCondition(data.current.weather_code,Boolean(data.current.is_day)).label):t('connecting');
  const urls={street:'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',dark:'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',satellite:'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'};
  const attribution=layer==='satellite'?'Tiles &copy; Esri — Sources: Esri, Maxar, Earthstar Geographics':'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
  useEffect(()=>{if(!expanded)return;const previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';const onKeyDown=(event:KeyboardEvent)=>{if(event.key==='Escape')setExpanded(false)};window.addEventListener('keydown',onKeyDown);return()=>{document.body.style.overflow=previousOverflow;window.removeEventListener('keydown',onKeyDown)}},[expanded]);
  async function selectCoordinates(lat:number,lon:number){try{onSelect(await reversePlace(lat,lon))}catch{onSelect({id:`${lat},${lon}`,name:language==='ne'?'छानिएको स्थान':'Selected location',country:language==='ne'?'स्थानीय क्षेत्र':'Local area',country_code:'',latitude:lat,longitude:lon,timezone:'auto'})}}
  return <div className={expanded?'map-expanded fixed inset-2 z-[1000] h-[calc(100dvh-1rem)] rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl md:inset-5 md:h-[calc(100dvh-2.5rem)]':'relative h-[340px]'}>
    <button type="button" onClick={()=>setExpanded(open=>!open)} aria-label={t(expanded?'minimizeMap':'maximizeMap')} title={t(expanded?'minimizeMap':'maximizeMap')} className="map-expand-control absolute bottom-3 left-3 top-auto z-[500] flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white/95 text-slate-700 shadow transition hover:bg-indigo-50 hover:text-indigo-700">{expanded?<Minimize2 size={17}/>:<Maximize2 size={17}/>}</button>
    <div className="map-layer-control absolute right-3 top-3 z-[500] flex rounded-xl border border-slate-200 bg-white/95 p-1 shadow"><button onClick={()=>setLayer('street')} aria-pressed={layer==='street'} className={`rounded-lg px-2 py-1.5 text-[10px] font-semibold ${layer==='street'?'bg-indigo-600 text-white':'text-slate-600'}`}>{t('street')}</button><button onClick={()=>setLayer('dark')} aria-pressed={layer==='dark'} className={`rounded-lg px-2 py-1.5 text-[10px] font-semibold ${layer==='dark'?'bg-indigo-600 text-white':'text-slate-600'}`}>{t('dark')}</button><button onClick={()=>setLayer('satellite')} aria-pressed={layer==='satellite'} className={`rounded-lg px-2 py-1.5 text-[10px] font-semibold ${layer==='satellite'?'bg-indigo-600 text-white':'text-slate-600'}`}>{t('satellite')}</button></div>
    <MapContainer center={center} zoom={6} scrollWheelZoom className="h-full w-full"><TileLayer key={layer} attribution={attribution} url={urls[layer]}/><Fly latitude={place.latitude} longitude={place.longitude}/><ResizeMap expanded={expanded}/><Marker position={center} icon={markerIcon}><Popup><strong>{place.name}</strong><br/>{data?`${temp(data.current.temperature_2m,settings.temperature)} · ${condition}`:t('connecting')}</Popup></Marker><ClickHandler onClick={selectCoordinates}/></MapContainer>
  </div>;
}
