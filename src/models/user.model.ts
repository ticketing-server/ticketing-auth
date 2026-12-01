import { Schema, model } from 'mongoose'

/** Describe los datos de un usuario y las marcas de tiempo de su registro. */
interface User {
  /** Correo electrónico único del usuario. */
  email: string
  /** Contraseña del usuario, excluida de las consultas por defecto. */
  password: string
  /** Fecha de creación del registro. */
  createdAt: Date
  /** Fecha de la última actualización del registro. */
  updatedAt: Date
}

/** Esquema que define la validación y las opciones de los documentos de usuario. */
const userSchema = new Schema<User>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
)

/** Modelo de Mongoose para interactuar con los documentos de usuario. */
export const UserModel = model<User>('User', userSchema)
