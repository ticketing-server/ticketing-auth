import { BadRequestError } from '@ticketing-server/common'
import { UserModel } from '../models/user.model.js'
import type { CreateUserDto, UserCredentials, UserDto } from '../dto/user.dto.js'
import type { UserRepository } from '../interfaces/user-repository.interface.js'

/**
 * Repositorio de usuarios que utiliza MongoDB como almacenamiento.
 * Implementa las operaciones definidas por {@link UserRepository}.
 */
export class MongoUserRepository implements UserRepository {
  /**
   * Busca un usuario por su dirección de correo electrónico.
   *
   * @param email - Dirección de correo electrónico del usuario.
   * @returns Los datos públicos del usuario encontrado o `null` si no existe.
   */
  async findByEmail(email: string): Promise<UserDto | null> {
    const user = await UserModel.findOne({ email }).lean().exec()

    if (!user) {
      return null
    }

    return {
      id: user._id.toString(),
      email: user.email,
    }
  }

  /**
   * Busca las credenciales de un usuario por su dirección de correo electrónico.
   * Incluye la contraseña, que normalmente está excluida de las consultas.
   *
   * @param email - Dirección de correo electrónico del usuario.
   * @returns Las credenciales del usuario encontrado o `null` si no existe.
   */
  async findCredentialsByEmail(email: string): Promise<UserCredentials | null> {
    const user = await UserModel.findOne({ email }).select('+password').lean().exec()

    if (!user) {
      return null
    }

    return {
      id: user._id.toString(),
      email: user.email,
      password: user.password,
    }
  }

  /**
   * Crea un nuevo usuario en MongoDB.
   *
   * @param data - Datos necesarios para crear el usuario.
   * @returns Los datos públicos del usuario creado.
   * @throws {@link BadRequestError} Si el correo electrónico ya está registrado.
   */
  async create(data: CreateUserDto): Promise<UserDto> {
    try {
      const user = await UserModel.create(data)

      return {
        id: user._id.toString(),
        email: user.email,
      }
    } catch (error) {
      if (typeof error === 'object' && error !== null && 'code' in error && error.code === 11000) {
        throw new BadRequestError('El correo electrónico ya está registrado')
      }

      throw error
    }
  }
}
