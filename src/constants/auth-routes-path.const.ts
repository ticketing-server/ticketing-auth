import { GENERAL_ROUTES_PATH } from './general-routes-path.const.js'
import { HEALTH_ROUTES_PATH } from './health-routes-path.const.js'

/** Rutas relativas del router de autenticación. */
export const AUTH_ROUTES_PATH = {
  /** Registra un usuario. */
  SIGNUP: '/signup',
  /** Inicia una sesión. */
  SIGNIN: '/signin',
  /** Cierra la sesión actual. */
  SIGNOUT: '/signout',
  /** Consulta el usuario de la sesión actual. */
  CURRENT_USER: '/currentuser',
} as const

/** Rutas completas de autenticación y comprobación de estado. */
export const ROUTES_PATH = {
  /** Ruta completa para registrar un usuario. */
  SIGNUP: `${GENERAL_ROUTES_PATH.AUTH}${AUTH_ROUTES_PATH.SIGNUP}`,
  /** Ruta completa para iniciar sesión. */
  SIGNIN: `${GENERAL_ROUTES_PATH.AUTH}${AUTH_ROUTES_PATH.SIGNIN}`,
  /** Ruta completa para cerrar sesión. */
  SIGNOUT: `${GENERAL_ROUTES_PATH.AUTH}${AUTH_ROUTES_PATH.SIGNOUT}`,
  /** Ruta completa para consultar el usuario de la sesión actual. */
  CURRENT_USER: `${GENERAL_ROUTES_PATH.AUTH}${AUTH_ROUTES_PATH.CURRENT_USER}`,
  /** Ruta completa para comprobar si el servicio está activo. */
  HEALTH_LIVE: `${GENERAL_ROUTES_PATH.HEALTH}${HEALTH_ROUTES_PATH.LIVE}`,
  /** Ruta completa para comprobar si el servicio está preparado para recibir solicitudes. */
  HEALTH_READY: `${GENERAL_ROUTES_PATH.HEALTH}${HEALTH_ROUTES_PATH.READY}`,
} as const
