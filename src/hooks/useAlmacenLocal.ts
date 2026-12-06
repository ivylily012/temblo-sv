"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

// Hook para guardar datos en localStorage sin errores de hidratación.
// En el servidor no existe localStorage, así que useSyncExternalStore usa
// el "snapshot" del servidor (null) y en el navegador lee el valor real.

const EVENTO = "almacen-local";

function suscribir(avisar: () => void) {
  window.addEventListener("storage", avisar); // cambios desde otra pestaña
  window.addEventListener(EVENTO, avisar); // cambios desde esta pestaña
  return () => {
    window.removeEventListener("storage", avisar);
    window.removeEventListener(EVENTO, avisar);
  };
}

function leer(clave: string): string | null {
  try {
    return window.localStorage.getItem(clave);
  } catch {
    return null; // modo incógnito estricto o almacenamiento bloqueado
  }
}

/**
 * @param inicial debe ser un valor estable (constante fuera del componente).
 */
export function useAlmacenLocal<T>(clave: string, inicial: T) {
  const crudo = useSyncExternalStore(
    suscribir,
    () => leer(clave),
    () => null,
  );

  const valor = useMemo<T>(() => {
    if (crudo === null) return inicial;
    try {
      return JSON.parse(crudo) as T;
    } catch {
      return inicial;
    }
  }, [crudo, inicial]);

  const guardar = useCallback(
    (nuevo: T | ((anterior: T) => T)) => {
      const anteriorCrudo = leer(clave);
      const anterior = anteriorCrudo === null ? inicial : (JSON.parse(anteriorCrudo) as T);
      const siguiente = typeof nuevo === "function" ? (nuevo as (a: T) => T)(anterior) : nuevo;
      try {
        window.localStorage.setItem(clave, JSON.stringify(siguiente));
      } catch {
        // sin espacio o bloqueado: la app sigue funcionando sin guardar
      }
      window.dispatchEvent(new Event(EVENTO));
    },
    [clave, inicial],
  );

  return [valor, guardar] as const;
}

/** true solo después de hidratar en el navegador. */
export function useEnNavegador() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}
