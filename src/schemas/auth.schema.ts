import { z } from 'zod'

/**
 * Esquema reutilizable para validar y normalizar direcciones de correo electrónico.
 * Elimina espacios externos, convierte el texto a minúsculas y limita su longitud.
 */
const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(254)
  .pipe(z.email())

/**
 * Esquema para validar los datos enviados durante el registro de una cuenta.
 * Rechaza propiedades adicionales y exige una contraseña de entre 15 y 128 caracteres.
 */
export const signupSchema = z.strictObject({
  email: emailSchema,

  password: z
    .string()
    .min(15, 'La contraseña es demasiado corta')
    .max(128),
})

/**
 * Esquema para validar las credenciales enviadas durante el inicio de sesión.
 * Rechaza propiedades adicionales y exige una contraseña de hasta 128 caracteres.
 */
export const signinSchema = z.strictObject({
  email: emailSchema,

  password: z
    .string()
    .min(1)
    .max(128),
})

/**
 * Datos validados utilizados para registrar una cuenta.
 */
export type SignupInput = z.infer<
  typeof signupSchema
>

/**
 * Datos validados utilizados para iniciar sesión.
 */
export type SigninInput = z.infer<
  typeof signinSchema
>