import { loadEnv } from './config/env.js'
import { createApp } from './app.js'
import {
  createContainer,
} from './container.js'
import {
  connectDatabase,
  disconnectDatabase,
} from './database/connection.js'

/**
 * Inicializa y ejecuta el servicio de autenticación.
 *
 * Carga la configuración, crea el contenedor de dependencias, conecta la base
 * de datos y pone en escucha el servidor HTTP. También registra los controladores
 * necesarios para cerrar correctamente el servicio ante señales del sistema.
 *
 * @returns Una promesa que se resuelve después de iniciar el servidor.
 * @throws Se propaga cualquier error ocurrido durante el arranque.
 */
const bootstrap = async (): Promise<void> => {
  const env = loadEnv()

  const container = createContainer(env)

  await connectDatabase(env.MONGO_URI)

  const app = createApp(env, container)

  const server = app.listen(env.PORT, () => {
    console.info(
      `Servicio Auth escuchando en el puerto ${env.PORT}`,
    )
  })

  let shuttingDown = false

  const shutdown = (signal: string): void => {
    if (shuttingDown) {
      return
    }

    shuttingDown = true

    console.info(`Recibido ${signal}`)

    const timeout = setTimeout(() => {
      process.exit(1)
    }, 10_000)

    timeout.unref()

    server.close(async (error) => {
      try {
        await disconnectDatabase()

        clearTimeout(timeout)

        process.exit(error ? 1 : 0)
      } catch (error) {
        console.error(error)

        process.exit(1)
      }
    })
  }

  process.on('SIGTERM', () => {
    shutdown('SIGTERM')
  })

  process.on('SIGINT', () => {
    shutdown('SIGINT')
  })
}

bootstrap().catch((error: unknown) => {
  console.error('Error al iniciar la aplicación', error)

  process.exit(1)
})
