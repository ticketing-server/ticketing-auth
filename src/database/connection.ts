import mongoose from 'mongoose';

/**
 * Establece la conexión con la base de datos de MongoDB.
 *
 * Configura tiempos de espera y límites para el grupo de conexiones.
 *
 * @param uri - URI de conexión a la base de datos.
 * @returns Una promesa que se resuelve cuando la conexión se establece.
 * @throws Si no es posible establecer la conexión con MongoDB.
 */
export const connectDatabase = async (uri: string): Promise<void> => {
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10_000,
    connectTimeoutMS: 10_000,
    maxPoolSize: 10,
    minPoolSize: 0,
  });

  console.info(`Base de datos conectada: ${mongoose.connection.name}`);
};

/**
 * Cierra la conexión activa con la base de datos de MongoDB.
 *
 * @returns Una promesa que se resuelve cuando la conexión se ha cerrado.
 * @throws Si ocurre un error al cerrar la conexión.
 */
export const disconnectDatabase = async (): Promise<void> => {
  await mongoose.disconnect();

  console.info('Base de datos desconectada');
};

/**
 * Indica si existe una conexión activa con la base de datos.
 *
 * @returns `true` cuando la conexión está establecida; `false` en caso contrario.
 */
export const isDatabaseConnected = (): boolean => {
  return mongoose.connection.readyState === mongoose.STATES.connected;
};
