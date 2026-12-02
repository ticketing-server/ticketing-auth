
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

import { generateOpenApiDocument } from '../src/docs/openapi.config.js'

/**
 * Genera la especificación OpenAPI y prepara el
 * directorio de salida para la colección Postman.
 *
 * @returns Una promesa que se resuelve al finalizar.
 */
const generateDocumentation = async (): Promise<void> => {
  const docsDirectory = resolve(process.cwd(), 'docs')

  const postmanDirectory = resolve(
    docsDirectory,
    'postman',
  )

  const outputFile = resolve(
    docsDirectory,
    'openapi.json',
  )

  await mkdir(postmanDirectory, {
    recursive: true,
  })

  const document = generateOpenApiDocument()

  await writeFile(
    outputFile,
    `${JSON.stringify(document, null, 2)}\n`,
    'utf8',
  )

  console.info('OpenAPI generado correctamente.')
  console.info(`Archivo: ${outputFile}`)
}

try {
  await generateDocumentation()
} catch (error: unknown) {
  console.error(
    'Error al generar la documentación OpenAPI:',
    error,
  )

  process.exitCode = 1
}
