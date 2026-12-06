# 🤖✨ Bitácora de Vibe Coding — ¿Tembló? SV

Este documento registra cómo construí la app usando inteligencia artificial como copiloto: los prompts principales, cada iteración, las decisiones técnicas y los problemas que aparecieron (y cómo los resolvimos).

**Mi rol:** definir la idea, la arquitectura y las reglas; revisar cada propuesta de la IA, probarla y decidir qué se quedaba.
**Rol de la IA:** generar borradores de código, proponer estructura y diseño, y ayudarme a interpretar errores.

---

## 1. Herramientas

| Herramienta | Para qué la usé |
| --- | --- |
| **Claude (Anthropic)** | Copiloto principal: generación de componentes, Route Handlers, estilos y documentación |
| **ESLint** (reglas de Next.js y React Hooks) | Primer filtro de calidad: atrapó 2 errores en código generado por la IA |
| **`next build`** | Segundo filtro: detectó un problema de prerenderizado con Cache Components |
| **Playwright + Chrome headless** | Capturas en escritorio (1280 px) y celular (390 px), prueba de filtros y de persistencia |
| **Servidor *mock* local** | Simular USGS y Open-Meteo (incluida una caída con error 503) para probar los estados de error |
| **Docs de Next.js incluidas en `node_modules/next/dist/docs`** | Verificar APIs nuevas de Next 16.5 en vez de confiar en lo que “recordaba” la IA |

## 2. Ciclo de trabajo

```
Idea → Prompt → Código generado → Revisión (lint, tipos, build) → Prueba en navegador → Corrección → Commit
```

Cada iteración terminó en un commit con un mensaje descriptivo: el historial de Git es la evidencia del proceso.

## 3. Concepción del proyecto

**Problema real:** en El Salvador tiembla seguido y lo primero que hacemos es preguntar en el grupo de la familia “¿sintieron?”. Quería una app que respondiera eso en segundos, con datos oficiales y en nuestro idioma.

**Prompt inicial (concepción):**

```text
Soy desarrolladora full stack junior en El Salvador. Tengo que construir una app en Next.js 16
con App Router y TypeScript para mi bootcamp. Requisitos: mínimo 4 rutas, consumir una API externa
mediante Route Handlers, combinar Server y Client Components, usar useState y useEffect,
diseño responsive con Tailwind y estados de loading y error. Se despliega en Vercel.

Idea: un monitor de sismos de El Salvador con datos de USGS. Proponé:
1) las rutas y qué tipo de componente (server/client) conviene en cada una y por qué,
2) qué API de clima gratuita y sin API key puedo combinar,
3) una estructura de carpetas limpia.
Todo el texto de la interfaz en español salvadoreño (voseo).
```

**Lo que propuso la IA y lo que decidí:**

- Rutas `/`, `/sismos`, `/sismos/[id]`, `/volcanes`, `/mochila`, `/acerca` → ✅ aceptadas.
- Llamar a USGS directo desde el navegador → ❌ lo cambié: todo pasa por **mis Route Handlers** para validar parámetros, traducir los datos al español y no depender del CORS de terceros.
- Open-Meteo para el clima (gratis y sin key) → ✅.

## 4. Iteraciones

| # | Objetivo | Resultado de la IA | Mi validación / corrección | Commit |
| --- | --- | --- | --- | --- |
| 0 | Crear el proyecto | Comando `create-next-app` con TS, Tailwind y App Router | Leí `AGENTS.md`: Next 16.5 trae **Cache Components** activado. Decidí mantenerlo y estudiar sus reglas | `chore: crear proyecto…` |
| 1 | Capa de datos y API | `lib/usgs.ts`, `lib/clima.ts`, `/api/sismos`, `/api/clima` | Probé con `curl`: 200 con datos, **400** con periodo inválido, **502** si USGS falla. Pedí traducir “23 km SSW of Acajutla” al español | `feat(api): …` |
| 2 | Inicio + layout | Hero, resumen de 24 h, NavBar | ESLint: **`Date.now()` dentro del componente** (regla `react-hooks/purity`). Se movió a una función de datos | `feat(inicio): …` |
| 3 | Explorador de sismos | Client Component con filtros | Pedí evitar el patrón “`setCargando(true)` dentro del `useEffect`” (lo marca ESLint): la carga se deriva de una *clave* de filtros. Verifiqué que cambiar de filtro cancela la petición anterior y que la búsqueda no vuelve a llamar a la API | `feat(sismos): …` |
| 4 | Detalle `/sismos/[id]` | Página con mapa, clima y “¿Lo sentiste?” | `next build` falló: **`usePathname()` fuera de `<Suspense>`** en una ruta dinámica. ESLint: **JSX dentro de `try/catch`**. Ambos corregidos | `feat(detalle): …` |
| 5 | Volcanes | 6 volcanes + clima + actividad cercana | Revisé a mano los datos históricos (años de erupción) y cambié un dato curioso que no era apropiado para la app | `feat(volcanes): …` |
| 6 | Mochila y Acerca | Checklist con progreso | Para no caer en `setState` dentro de `useEffect` al leer `localStorage`, pedimos desde el inicio un hook con `useSyncExternalStore` (sin *hydration mismatch*). Probé con Playwright que el progreso sobrevive a una recarga | `feat(mochila,acerca): …` |
| 7 | Pruebas de error | — | Con el mock devolviendo **503**, el error del servidor mostraba “Minified React error #441”. Cambié los mensajes a texto amigable + código *digest* | `fix(errores): …` |
| 8 | Documentación | README, esta bitácora, `.env.example` | Revisé que cada comando del README funcionara en limpio | `docs: …` |

## 5. Prompts principales

**Capa de datos (iteración 1)**

```text
Creá src/lib/usgs.ts en TypeScript que consulte la API FDSN de USGS (format=geojson) para la región
lat 12.0–14.9, lon -91.0 a -86.8, con parámetros periodo (dia|semana|mes), magnitud mínima y límite.
Mapeá cada feature a un tipo Sismo con nombres en español. Usá AbortSignal.timeout y mensajes de
error amigables en voseo. Además, una función que traduzca "23 km SSW of Acajutla, El Salvador"
a "23 km al sur-suroeste de Acajutla, El Salvador". Las URL base salen de variables de entorno.
```

**Route Handler (iteración 1)**

```text
Hacé un Route Handler GET en app/api/sismos/route.ts que valide periodo, magMin (0–9) y limite (1–200).
Si algo es inválido devolvé 400 con { error }. Si USGS falla devolvé 502. Agregá Cache-Control
con s-maxage=60 y stale-while-revalidate=120. Explicame por qué esos valores.
```

**Explorador (iteración 3)**

```text
Necesito un Client Component SismosExplorer que use useState para periodo, magnitud, búsqueda y orden,
y useEffect para pedir /api/sismos cada vez que cambian periodo o magnitud. Requisitos:
- cancelar la petición anterior si cambio de filtro (AbortController),
- mostrar esqueletos mientras carga, mensaje de error con botón Reintentar y estado vacío,
- la búsqueda por texto y el orden NO deben volver a pedir datos,
- refrescar cada 2 minutos.
Tené en cuenta que eslint-plugin-react-hooks marca setState síncrono dentro de un efecto.
```

**Corrección de build (iteración 4)**

```text
next build falla con: Route "/sismos/[id]": Next.js encountered URL data `usePathname()` in a
Client Component outside of <Suspense>. El NavBar está en el layout. Revisá la doc de Cache
Components en node_modules/next/dist/docs y proponé la solución que mantenga el prerender del resto.
```

**Persistencia sin errores de hidratación (iteración 6)**

```text
El checklist guarda en localStorage. No quiero hydration mismatch ni setState dentro de useEffect.
Proponé un hook reutilizable useAlmacenLocal(clave, inicial) con useSyncExternalStore que también
se sincronice entre pestañas.
```

**Diseño (iteraciones 2–6)**

```text
Paleta "añil y lava": azul añil (por el añil salvadoreño) y naranja volcánico. Mobile-first,
tarjetas redondeadas, magnitud con color Y texto (Micro, Leve, Moderado, Fuerte) para que no
dependa solo del color. Respetá prefers-reduced-motion en las animaciones.
```

## 6. Decisiones técnicas

| Decisión | Alternativa | Por qué |
| --- | --- | --- |
| Route Handlers como intermediario (*backend for frontend*) | Llamar a USGS desde el navegador | Valido parámetros, traduzco datos, controlo caché y puedo cambiar de proveedor sin tocar la interfaz |
| Server Components para inicio, detalle y volcanes | Todo en el cliente | Menos JavaScript en el celular, mejor SEO, y los datos llegan ya renderizados |
| Client Component solo donde hay interacción | — | `NavBar`, `SismosExplorer`, `LoSentiste`, `ChecklistMochila` y los `error.tsx` |
| Mantener **Cache Components** (default de Next 16.5) | Desactivarlo | Lo estático se prerenderiza y los datos en vivo se transmiten con `<Suspense>`: la página aparece de inmediato |
| Sin `"use cache"` para los sismos | Cachear en el servidor | Los sismos son datos de “ahora mismo”; el caché lo hace la CDN con `Cache-Control` en el Route Handler |
| `useSyncExternalStore` para `localStorage` | `useEffect` + `setState` | Evita *hydration mismatch*, cumple las reglas de ESLint y sincroniza pestañas |
| Estado de carga derivado de una “clave” | `setCargando(true)` en el efecto | Menos renders y sin la advertencia `set-state-in-effect` |
| Open-Meteo | OpenWeather | No requiere API key: nada sensible que proteger y el proyecto se puede clonar y correr al instante |
| Mensajes de error amigables + digest | Mostrar `error.message` | En producción Next oculta los mensajes del servidor por seguridad |
| Magnitud con color **y** texto | Solo color | Accesibilidad para personas con daltonismo |

## 7. Desafíos y cómo los resolví con apoyo de la IA

1. **Next.js 16.5 es más nuevo que lo que la IA conocía.** Algunas APIs cambiaron (por ejemplo `error.tsx` ahora recibe `retry` y existe `PageProps<'/ruta'>`). Solución: le pedí a la IA leer la documentación incluida en `node_modules/next/dist/docs` antes de generar código.
2. **`Date.now()` en un componente** (`react-hooks/purity`). La IA lo había puesto directo en el render. Lo movimos a `cargarResumen()`, una función de datos que corre después de `connection()`.
3. **`usePathname()` bloqueaba el prerender** de `/sismos/[id]`. Separamos `NavBar` (lee la ruta) de `NavBarContenido` (dibuja) y lo envolvimos en `<Suspense>` con un fallback estático.
4. **JSX dentro de `try/catch`** (`react-hooks/error-boundaries`). Aislamos la petición en `climaSeguro()` y el JSX quedó afuera.
5. **Probar errores sin romper USGS de verdad.** Creé un servidor *mock* que puede responder 503. Así descubrí que en producción el mensaje real del error se oculta, y ajusté `error.tsx`.
6. **Hidratación con `localStorage`.** El servidor no tiene `localStorage`; la solución fue `useSyncExternalStore` con un *snapshot* de servidor `null`.
7. **Hora correcta.** Vercel corre en UTC: formateamos siempre con `timeZone: "America/El_Salvador"` para que servidor y navegador muestren la misma hora.

## 8. Validación final

- [x] `npm run lint` sin errores
- [x] `npm run typecheck` sin errores
- [x] `npm run build` exitoso (rutas estáticas, parciales y dinámicas)
- [x] Capturas en 1280 px y 390 px de las 6 páginas, sin errores en consola
- [x] Filtros del explorador y búsqueda probados con Playwright
- [x] Checklist conserva el progreso al recargar
- [x] API caída (503): inicio y detalle muestran `error.tsx`; el explorador muestra error con “Reintentar”
- [x] Sismo inexistente: `not-found.tsx` del segmento

## 9. Lo que aprendí

La IA me hizo mucho más rápida escribiendo, pero la calidad salió de **revisar**: dos errores los atrapó ESLint, uno el build y otro las pruebas con la API caída. Vibe Coding no es “que la IA lo haga todo”; es dirigirla con prompts claros, desconfiar un poquito de lo que genera y tener herramientas que te avisen cuando algo no está bien.

— Ivette 🇸🇻
