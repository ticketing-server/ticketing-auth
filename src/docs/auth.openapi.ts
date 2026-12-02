import { z } from 'zod';
import { registry } from './openapi.registry.js';
import { errorResponses } from './error.openapi.js';

/**
 * Esquema de referencia para las credenciales del usuario.
 *
 * TODO: Reemplazar por los esquemas Zod existentes del
 * microservicio para evitar duplicar las validaciones.
 */
const credentialsSchema = registry.register(
  'Credentials',
  z.object({
    email: z.email().meta({
      description: 'Correo electrónico del usuario.',
      example: 'usuario@example.com',
    }),

    password: z.string().meta({
      description: 'Contraseña del usuario.',
      example: 'ExamplePassword123',
      format: 'password',
      writeOnly: true,
    }),
  }),
);

/**
 * Representación pública de un usuario autenticado.
 */
const userSchema = registry.register(
  'User',
  z.object({
    id: z.string().meta({
      description: 'Identificador único del usuario.',
      example: '507f1f77bcf86cd799439011',
    }),

    email: z.email().meta({
      description: 'Correo electrónico del usuario.',
      example: 'usuario@example.com',
    }),
  }),
);

/**
 * Respuesta de la consulta del usuario actual.
 */
const currentUserSchema = registry.register(
  'CurrentUserResponse',
  z.object({
    currentUser: userSchema.nullable(),
  }),
);

/**
 * Documentación del registro de usuarios.
 */
registry.registerPath({
  method: 'post',
  path: '/api/users/signup',
  operationId: 'signup',
  tags: ['Authentication'],
  summary: 'Registrar un usuario',
  description: 'Crea una cuenta de usuario y establece una sesión.',
  security: [],

  request: {
    body: {
      required: true,
      content: {
        'application/json': {
          schema: credentialsSchema,
        },
      },
    },
  },

  responses: {
    201: {
      description: 'Usuario registrado correctamente.',
      content: {
        'application/json': {
          schema: userSchema,
        },
      },
    },
    400: errorResponses[400],
    500: errorResponses[500],
  },
});

/**
 * Documentación del inicio de sesión.
 */
registry.registerPath({
  method: 'post',
  path: '/api/users/signin',
  operationId: 'signin',
  tags: ['Authentication'],
  summary: 'Iniciar sesión',
  description: 'Autentica al usuario y establece una sesión.',
  security: [],

  request: {
    body: {
      required: true,
      content: {
        'application/json': {
          schema: credentialsSchema,
        },
      },
    },
  },

  responses: {
    200: {
      description: 'Sesión iniciada correctamente.',
      content: {
        'application/json': {
          schema: userSchema,
        },
      },
    },
    400: errorResponses[400],
    500: errorResponses[500],
  },
});

/**
 * Documentación del cierre de sesión.
 */
registry.registerPath({
  method: 'post',
  path: '/api/users/signout',
  operationId: 'signout',
  tags: ['Authentication'],
  summary: 'Cerrar sesión',
  description: 'Elimina la sesión del usuario.',
  security: [],

  responses: {
    200: {
      description: 'Sesión cerrada correctamente.',
      content: {
        'application/json': {
          schema: z.object({}),
        },
      },
    },
    500: errorResponses[500],
  },
});

/**
 * Documentación de la consulta del usuario actual.
 */
registry.registerPath({
  method: 'get',
  path: '/api/users/currentuser',
  operationId: 'getCurrentUser',
  tags: ['Authentication'],
  summary: 'Consultar el usuario actual',
  description: 'Devuelve el usuario autenticado o null si no existe una sesión.',
  security: [],

  responses: {
    200: {
      description: 'Consulta realizada correctamente.',
      content: {
        'application/json': {
          schema: currentUserSchema,
        },
      },
    },
    500: errorResponses[500],
  },
});
