/**
 * Representa los datos públicos de un usuario.
 */
export interface UserDto {
  /** Identificador único del usuario. */
  id: string
  /** Dirección de correo electrónico del usuario. */
  email: string
}

/**
 * Contiene los datos necesarios para crear un usuario.
 */
export interface CreateUserDto {
  /** Dirección de correo electrónico del usuario. */
  email: string
  /** Contraseña que se asignará al usuario. */
  password: string
}

/**
 * Representa las credenciales de un usuario existente.
 */
export interface UserCredentials extends UserDto {
  /** Contraseña del usuario. */
  password: string
}
