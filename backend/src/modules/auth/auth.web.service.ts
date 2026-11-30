export class AuthWebService {

  static async validateCredentials(
    username: string,
    password: string
  ): Promise<{ id: number } | null> {

    // PENDIENTE DE ADAPTAR:
    //
    // 1. Buscar el usuario usando el servicio
    //    de autenticación existente.
    //
    // 2. Comprobar la contraseña usando
    //    el mismo mecanismo que la API.
    //
    // 3. Devolver { id: usuario.id }
    //    si las credenciales son correctas.
    //
    // 4. Devolver null si son incorrectas.

    throw new Error(
      "Adaptar la validación al servicio de autenticación existente"
    );
  }
}