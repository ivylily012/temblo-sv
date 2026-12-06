# 🫨 ¿Tembló? SV

**¿Sentiste que se movió el piso? Aquí lo confirmás.**
Monitor sísmico ciudadano para El Salvador hecho con **Next.js 16**, **TypeScript** y **Tailwind CSS**, construido con la metodología de **Vibe Coding** (IA como copiloto).

🔗 **Demo en producción:** https://temblo-sv.vercel.app  <!-- reemplazar por la URL real que entrega Vercel -->
📓 **Bitácora de Vibe Coding:** [VIBE_CODING.md](./VIBE_CODING.md)

---

## ✨ Funcionalidades

- **Resumen de las últimas 24 h** (sismos registrados, magnitud más alta, sismos reportados como sentidos).
- **Explorador de sismos** con filtros por periodo (24 h / 7 días / 30 días), magnitud mínima, búsqueda por lugar, orden y actualización automática cada 2 minutos.
- **Detalle de cada sismo**: mapa del epicentro, profundidad, distancia a San Salvador, clima actual en el epicentro y recomendación según la magnitud.
- **“¿Lo sentiste?”**: guardá tu experiencia en el dispositivo (localStorage, nada se envía a servidores).
- **Volcanes**: seis volcanes salvadoreños con el clima en su cumbre y los sismos a menos de 40 km en el último mes.
- **Mochila de emergencia**: checklist de 16 artículos con progreso que se guarda en el navegador.
- Textos en español salvadoreño (con voseo 🇸🇻), **diseño responsive** (celular y escritorio) y estados de **carga**, **error** y **404** en todas las rutas.

## 🗺️ Rutas (App Router)

| Ruta | Tipo | Qué hace |
| --- | --- | --- |
| `/` | Server Component + streaming | Hero estático y resumen de 24 h dentro de `<Suspense>` |
| `/sismos` | Server Component + Client Component | Encabezado prerenderizado y `SismosExplorer` interactivo |
| `/sismos/[id]` | Ruta dinámica (Server Component) | Detalle desde USGS con `loading.tsx`, `error.tsx` y `not-found.tsx` propios |
| `/volcanes` | Server Component + streaming | Datos fijos prerenderizados; clima y actividad con `<Suspense>` |
| `/mochila` | Client Component | Checklist persistente en localStorage |
| `/acerca` | Estática | Motivación, stack y enlace a la bitácora |
| `/api/sismos` | Route Handler `GET` | Valida parámetros, consulta USGS y responde JSON en español |
| `/api/clima` | Route Handler `GET` | Valida coordenadas y consulta Open-Meteo |

## 🧱 Arquitectura

```
Navegador ──► Next.js 16 (Vercel)
               ├─ Server Components ───────────────┐
               │   inicio, detalle, volcanes        │ fetch en el servidor
               ├─ Client Components                 ├──► USGS FDSN API (sismos)
               │   NavBar, SismosExplorer,          │
               │   LoSentiste, ChecklistMochila     ├──► Open-Meteo (clima)
               └─ Route Handlers /api/sismos, ──────┘
                   /api/clima  ◄── fetch desde SismosExplorer (useEffect)
```

**Server vs. Client Components**

| Componente | Tipo | Por qué |
| --- | --- | --- |
| `app/page.tsx`, `sismos/[id]/page.tsx`, `volcanes/page.tsx`, `ClimaTarjeta` | Server | Piden datos en el servidor: menos JavaScript en el celular y las URLs de las APIs no llegan al navegador |
| `NavBar` | Client | `usePathname` para marcar la página activa y `useState` para el menú móvil |
| `SismosExplorer` | Client | `useState` para filtros y `useEffect` para pedir `/api/sismos`, cancelar con `AbortController` y refrescar cada 2 min |
| `LoSentiste`, `ChecklistMochila` | Client | Interacción y `localStorage` (hook `useAlmacenLocal` con `useSyncExternalStore`) |
| `error.tsx` | Client | Los error boundaries deben ser Client Components (`useEffect` para registrar el error) |
| `SismoCard`, `Esqueleto` | Compartidos | Sin hooks: se usan desde Server y Client Components |

El proyecto usa **Cache Components** (activado por defecto en Next.js 16.5): lo estático se prerenderiza y los datos en vivo se transmiten dentro de `<Suspense>` (*Partial Prerendering*).

## 🚀 Instalación y uso local

Requisitos: **Node.js 20.9 o superior** y npm.

```bash
git clone https://github.com/ivylily012/temblo-sv.git
cd temblo-sv
npm install
cp .env.example .env.local   # las APIs no necesitan key; podés dejar los valores por defecto
npm run dev
```

Abrí http://localhost:3000.

### Scripts

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción (falla si hay errores de tipos o de prerender) |
| `npm start` | Sirve el build de producción |
| `npm run lint` | ESLint con las reglas de Next.js y React Hooks |
| `npm run typecheck` | Genera los tipos de rutas y corre `tsc --noEmit` |

## 🔐 Variables de entorno

Todas están documentadas en [`.env.example`](./.env.example). El archivo `.env.local` está en `.gitignore` y **nunca** se sube al repositorio.

| Variable | Uso | Por defecto |
| --- | --- | --- |
| `USGS_API_BASE` | URL base de la API de sismos (solo servidor) | `https://earthquake.usgs.gov/fdsnws/event/1` |
| `OPEN_METEO_API_BASE` | URL base de la API de clima (solo servidor) | `https://api.open-meteo.com/v1` |
| `SV_MIN_LAT`, `SV_MAX_LAT`, `SV_MIN_LON`, `SV_MAX_LON` | Región consultada | 12.0 / 14.9 / -91.0 / -86.8 |
| `API_TIMEOUT_MS` | Tiempo máximo de espera de las APIs | `8000` |
| `NEXT_PUBLIC_SITE_NAME` | Nombre visible del sitio (llega al navegador) | `¿Tembló? SV` |

> Las APIs usadas son públicas y no requieren clave. Aun así, las URL y la región se manejan como configuración para no “quemarlas” en el código y para poder apuntar a un servidor *mock* durante las pruebas.

## ☁️ Despliegue en Vercel

1. Subí el repositorio a GitHub.
2. En [vercel.com/new](https://vercel.com/new) importá el repositorio (Vercel detecta Next.js solo).
3. En **Settings → Environment Variables** agregá las variables de `.env.example` (opcional: tienen valores por defecto).
4. **Deploy**. Cada `git push` a `main` vuelve a desplegar automáticamente.

## 📁 Estructura

```
src/
├─ app/
│  ├─ api/sismos/route.ts      # Route Handler: USGS
│  ├─ api/clima/route.ts       # Route Handler: Open-Meteo
│  ├─ sismos/page.tsx          # explorador
│  ├─ sismos/[id]/             # detalle + loading/error/not-found
│  ├─ volcanes/page.tsx
│  ├─ mochila/page.tsx
│  ├─ acerca/page.tsx
│  ├─ layout.tsx, page.tsx, loading.tsx, error.tsx, not-found.tsx
├─ components/                 # NavBar, SismosExplorer, SismoCard, LoSentiste…
├─ hooks/useAlmacenLocal.ts    # localStorage sin errores de hidratación
└─ lib/                        # config, usgs, clima, volcanes, formato, types
```

## 🙌 Créditos

- Datos sísmicos: [USGS Earthquake Hazards Program](https://earthquake.usgs.gov/fdsnws/event/1/)
- Clima: [Open-Meteo](https://open-meteo.com/)
- Mapas: © [OpenStreetMap](https://www.openstreetmap.org/copyright)

Proyecto final de bootcamp hecho por **Allison Ivette Hernández Mejía** — desarrolladora full stack junior, El Salvador.
Esta app es educativa: para alertas oficiales seguí a Protección Civil y al MARN.
