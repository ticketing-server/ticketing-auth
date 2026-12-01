import type { RequestHandler } from 'express'
import type { JwtService } from '@ticketing-server/common'

/**
 * Crea un middleware que añade el usuario autenticado a `req.currentUser`.
 *
 * Lee el token JWT almacenado en la sesión, verifica su validez y elimina
 * la sesión si el token no es válido.
 *
 * @param jwtService Servicio utilizado para verificar el token JWT.
 * @returns Middleware de Express que procesa la sesión del usuario actual.
 */
export const currentUser =
  (jwtService: JwtService): RequestHandler =>
  async (req, _res, next): Promise<void> => {
    const token: unknown = req.session?.jwt

    if (typeof token !== 'string') {
      next()

      return
    }

    try {
      req.currentUser = await jwtService.verify(token)
    } catch {
      req.session = null
    }

    next()
  }
