# Atmos Weather Dashboard

A responsive, client-side weather dashboard built with Next.js App Router and exported as a fully static site. Weather and geocoding data come from Open-Meteo; map tiles come from OpenStreetMap/Carto. No API key or server runtime is required.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Install on a device

Open the deployed site over HTTPS, then select **Install app** or use your browser’s **Add to Home Screen** menu. The site includes a web app manifest, icons, and a service worker for an installable app shell. Weather updates still require an internet connection.

## Build the static site

```bash
npm run build
```

The complete static site is written to `out/`. You can preview a production build with any static file server, such as `npx serve out`.

## Deploy

- **Netlify:** deploy the repository with build command `npm run build` and publish directory `out`.
- **Vercel:** import the repository; Next.js detects the build automatically. The exported `out` directory is static and needs no server functions.
- **GitHub Pages:** build with `npm run build`, publish the contents of `out/` with GitHub Pages. For a project-site URL under `/<repo>/`, set a matching `basePath` in `next.config.js` before building.

Searches, forecasts, local preferences and alerts run in the browser. The left panel includes current location, saved places and recent places; you can compare current conditions with another saved city. The map supports street, dark and Esri satellite layers. Favorites, recent places and settings persist in localStorage. Browser notifications and device location require browser permission.
