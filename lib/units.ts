export const tempValue = (c: number, unit: 'C' | 'F') => unit === 'F' ? c * 9 / 5 + 32 : c;
export const temp = (c: number, unit: 'C' | 'F') => `${Math.round(tempValue(c, unit))}°`;
export const windValue = (n: number, unit: 'kmh' | 'mph' | 'ms') => unit === 'mph' ? n * .621371 : unit === 'ms' ? n / 3.6 : n;
export const wind = (n: number, unit: 'kmh' | 'mph' | 'ms') => `${Math.round(windValue(n, unit))} ${unit === 'kmh' ? 'km/h' : unit === 'mph' ? 'mph' : 'm/s'}`;
export const precip = (n: number, unit: 'mm' | 'inch') => `${unit === 'inch' ? (n / 25.4).toFixed(2) : n.toFixed(1)} ${unit}`;
export const direction = (degrees: number) => ['N','NE','E','SE','S','SW','W','NW'][Math.round(degrees / 45) % 8];
