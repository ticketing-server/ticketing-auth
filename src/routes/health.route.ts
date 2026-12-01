import { Router } from 'express'
import { HEALTH_ROUTES_PATH } from '../constants/health-routes-path.const.js'
import { isDatabaseConnected } from '../database/connection.js'

/**
 * Crea el router encargado de exponer las rutas de estado de la aplicación.
 *
 * Incluye una comprobación de actividad y otra de disponibilidad:
 * - `/live` indica si el servicio está ejecutándose.
 * - `/ready` indica si la conexión a la base de datos está disponible.
 *
 * @returns El router de Express con los endpoints de estado configurados.
 */
export const createHealthRouter = (): Router => {
  const router = Router()

  /**
   * Comprueba si el servicio está activo.
   *
   * @param _req - Solicitud HTTP entrante.
   * @param res - Respuesta HTTP que se devuelve al cliente.
   * @returns Una respuesta JSON con el estado `ok` y el código HTTP 200.
   */
  router.get(HEALTH_ROUTES_PATH.LIVE, (_req, res) => {
    res.status(200).json({
      status: 'ok',
    })
  })

  /**
   * Comprueba si la aplicación está preparada para recibir solicitudes.
   *
   * Consulta el estado de la conexión a la base de datos y devuelve el
   * estado `ready` con código 200 cuando está disponible; en caso contrario,
   * devuelve `unavailable` con código HTTP 503.
   *
   * @param _req - Solicitud HTTP entrante.
   * @param res - Respuesta HTTP que se devuelve al cliente.
   * @returns Una respuesta JSON con el estado de preparación del servicio.
   */
  router.get(HEALTH_ROUTES_PATH.READY, (_req, res) => {
    const ready = isDatabaseConnected()

    res.status(ready ? 200 : 503).json({
      status: ready ? 'ready' : 'unavailable',
    })
  })

  return router
}
