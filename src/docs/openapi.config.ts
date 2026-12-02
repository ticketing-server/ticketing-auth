
import { OpenApiGeneratorV31 } from '@asteasolutions/zod-to-openapi'
import { registry } from './openapi.registry.js'
import './auth.openapi.js'

/**
 * Genera la especificación OpenAPI 3.1 del
 * microservicio de autenticación.
 *
 * @returns Documento OpenAPI generado.
 */
export const generateOpenApiDocument = () => {
  const generator = new OpenApiGeneratorV31(
    registry.definitions,
  )

  return generator.generateDocument({
    openapi: '3.1.0',

    info: {
      title: 'Ticketing Auth API',
      version: '1.0.0',
      description:
        'Microservicio responsable de la autenticación de usuarios de Ticketing Platform.',

      license: {
        name: 'ISC',
        identifier: 'ISC',
      },
    },

    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Entorno de desarrollo local',
      },
    ],

    tags: [
      {
        name: 'Authentication',
        description: 'Operaciones de autenticación de usuarios.',
      },
    ],
  })
}
