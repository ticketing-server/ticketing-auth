
import { readFileSync } from 'node:fs'
import type { Express } from 'express'
import swaggerUi from 'swagger-ui-express'

/**
 * Configura la documentación interactiva Swagger UI.
 *
 * @param app Instancia de la aplicación Express.
 */
export const configureSwagger = (app: Express): void => {
  const documentPath = new URL(
    '../../docs/openapi.json',
    import.meta.url,
  )

  const document: unknown = JSON.parse(
    readFileSync(documentPath, 'utf8'),
  )

  app.get('/api/docs/openapi.json', (_req, res) => {
    res.json(document)
  })

  app.use(
    '/api/docs',
    swaggerUi.serve,
    swaggerUi.setup(undefined, {
      explorer: false,

      customSiteTitle: 'Ticketing Auth API',

      swaggerOptions: {
        url: '/api/docs/openapi.json',
        persistAuthorization: false,
      },
    }),
  )
}
