import { z } from 'zod';
import { registry } from './openapi.registry.js';

/**
 * Esquema de un error individual devuelto por la API.
 */
const serializedErrorSchema = z.object({
  message: z.string().meta({
    description: 'Mensaje descriptivo del error.',
    example: 'Correo electrónico inválido',
  }),

  field: z.string().optional().meta({
    description: 'Campo relacionado con el error.',
    example: 'email',
  }),
});

/**
 * Esquema estándar de respuesta de errores.
 */
export const errorResponseSchema = registry.register(
  'ErrorResponse',
  z.object({
    errors: z.array(serializedErrorSchema),
  }),
);

/**
 * Construye la documentación de una respuesta HTTP de error.
 *
 * @param description Descripción del error HTTP.
 * @returns Configuración de la respuesta OpenAPI.
 */
export const createErrorResponse = (description: string) => ({
  description,
  content: {
    'application/json': {
      schema: errorResponseSchema,
    },
  },
});

/**
 * Respuestas HTTP de error reutilizables.
 */
export const errorResponses = {
  400: createErrorResponse('Solicitud inválida.'),
  401: createErrorResponse('Usuario no autenticado.'),
  404: createErrorResponse('Recurso no encontrado.'),
  500: createErrorResponse('Error interno del servidor.'),
  503: createErrorResponse('Servicio temporalmente no disponible.'),
};
