/** Rutas relativas del router de comprobación de estado. */
export const HEALTH_ROUTES_PATH = {
  /** Comprueba si el servicio está activo. */
  LIVE: '/live',
  /** Comprueba si el servicio está preparado para recibir solicitudes. */
  READY: '/ready',
} as const
