import type {
  CreateUserDto,
  UserCredentials,
  UserDto,
} from '../dto/user.dto.js'

/**
 * Contrato de acceso a datos para operaciones relacionadas con usuarios.
 *
 * Abstrae la persistencia de usuarios y permite consultar datos públicos,
 * credenciales y crear nuevos registros sin acoplar el código a una implementación concreta.
 */
export interface UserRepository {
  /**
   * Busca un usuario por su dirección de correo electrónico.
   *
   * @param email Dirección de correo electrónico del usuario.
   * @returns Los datos públicos del usuario encontrado, o `null` si no existe.
   */
  findByEmail(
    email: string,
  ): Promise<UserDto | null>

  /**
   * Busca las credenciales de un usuario por su dirección de correo electrónico.
   *
   * @param email Dirección de correo electrónico del usuario.
   * @returns Las credenciales del usuario encontrado, o `null` si no existe.
   */
  findCredentialsByEmail(
    email: string,
  ): Promise<UserCredentials | null>

  /**
   * Crea un nuevo usuario.
   *
   * @param user Datos utilizados para crear el usuario.
   * @returns Los datos públicos del usuario creado.
   */
  create(
    user: CreateUserDto,
  ): Promise<UserDto>
}
