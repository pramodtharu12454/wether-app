import type { Metadata,Viewport } from 'next';
import './globals.css';
import PwaRegister from '@/components/PwaRegister';
import { LanguageProvider } from '@/lib/i18n';

export const metadata: Metadata = { title: 'Pramod Weather Monitoring', description: 'Pramod Weather Monitoring — live weather, forecasts, maps, and alerts.', manifest: '/manifest.webmanifest', appleWebApp: { capable: true, statusBarStyle: 'default', title: 'Weather' }, icons: { icon: '/icon-192.png', apple: '/icon-192.png' } };
export const viewport: Viewport = { themeColor: '#4568eb', width: 'device-width', initialScale: 1 };
const extensionAttributes = [
  'bis_skin_checked',
  'bis_register',
  'data-new-gr-c-s-check-loaded',
  'data-gr-ext-installed',
  'cz-shortcut-listen',
  'data-lt-installed',
  'data-lt-tmp-id',
  'fdprocessedid',
];

const extensionCleanup = `(function(){var attrs=${JSON.stringify(extensionAttributes)};function strip(el){if(!el||el.nodeType!==1)return;for(var i=el.attributes.length-1;i>=0;i--){var name=el.attributes[i].name;if(attrs.indexOf(name)!==-1||name.indexOf('__processed_')===0)el.removeAttribute(name)}for(var j=0;j<el.children.length;j++)strip(el.children[j])}strip(document.documentElement);var obs=new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){strip(ms[i].target);for(var j=0;j<ms[i].addedNodes.length;j++)strip(ms[i].addedNodes[j])}});obs.observe(document.documentElement,{attributes:true,childList:true,subtree:true});setTimeout(function(){obs.disconnect()},5000)})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body><script dangerouslySetInnerHTML={{ __html: extensionCleanup }} /><PwaRegister/><LanguageProvider>{children}</LanguageProvider></body></html>; }
