import { BadRequestError, NotAuthorizedError } from '@ticketing-server/common'
import type { UserDto } from '../dto/user.dto.js'
import type { UserRepository } from '../interfaces/user-repository.interface.js'
import type { PasswordHasher } from '../interfaces/password-hasher.interface.js'
import type { SignupInput, SigninInput } from '../schemas/auth.schema.js'

/**
 * Gestiona el registro y la autenticación de usuarios.
 */
export class AuthService {
  /**
   * Crea el servicio de autenticación con sus dependencias.
   * @param userRepository Repositorio para consultar y crear usuarios.
   * @param passwordHasher Servicio para cifrar y verificar contraseñas.
   */
  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  /**
   * Registra un usuario nuevo si su correo aún no está registrado.
   * @param input Datos de registro del usuario.
   * @returns Los datos públicos del usuario creado.
   * @throws BadRequestError Si el correo electrónico ya está registrado.
   */
  async signup(input: SignupInput): Promise<UserDto> {
    const existingUser = await this.userRepository.findByEmail(input.email)

    if (existingUser) {
      throw new BadRequestError('El correo electrónico ya está registrado')
    }

    const password = await this.passwordHasher.hash(input.password)

    return this.userRepository.create({
      email: input.email,
      password,
    })
  }

  /**
   * Verifica las credenciales de un usuario.
   * @param input Correo electrónico y contraseña del usuario.
   * @returns Los datos públicos del usuario autenticado.
   * @throws NotAuthorizedError Si el usuario no existe o las credenciales son inválidas.
   */
  async signin(input: SigninInput): Promise<UserDto> {
    const user = await this.userRepository.findCredentialsByEmail(input.email)

    if (!user) {
      throw new NotAuthorizedError('Credenciales inválidas')
    }

    const isValid = await this.passwordHasher.compare(input.password, user.password)

    if (!isValid) {
      throw new NotAuthorizedError('Credenciales inválidas')
    }

    return {
      id: user.id,
      email: user.email,
    }
  }
}
