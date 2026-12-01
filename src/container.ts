import { JwtService } from '@ticketing-server/common'
import type { Env } from './config/env.js'
import { AuthController } from './controllers/auth.controller.js'
import { MongoUserRepository } from './repositories/user.repository.js'
import { AuthService } from './services/auth.service.js'
import { PasswordService } from './services/password.service.js'

/**
 * Crea el contenedor de dependencias del módulo de autenticación.
 *
 * Inicializa el repositorio de usuarios, los servicios de contraseña y JWT,
 * el servicio de autenticación y el controlador asociado.
 *
 * @param env Configuración del entorno utilizada para configurar el servicio JWT.
 * @returns Contenedor con el servicio JWT y el controlador de autenticación.
 */
export const createContainer = (env: Env) => {
  const userRepository = new MongoUserRepository()
  const passwordService = new PasswordService()

  const jwtService = new JwtService({
    secret: env.JWT_SECRET,
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
  })

  const authService = new AuthService(userRepository, passwordService)
  const authController = new AuthController(authService, jwtService)

  return {
    jwtService,
    authController,
  }
}

/**
 * Tipo que representa las dependencias expuestas por el contenedor de autenticación.
 */
export type Container = ReturnType<typeof createContainer>
