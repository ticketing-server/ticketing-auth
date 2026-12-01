/**
 * Contrato para proteger contraseñas y comprobarlas de forma segura.
 *
 * Los hashes generados deben almacenarse sin exponer la contraseña original.
 */
export interface PasswordHasher {
  /**
   * Genera una representación segura de una contraseña.
   *
   * @param password Contraseña que se desea convertir en hash.
   * @returns Una promesa que se resuelve con el hash generado.
   */
  hash(password: string): Promise<string>

  /**
   * Compara una contraseña con un hash almacenado.
   *
   * @param password Contraseña proporcionada por el usuario.
   * @param storedPassword Hash generado previamente que se utilizará para la comparación.
   * @returns Una promesa que se resuelve en `true` si la contraseña coincide,
   * o en `false` si no coincide o el hash no tiene un formato válido.
   */
  compare(
    password: string,
    storedPassword: string,
  ): Promise<boolean>
}
