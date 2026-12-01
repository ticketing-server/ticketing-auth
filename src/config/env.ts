import { z } from 'zod'

/**
 * Esquema de validación y transformación de las variables de entorno.
 * Convierte los valores numéricos y booleanos definidos como texto a sus tipos correspondientes.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  MONGO_URI: z
  .string()
  .regex(
    /^mongodb(\+srv)?:\/\//,
    'La URI de MongoDB no es válida',
  ),
  JWT_SECRET: z.string().min(32),
  JWT_ISSUER: z.string().min(1),
  JWT_AUDIENCE: z.string().min(1),
  COOKIE_SECURE: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  TRUST_PROXY: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
})

/**
 * Representa la configuración de entorno validada y normalizada.
 */
export type Env = z.infer<typeof envSchema>

/**
 * Valida y carga las variables de entorno desde la fuente indicada.
 *
 * @param source - Variables de entorno que se deben validar. Por defecto se usa `process.env`.
 * @returns La configuración de entorno validada y normalizada.
 * @throws {Error} Cuando faltan variables, contienen valores inválidos o las cookies no son seguras en producción.
 */
export const loadEnv = (source: NodeJS.ProcessEnv = process.env): Env => {
  const result = envSchema.safeParse(source)

  if (!result.success) {
    const fields = result.error.issues.map((issue) => issue.path.join('.')).join(', ')

    throw new Error(`Variables de entorno inválidas: ${fields}`)
  }

  if (result.data.NODE_ENV === 'production' && !result.data.COOKIE_SECURE) {
    throw new Error('Las cookies deben ser seguras en producción')
  }

  return result.data
}
