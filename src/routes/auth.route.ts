import { Router } from 'express'
import type { RequestHandler } from 'express'
import { validateRequest } from '@ticketing-server/common'
import type { AuthController } from '../controllers/auth.controller.js'
import { AUTH_ROUTES_PATH } from '../constants/auth-routes-path.const.js'
import { signupSchema, signinSchema } from '../schemas/auth.schema.js'

/**
 * Crea el router de autenticación y registra sus rutas.
 *
 * @param controller Controlador que gestiona las operaciones de registro, inicio y cierre de sesión.
 * @param currentUser Middleware que obtiene y valida el usuario autenticado.
 * @param authRateLimiter Middleware que limita las solicitudes a las rutas de autenticación.
 * @returns Router de Express configurado con las rutas de autenticación.
 */
export const createAuthRouter = (
  controller: AuthController,
  currentUser: RequestHandler,
  authRateLimiter: RequestHandler,
): Router => {
  const router = Router()

  router.post(
    AUTH_ROUTES_PATH.SIGNUP,
    authRateLimiter,
    validateRequest(signupSchema),
    controller.signup,
  )
  router.post(
    AUTH_ROUTES_PATH.SIGNIN,
    authRateLimiter,
    validateRequest(signinSchema),
    controller.signin,
  )
  router.post(AUTH_ROUTES_PATH.SIGNOUT, controller.signout)
  router.get(AUTH_ROUTES_PATH.CURRENT_USER, currentUser, controller.currentUser)

  return router
}
