import type {
  UserPayload,
} from '@ticketing-server/common'

declare global {
  namespace Express {
    interface Request {
      /** Datos de autenticación almacenados en la sesión actual. */
      session: { jwt: string } | null

      /** Datos del usuario autenticado establecidos por el middleware de autenticación. */
      currentUser?: UserPayload
    }
  }
}

export {}
