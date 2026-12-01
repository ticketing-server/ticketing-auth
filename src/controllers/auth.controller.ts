import type { Request, Response } from 'express'
import type { JwtService } from '@ticketing-server/common'
import type { AuthService } from '../services/auth.service.js'
import type { SignupInput, SigninInput } from '../schemas/auth.schema.js'

/**
 * Controlador encargado de gestionar el registro, inicio y cierre de sesión,
 * así como la consulta del usuario autenticado.
 */
export class AuthController {
  /**
   * Crea una instancia del controlador de autenticación.
   *
   * @param authService Servicio que contiene la lógica de autenticación.
   * @param jwtService Servicio utilizado para generar los tokens JWT.
   */
  constructor(
    private readonly authService: AuthService,
    private readonly jwtService: JwtService,
  ) {}

  /**
   * Registra un usuario nuevo y establece su token de autenticación.
   *
   * @param req Solicitud HTTP con los datos de registro en el cuerpo.
   * @param res Respuesta HTTP que devuelve el usuario creado.
   */
  signup = async (req: Request, res: Response): Promise<void> => {
    const input = req.body as SignupInput

    const user = await this.authService.signup(input)
    const token = await this.jwtService.sign(user)

    req.session = { jwt: token }

    res.status(201).json(user)
  }

  /**
   * Inicia sesión con las credenciales proporcionadas y establece su token.
   *
   * @param req Solicitud HTTP con las credenciales en el cuerpo.
   * @param res Respuesta HTTP que devuelve el usuario autenticado.
   */
  signin = async (req: Request, res: Response): Promise<void> => {
    const input = req.body as SigninInput

    const user = await this.authService.signin(input)
    const token = await this.jwtService.sign(user)

    req.session = { jwt: token }

    res.status(200).json(user)
  }

  /**
   * Cierra la sesión actual eliminando sus datos de autenticación.
   *
   * @param req Solicitud HTTP cuya sesión será eliminada.
   * @param res Respuesta HTTP vacía que confirma el cierre de sesión.
   */
  signout = (req: Request, res: Response): void => {
    req.session = null

    res.status(200).json({})
  }

  /**
   * Devuelve el usuario autenticado asociado a la solicitud actual.
   *
   * @param req Solicitud HTTP que puede contener el usuario actual.
   * @param res Respuesta HTTP con el usuario actual o {@code null}.
   */
  currentUser = (req: Request, res: Response): void => {
    res.status(200).json({
      currentUser: req.currentUser ?? null,
    })
  }
}
