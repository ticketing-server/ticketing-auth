import { Router } from 'express'
import type { RequestHandler } from 'express'
import { validateRequest } from '@ticketing-server/common'
import type { AuthController } from '../controllers/auth.controller.js'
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

  router.post('/signup', authRateLimiter, validateRequest(signupSchema), controller.signup)
  router.post('/signin', authRateLimiter, validateRequest(signinSchema), controller.signin)
  router.post('/signout', controller.signout)
  router.get('/currentuser', currentUser, controller.currentUser)

  return router
}
