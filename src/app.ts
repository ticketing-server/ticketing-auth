import express from 'express';
import cookieSession from 'cookie-session';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { errorHandler, NotFoundError, BadRequestError } from '@ticketing-server/common';
import type { ErrorRequestHandler } from 'express';
import type { Env } from './config/env.js';
import type { Container } from './container.js';
import { GENERAL_ROUTES_PATH } from './constants/general-routes-path.const.js';
import { createAuthRouter } from './routes/auth.route.js';
import { createHealthRouter } from './routes/health.route.js';
import { currentUser } from './middlewares/current-user.middleware.js';
import { configureSwagger } from './docs/swagger.js';

/**
 * Crea y configura la aplicación de Express del servicio de autenticación.
 *
 * Inicializa las medidas de seguridad y configuración HTTP, registra las rutas
 * de comprobación de estado y autenticación, limita las solicitudes a los
 * endpoints de autenticación y establece el manejo centralizado de errores.
 *
 * @param env Configuración del entorno utilizada por la aplicación.
 * @param container Contenedor de dependencias con los servicios de autenticación.
 * @returns Aplicación de Express completamente configurada.
 */
export const createApp = (env: Env, container: Container) => {
  const app = express();

  app.disable('x-powered-by');

  if (env.TRUST_PROXY) {
    app.set('trust proxy', 1);
  }

  app.use(helmet());

  app.use(
    express.json({
      limit: '16kb',
    }),
  );

  app.use(
    cookieSession({
      name: 'session',
      signed: false,
      httpOnly: true,
      secure: env.COOKIE_SECURE,
      sameSite: 'lax',
      maxAge: 60 * 60 * 1000,
    }),
  );

  const authRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
      errors: [
        {
          message: 'Demasiadas solicitudes',
        },
      ],
    },
  });

  app.use(GENERAL_ROUTES_PATH.HEALTH, createHealthRouter());

  app.use(
    GENERAL_ROUTES_PATH.AUTH,
    createAuthRouter(container.authController, currentUser(container.jwtService), authRateLimiter),
  );

  if (process.env.NODE_ENV === 'development') {
    configureSwagger(app);
  }

  app.use(() => {
    throw new NotFoundError();
  });

  const jsonErrorHandler: ErrorRequestHandler = (error: unknown, _req, _res, next) => {
    if (error instanceof SyntaxError && 'type' in error && error.type === 'entity.parse.failed') {
      next(new BadRequestError('JSON inválido'));
      return;
    }

    next(error);
  };

  app.use(jsonErrorHandler);

  app.use(errorHandler);

  return app;
};
