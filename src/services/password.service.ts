import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import type { PasswordHasher } from '../interfaces/password-hasher.interface.js'

/** Número de bytes que se generan como clave derivada mediante scrypt. */
const KEY_LENGTH = 64

/**
 * Parámetros utilizados por el algoritmo scrypt.
 */
const SCRYPT_OPTIONS = {
  /** Coste computacional del algoritmo. */
  N: 2 ** 17,
  /** Tamaño del bloque utilizado por scrypt. */
  r: 8,
  /** Grado de paralelización. */
  p: 1,
  /** Memoria máxima permitida para la derivación. */
  maxmem: 256 * 1024 * 1024,
}

/**
 * Servicio encargado de generar y validar contraseñas cifradas.
 * Utiliza scrypt con una sal aleatoria para almacenar las contraseñas de forma segura.
 */
export class PasswordService implements PasswordHasher {
  /**
   * Deriva una clave criptográfica a partir de una contraseña y una sal.
   *
   * @param password - Contraseña que se desea derivar.
   * @param salt - Sal criptográfica utilizada en la derivación.
   * @returns Una promesa que resuelve con la clave derivada.
   * @rejects {Error} Si scrypt no puede completar la derivación de la clave.
   */
  private deriveKey(password: string, salt: Buffer): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      scrypt(password, salt, KEY_LENGTH, SCRYPT_OPTIONS, (error, key) => {
        if (error) {
          reject(error)
          return
        }

        resolve(key)
      })
    })
  }

  async hash(password: string): Promise<string> {
    const salt = randomBytes(16)

    const key = await this.deriveKey(password, salt)

    return ['scrypt-v1', salt.toString('hex'), key.toString('hex')].join(':')
  }

  async compare(password: string, storedPassword: string): Promise<boolean> {
    const parts = storedPassword.split(':')

    const [version, salt, hash] = parts

    if (
      parts.length !== 3 ||
      version !== 'scrypt-v1' ||
      !salt ||
      !hash ||
      !/^[a-f0-9]{32}$/i.test(salt) ||
      !/^[a-f0-9]{128}$/i.test(hash)
    ) {
      return false
    }

    const storedKey = Buffer.from(hash, 'hex')

    const derivedKey = await this.deriveKey(password, Buffer.from(salt, 'hex'))

    return timingSafeEqual(storedKey, derivedKey)
  }
}
