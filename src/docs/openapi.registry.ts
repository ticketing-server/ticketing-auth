import {
  extendZodWithOpenApi,
  OpenAPIRegistry,
} from '@asteasolutions/zod-to-openapi'
import { z } from 'zod'

extendZodWithOpenApi(z)

/**
 * Registro central de esquemas, componentes y operaciones
 * OpenAPI del microservicio de autenticación.
 */
export const registry = new OpenAPIRegistry()
